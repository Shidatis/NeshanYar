"use client";

import Button from "st/components/Button";
import type { TableContext } from "./types";
import styles from "./table.module.css";

export default function RteTableQuickActions({
  context,
  onAppend,
}: {
  context: TableContext;
  onAppend: (kind: "row" | "column") => void;
}) {
  return (
    <>
      {context.showRowQuick && (
        <div
          className={styles.quick}
          style={{
            top: context.bottom,
            left: context.left + context.width / 2,
          }}
          title="افزودن سطر به انتهای جدول"
        >
          <Button
            size="sm"
            aria-label="افزودن سطر به انتهای جدول"
            onPress={() => onAppend("row")}
          >
            +
          </Button>
        </div>
      )}
      {context.showColumnQuick && (
        <div
          className={styles.quick}
          style={{ top: (context.top + context.bottom) / 2, left: context.end }}
          title="افزودن ستون به انتهای جدول"
        >
          <Button
            size="sm"
            aria-label="افزودن ستون به انتهای جدول"
            onPress={() => onAppend("column")}
          >
            +
          </Button>
        </div>
      )}
    </>
  );
}
