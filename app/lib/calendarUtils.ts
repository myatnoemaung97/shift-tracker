import { holidays } from "@/app/lib/holidays";
import type { ShiftWithJob } from "@/app/lib/types";
import { weekDays } from "@/app/lib/weekDays";
import type { HolidayPeriod } from "@/app/generated/prisma/browser";
import { formatDateInput, formatLocalDate } from "@/app/lib/dateUtils";
import { calculateWorkedMinutes } from "@/app/lib/shiftUtils";

export function cellIndexToDate(
  cellIndex: number,
  year: number,
  month: number,
) {
  const firstDay = new Date(year, month, 1);
  return new Date(year, month, 1 - firstDay.getDay() + cellIndex);
}

export function dateToHoliday(date: Date): string | undefined {
  return holidays[formatLocalDate(date) as keyof typeof holidays];
}

export function dateToWeekday(date: Date) {
  return weekDays[date.getDay()];
}

export function dateToString(time: Date) {
  return time.toLocaleTimeString("ja-JP", {
    timeZone: "Asia/Tokyo",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

export function findLimitExceedingWeeks(
  calendarStartDate: Date,
  calendarEndDate: Date,
  shifts: ShiftWithJob[],
): Set<string> {
  const exceededDates = new Set<string>();
  const minutesByDay = new Map<string, number>();

  for (const shift of shifts) {
    const key = formatDateInput(shift.start);
    minutesByDay.set(
      key,
      (minutesByDay.get(key) ?? 0) + calculateWorkedMinutes(shift),
    );
  }

  // Include every seven-day window that touches the visible calendar.
  const first = formatLocalDate(calendarStartDate);
  const last = formatLocalDate(calendarEndDate);
  const start = new Date(calendarStartDate);
  start.setDate(start.getDate() - 6);

  while (start <= calendarEndDate) {
    const day = new Date(start);
    const week: string[] = [];
    let minutes = 0;
    for (let i = 0; i < 7; i++) {
      const key = formatLocalDate(day);
      week.push(key);
      minutes += minutesByDay.get(key) ?? 0;
      day.setDate(day.getDate() + 1);
    }

    if (minutes > 28 * 60) {
      for (const key of week) {
        if (key >= first && key <= last) exceededDates.add(key);
      }
    }
    start.setDate(start.getDate() + 1);
  }

  return exceededDates;
}

export function isDateInHoliday(date: Date, holiday: HolidayPeriod) {
  const day = formatLocalDate(date);
  return (
    day >= formatDateInput(holiday.startDate) &&
    day <= formatDateInput(holiday.endDate)
  );
}
