"use client";

import { useState, useCallback, useEffect, useRef } from "react";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string; // Generated from name initials
  role: "user" | "merchant";
  joinedAt: number;
}

const AUTH_KEY = "ngups-auth-user";

function generateAvatar(name: string): string {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return initials || "?";
}

function generateId(): string {
  return `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [showAuthSheet, setShowAuthSheet] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState("");
  const pendingActionRef = useRef<(() => void) | null>(null);

  // Load from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(AUTH_KEY);
      if (saved) setUser(JSON.parse(saved));
    } catch { /* noop */ }
  }, []);

  // Login
  const login = useCallback((name: string, email: string) => {
    const newUser: User = {
      id: generateId(),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      avatar: generateAvatar(name),
      role: "user",
      joinedAt: Date.now(),
    };
    setUser(newUser);
    localStorage.setItem(AUTH_KEY, JSON.stringify(newUser));
    setShowAuthSheet(false);

    // Execute pending action
    if (pendingActionRef.current) {
      const action = pendingActionRef.current;
      pendingActionRef.current = null;
      // Small delay to let UI update
      setTimeout(action, 300);
    }
  }, []);

  // Logout
  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(AUTH_KEY);
  }, []);

  // Require auth — show sheet if not logged in, queue the action
  const requireAuth = useCallback(
    (message: string, action: () => void): boolean => {
      if (user) {
        action();
        return true;
      }
      setAuthPromptMessage(message);
      pendingActionRef.current = action;
      setShowAuthSheet(true);
      return false;
    },
    [user]
  );

  // Open auth sheet manually (e.g., from profile icon)
  const openAuthSheet = useCallback((message?: string) => {
    setAuthPromptMessage(message || "Masuk ke Ngups!");
    pendingActionRef.current = null;
    setShowAuthSheet(true);
  }, []);

  const closeAuthSheet = useCallback(() => {
    setShowAuthSheet(false);
    pendingActionRef.current = null;
  }, []);

  return {
    user,
    isLoggedIn: !!user,
    showAuthSheet,
    authPromptMessage,
    login,
    logout,
    requireAuth,
    openAuthSheet,
    closeAuthSheet,
  };
}
