"use client";

import { useEffect, useState } from "react";
import Button from "st/components/Button";
import { IconPills2 } from "icons";

import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";

import { breakApartWithDesignNext } from "@/modules/dashboard/sketch/commands/break-apart/designNextBreakApart";

import {
  getSelectedBreakApartTarget,
  breakApartSelectedItems,
} from "./selectionActions";

export default function SketchBreakApartButton({
  session,
  onActionComplete,
}: {
  session: SketchSession;
  onActionComplete?: () => void;
}) {
  const [busy, setBusy] = useState(false);

  const target = getSelectedBreakApartTarget(session);

  const [checked, setChecked] = useState<{
    target: typeof target;
    parts: Awaited<ReturnType<typeof breakApartWithDesignNext>>;
  } | null>(null);

  useEffect(() => {
    if (!target) return;

    let cancelled = false;

    breakApartWithDesignNext(target)
      .then((parts) => {
        if (!cancelled) {
          setChecked({
            target,
            parts,
          });
        }
      })
      .catch(console.error);

    return () => {
      cancelled = true;
    };
  }, [target]);

  async function handlePress() {
    if (
      busy ||
      !checked ||
      !target ||
      checked.target !== target ||
      checked.parts.length < 2
    )
      return;
    setBusy(true);

    try {
      const changed = await breakApartSelectedItems(session, {
        target: checked.target,
        parts: checked.parts,
      });
      if (changed) onActionComplete?.();
    } catch (error) {
      console.error(error);

      window.alert(
        error instanceof Error ? error.message : "جداسازی اجزا ناموفق بود.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      size="lg"
      iconLeft={<IconPills2 />}
      isDisabled={
        busy ||
        !target ||
        checked?.target !== target ||
        checked.parts.length < 2
      }
      onPress={handlePress}
    >
      جدا کردن اجزا
    </Button>
  );
}
