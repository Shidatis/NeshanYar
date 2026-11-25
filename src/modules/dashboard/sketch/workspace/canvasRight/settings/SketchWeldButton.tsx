"use client";

import { useState } from "react";

import Button from "st/components/Button";

import { IconLinkRoundAngle } from "icons";

import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";

import { canWeldSelectedItems, weldSelectedItems } from "./selectionActions";

type Props = {
  session: SketchSession;
};

export default function SketchWeldButton({ session }: Props) {
  const [busy, setBusy] = useState(false);

  async function handleWeld() {
    if (busy) return;

    setBusy(true);

    try {
      await weldSelectedItems(session);
    } catch (error) {
      console.error(error);

      window.alert(
        error instanceof Error ? error.message : "عملیات Weld ناموفق بود.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      size="lg"
      iconLeft={
        <IconLinkRoundAngle width={24} height={24} viewBox="0 0 24 24" />
      }
      isDisabled={busy || !canWeldSelectedItems(session)}
      onPress={handleWeld}
    >
      جوش دادن
    </Button>
  );
}
