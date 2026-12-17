"use client";
import CanvasHelp from "./workspace/canvasBottom/CanvasHelp";
import type { SketchSession } from "./application/editor/SketchSession";
import DesignPromptModal from "./ai/DesignPromptModal";
import { useModalRef } from "st/hooks/ModalRef";
import styles from "./SketchResponsiveControls.module.css";

import {
  IconAltArrowDown,
  IconAltArrowUp,
  IconArrowLeft,
  IconDownload,
  IconFocusStar,
  IconFolderOpen,
  IconImport,
  IconRulerCrossPen,
  IconUpload,
} from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { useEffect, useId, useRef, useState } from "react";

const SketchHeader = ({
  session,
  canClearPage,
  onClearPage,
  onExport,
  onDownload,
  onOpenSvg,
  onImportSvg,
  onPageSetup,
  isDownloading = false,
  documentName,
  onRename,
  opportunityTitle,
  canExport,
  isCompleting = false,
}: {
  session: SketchSession;
  canClearPage: boolean;
  onClearPage: () => void;
  onExport: () => void;
  onDownload: () => void;
  onOpenSvg: () => void;
  onImportSvg: () => void;
  onPageSetup: () => void;
  isDownloading?: boolean;
  documentName: string;
  onRename: (name: string) => void;
  opportunityTitle?: string | null;
  canExport: boolean;
  isCompleting?: boolean;
}) => {
  const router = useRouter();
  const [headerOpen, setHeaderOpen] = useState(false);
  const headerPanelId = useId();
  const [editingName, setEditingName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const isEditingName = editingName !== null;
  useEffect(() => {
    if (isEditingName) inputRef.current?.select();
  }, [isEditingName]);
  const commitName = () => {
    if (editingName === null) return;
    const next = editingName.trim();
    setEditingName(null);
    if (next && next !== documentName) onRename(next);
  };
  const promptRef = useModalRef();
  return (
    <div
      className={`${styles.header} bg-surface-subtle items-center justify-between`}
    >
      <div
        className={`${styles.brand} gap-8x text-font-brand dark:bg-surface-subtle flex w-fit shrink-0 flex-row items-center`}
      >
        <IconRulerCrossPen width={24} height={24} color="" />
        <h6 className="heading-5">استودیو طراحی تابلویار</h6>
        <CanvasHelp />
        {/* <Button
          variant="outlined"
          size="md"
          aria-label="دستیار طراحی"
          onPress={() => promptRef.current.open()}
          iconRight={<IconFocusStar width={20} height={20} />}
        >
          <span className="hidden 2xl:inline">دستیار طراحی</span>
        </Button> */}
        <DesignPromptModal session={session} ref={promptRef} />
        <Button
          className={`${styles.headerToggle} shadow-sm`}
          color="ghost"
          variant="outlined"
          size="md"
          aria-label={headerOpen ? "جمع کردن هدر" : "باز کردن هدر"}
          aria-expanded={headerOpen}
          aria-controls={`${headerPanelId} ${headerPanelId}-actions`}
          onPress={() => setHeaderOpen((open) => !open)}
        >
          {headerOpen ? (
            <IconAltArrowUp width={20} height={20} />
          ) : (
            <IconAltArrowDown width={20} height={20} />
          )}
        </Button>
      </div>
      <div
        id={headerPanelId}
        className={styles.headerPanel}
        data-open={headerOpen}
      >
        <div
          className={`${styles.document} gap-8x dark:bg-surface-subtle flex flex-row  items-center`}
        >
          {opportunityTitle ? (
            <p className="bg-surface-default p-8x rounded-8r border-border-subtle body-base text-font-neutral border">
              طرح تابلو - {opportunityTitle}
            </p>
          ) : editingName === null ? (
            <p
              className="bg-surface-default p-8x rounded-8r border-border-subtle body-base text-font-neutral cursor-text border"
              title="برای تغییر نام کلیک کنید"
              role="button"
              tabIndex={0}
              onClick={() => setEditingName(documentName)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setEditingName(documentName);
                }
              }}
            >
              {documentName}
            </p>
          ) : (
            <input
              ref={inputRef}
              aria-label="نام طرح"
              className="bg-surface-default p-8x rounded-8r border-border-subtle body-base text-font-neutral border outline-none"
              value={editingName}
              maxLength={120}
              onChange={(event) => setEditingName(event.target.value)}
              onBlur={commitName}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.key === "Enter") commitName();
                if (event.key === "Escape") setEditingName(null);
              }}
            />
          )}
        </div>
      </div>
      <div
        className={`${styles.headerActions} gap-8x flex w-full min-w-0 flex-row items-center `}
      >
        <div
          id={`${headerPanelId}-actions`}
          className={styles.secondaryHeaderActions}
          data-open={headerOpen}
        >
          <Button
            size="lg"
            color="ghost"
            variant="outlined"
            className="shadow-sm"
            onPress={onPageSetup}
          >
            ابعاد زمینه
          </Button>
          <Button
            size="lg"
            color="ghost"
            variant="outlined"
            className="shadow-sm"
            onPress={onImportSvg}
            iconLeft={
              <IconUpload width={20} height={20} className="shrink-0" />
            }
          >
            import
          </Button>
          <Button
            size="lg"
            color="ghost"
            variant="outlined"
            className="shadow-sm"
            onPress={onDownload}
            isDisabled={!canExport || isDownloading}
            iconLeft={<IconDownload width={20} height={20} />}
          >
            {isDownloading ? "در حال خروجی…" : "Export"}
          </Button>
          <Button
            size="lg"
            color="ghost"
            variant="outlined"
            className="shadow-sm"
            onPress={onOpenSvg}
            iconLeft={
              <IconFolderOpen width={20} height={20} className="shrink-0" />
            }
          >
            open{" "}
          </Button>
          <Button
            size="lg"
            color="error"
            className={`${styles.clearAction} shrink-0`}
            isDisabled={!canClearPage}
            onPress={onClearPage}
          >
            پاکسازی صفحه
          </Button>
        </div>
        <Button
          color="ghost"
          variant="outlined"
          size="lg"
          className={`${styles.dashboard} px-16x shadow-sm`}
          iconLeft={<IconArrowLeft className="shrink-0" />}
          onClick={() => router.push("/dashboard")}
        >
          داشبورد تابلویار
        </Button>
        <Button
          size="lg"
          iconLeft={
            <IconDownload width={24} height={24} className="shrink-0" />
          }
          className={`${styles.headerExport} shrink-0`}
          isDisabled={!canExport || isCompleting}
          onPress={onExport}
        >
          {isCompleting ? (
            "در حال ارسال طرح…"
          ) : (
            <>
              <span className={styles.desktopStatus}>اتمام طراحی</span>
              <span className={styles.mobileStatus}>اتمام طراحی</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default SketchHeader;
