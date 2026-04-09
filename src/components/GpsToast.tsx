"use client";

import { MapPin } from "lucide-react";

interface GpsToastProps {
  show: boolean;
  onAllow: () => void;
  onDismiss: () => void;
}

export default function GpsToast({ show, onAllow, onDismiss }: GpsToastProps) {
  return (
    <div
      className={`fixed top-[65px] left-1/2 z-[500] flex items-center gap-3 px-5 py-3 glass rounded-2xl max-w-[calc(100vw-32px)] transition-transform duration-500 ${
        show ? "-translate-x-1/2 translate-y-0" : "-translate-x-1/2 -translate-y-[120%]"
      }`}
      style={{ transitionTimingFunction: "cubic-bezier(0.34, 1.56, 0.64, 1)" }}
      id="gps-toast"
    >
      <MapPin size={20} className="text-accent-blue shrink-0" />
      <span className="text-sm text-coffee-700">
        Aktifkan lokasi untuk menemukan tempat ngopi terdekat
      </span>
      <button
        onClick={onAllow}
        className="px-4 py-1.5 text-xs font-semibold rounded-full text-white whitespace-nowrap transition-all cursor-pointer hover:shadow-[0_4px_12px_rgba(37,99,235,0.3)]"
        style={{ background: "linear-gradient(135deg, #2563EB, #3B82F6)" }}
        id="gps-allow-btn"
      >
        Izinkan
      </button>
      <button
        onClick={onDismiss}
        className="text-xs text-coffee-400 px-2 py-1 cursor-pointer hover:text-coffee-700 transition-colors"
        id="gps-dismiss-btn"
      >
        Nanti
      </button>
    </div>
  );
}
