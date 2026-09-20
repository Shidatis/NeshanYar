import { useEffect, useCallback } from "react";

export function useKeyboard(
  key: string | string[],
  callback: (event: KeyboardEvent) => void,
): void {
  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      const keys = Array.isArray(key) ? key : [key];

      if (keys.some((k) => k.toLowerCase() === event.key.toLowerCase())) {
        callback(event);
      }
    },
    [key, callback],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);
}
