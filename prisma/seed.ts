import type { Prisma } from "@/app/generated/prisma/client";
import { japanTime } from "../app/lib/dateUtils";
import { prisma } from "@/app/lib/prisma";

async function main() {
  const userId = process.env.SEED_USER_ID;
  const url = new URL(process.env.DATABASE_URL ?? "about:blank");
  if (
    process.env.NODE_ENV === "production" ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    url.searchParams.has("host") ||
    !userId
  ) {
    throw new Error(
      "Use a local development database and set SEED_USER_ID to an empty demo account.",
    );
  }

  await prisma.$transaction(
    async (tx) => {
      const user = await tx.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          _count: { select: { jobs: true, holidayPeriods: true } },
        },
      });
      if (!user || user._count.jobs || user._count.holidayPeriods) {
        throw new Error(
          "The demo account must exist and have no jobs or vacations.",
        );
      }

      await createDemoData(tx, user.id);
    },
    { isolationLevel: "Serializable" },
  );
  console.log("✅ Seed completed");
}

async function createDemoData(tx: Prisma.TransactionClient, userId: string) {
  const lawson = await tx.job.create({
    data: {
      name: "Lawson",
      color: "red",
      hourlyWage: 1300,
      defaultStart: "09:00",
      defaultEnd: "17:00",
      defaultRestMinutes: 60,
      userId,
    },
  });

  const hotel = await tx.job.create({
    data: {
      name: "Hotel",
      color: "blue",
      hourlyWage: 1500,
      defaultStart: "10:00",
      defaultEnd: "18:00",
      defaultRestMinutes: 30,
      userId,
    },
  });

  const restaurant = await tx.job.create({
    data: {
      name: "Restaurant",
      color: "green",
      hourlyWage: 1200,
      defaultStart: "11:00",
      defaultEnd: "19:00",
      defaultRestMinutes: 45,
      userId,
    },
  });

  await tx.job.create({
    data: {
      name: "FamilyMart",
      color: "yellow",
      hourlyWage: 1150,
      defaultStart: "08:00",
      defaultEnd: "16:00",
      defaultRestMinutes: 60,
      archivedAt: japanTime("2026-03-15", "00:00"), // March 15, 2026
      userId,
    },
  });

  const cafe = await tx.job.create({
    data: {
      name: "Cafe",
      color: "purple",
      hourlyWage: 1250,
      defaultStart: "07:30",
      defaultEnd: "15:30",
      defaultRestMinutes: 45,
      archivedAt: japanTime("2026-05-10", "00:00"), // May 10, 2026
      userId,
    },
  });

  await tx.job.create({
    data: {
      name: "English Tutor",
      color: "orange",
      hourlyWage: 1800,
      defaultStart: "18:00",
      defaultEnd: "20:00",
      defaultRestMinutes: 0,
      archivedAt: japanTime("2026-01-20", "00:00"), // January 20, 2026
      userId,
    },
  });

  await tx.shift.createMany({
    data: [
      // =========================
      // Week 1 (Normal)
      // =========================
      {
        start: japanTime("2026-07-01", "09:00"),
        end: japanTime("2026-07-01", "17:00"),
        restMinutes: 60,
        jobId: lawson.id,
      },
      {
        start: japanTime("2026-07-03", "17:00"),
        end: japanTime("2026-07-03", "22:00"),
        restMinutes: 15,
        jobId: restaurant.id,
      },

      // =========================
      // Rolling week exceeding 28 hours
      // July 6 - July 12
      // Total = 33 hours
      // =========================
      {
        start: japanTime("2026-07-06", "09:00"),
        end: japanTime("2026-07-06", "17:00"),
        restMinutes: 60, // 7h
        jobId: lawson.id,
      },
      {
        start: japanTime("2026-07-07", "10:00"),
        end: japanTime("2026-07-07", "18:00"),
        restMinutes: 60, // 7h
        jobId: hotel.id,
      },
      {
        start: japanTime("2026-07-09", "17:00"),
        end: japanTime("2026-07-09", "22:00"),
        restMinutes: 0, // 5h
        jobId: restaurant.id,
      },
      {
        start: japanTime("2026-07-10", "09:00"),
        end: japanTime("2026-07-10", "17:00"),
        restMinutes: 60, // 7h
        jobId: hotel.id,
      },
      {
        start: japanTime("2026-07-12", "09:00"),
        end: japanTime("2026-07-12", "16:00"),
        restMinutes: 0, // 7h
        jobId: cafe.id,
      },

      // =========================
      // Normal week
      // =========================
      {
        start: japanTime("2026-07-15", "10:00"),
        end: japanTime("2026-07-15", "16:00"),
        restMinutes: 30, // 5.5h
        jobId: hotel.id,
      },

      // =========================
      // Daily limit exceeded
      // July 18
      // Working = 9.5h
      // =========================
      {
        start: japanTime("2026-07-18", "09:00"),
        end: japanTime("2026-07-18", "19:00"),
        restMinutes: 30,
        jobId: lawson.id,
      },

      // =========================
      // Rest of month (Normal)
      // =========================
      {
        start: japanTime("2026-07-21", "17:00"),
        end: japanTime("2026-07-21", "22:00"),
        restMinutes: 15,
        jobId: restaurant.id,
      },
      {
        start: japanTime("2026-07-23", "10:00"),
        end: japanTime("2026-07-23", "18:00"),
        restMinutes: 60,
        jobId: hotel.id,
      },
      {
        start: japanTime("2026-07-25", "09:00"),
        end: japanTime("2026-07-25", "17:00"),
        restMinutes: 60,
        jobId: lawson.id,
      },
      {
        start: japanTime("2026-07-28", "17:00"),
        end: japanTime("2026-07-28", "22:00"),
        restMinutes: 15,
        jobId: restaurant.id,
      },
      {
        start: japanTime("2026-07-30", "10:00"),
        end: japanTime("2026-07-30", "18:00"),
        restMinutes: 60,
        jobId: hotel.id,
      },
    ],
  });

  await tx.holidayPeriod.createMany({
    data: {
      name: "夏休み",
      startDate: japanTime("2026-07-21", "00:00"), // July 21, 2026
      endDate: japanTime("2026-08-31", "00:00"), // August 31, 2026
      userId,
    },
  });
}

main()
  .catch(() => {
    console.error(
      "Seed failed. Check the local database and empty SEED_USER_ID account.",
    );
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
