import { readSetting, saveSetting } from "../lib/storage";
import { useSyncExternalStore } from "react";

const key = "smartbox.interval";
const defaults = 10000;
export const choices = [5000, 10000, 30000, 60000, 0];

function readInterval() {
  const raw = readSetting(key);
  return raw !== null && choices.includes(Number(raw)) ? Number(raw) : defaults;
}
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener(key, update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener(key, update);
  };
}
export function updateInterval(ms: number) {
  saveSetting(key, String(ms));
  window.dispatchEvent(new Event(key));
}
export function useIntervalSetting() {
  return useSyncExternalStore(subscribe, readInterval, () => defaults);
}
