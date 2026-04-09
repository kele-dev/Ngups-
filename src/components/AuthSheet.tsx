"use client";

import { useState } from "react";
import { X, LogIn, User, Mail, Coffee } from "lucide-react";

interface AuthSheetProps {
  isOpen: boolean;
  message: string;
  onLogin: (name: string, email: string) => void;
  onClose: () => void;
}

export default function AuthSheet({ isOpen, message, onLogin, onClose }: AuthSheetProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!name.trim()) {
      setError("Nama wajib diisi");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Email tidak valid");
      return;
    }
    setError("");
    onLogin(name, email);
    setName("");
    setEmail("");
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-[80] bg-black/40" onClick={onClose} />

      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-[90] bg-white rounded-t-3xl shadow-[0_-8px_40px_rgba(0,0,0,0.15)] animate-slide-up md:max-w-[440px] md:mx-auto">
        {/* Handle */}
        <div className="flex justify-center py-2">
          <div className="w-10 h-1 bg-coffee-300 rounded-full" />
        </div>

        <div className="px-6 pb-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                style={{ background: "linear-gradient(135deg, #8B5E3C, #6B4226)" }}
              >
                <Coffee size={20} />
              </div>
              <div>
                <h2 className="font-[family-name:var(--font-grotesk)] text-lg font-bold text-coffee-900">
                  Gabung Komunitas
                </h2>
                <p className="text-xs text-coffee-500">Ngups! Community</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-coffee-50 text-coffee-400 cursor-pointer transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          {/* Message */}
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-amber-50 border border-amber-200 mb-5 mt-3">
            <LogIn size={16} className="text-amber-600 shrink-0" />
            <p className="text-xs text-amber-800">{message}</p>
          </div>

          {/* Google Login Placeholder (for Supabase later) */}
          <button
            disabled
            className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border-2 border-coffee-200 text-sm font-semibold text-coffee-400 mb-3 cursor-not-allowed opacity-50"
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Login dengan Google (Segera Hadir)
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-coffee-200" />
            <span className="text-xs text-coffee-400">atau masuk cepat</span>
            <div className="flex-1 h-px bg-coffee-200" />
          </div>

          {/* Quick Login Form */}
          <div className="space-y-3 mb-4">
            <div>
              <div className="flex items-center gap-2 px-3 py-3 bg-coffee-50 border border-coffee-200 rounded-xl focus-within:border-coffee-400 transition-colors">
                <User size={16} className="text-coffee-400 shrink-0" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama kamu"
                  className="flex-1 text-sm bg-transparent text-coffee-800 placeholder:text-coffee-400 outline-none"
                  maxLength={50}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 px-3 py-3 bg-coffee-50 border border-coffee-200 rounded-xl focus-within:border-coffee-400 transition-colors">
                <Mail size={16} className="text-coffee-400 shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email kamu"
                  className="flex-1 text-sm bg-transparent text-coffee-800 placeholder:text-coffee-400 outline-none"
                  maxLength={100}
                  onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                />
              </div>
            </div>
          </div>

          {error && (
            <p className="text-xs text-red-500 mb-3 px-1">{error}</p>
          )}

          <button
            onClick={handleSubmit}
            className="w-full py-3.5 text-sm font-bold text-white rounded-xl shadow-[0_4px_16px_rgba(139,94,60,0.3)] hover:shadow-[0_6px_20px_rgba(139,94,60,0.4)] active:scale-[0.97] transition-all cursor-pointer"
            style={{ background: "linear-gradient(135deg, #8B5E3C, #6B4226)" }}
          >
            Masuk & Lanjutkan ☕
          </button>

          <p className="text-[0.6rem] text-coffee-400 text-center mt-3">
            Dengan masuk, kamu setuju membantu komunitas pecinta kopi 🤎
          </p>
        </div>
      </div>
    </>
  );
}
