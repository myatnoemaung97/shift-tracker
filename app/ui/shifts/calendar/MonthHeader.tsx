"use client";

import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { useRouter } from "next/navigation";

import { formatLocalDate, shiftsPath, todayInJapan } from "@/app/lib/dateUtils";

export default function MonthHeader({
  year,
  month,
}: {
  year: number;
  month: number;
}) {
  const router = useRouter();

  function handleMonthChange(direction: "left" | "right") {
    const date = new Date(year, month + (direction === "right" ? 1 : -1), 1);
    router.replace(shiftsPath(formatLocalDate(date)));
  }

  function handleTodayButtonClick() {
    router.replace(shiftsPath(formatLocalDate(todayInJapan())));
  }

  return (
    <div className="py-2 px-1 flex justify-between items-center">
      <button
        type="button"
        aria-label="前月"
        onClick={() => handleMonthChange("left")}
        className="size-8 md:size-10 border border-gray-200 shadow-xs rounded-md flex items-center justify-center cursor-pointer"
      >
        <FaChevronLeft className="size-3 md:size-4" />
      </button>
      <div className="flex items-center gap-2">
        <span className="text-md md:text-lg font-semibold">
          {year}年 {month + 1}月
        </span>
        <button
          onClick={() => handleTodayButtonClick()}
          className="border border-gray-500 text-sm px-2 py-1 rounded-md bg-white hover:bg-gray-100 transition-colors"
        >
          今日
        </button>
      </div>

      <button
        type="button"
        aria-label="翌月"
        onClick={() => handleMonthChange("right")}
        className="size-8 md:size-10  border border-gray-200 shadow-xs rounded-md flex items-center justify-center cursor-pointer"
      >
        <FaChevronRight className="size-3 md:size-4" />
      </button>
    </div>
  );
}
