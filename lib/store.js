"use client";

import { useSyncExternalStore } from "react";

// Two settings, kept on <html> and remembered between visits.
const DEFAULTS = { theme: "light", sound: "on" };
const listeners = new Set();

export const store = {
  get: (key) => document.documentElement.dataset[key] || DEFAULTS[key],
  set(key, value) {
    document.documentElement.dataset[key] = value;
    try {
      localStorage.setItem(key, value);
    } catch {}
    listeners.forEach((fn) => fn());
  },
};

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useSetting = (key) =>
  useSyncExternalStore(subscribe, () => store.get(key), () => DEFAULTS[key]);
