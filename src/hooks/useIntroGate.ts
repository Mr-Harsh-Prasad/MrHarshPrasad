"use client";

import { useSyncExternalStore } from "react";

export const INTRO_KEY = "hp-intro-v2";
export const INTRO_EVENT = "hp:intro:done";

declare global {
  interface Window {
    __introSkipped?: boolean;
  }
}

function getSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  if (window.__introSkipped) return true;
  if (document.documentElement.dataset.introDone === "1") return true;
  try {
    if (sessionStorage.getItem(INTRO_KEY) === "1") return true;
  } catch {
    /* storage unavailable */
  }
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  return false;
}

function subscribe(callback: () => void) {
  window.addEventListener(INTRO_EVENT, callback);
  return () => window.removeEventListener(INTRO_EVENT, callback);
}

/** True once the opening sequence has finished, been skipped, or isn't needed. */
export function useIntroGate() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
