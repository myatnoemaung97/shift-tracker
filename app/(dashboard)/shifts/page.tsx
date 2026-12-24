import { redirect } from "next/navigation";
import { prisma } from "@/app/lib/prisma";
import CalendarView from "@/app/ui/shifts/calendar/CalendarView";
import { getUser } from "@/app/lib/actions/auth";
import { cellIndexToDate } from "@/app/lib/calendarUtils";
import {
  formatLocalDate,
  japanTime,
  shiftsPath,
  todayInJapan,
} from "@/app/lib/dateUtils";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; month?: string; selected?: string }>;
}) {
  const user = await getUser();
  const params = await searchParams;
  const year = Number(params.year);
  const month = Number(params.month) - 1;
  const selected = Number(params.selected);

  if (
    !Number.isInteger(year) ||
    // Leave room for adjacent dates in the four-digit calendar.
    year <= 1000 ||
    year >= 9999 ||
    !Number.isInteger(month) ||
    month < 0 ||
    month > 11
  ) {
    redirect(shiftsPath(formatLocalDate(todayInJapan())));
  }
  if (
    !Number.isInteger(selected) ||
    selected < 1 ||
    selected > new Date(year, month + 1, 0).getDate()
  ) {
    redirect(shiftsPath(formatLocalDate(new Date(year, month, 1))));
  }

  // Six days on either side of the 42 cells cover all rolling weeks.
  const shifts = await prisma.shift.findMany({
    where: {
      job: { userId: user.id },
      start: {
        gte: japanTime(
          formatLocalDate(cellIndexToDate(-6, year, month)),
          "00:00",
        ),
        lt: japanTime(
          formatLocalDate(cellIndexToDate(48, year, month)),
          "00:00",
        ),
      },
    },
    include: { job: true },
    orderBy: { start: "asc" },
  });

  const holidayPeriods = await prisma.holidayPeriod.findMany({
    where: { userId: user.id },
  });
  const jobs = await prisma.job.findMany({
    where: { userId: user.id },
  });

  return (
    <CalendarView
      shifts={shifts}
      jobs={jobs}
      year={year}
      month={month}
      holidayPeriods={holidayPeriods}
    />
  );
}
