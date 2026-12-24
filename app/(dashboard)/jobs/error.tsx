"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex h-full flex-col items-center justify-center h-screen">
      <h2 className="text-center">勤務先情報を読み込めませんでした。</h2>
      <button
        className="mt-4 rounded-md bg-indigo-500 px-4 py-2 text-sm text-white transition-colors hover:bg-indigo-400"
        onClick={reset}
      >
        再試行
      </button>
    </div>
  );
}
