"use client";

import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SearchBar({ value, onChange }: SearchBarProps) {
  return (
    <div className="fixed top-[52px] left-4 right-4 z-50 max-w-lg mx-auto" id="search-container">
      <div className="glass flex items-center gap-2 px-4 py-2.5 rounded-2xl transition-all focus-within:border-coffee-400 focus-within:shadow-[0_0_20px_rgba(139,94,60,0.1)]">
        <Search size={18} className="text-coffee-400 shrink-0" />
        <input
          type="text"
          placeholder="Cari warung kopi, cafe, atau tempat..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 bg-transparent border-none outline-none text-sm text-coffee-900 placeholder:text-coffee-400"
          id="search-input"
        />
        {value && (
          <button
            onClick={() => onChange("")}
            className="text-coffee-400 hover:text-coffee-800 transition-colors"
            id="search-clear"
          >
            <X size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
