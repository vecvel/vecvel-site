"use client";

import { HiChevronLeft, HiChevronRight } from "react-icons/hi2";

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
}

export function TablePagination({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50],
}: TablePaginationProps) {
  if (totalItems === 0) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push("...");
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3 px-4 text-sm border-t border-border">
      <div className="flex flex-wrap items-center gap-3 text-muted-foreground text-xs sm:text-sm">
        <span>
          Showing{" "}
          <span className="font-semibold text-foreground">{startItem}</span> to{" "}
          <span className="font-semibold text-foreground">{endItem}</span> of{" "}
          <span className="font-semibold text-foreground">{totalItems}</span>{" "}
          entries
        </span>

        {onPageSizeChange && (
          <div className="flex items-center gap-1.5 ml-2 border-l border-border pl-3">
            <span>Per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                onPageSizeChange(Number(e.target.value));
                onPageChange(1);
              }}
              className="pl-2 pr-6 py-1 border border-input rounded bg-card text-foreground text-xs font-medium focus:outline-none focus:ring-0 focus:border-input cursor-pointer"
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center space-x-1">
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="inline-flex items-center justify-center p-1.5 rounded border border-input bg-card text-foreground hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Previous page"
          >
            <HiChevronLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center space-x-1">
            {getPageNumbers().map((p, idx) =>
              typeof p === "number" ? (
                <button
                  type="button"
                  key={idx}
                  onClick={() => onPageChange(p)}
                  className={`min-w-8 h-8 px-2 rounded text-xs font-semibold transition-colors ${
                    currentPage === p
                      ? "bg-primary text-primary-foreground font-bold shadow-xs"
                      : "border border-input bg-card hover:bg-accent text-foreground"
                  }`}
                >
                  {p}
                </button>
              ) : (
                <span
                  key={idx}
                  className="px-1 text-muted-foreground text-xs select-none"
                >
                  ...
                </span>
              ),
            )}
          </div>

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="inline-flex items-center justify-center p-1.5 rounded border border-input bg-card text-foreground hover:bg-accent disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Next page"
          >
            <HiChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
