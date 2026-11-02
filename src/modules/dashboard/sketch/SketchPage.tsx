"use client";

import { useEffect } from "react";
import SketchToolbar from "@/modules/dashboard/sketch/SketchToolbar";
import SketchWorkspace from "@/modules/dashboard/sketch/workspace/SketchWorkspace";
import { useState } from "react";
import { createSketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import {
  SKETCH_SCHEMA_VERSION,
  type SketchDocument,
} from "@/modules/dashboard/sketch/domain/documents";
import { rectangleDefinition } from "@/modules/dashboard/sketch/items/rectangle/definition";

const initialDocument: SketchDocument = {
  id: "sketch-document-1",
  schemaVersion: SKETCH_SCHEMA_VERSION,
  name: "سند جدید",
  page: {
    width: 800,
    height: 600,
  },
  displayUnit: "mm",
  items: [
    rectangleDefinition.create({
      id: "rectangle-A",
      center: { x: 250, y: 300 },
    }),
    rectangleDefinition.create({
      id: "rectangle-B",
      center: { x: 550, y: 300 },
    }),
  ],
  customFonts: [],
};

const SketchPage = () => {
  const [session] = useState(() => createSketchSession(initialDocument));
  useEffect(() => {
    return () => session.dispose();
  }, [session]);
  return (
    <div className="flex h-full min-h-0 w-full flex-col overflow-hidden">
      {/* نوار ابزار اصلی */}
      <div className="min-w-0 shrink-0 overflow-x-auto">
        <SketchToolbar />
      </div>
      <p className="bg-surface-subtle border-border-default text-font-default py-8x px-16x caption-md border">
        مقادیر نسبت به مرکز صفحه محاسبه می‌شوند. برای اندازه‌گیری تولیدی، ابعاد
        نهایی را در خروجی بررسی کنید.
      </p>
      {/* محیط اصلی طراحی */}
      <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
        <SketchWorkspace session={session} />
      </div>
    </div>
  );
};

export default SketchPage;
