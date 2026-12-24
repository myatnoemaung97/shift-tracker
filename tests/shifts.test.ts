import assert from "node:assert/strict";
import test from "node:test";
import { dateToString, findLimitExceedingWeeks } from "@/app/lib/calendarUtils";
import { formatDateInput, japanTime } from "@/app/lib/dateUtils";
import {
  calculateWorkedMinutes,
  calculateShiftEarnings,
  calculateShiftTotals,
} from "@/app/lib/shiftUtils";
import type { ShiftWithJob } from "@/app/lib/types";
import { CreateShift } from "@/app/lib/zod/schemas";

function shift(
  day: string,
  start: string,
  end: string,
  restMinutes = 0,
): ShiftWithJob {
  const createdAt = japanTime(day, start);
  return {
    id: "shift",
    jobId: "job",
    start: createdAt,
    end: japanTime(day, end),
    restMinutes,
    createdAt,
    updatedAt: createdAt,
    job: {
      id: "job",
      name: "Cafe",
      userId: "user",
      color: "red",
      hourlyWage: 1300,
      defaultStart: null,
      defaultEnd: null,
      defaultRestMinutes: null,
      archivedAt: null,
      createdAt,
      updatedAt: createdAt,
    },
  };
}

test("working time excludes breaks and pay uses the job's rate", () => {
  const day = shift("2026-07-01", "09:00", "17:00", 60);
  const evening = shift("2026-07-01", "18:00", "19:30");
  evening.job.hourlyWage = 1500;
  assert.equal(calculateWorkedMinutes(day), 420);
  assert.equal(calculateShiftEarnings(day), 9100);
  assert.deepEqual(calculateShiftTotals([day, evening]), {
    totalMinutes: 510,
    totalEarnings: 11350,
  });
});

test("rejects zero working time, fractional breaks and invalid dates", () => {
  const input = {
    date: "2026-07-01",
    jobId: "job",
    start: "09:00",
    end: "10:00",
    restMinutes: "59",
  };
  assert.ok(CreateShift.safeParse(input).success);
  for (const restMinutes of ["60", "61", "-1", "0.5"]) {
    assert.equal(
      CreateShift.safeParse({ ...input, restMinutes }).success,
      false,
    );
  }
  assert.equal(
    CreateShift.safeParse({ ...input, end: "09:00" }).success,
    false,
  );
  assert.equal(
    CreateShift.safeParse({ ...input, date: "2026-02-29" }).success,
    false,
  );
});

test("midnight in Japan stays on the intended calendar day", () => {
  const midnight = japanTime("2027-01-01", "00:00");
  assert.equal(midnight.toISOString(), "2026-12-31T15:00:00.000Z");
  assert.equal(formatDateInput(midnight), "2027-01-01");
  assert.equal(dateToString(midnight), "00:00");
});

test("exactly 28 hours after breaks is allowed, one more minute flags all seven days", () => {
  const shifts = [
    shift("2026-12-29", "09:00", "17:00", 60),
    shift("2026-12-30", "09:00", "16:00"),
    shift("2027-01-01", "09:00", "16:00"),
    shift("2027-01-04", "00:00", "07:00"),
  ];
  const first = new Date(2026, 11, 28);
  const last = new Date(2027, 0, 5);
  assert.equal(findLimitExceedingWeeks(first, last, shifts).size, 0);
  shifts.push(shift("2027-01-04", "08:00", "08:01"));
  assert.deepEqual(
    [...findLimitExceedingWeeks(first, last, shifts)],
    [
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
      "2027-01-04",
    ],
  );
});

test("the first and last visible cells include shifts six days outside the grid", () => {
  const shifts = [
    shift("2026-06-22", "09:00", "17:00"),
    shift("2026-06-23", "09:00", "17:00"),
    shift("2026-06-24", "09:00", "17:00"),
    shift("2026-06-28", "09:00", "14:00"),
    shift("2026-08-08", "09:00", "14:00"),
    shift("2026-08-12", "09:00", "17:00"),
    shift("2026-08-13", "09:00", "17:00"),
    shift("2026-08-14", "09:00", "17:00"),
  ];
  const dates = findLimitExceedingWeeks(
    new Date(2026, 5, 28),
    new Date(2026, 7, 8),
    shifts,
  );
  assert.deepEqual([...dates], ["2026-06-28", "2026-08-08"]);
});

test("shifts on day one and day eight cannot share a seven-day window", () => {
  const shifts = [
    shift("2026-07-01", "09:00", "17:00"),
    shift("2026-07-02", "09:00", "17:00"),
    shift("2026-07-03", "09:00", "17:00"),
    shift("2026-07-08", "09:00", "17:00"),
  ];
  assert.equal(
    findLimitExceedingWeeks(new Date(2026, 6, 1), new Date(2026, 6, 8), shifts)
      .size,
    0,
  );
});
