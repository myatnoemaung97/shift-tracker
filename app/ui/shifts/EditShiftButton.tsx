"use client";

import type { Job } from "@/app/generated/prisma/browser";
import type { ShiftWithJob } from "@/app/lib/types";
import { updateShift } from "@/app/lib/actions/shifts";
import ShiftForm from "@/app/ui/shifts/ShiftForm";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";

import { formatDateInput } from "@/app/lib/dateUtils";
import { dateToString } from "@/app/lib/calendarUtils";

export default function EditShiftButton({
  jobs,
  shift,
}: {
  jobs: Job[];
  shift: ShiftWithJob;
}) {
  const day = formatDateInput(shift.start);
  const [year, month, date] = day.split("-").map(Number);
  const action = updateShift.bind(null, shift.id, day);

  return (
    <ShiftForm
      jobs={jobs}
      date={new Date(year, month - 1, date)}
      mode="edit"
      action={action}
      initialValues={{
        jobId: shift.jobId,
        start: dateToString(shift.start),
        end: dateToString(shift.end),
        restMinutes: shift.restMinutes.toString(),
      }}
      trigger={
        <Button variant="ghost" className="w-full justify-start px-2 text-xs">
          <Pencil className="size-3" />
          編集
        </Button>
      }
    />
  );
}
