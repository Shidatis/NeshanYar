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
  IconFolderOpen,
  IconRulerCrossPen,
  IconStarsMinimalistic,
  IconUpload,
} from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";
import { useId, useState, useImperativeHandle, type Ref } from "react";

export type HeaderCommand = "assistant" | "help" | "download";

const SketchHeader = ({
  commandRef,
  session,
  canClearPage,
  onClearPage,
  onExport,
  onDownload,
  onOpenSvg,
  onImportSvg,
  onPageSetup,
  isDownloading = false,
  opportunityTitle,
  canExport,
  isCompleting = false,
  readOnly = false,
}: {
  commandRef?: Ref<(action: HeaderCommand) => void>;
  session: SketchSession;
  canClearPage: boolean;
  onClearPage: () => void;
  onExport: () => void;
  onDownload: () => void;
  onOpenSvg: () => void;
  onImportSvg: () => void;
  onPageSetup: () => void;
  isDownloading?: boolean;
  opportunityTitle?: string | null;
  canExport: boolean;
  isCompleting?: boolean;
  readOnly?: boolean;
}) => {
  const router = useRouter();
  const [headerOpen, setHeaderOpen] = useState(false);
  const headerPanelId = useId();
  const promptRef = useModalRef();
  const [helpOpen, setHelpOpen] = useState(false);
  useImperativeHandle(commandRef, () => (action: HeaderCommand) => {
    if (action === "assistant") promptRef.current.open();
    if (action === "help") setHelpOpen(true);
    if (action === "download" && canExport && !isDownloading && !isCompleting) onDownload();
  });
  return (
    <div
      className={`${styles.header} bg-surface-subtle items-center justify-between`}
    >
      <div
        className={`${styles.brand} gap-8x text-font-brand dark:bg-surface-subtle flex w-fit shrink-0 flex-row items-center`}
      >
        <IconRulerCrossPen width={24} height={24} color="" />
        <h6 className="heading-5">استودیو طراحی تابلویار</h6>
        <CanvasHelp isOpen={helpOpen} onOpenChange={setHelpOpen} />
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
        {opportunityTitle && (
          <div
            className={`${styles.document} gap-8x dark:bg-surface-subtle flex flex-row items-center`}
          >
            <p className="bg-surface-default p-8x rounded-8r border-border-subtle body-base text-font-neutral border">
              طرح تابلو - {opportunityTitle}
            </p>
          </div>
        )}
      </div>
      <div
        className={`${styles.headerActions} gap-8x flex w-full min-w-0 flex-row items-center `}
      >
        <Button
          className={styles.assistantAction}
          color="accent"
          size="md"
          aria-label="دستیار طراحی"
          onPress={() => promptRef.current.open()}
          iconLeft={<IconStarsMinimalistic width={20} height={20} />}
        >
          دستیار هوش مصنوعی(آزمایشی)
        </Button>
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
            planLocked={readOnly}
            planFeature="design"
          >
            ابعاد زمینه
          </Button>
          <Button
            size="lg"
            color="ghost"
            variant="outlined"
            className="shadow-sm"
            onPress={onImportSvg}
            planLocked={readOnly}
            planFeature="design"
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
            planLocked={readOnly}
            planFeature="design"
            isDisabled={!readOnly && (!canExport || isDownloading)}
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
            planLocked={readOnly}
            planFeature="design"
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
            planLocked={readOnly}
            planFeature="design"
            isDisabled={!readOnly && !canClearPage}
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
          className={`${styles.headerExport} shrink-0`}
          planLocked={readOnly}
          planFeature="design"
          isDisabled={!readOnly && (!canExport || isCompleting)}
          onPress={onExport}
        >
          {isCompleting ? (
            "در حال ارسال طرح…"
          ) : (
            <>
              <span className={styles.desktopStatus}>انتقال به قیمت‌گذاری</span>
              <span className={styles.mobileStatus}>انتقال به قیمت‌گذاری</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
};

export default SketchHeader;
