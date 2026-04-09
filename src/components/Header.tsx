"use client";

import { Coffee, User, LogOut } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import type { User as AuthUser } from "@/hooks/useAuth";

interface HeaderProps {
  dataSource?: "loading" | "google" | "mock";
  user: AuthUser | null;
  onProfileClick: () => void;
  onLogout: () => void;
}

export default function Header({ dataSource, user, onProfileClick, onLogout }: HeaderProps) {
  const [showMenu, setShowMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu on outside click
  useEffect(() => {
    if (!showMenu) return;
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setShowMenu(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [showMenu]);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 px-4 py-2 flex items-center justify-between pointer-events-none"
      style={{
        background:
          "linear-gradient(180deg, #FFF9F3 0%, rgba(255,249,243,0.95) 60%, transparent 100%)",
      }}
      id="main-header"
    >
      {/* Logo */}
      <div className="flex items-center gap-2 pointer-events-auto">
        <Coffee size={24} className="text-coffee-600" />
        <span className="font-[family-name:var(--font-grotesk)] text-2xl font-extrabold bg-gradient-to-br from-coffee-800 to-coffee-500 bg-clip-text text-transparent tracking-tight">
          Ngups!
        </span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2 pointer-events-auto">
        {/* Data source badge */}
        {dataSource && dataSource !== "loading" && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[0.6rem] font-semibold bg-white/70 backdrop-blur-sm border border-coffee-200 text-coffee-500">
            {dataSource === "google" ? (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                Google Maps
              </>
            ) : (
              <>
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Data Lokal
              </>
            )}
          </div>
        )}

        {/* Profile */}
        <div className="relative" ref={menuRef}>
          {user ? (
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm cursor-pointer transition-transform hover:scale-105 active:scale-95"
              style={{ background: "linear-gradient(135deg, #8B5E3C, #6B4226)" }}
              title={user.name}
              id="btn-profile"
            >
              {user.avatar}
            </button>
          ) : (
            <button
              onClick={onProfileClick}
              className="w-9 h-9 rounded-full flex items-center justify-center bg-white/70 backdrop-blur-sm border border-coffee-200 text-coffee-500 hover:bg-coffee-50 hover:border-coffee-300 cursor-pointer transition-all"
              title="Masuk"
              id="btn-login"
            >
              <User size={18} />
            </button>
          )}

          {/* Dropdown menu */}
          {showMenu && user && (
            <div className="absolute right-0 top-11 w-52 bg-white rounded-xl border border-coffee-200 shadow-[0_8px_30px_rgba(0,0,0,0.1)] overflow-hidden animate-fade-in z-[60]">
              <div className="px-4 py-3 border-b border-coffee-100">
                <p className="text-sm font-semibold text-coffee-900 truncate">{user.name}</p>
                <p className="text-[0.65rem] text-coffee-400 truncate">{user.email}</p>
              </div>
              <button
                onClick={() => {
                  setShowMenu(false);
                  onLogout();
                }}
                className="w-full flex items-center gap-2 px-4 py-3 text-sm text-red-500 hover:bg-red-50 cursor-pointer transition-colors"
              >
                <LogOut size={15} />
                Keluar
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
