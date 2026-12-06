"use client";

import { useState } from "react";

import Button from "st/components/Button";
import { IconPulse } from "icons";

import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";

import {
  canConvertSelectedOutline,
  convertSelectedOutline,
} from "./selectionActions";

export default function SketchConvertOutlineButton({
  session,
  onActionComplete,
}: {
  session: SketchSession;
  onActionComplete?: () => void;
}) {
  const [busy, setBusy] = useState(false);

  async function handleConvert() {
    if (busy) return;

    setBusy(true);

    try {
      const converted = await convertSelectedOutline(session);

      if (converted) {
        onActionComplete?.();
      } else {
        console.info("حاشیه قابل تبدیل پیدا نشد.");
      }
    } catch (error) {
      console.error(error);

      window.alert(
        error instanceof Error ? error.message : "تبدیل حاشیه ناموفق بود.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      variant="outlined"
      size="lg"
      iconLeft={<IconPulse />}
      className="col-span-2"
      isDisabled={busy || !canConvertSelectedOutline(session)}
      onPress={handleConvert}
    >
      تبدیل حاشیه به شکل
    </Button>
  );
}
