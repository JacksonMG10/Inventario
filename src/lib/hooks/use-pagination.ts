"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";

export function usePagination() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const rawPage = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const currentPage = Number.isFinite(rawPage) && rawPage >= 1 ? rawPage : 1;

  const handlePageChange = (newPage: number) => {
    const safePage = Number.isFinite(newPage)
      ? Math.max(1, Math.trunc(newPage))
      : 1;
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(safePage));
    router.push(`${pathname}?${params.toString()}`);
  };

  return { currentPage, handlePageChange };
}
