"use client";

import { HiMagnifyingGlass, HiXMark } from "react-icons/hi2";

interface TableSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function TableSearchBar({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
}: TableSearchBarProps) {
  return (
    <div className={`relative flex items-center w-full ${className}`}>
      <HiMagnifyingGlass className="absolute left-3 h-4 w-4 text-muted-foreground pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-2 text-sm border border-input rounded bg-card text-foreground focus:outline-none focus:ring-0 focus:border-input transition-all placeholder:text-muted-foreground/70 shadow-xs"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-2.5 p-0.5 text-muted-foreground hover:text-foreground rounded-full hover:bg-accent transition-colors"
          title="Clear search"
        >
          <HiXMark className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
