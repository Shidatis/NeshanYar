import { useSyncExternalStore } from "react";

const subscribe = (query: string, onChange: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

const getSnapshot = (query: string) => window.matchMedia(query).matches;

const getServerSnapshot = () => false;

export const useMediaQuery = (query: string): boolean => {
  return useSyncExternalStore(
    (onChange) => subscribe(query, onChange),
    () => getSnapshot(query),
    getServerSnapshot,
  );
};
