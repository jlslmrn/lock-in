"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { coachMessage, coachPoses } from "./coach-messages";
import type { CoachMessage } from "./coach-messages";
import { MonthCalendar } from "./month-calendar";
import { roadmap } from "./roadmap";
import { calendarDay, decodeProgress, hasDailyProgress, initialSave, nextManilaMidnight, recordAction, storageKey, weekdays, weekOf } from "./progress";
import type { SavedProgress } from "./progress";

const glyphs = {
  lock: "M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  chevron: "m6 9 6 6 6-6",
  check: "m5 12 4 4L19 6",
  drop: "M12 2C9 7 5 10 5 15a7 7 0 0 0 14 0c0-5-4-8-7-13Z",
  map: "m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Zm6-3v15m6-12v15",
  home: "m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z",
  bottle: "M9 3h6v4l2.4 2.4a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8.2a2 2 0 0 1 .6-1.4L9 7V3Zm0 4h6m-9 7h12",
  settings: "M10 2h4l.5 2.5 1.5.9 2.4-.8 2 3.4-1.9 1.7v1.8l1.9 1.7-2 3.4-2.4-.8-1.5.9L14 20h-4l-.5-2.3-1.5-.9-2.4.8-2-3.4 1.9-1.7v-1.8L3.6 9l2-3.4 2.4.8 1.5-.9L10 2ZM15 11a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z",
  undo: "M9 5 4 10l5 5m-5-5h10a5 5 0 0 1 5 5c0 2-1 3.5-2 4",
  reset: "M20 4v5h-5m5 0a8 8 0 1 0 0 6",
};

function Icon({ name }: { name: keyof typeof glyphs }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={glyphs[name]} />
    </svg>
  );
}

const screens = ["home", "progress", "roadmap", "settings"] as const;
type Screen = typeof screens[number];
type Action = Parameters<typeof recordAction>[1];
const storageWarning = "This browser couldn’t save your progress. Keep this page open to hold on to this session.";

function Coach({ line, pose }: CoachMessage) {
  return (
    <div className="coach">
      <div className="coach-art" aria-hidden="true">
        {coachPoses.map((image) => (
          <Image
            key={image}
            src={`/images/lock-in-${image}.webp`}
            alt=""
            width={640}
            height={640}
            unoptimized
            loading="eager"
            data-active={image === pose}
          />
        ))}
      </div>
      <p className="coach-bubble" aria-live="polite" aria-atomic="true">{line}</p>
    </div>
  );
}

export function Tracker() {
  const [saved, setSaved] = useState(initialSave);
  const progress = saved.current;
  const [screen, setScreen] = useState<Screen>("home");
  const [navHidden, setNavHidden] = useState(false);
  const [today, setToday] = useState("");
  const [ready, setReady] = useState(false);
  const [warning, setWarning] = useState("");
  const [skippedOn, setSkippedOn] = useState("");
  const [settingsMessage, setSettingsMessage] = useState("");
  const state = useRef(initialSave);
  const heading = useRef<HTMLHeadingElement>(null);
  const focusHeading = useRef(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch((error) => {
      console.warn("Could not set up offline access.", error);
    });
  }, []);

  useEffect(() => {
    let midnight: number;

    function refreshDay() {
      const now = new Date();
      const day = calendarDay(now);
      setToday(day);
      window.clearTimeout(midnight);
      midnight = window.setTimeout(refreshDay, nextManilaMidnight(day) - now.getTime());
    }

    function load() {
      try {
        state.current = decodeProgress(window.localStorage.getItem(storageKey));
        setSaved(state.current);
        setWarning("");
      } catch {
        setWarning("Saved progress couldn’t be read in this browser.");
      }
    }

    function sync(event: StorageEvent) {
      if (event.key !== null && event.key !== storageKey) return;
      load();
      setSkippedOn("");
      setSettingsMessage("");
    }

    const startup = window.setTimeout(() => {
      load();
      refreshDay();
      setReady(true);
    }, 0);
    document.addEventListener("visibilitychange", refreshDay);
    window.addEventListener("pageshow", refreshDay);
    window.addEventListener("focus", refreshDay);
    window.addEventListener("storage", sync);
    return () => {
      window.clearTimeout(startup);
      window.clearTimeout(midnight);
      document.removeEventListener("visibilitychange", refreshDay);
      window.removeEventListener("pageshow", refreshDay);
      window.removeEventListener("focus", refreshDay);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    let previousY = 0;
    let movement = 0;

    function onScroll() {
      const scrollRange = document.documentElement.scrollHeight - window.innerHeight;
      const y = Math.min(Math.max(0, window.scrollY), Math.max(0, scrollRange));
      const delta = y - previousY;
      previousY = y;
      if (scrollRange <= 16 || y <= 12) {
        setNavHidden(false);
        movement = 0;
      } else if (delta !== 0) {
        movement = Math.sign(delta) === Math.sign(movement) ? movement + delta : delta;
        if (Math.abs(movement) >= 12) {
          setNavHidden(movement > 0);
          movement = 0;
        }
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [screen]);

  useEffect(() => {
    if (focusHeading.current) {
      heading.current?.focus({ preventScroll: true });
      focusHeading.current = false;
    }
  }, [screen, progress.phase, progress.enrolled]);

  function update(next: SavedProgress) {
    state.current = next;
    setSaved(next);
  }

  function save(next: SavedProgress) {
    update(next);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ ...next.current, previous: next.previous }));
      setWarning("");
    } catch {
      setWarning(storageWarning);
    }
  }

  function openScreen(next: Screen) {
    if (next !== screen) {
      focusHeading.current = true;
      setScreen(next);
      setSettingsMessage("");
    }
    setNavHidden(false);
    window.scrollTo(0, 0);
  }

  function act(action: Action) {
    const previous = state.current.current;
    if (!ready || progress.phase !== previous.phase) return;
    const day = calendarDay(new Date());
    setToday(day);
    const next = recordAction(previous, action, day);
    if (next === previous) return;

    focusHeading.current = action !== "check-in";
    save({ current: next, previous });

    setSkippedOn(action === "skip" ? day : "");
  }

  function undoAction() {
    const previous = state.current.previous;
    if (!previous) return;
    save({ current: previous, previous: null });
    setSkippedOn("");
    setSettingsMessage("Last action undone.");
    heading.current?.focus({ preventScroll: true });
  }

  function resetAll() {
    if (!window.confirm("Reset all progress? Your phases and daily check-ins will be cleared.")) return;
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      setWarning("This browser couldn’t reset your saved progress.");
      return;
    }
    update(initialSave);
    setSkippedOn("");
    setWarning("");
    openScreen("home");
  }

  const phase = roadmap[progress.phase];
  const complete = !phase;
  const level = Math.round((progress.phase / roadmap.length) * 100);
  const week = today ? weekOf(today) : [];
  const activeDays = week.filter((day) => day <= today && hasDailyProgress(progress.days, day)).length;
  const logged = progress.days[today] === "check-in";
  const canLog = phase && (phase.kind !== "track" || progress.enrolled);
  const finishLocked = phase?.kind === "track" && progress.enrolled && !logged;
  const disclosureLabel = phase?.kind === "track" ? "What’s in this track?"
    : phase?.kind === "search" ? "Job search plan" : "Checkpoint details";
  const actionLabel = phase?.kind === "search" ? "Started applying"
    : phase?.kind === "checkpoint" ? "Finish checkpoint"
    : phase?.kind === "finish" ? "Job Found"
    : progress.enrolled ? "Finish track" : "Enroll";
  const phaseStatus = complete ? "All phases complete" : `Phase ${progress.phase + 1} of ${roadmap.length}`;
  const storageNotice = warning && <p className="storage-warning" role="status">{warning}</p>;

  return (
    <main className={screen === "home" ? "shell shell-home" : "shell"}>
      <header className="masthead">
        <Image className="brand-mark" src="/icon-192.png" width={32} height={32} alt="" unoptimized loading="eager" />
        <h1>LOCK IN</h1>
      </header>

      {screen === "home" && (
        <section className="home-screen" aria-labelledby="screen-title">
          <div className="phase-copy">
            <p className="phase-meta">{phaseStatus}{progress.enrolled && " · In progress"}</p>
            <h2 id="screen-title" className="screen-title" tabIndex={-1} ref={heading}>{phase?.title ?? "Job Found"}</h2>
            <p>{phase?.summary ?? "You finished the roadmap and landed the role."}</p>
            {phase?.optional && <span className="optional">Optional track</span>}
          </div>

          {phase && (
            <div className="phase-actions">
              {canLog && (
                <button className={phase.kind === "finish" ? "button secondary" : "button primary"} type="button" disabled={!ready || logged} onClick={() => act("check-in")}>
                  {logged ? "Logged today" : "Worked on this today"}<Icon name={logged ? "check" : "drop"} />
                </button>
              )}
              <button
                className={canLog && phase.kind !== "finish" ? "button secondary" : "button primary"}
                type="button"
                disabled={!ready || finishLocked}
                aria-describedby={finishLocked ? "finish-track-requirement" : undefined}
                onClick={() => act(phase.kind === "track" && !progress.enrolled ? "enroll" : "advance")}
              >
                {actionLabel}<Icon name={phase.kind === "finish" ? "check" : "arrow"} />
              </button>
              {finishLocked && <p className="finish-track-requirement" id="finish-track-requirement">Log today’s work to finish this track.</p>}
              {phase.optional && (
                <button className="text-button" disabled={!ready} type="button" onClick={() => act("skip")}>Skip optional track</button>
              )}
            </div>
          )}

          {phase?.groups && (
            <details className="reference" key={phase.title}>
              <summary>{disclosureLabel}<span className="caret"><Icon name="chevron" /></span></summary>
              <div className="reference-content">
                {phase.milestone && <div className="milestone"><h3>Practical milestone</h3><p>{phase.milestone}</p></div>}
                {phase.groups.map((group) => (
                  <div key={group.title}>
                    <h3>{group.title}</h3>
                    <ul>{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
                  </div>
                ))}
              </div>
            </details>
          )}
          {storageNotice}
          <Coach {...coachMessage(progress, today, today !== "" && skippedOn === today)} />
        </section>
      )}

      {screen === "progress" && (
        <section aria-labelledby="screen-title">
          <div className="screen-header">
            <h2 id="screen-title" className="screen-title" tabIndex={-1} ref={heading}>Progress</h2>
            <span className="bottle-percent" aria-label={`${level}% of roadmap complete`}>{level}%</span>
          </div>
          <div className="bottle-stage" aria-hidden="true">
            <div className="bottle">
              <div className="bottle-cap" />
              <div className="bottle-neck" />
              <div className="bottle-body">
                <div className="bottle-water" style={{ "--level": `${level}%` } as CSSProperties} />
              </div>
            </div>
          </div>
          <div className="week">
            <div className="week-heading"><h3>This week</h3><span>{activeDays} / 7 active days</span></div>
            <ul aria-label="Activity from Monday to Sunday">
              {weekdays.map((label, index) => {
                const day = week[index];
                const marked = day <= today && hasDailyProgress(progress.days, day);
                return (
                  <li key={label} aria-current={ready && week[index] === today ? "date" : undefined}>
                    <span className={marked ? "week-drop filled" : "week-drop"}><Icon name="drop" /></span>
                    <span>{label}<span className="sr-only">{marked ? ", active" : ", no activity"}</span></span>
                  </li>
                );
              })}
            </ul>
          </div>
          {today && <MonthCalendar today={today} days={progress.days} />}
        </section>
      )}

      {screen === "roadmap" && (
        <section aria-labelledby="screen-title">
          <h2 id="screen-title" className="screen-title" tabIndex={-1} ref={heading}>Roadmap</h2>
          <ol className="roadmap">
            {roadmap.map((item, index) => {
              const status = index > progress.phase ? "Locked" : index === progress.phase
                ? progress.enrolled ? "In progress" : "Current"
                : item.optional && progress.skipped ? "Skipped" : "Complete";
              return (
                <li className="roadmap-row" data-status={status} key={item.title} aria-current={index === progress.phase ? "step" : undefined}>
                  <span className="roadmap-number">{String(index + 1).padStart(2, "0")}</span>
                  <span>{item.title}</span>
                  <span className="roadmap-status">
                    {status === "Locked" && <Icon name="lock" />}
                    {status === "Complete" && <Icon name="check" />}
                    {status}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {screen === "settings" && (
        <section aria-labelledby="screen-title">
          <h2 id="screen-title" className="screen-title" tabIndex={-1} ref={heading}>Settings</h2>
          <div className="settings-actions">
            <button className="settings-action" type="button" disabled={!ready || !saved.previous} onClick={undoAction}>
              <Icon name="undo" />Undo last action
            </button>
            <button className="settings-action destructive" type="button" disabled={!ready} onClick={resetAll}>
              <Icon name="reset" />Reset all progress
            </button>
          </div>
          <p className="settings-message" role="status">{settingsMessage}</p>
        </section>
      )}

      {screen !== "home" && storageNotice}

      <nav className="tab-bar" data-hidden={navHidden} aria-label="Main navigation">
        {screens.map((item) => (
          <button
            key={item}
            type="button"
            aria-label={item[0].toUpperCase() + item.slice(1)}
            aria-current={screen === item ? "page" : undefined}
            onClick={() => openScreen(item)}
          >
            <Icon name={item === "roadmap" ? "map" : item === "progress" ? "bottle" : item} />
          </button>
        ))}
      </nav>
    </main>
  );
}
