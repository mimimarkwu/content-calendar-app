"use client";

// Phase 2 mock authentication. Persists locally so the app runs without a backend.
// The method shapes mirror @supabase/auth-helpers so Phase 3 can swap the bodies
// for real Supabase calls without touching the UI.

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { useEffect, useState } from "react";

export interface Session {
  email: string;
  name: string;
  provider: "password" | "google";
}

interface StoredUser {
  email: string;
  password: string;
  name: string;
}

export interface AuthResult {
  error?: string;
}

interface AuthState {
  session: Session | null;
  users: StoredUser[];
  signUp: (p: { email: string; password: string; name: string }) => AuthResult;
  signInWithPassword: (p: { email: string; password: string }) => AuthResult;
  signInWithOAuth: (provider: "google") => AuthResult;
  resetPasswordForEmail: (email: string) => AuthResult;
  signOut: () => void;
}

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

// Built-in demo account so the app can be tried without signing up.
export const DEMO_CREDENTIALS = { username: "admin", password: "admin" };

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      session: null,
      users: [],

      signUp: ({ email, password, name }) => {
        email = email.trim().toLowerCase();
        if (!name.trim()) return { error: "Please enter your name." };
        if (!emailOk(email)) return { error: "Enter a valid email address." };
        if (password.length < 6) return { error: "Password must be at least 6 characters." };
        if (get().users.some((u) => u.email === email)) {
          return { error: "An account with this email already exists." };
        }
        const user: StoredUser = { email, password, name: name.trim() };
        set((s) => ({
          users: [...s.users, user],
          session: { email, name: user.name, provider: "password" },
        }));
        return {};
      },

      signInWithPassword: ({ email, password }) => {
        email = email.trim().toLowerCase();
        // Built-in demo account (always available).
        if (email === DEMO_CREDENTIALS.username && password === DEMO_CREDENTIALS.password) {
          set({ session: { email: "admin", name: "Admin", provider: "password" } });
          return {};
        }
        const user = get().users.find((u) => u.email === email);
        if (!user || user.password !== password) {
          return { error: "Invalid email or password." };
        }
        set({ session: { email, name: user.name, provider: "password" } });
        return {};
      },

      signInWithOAuth: () => {
        // Mock Google sign-in: provisions/uses a demo account instantly.
        const email = "you@gmail.com";
        const name = "Google User";
        set((s) => ({
          users: s.users.some((u) => u.email === email)
            ? s.users
            : [...s.users, { email, password: "", name }],
          session: { email, name, provider: "google" },
        }));
        return {};
      },

      resetPasswordForEmail: (email) => {
        if (!emailOk(email)) return { error: "Enter a valid email address." };
        // Mock: always succeed without revealing whether the account exists.
        return {};
      },

      signOut: () => set({ session: null }),
    }),
    {
      name: "cc-auth-v1",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

/** Render-gate for auth state (avoids SSR/first-paint flash). */
export function useAuthHydrated(): boolean {
  const [h, setH] = useState(false);
  useEffect(() => setH(true), []);
  return h;
}

/** Only allow internal, single-slash redirect targets (open-redirect guard). */
export function safeNext(next: string | null | undefined): string {
  if (!next) return "/";
  if (!next.startsWith("/") || next.startsWith("//")) return "/";
  return next;
}
