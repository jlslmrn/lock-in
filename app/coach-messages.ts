import { hasDailyProgress, missedDays } from "./progress";
import type { Progress } from "./progress";
import { roadmap } from "./roadmap";

export const coachPoses = ["approves", "disappointed"] as const;
export type CoachMessage = { line: string; pose: (typeof coachPoses)[number] };

const approves = [
  "Damn right, bro.",
  "That's my fucking guy.",
  "Good shit. Keep going.",
  "Talk your shit.",
  "That's more like it.",
  "You fucking showed up.",
  "Keep that shit up.",
  "You handled that.",
  "Locked the fuck in.",
  "That's fucking discipline.",
  "Hell yeah, motherfucker.",
  "You earned that shit.",
  "Fucking beautiful.",
  "Now we're talking.",
  "Look at you, man.",
  "Proud of your ass.",
  "Two damn thumbs up.",
  "Shit, you did it.",
  "Another fucking win.",
  "Run that shit back.",
];

const disappointed = [
  "Bro, what the fuck?",
  "Seriously, motherfucker?",
  "Weak-ass effort.",
  "Get your shit together.",
  "Fucking disappointing.",
  "Where's your damn discipline?",
  "Big talk. Zero action.",
  "Do fucking better.",
  "That shit won't fly.",
  "Fuck your excuses.",
  "What a fucking waste.",
  "Stop bullshitting yourself.",
  "That's some lazy shit.",
  "Get a fucking rep in.",
  "Wake the fuck up.",
  "This ain't it, bro.",
  "Where the fuck were you?",
  "Quit fucking around.",
  "You damn well know better.",
  "Fix that shit today.",
];

export function coachMessage(progress: Progress, today: string, skippedToday: boolean): CoachMessage {
  const phase = roadmap[progress.phase];
  if (!phase) return { line: "You landed the damn job, bro. Take the win.", pose: "approves" };

  if (hasDailyProgress(progress.days, today) || skippedToday) {
    const checkIns = Object.values(progress.days).filter((day) => day === "check-in").length;
    const actions = progress.phase + checkIns;
    return { line: approves[Math.max(0, actions - 1) % approves.length], pose: "approves" };
  }

  const missed = missedDays(progress, today);
  if (missed) {
    return { line: disappointed[(missed - 1) % disappointed.length], pose: "disappointed" };
  }

  if (phase.kind === "track" && !progress.enrolled) {
    return { line: "Bro, get your ass enrolled. One tap and we’re in.", pose: "approves" };
  }
  if (phase.kind === "finish") {
    return { line: "Bro, check your replies and follow up. That job won’t chase you.", pose: "approves" };
  }
  return { line: `Come on, bro. Time to ${phase.nextRep}.`, pose: "approves" };
}
