"use client";

import MonthHeader from "@/app/ui/shifts/calendar/MonthHeader";
import CalendarGrid from "@/app/ui/shifts/calendar/CalendarGrid";
import { ShiftWithJob } from "@/app/lib/types";
import { Job } from "@/app/generated/prisma/browser";
import JobLegend from "@/app/ui/shifts/JobLegend";
import SelectedDayPanel from "@/app/ui/shifts/selectedDayPanel/SelectedDayPanel";
import { useSearchParams } from "next/navigation";
import { formatDateInput, formatLocalDate } from "@/app/lib/dateUtils";
import { HolidayPeriod } from "@/app/generated/prisma/browser";
import { isDateInHoliday } from "@/app/lib/calendarUtils";

export default function CalendarView({
  shifts,
  jobs,
  year,
  month,
  holidayPeriods,
}: {
  shifts: ShiftWithJob[];
  jobs: Job[];
  year: number;
  month: number;
  holidayPeriods: HolidayPeriod[];
}) {
  const params = useSearchParams();
  const selectedDate = new Date(year, month, Number(params.get("selected")));
  const day = formatLocalDate(selectedDate);
  const panelShifts = shifts.filter(
    (shift) => formatDateInput(shift.start) === day,
  );

  const holidayPeriod = holidayPeriods.find((holiday) =>
    isDateInHoliday(selectedDate, holiday),
  );

  return (
    <>
      <div className="border border-gray-100 shadow-md rounded-lg px-1 bg-white">
        <MonthHeader year={year} month={month} />
        <CalendarGrid
          shifts={shifts}
          year={year}
          month={month}
          selectedDate={selectedDate}
          holidayPeriods={holidayPeriods}
        />
      </div>
      <JobLegend jobs={jobs} />
      <SelectedDayPanel
        key={day}
        date={selectedDate}
        shifts={panelShifts}
        jobs={jobs}
        holidayPeriod={holidayPeriod}
      />
    </>
  );
}
