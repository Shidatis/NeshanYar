"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { isPaletteHotkey } from "./paletteHotkey";
import { useCommandPaletteStore } from "./useCommandPaletteStore";

// Heavy UI (queries, modal, lists) loads only after the first open.
const CommandPalette = dynamic(() => import("./CommandPalette"), {
  ssr: false,
});

/** Eager, tiny part: the shortcut listener plus the lazy palette once it has been opened. */
const CommandPaletteHost = () => {
  const hasOpened = useCommandPaletteStore((state) => state.hasOpened);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isPaletteHotkey(event)) return;
      event.preventDefault();
      useCommandPaletteStore.getState().toggle();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Stays mounted after the first open; it reads isOpen from the store when it arrives.
  return hasOpened ? <CommandPalette /> : null;
};

export default CommandPaletteHost;
