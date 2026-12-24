"use client";

import clsx from "clsx";
import CalendarCell from "@/app/ui/shifts/calendar/CalendarCell";
import {
  cellIndexToDate,
  findLimitExceedingWeeks,
  isDateInHoliday,
} from "@/app/lib/calendarUtils";
import { formatDateInput, formatLocalDate } from "@/app/lib/dateUtils";
import { ShiftWithJob } from "@/app/lib/types";
import { weekDays } from "@/app/lib/weekDays";
import { HolidayPeriod } from "@/app/generated/prisma/browser";

export default function CalendarGrid({
  shifts,
  year,
  month,
  selectedDate,
  holidayPeriods,
}: {
  shifts: ShiftWithJob[];
  year: number;
  month: number;
  selectedDate: Date;
  holidayPeriods: HolidayPeriod[];
}) {
  const shiftsByDate = new Map<string, ShiftWithJob[]>();

  for (const shift of shifts) {
    const key = formatDateInput(shift.start);

    if (!shiftsByDate.has(key)) {
      shiftsByDate.set(key, []);
    }

    shiftsByDate.get(key)!.push(shift);
  }

  const cells = Array.from({ length: 42 }, (_, i) => {
    const date = cellIndexToDate(i, year, month);

    return {
      index: i,
      date,
      shifts: shiftsByDate.get(formatLocalDate(date)) ?? [],
      holiday: holidayPeriods.find((holiday) => isDateInHoliday(date, holiday)),
    };
  });

  const exceededDates = findLimitExceedingWeeks(
    cells[0].date,
    cells[41].date,
    shifts,
  );

  return (
    <>
      <div className="grid grid-cols-7 gap-2 border-b border-gray-200">
        {weekDays.map((day, index) => (
          <div
            className={clsx(
              "font-bold text-end me-1 text-[10px] md:text-[16px]",
              {
                "text-red-500": index === 0 || index === 6,
              },
            )}
            key={day}
          >
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 mt-1 divide-x divide-y divide-gray-700">
        {cells.map(({ index, date, shifts, holiday }) => (
          <CalendarCell
            key={index}
            date={date}
            year={year}
            month={month}
            isSelected={selectedDate.getTime() === date.getTime()}
            shifts={shifts}
            isWeeklyLimitExceeded={exceededDates.has(formatLocalDate(date))}
            holidayPeriod={holiday}
          />
        ))}
      </div>
    </>
  );
}
