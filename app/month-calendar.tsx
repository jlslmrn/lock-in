import { useRef, useState } from "react";
import type { TouchEvent } from "react";
import { hasDailyProgress, weekdays, weekOf } from "./progress";
import type { Progress } from "./progress";

const months = [
  { key: "2026-12", name: "December", year: 2026, length: 31 },
  { key: "2027-01", name: "January", year: 2027, length: 31 },
  { key: "2027-02", name: "February", year: 2027, length: 28 },
] as const;
const lastMonthIndex = months.length - 1;
const rows = [0, 1, 2, 3, 4];

export function MonthCalendar({ today, days }: { today: string; days: Progress["days"] }) {
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const currentMonth = today.slice(0, 7);
  const defaultMonth = currentMonth >= months[lastMonthIndex].key ? lastMonthIndex
    : currentMonth >= months[1].key ? 1 : 0;
  const monthIndex = selectedMonth ?? defaultMonth;
  const month = months[monthIndex];
  const firstOfMonth = `${month.key}-01`;
  const leadingDays = weekOf(firstOfMonth).indexOf(firstOfMonth);
  const firstLoggedDay = Object.keys(days).filter((day) => hasDailyProgress(days, day)).sort()[0];

  function moveMonth(direction: -1 | 1) {
    setSelectedMonth((selected) => Math.max(0, Math.min(lastMonthIndex, (selected ?? defaultMonth) + direction)));
  }

  function startSwipe(event: TouchEvent<HTMLTableElement>) {
    const touch = event.touches[0];
    swipeStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
  }

  function finishSwipe(event: TouchEvent<HTMLTableElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || event.touches.length > 0 || event.changedTouches.length !== 1) return;

    const touch = event.changedTouches[0];
    const horizontal = touch.clientX - start.x;
    const vertical = touch.clientY - start.y;
    if (Math.abs(horizontal) >= 48 && Math.abs(horizontal) > 1.25 * Math.abs(vertical)) {
      moveMonth(horizontal < 0 ? 1 : -1);
    }
  }

  return (
    <section className="month-calendar" aria-label="Monthly progress">
      <div className="month-heading">
        <button className="month-control" type="button" aria-label="Previous month" disabled={monthIndex === 0} onClick={() => moveMonth(-1)}>
          <span aria-hidden="true">‹</span>
        </button>
        <h3 id="progress-month" aria-live="polite" aria-atomic="true">{month.name} {month.year}</h3>
        <button className="month-control" type="button" aria-label="Next month" disabled={monthIndex === lastMonthIndex} onClick={() => moveMonth(1)}>
          <span aria-hidden="true">›</span>
        </button>
      </div>
      <table
        className="month-grid"
        aria-labelledby="progress-month"
        onTouchStart={startSwipe}
        onTouchEnd={finishSwipe}
        onTouchCancel={() => { swipeStart.current = null; }}
      >
        <thead>
          <tr>{weekdays.map((label) => <th key={label} scope="col">{label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row} aria-hidden={row * weekdays.length - leadingDays >= month.length || undefined}>
              {weekdays.map((label, column) => {
                const number = row * weekdays.length + column + 1 - leadingDays;
                if (number < 1 || number > month.length) return <td key={label} />;

                const date = `${month.key}-${String(number).padStart(2, "0")}`;
                const activity = date <= today && hasDailyProgress(days, date);
                const status = activity ? "active"
                  : firstLoggedDay && date > firstLoggedDay && date < today ? "missed" : "neutral";
                const description = activity ? (days[date] === "check-in" ? "check-in logged" : "milestone logged")
                  : status === "missed" ? "no progress" : date > today ? "upcoming" : "no progress recorded";
                return (
                  <td key={label}>
                    <time className="month-day" data-status={status} dateTime={date} title={description} aria-current={date === today ? "date" : undefined}>
                      <span aria-hidden="true">{number}</span>
                      <span className="sr-only">{month.name} {number}, {month.year}, {description}</span>
                    </time>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="month-legend" aria-label="Calendar legend">
        <li><span className="month-marker" data-status="active" aria-hidden="true" /> Progress</li>
        <li><span className="month-marker" data-status="missed" aria-hidden="true" /> No progress</li>
      </ul>
    </section>
  );
}
