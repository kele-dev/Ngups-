"use client";

import { useState, useCallback, useEffect } from "react";
import { PONTIANAK_CENTER } from "@/lib/utils";

export function useLocation() {
  const [location, setLocation] = useState<[number, number] | null>(null);
  const [status, setStatus] = useState<"idle" | "requesting" | "granted" | "denied">("idle");
  const [showToast, setShowToast] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!location) setShowToast(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [location]);

  const requestLocation = useCallback(() => {
    setStatus("requesting");
    setShowToast(false);

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation([pos.coords.latitude, pos.coords.longitude]);
          setStatus("granted");
        },
        () => {
          setStatus("denied");
          setLocation(PONTIANAK_CENTER);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setStatus("denied");
      setLocation(PONTIANAK_CENTER);
    }
  }, []);

  const dismissToast = useCallback(() => setShowToast(false), []);

  return { location, status, showToast, requestLocation, dismissToast };
}
