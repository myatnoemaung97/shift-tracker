"use server";

import { getUser } from "@/app/lib/actions/auth";
import { revalidatePath } from "next/cache";
import { japanTime, shiftsPath } from "@/app/lib/dateUtils";
import { CreateShift } from "@/app/lib/zod/schemas";
import { ShiftState } from "@/app/lib/types";
import { prisma } from "@/app/lib/prisma";
import { redirectAndRevalidate } from "@/app/lib/helpers";
import { cookies } from "next/headers";

export async function createShift(
  date: string,
  _prevState: ShiftState | undefined,
  formData: FormData,
) {
  const user = await getUser();
  const validatedFields = CreateShift.safeParse({
    date,
    jobId: formData.get("jobId"),
    start: formData.get("start"),
    end: formData.get("end"),
    restMinutes: formData.get("restMinutes"),
  });

  if (!validatedFields.success) {
    return {
      message: "シフトを作成できませんでした。入力内容を確認してください。",
      errors: validatedFields.error.flatten().fieldErrors,
      values: {
        jobId: formData.get("jobId")?.toString() ?? "",
        start: formData.get("start")?.toString() ?? "",
        end: formData.get("end")?.toString() ?? "",
        restMinutes: formData.get("restMinutes")?.toString() ?? "",
      },
    };
  }

  const { jobId, start, end, restMinutes } = validatedFields.data;

  const startDate = japanTime(date, start);
  const endDate = japanTime(date, end);

  try {
    await prisma.shift.create({
      data: {
        job: { connect: { id: jobId, userId: user.id, archivedAt: null } },
        start: startDate,
        end: endDate,
        restMinutes,
      },
    });
  } catch {
    return {
      message: "シフトを作成できませんでした。",
      errors: {},
      values: {
        jobId,
        start,
        end,
        restMinutes: restMinutes.toString(),
      },
    };
  }

  (await cookies()).set("toast", "シフトを作成しました。", { maxAge: 3 });
  redirectAndRevalidate(shiftsPath(date));
}

export async function updateShift(
  id: string,
  date: string,
  _prevState: ShiftState | undefined,
  formData: FormData,
) {
  const user = await getUser();
  const validatedFields = CreateShift.safeParse({
    date,
    jobId: formData.get("jobId"),
    start: formData.get("start"),
    end: formData.get("end"),
    restMinutes: formData.get("restMinutes"),
  });

  if (!validatedFields.success) {
    return {
      message: "シフトを更新できませんでした。入力内容を確認してください。",
      errors: validatedFields.error.flatten().fieldErrors,
      values: {
        jobId: formData.get("jobId")?.toString() ?? "",
        start: formData.get("start")?.toString() ?? "",
        end: formData.get("end")?.toString() ?? "",
        restMinutes: formData.get("restMinutes")?.toString() ?? "",
      },
    };
  }

  const { jobId, start, end, restMinutes } = validatedFields.data;

  const startDate = japanTime(date, start);
  const endDate = japanTime(date, end);

  try {
    await prisma.shift.update({
      where: { id, job: { userId: user.id } },
      data: {
        job: { connect: { id: jobId, userId: user.id } },
        start: startDate,
        end: endDate,
        restMinutes,
      },
    });
  } catch {
    return {
      message: "シフトを更新できませんでした。",
      errors: {},
      values: {
        jobId,
        start,
        end,
        restMinutes: restMinutes.toString(),
      },
    };
  }

  (await cookies()).set("toast", "シフトを更新しました。", { maxAge: 3 });
  redirectAndRevalidate(shiftsPath(date));
}

export async function deleteShift(id: string) {
  const user = await getUser();
  if (typeof id !== "string" || !id) return;

  const result = await prisma.shift.deleteMany({
    where: { id, job: { userId: user.id } },
  });

  if (!result.count) return;

  (await cookies()).set("toast", "シフトを削除しました。", { maxAge: 3 });
  revalidatePath("/shifts");
}
