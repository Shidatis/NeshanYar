"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import dynamic from "next/dynamic";
const JoditEditor = dynamic(() => import("jodit-react"), { ssr: false });
import { createPortal } from "react-dom";
import { MODE_SOURCE, MODE_WYSIWYG } from "jodit/esm/core/constants.js";
import { Config } from "jodit/esm/config.js";
import type { Config as ConfigType } from "jodit/esm/config";

import "./RichTextEditor.module.css";
import {
  DEFAULT_RTE_CONFIG,
  JODIT_FA_I18N,
  JODIT_PREVIEW_ICON_SVG,
  resolveRteFontList,
} from "st/constants/RTE";
import { BLOG_ARTICLE_CONTENT_CLASSNAME } from "st/constants/blogArticleContent";
import Button from "st/components/Button";
import type { RestType } from "st/components/Form/FileUpload/FileUploadProvider";
import { ResponsiveModal, ConfirmationModal } from "st/components/Modal";
import ModalHeader from "@/components/modals/ModalHeader";
import { useTheme } from "st/hooks/useTheme";
import { isDarkTheme } from "st/constants/theme";
import { cn } from "st/utils/utils";
import Spinner from "st/components/Spinner";
import RteImageUploadButton from "./RteImageUploadButton";
import { normalizeEditorValue } from "./normalizeEditorValue";
import { useRteTable } from "./Table/useRteTable";
import RteTableModal from "./Table/RteTableModal";
import RteTableToolbar from "./Table/RteTableToolbar";
import RteTableQuickActions from "./Table/RteTableQuickActions";
import { replaceTableControl } from "./Table/table.utils";

export interface EditorStyles {
  container?: React.CSSProperties;
  wrapper?: React.CSSProperties;
  toolbar?: React.CSSProperties;
  editor?: React.CSSProperties;
  buttonSize?: "small" | "middle" | "large";
  theme?: "default" | "dark";
  fontFamily?: string;
  fontSize?: string;
  primaryColor?: string;
  borderColor?: string;
  errorColor?: string;
  height?: number;
  previewWidth?: number | string;
  previewHeight?: number | string;
}

export interface RichTextEditorProps<T extends FieldValues> {
  name: FieldPath<T>;
  control: Control<T>;
  styles?: Partial<EditorStyles>;
  /** Merged into Jodit config; keep a stable reference (e.g. useMemo) to avoid editor remounts. */
  customConfig?: Partial<ConfigType>;
  className?: string;
  /** پوشه آپلود تصویر — همان restTypeی FileUploadProvider */
  uploadRestType?: RestType;
}

/** Default `{}` in function params is a new object every render — that remounts Jodit (focus loss). */
const EMPTY_STYLES: Partial<EditorStyles> = Object.freeze({});
const EMPTY_CUSTOM_CONFIG: Partial<ConfigType> = Object.freeze({});

function RichTextEditor<T extends FieldValues>({
  name,
  control,
  styles,
  customConfig,
  className = "",
  uploadRestType = "blog",
}: RichTextEditorProps<T>) {
  const resolvedStyles = styles ?? EMPTY_STYLES;
  const resolvedCustomConfig = customConfig ?? EMPTY_CUSTOM_CONFIG;
  const appTheme = useTheme();

  const [isClient, setIsClient] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const {
    editor: tableEditor,
    editorRef: editorInstanceRef,
    bindEditor,
    context: tableContext,
    overlayRef,
    toolbarRef,
    modalRef,
    deleteRef,
    openTable,
    finishInsertion,
    run,
    append,
    onMenuChange,
    requestDelete,
    confirmDelete,
    onDeleteOpenChange,
    escape,
  } = useRteTable();
  const [previewHosts, setPreviewHosts] = useState<HTMLElement[]>([]);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const imageUploadTriggerRef = useRef<HTMLButtonElement>(null);
  const {
    field: { onChange, value, ref, onBlur },
    fieldState: { error },
  } = useController({ name, control });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsClient(true);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  const insertUploadedImage = useCallback(
    (url: string) => {
      const editor = editorInstanceRef.current;

      if (!editor || editor.isInDestruct) return;

      editor.s.focus();
      editor.s.restore();
      editor.s.insertImage(url, null, 300);
      editor.synchronizeValues();
    },
    [editorInstanceRef],
  );

  const openImageUpload = useCallback(() => {
    const editor = editorInstanceRef.current;
    const trigger = imageUploadTriggerRef.current;
    if (!editor || !trigger || trigger.disabled) return;
    editor.s.save();
    trigger.click();
  }, [editorInstanceRef]);

  useEffect(() => {
    const editor = tableEditor;
    if (!editor || editor.isInDestruct) return;
    editor.container
      .querySelectorAll<HTMLElement>(
        ".jodit-toolbar-button[data-ref='customImage']",
      )
      .forEach((button) => {
        button.setAttribute(
          "aria-busy",
          isImageUploading ? "true" : "false",
        );
        button.title = isImageUploading
          ? "در حال بارگذاری تصویر..."
          : "درج تصویر";
        button.classList.toggle("opacity-50", isImageUploading);
        button.classList.toggle("pointer-events-none", isImageUploading);
      });
  }, [tableEditor, isImageUploading]);

  useEffect(() => {
    const editor = tableEditor;
    if (!editor || editor.isInDestruct) return;
    const entries: { host: HTMLElement; native: HTMLElement }[] = [];
    const mount = () => {
      let changed = false;
      editor.container
        .querySelectorAll<HTMLElement>(
          ".jodit-toolbar-button[data-ref='preview']",
        )
        .forEach((native) => {
          if (entries.some((entry) => entry.native === native)) return;
          const host = editor.od.createElement("span");
          host.className = "rte-custom-preview-host pt-1";
          native.style.display = "none";
          native.after(host);
          entries.push({ host, native });
          changed = true;
        });
      if (changed) setPreviewHosts(entries.map((entry) => entry.host));
    };
    mount();
    const observer = new MutationObserver(mount);
    observer.observe(editor.container, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      entries.forEach(({ host, native }) => {
        host.remove();
        native.style.display = "";
      });
    };
  }, [tableEditor]);

  const fontList = useMemo(
    () => (isClient ? resolveRteFontList() : { "": "پیش‌فرض" }),
    [isClient],
  );

  const config = useMemo(() => {
    const merged = { ...DEFAULT_RTE_CONFIG, ...resolvedCustomConfig };
    const baseStyle = {
      ...(typeof merged.style === "object" && merged.style !== null
        ? merged.style
        : {}),
    };

    const rawI18n = merged.i18n;
    const mergedI18n =
      rawI18n && typeof rawI18n === "object"
        ? (rawI18n as Record<string, unknown>)
        : {};
    const customFa =
      typeof mergedI18n.fa === "object" &&
      mergedI18n.fa !== null &&
      !Array.isArray(mergedI18n.fa)
        ? (mergedI18n.fa as Record<string, string>)
        : {};

    const defaultControls = Config.defaultOptions.controls as Record<
      string,
      Record<string, unknown>
    >;
    const protoPreview = defaultControls?.preview;
    const basePreview: Record<string, unknown> = {
      command: "preview",
      mode: MODE_SOURCE + MODE_WYSIWYG,
      tooltip: "Preview",
      ...(protoPreview && typeof protoPreview === "object" ? protoPreview : {}),
    };
    const mergedControlsRaw =
      merged.controls && typeof merged.controls === "object"
        ? (merged.controls as Record<string, Record<string, unknown>>)
        : {};
    const previewUser =
      typeof mergedControlsRaw.preview === "object" &&
      mergedControlsRaw.preview !== null
        ? mergedControlsRaw.preview
        : {};

    const protoFont = defaultControls?.font;
    const baseFont: Record<string, unknown> =
      protoFont && typeof protoFont === "object" ? { ...protoFont } : {};
    const fontUser =
      typeof mergedControlsRaw.font === "object" &&
      mergedControlsRaw.font !== null
        ? mergedControlsRaw.font
        : {};
    const baseFontData =
      typeof baseFont.data === "object" && baseFont.data !== null
        ? (baseFont.data as Record<string, unknown>)
        : {};
    const fontUserData =
      typeof fontUser.data === "object" && fontUser.data !== null
        ? (fontUser.data as Record<string, unknown>)
        : {};

    const controls = {
      ...mergedControlsRaw,

      font: {
        ...baseFont,
        ...fontUser,
        // بدون command، انتخاب از لیست فونت اعمال نمی‌شود
        command: "fontname",
        list: fontUser.list ?? fontList,
        childTemplate: (_editor: unknown, key: string, value: string) =>
          key
            ? `<span data-style="${key}" style="font-family: ${key} !important;">${value}</span>`
            : value,
        data: {
          ...baseFontData,
          ...fontUserData,
          cssRule: "font-family",
        },
      },

      preview: {
        ...basePreview,
        ...previewUser,
        icon: previewUser.icon ?? JODIT_PREVIEW_ICON_SVG,
        text: previewUser.text ?? "پیش‌نمایش",
      },

      customTable: {
        icon: "table",
        tooltip: "ایجاد جدول",
        exec: openTable,
      },
      customImage: {
        icon: "image",
        tooltip: "درج تصویر",
        exec: () => {
          openImageUpload();
        },
      },
    };

    const mergedUploader =
      merged.uploader && typeof merged.uploader === "object"
        ? (merged.uploader as unknown as Record<string, unknown>)
        : {};
    const mergedImageProcessor =
      merged.imageProcessor && typeof merged.imageProcessor === "object"
        ? (merged.imageProcessor as unknown as Record<string, unknown>)
        : {};

    return {
      ...merged,
      controls,
      buttons: replaceTableControl(merged.buttons),
      buttonsMD: replaceTableControl(merged.buttonsMD),
      buttonsSM: replaceTableControl(merged.buttonsSM),
      buttonsXS: replaceTableControl(merged.buttonsXS),
      // Only hide the competing cell UI, retaining selection, keyboard and resize plugins.
      toolbarInlineDisableFor: [
        ...new Set([
          ...(Array.isArray(merged.toolbarInlineDisableFor)
            ? merged.toolbarInlineDisableFor
            : typeof merged.toolbarInlineDisableFor === "string"
              ? merged.toolbarInlineDisableFor.split(/[ ,]+/)
              : []),
          "cells",
        ]),
      ],
      // جلوگیری از مسیر blob/base64؛ آپلود تصویر فقط از FileUploadProvider
      enableDragAndDropFileToEditor: false,
      imageProcessor: {
        ...mergedImageProcessor,
        replaceDataURIToBlobIdInView: false,
      },
      uploader: {
        ...mergedUploader,
        insertImageAsBase64URI: false,
        showTabInFileSelector: false,
      },
      i18n:
        rawI18n === false
          ? false
          : ({
              ...mergedI18n,
              fa: { ...JODIT_FA_I18N, ...customFa },
            } as ConfigType["i18n"]),
      height:
        resolvedStyles.height ?? merged.height ?? DEFAULT_RTE_CONFIG.height,
      theme:
        resolvedStyles.theme ??
        resolvedCustomConfig.theme ??
        (isDarkTheme(appTheme) ? "dark" : DEFAULT_RTE_CONFIG.theme),
      toolbarButtonSize:
        resolvedStyles.buttonSize ??
        merged.toolbarButtonSize ??
        DEFAULT_RTE_CONFIG.toolbarButtonSize,
      style: {
        ...baseStyle,
        fontFamily: resolvedStyles.fontFamily ?? baseStyle.fontFamily,
        fontSize: resolvedStyles.fontSize ?? baseStyle.fontSize,
      },
    };
  }, [
    appTheme,
    fontList,
    openImageUpload,
    openTable,
    resolvedCustomConfig,
    resolvedStyles,
  ]);

  const containerStyle: React.CSSProperties = {
    borderRadius: "var(--radius-16r)",
    border: `1px solid ${resolvedStyles.borderColor ?? "var(--color-border-default)"}`,
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    transition: "border-color 0.2s, box-shadow 0.2s",
    ...resolvedStyles.container,
  };

  const wrapperStyle: React.CSSProperties = {
    position: "relative",
    ...resolvedStyles.wrapper,
  };

  if (!isClient) {
    return (
      <div className="bg-surface-default h-100 animate-pulse rounded-lg" />
    );
  }

  const stringValue = typeof value === "string" ? value : "";
  const previewHtml = normalizeEditorValue(stringValue);

  return (
    <div
      className={`jodit-editor-container-wrapper w-full ${className}`}
      style={containerStyle}
    >
      <div style={wrapperStyle}>
        <JoditEditor
          ref={ref as never}
          name={String(name)}
          className="rounded-lg transition-colors duration-200"
          value={stringValue}
          config={config as Record<string, unknown>}
          tabIndex={1}
          editorRef={bindEditor}
          onChange={(html) => onChange(normalizeEditorValue(html))}
          onBlur={(html) => {
            onChange(normalizeEditorValue(html));
            onBlur();
          }}
        />

        <div className="hidden">
          <RteImageUploadButton
            restType={uploadRestType}
            triggerRef={imageUploadTriggerRef}
            onUploaded={insertUploadedImage}
            onUploadingChange={setIsImageUploading}
          />
        </div>

        {isImageUploading && (
          <p
            className="body-xs text-font-neutral gap-8x mt-6x flex items-center"
            role="status"
            aria-live="polite"
            aria-busy="true"
          >
            <Spinner size={16} className="shrink-0" />
            در حال بارگذاری تصویر...
          </p>
        )}

        {error && (
          <p
            className="body-xs mt-6x text-font-error text-start"
            style={{ color: resolvedStyles.errorColor }}
          >
            {error.message}
          </p>
        )}
      </div>

      {previewHosts.map((host, index) =>
        createPortal(
          <Button
            variant="default"
            color="primary"
            className="h-fit px-4 py-1"
            onPress={() => setIsPreviewOpen(true)}
          >
            پیش‌نمایش
          </Button>,
          host,
          String(index),
        ),
      )}
      {tableEditor &&
        !tableEditor.isInDestruct &&
        tableContext &&
        createPortal(
          <div ref={overlayRef} data-rte-table-controls>
            <RteTableToolbar
              context={tableContext}
              toolbarRef={toolbarRef}
              onAction={run}
              onDelete={requestDelete}
              onMenuChange={onMenuChange}
              onEscape={escape}
            />
            <RteTableQuickActions context={tableContext} onAppend={append} />
          </div>,
          tableEditor.od.body,
        )}
      <RteTableModal
        ref={modalRef}
        onCreate={finishInsertion}
        onCancel={() => finishInsertion()}
      />
      <ConfirmationModal
        ref={deleteRef}
        title="حذف جدول"
        description="جدول و تمام محتوای سلول‌های آن حذف شود؟"
        confirmButtonText="حذف جدول"
        handleSubmit={confirmDelete}
        onOpenChange={onDeleteOpenChange}
      />

      <ResponsiveModal
        isOpen={isPreviewOpen}
        onOpenChange={setIsPreviewOpen}
        modalName="پیش‌نمایش مقاله"
        desktopModalClassName="w-full max-w-[800px]"
      >
        <div className="gap-16x flex max-h-[min(88vh,900px)] flex-col overflow-hidden">
          <ModalHeader
            title="پیش‌نمایش مقاله"
            onOpenChange={setIsPreviewOpen}
          />
          <div className="min-h-0 flex-1 overflow-y-auto">
            {previewHtml ? (
              <article
                className={cn(BLOG_ARTICLE_CONTENT_CLASSNAME, "p-16x lg:p-24x")}
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            ) : (
              <p className="body-base text-font-neutral p-16x text-center">
                هنوز محتوایی برای پیش‌نمایش وارد نشده است.
              </p>
            )}
          </div>
        </div>
      </ResponsiveModal>
    </div>
  );
}

export default RichTextEditor;
