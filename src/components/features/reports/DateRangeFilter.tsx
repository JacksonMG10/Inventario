"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";

function toInputDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function DateRangeFilter() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const now = new Date();
  const defaultStart = toInputDateString(
    new Date(now.getFullYear(), now.getMonth(), 1)
  );
  const defaultEnd = toInputDateString(now);

  const [start, setStart] = useState(searchParams.get("start") || defaultStart);
  const [end, setEnd] = useState(searchParams.get("end") || defaultEnd);

  const handleApply = () => {
    router.push(`?start=${start}&end=${end}`);
  };

  return (
    <div className="flex items-end gap-4 bg-white p-4 rounded-md shadow-sm mb-4">
      <div className="flex flex-col gap-1">
        <label className="text-sm font-semibold text-gray-600">Desde</label>
        <input
          type="date"
          value={start}
          onChange={(e) => setStart(e.target.value)}
          className="border rounded-md p-2 text-sm"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-sm font-semibold text-gray-600">Hasta</label>
        <input
          type="date"
          value={end}
          onChange={(e) => setEnd(e.target.value)}
          className="border rounded-md p-2 text-sm"
        />
      </div>
      <Button onClick={handleApply} className="h-10">
        Aplicar filtro
      </Button>
    </div>
  );
}
