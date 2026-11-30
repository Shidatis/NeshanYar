"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from "react-hook-form";
import JoditEditor from "jodit-react";
import { createRoot, type Root } from "react-dom/client";
import { MODE_SOURCE, MODE_WYSIWYG } from "jodit/esm/core/constants.js";
import { Config } from "jodit/esm/config.js";
import type { Config as ConfigType } from "jodit/esm/config";
import type { IJodit } from "jodit/esm/types/jodit";

import "./RichTextEditor.module.css";
import {
  DEFAULT_RTE_CONFIG,
  JODIT_FA_I18N,
  JODIT_PREVIEW_ICON_SVG,
} from "st/constants/RTE";
import { BLOG_ARTICLE_CONTENT_CLASSNAME } from "st/constants/blogArticleContent";
import Button from "st/components/Button";
import type { RestType } from "st/components/Form/FileUpload/FileUploadProvider";
import { ResponsiveModal } from "st/components/Modal";
import ModalHeader from "@/components/modals/ModalHeader";
import { useTheme } from "st/hooks/useTheme";
import { isDarkTheme } from "st/constants/theme";
import { cn } from "st/utils/utils";
import RteImageUploadButton from "./RteImageUploadButton";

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

type PreviewButtonEntry = {
  host: HTMLElement;
  root: Root;
  nativeContainer: HTMLElement;
};

const normalizeEditorValue = (html: string): string => {
  const withoutTags = html
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/\u200B/g, "")
    .trim();

  return withoutTags.length > 0 ? html : "";
};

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
  const previewButtonRootsRef = useRef<PreviewButtonEntry[]>([]);
  const editorInstanceRef = useRef<IJodit | null>(null);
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

  const insertUploadedImage = useCallback((url: string) => {
    const editor = editorInstanceRef.current;
    if (!editor || editor.isInDestruct) return;
    editor.s.focus();
    editor.s.insertImage(url, null, 300);
  }, []);

  const openImageUpload = useCallback(() => {
    imageUploadTriggerRef.current?.click();
  }, []);

  useEffect(() => {
    if (!isClient) {
      return;
    }

    let isActive = true;

    const mountCustomPreviewButtons = () => {
      if (!isActive) {
        return;
      }

      const previewContainers = document.querySelectorAll<HTMLElement>(
        ".jodit-toolbar-button[data-ref='preview']",
      );

      previewContainers.forEach((nativeContainer) => {
        const parent = nativeContainer.parentElement;
        if (!parent || parent.querySelector(".rte-custom-preview-host")) {
          return;
        }

        nativeContainer.style.display = "none";

        const host = document.createElement("span");
        host.className = "rte-custom-preview-host pt-1";
        parent.insertBefore(host, nativeContainer.nextSibling);

        const root = createRoot(host);
        root.render(
          <Button
            variant="default"
            color="primary"
            className="h-fit px-4 py-1"
            onPress={() => setIsPreviewOpen(true)}
          >
            پیش‌نمایش
          </Button>,
        );

        previewButtonRootsRef.current.push({
          host,
          root,
          nativeContainer,
        });
      });
    };

    mountCustomPreviewButtons();
    const observer = new MutationObserver(mountCustomPreviewButtons);
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      isActive = false;
      observer.disconnect();
      const entries = previewButtonRootsRef.current;
      previewButtonRootsRef.current = [];

      queueMicrotask(() => {
        entries.forEach(({ host, root, nativeContainer }) => {
          root.unmount();
          host.remove();
          nativeContainer.style.display = "";
        });
      });
    };
  }, [isClient]);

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

    const protoImage = defaultControls?.image;
    const controls = {
      ...mergedControlsRaw,
      preview: {
        ...basePreview,
        ...previewUser,
        icon:
          (previewUser.icon as string | undefined) ?? JODIT_PREVIEW_ICON_SVG,
        text: (previewUser.text as string | undefined) ?? "پیش‌نمایش",
      },
      // آیکن native جودیت می‌ماند؛ به‌جای popup، FileUploadProvider تریگر می‌شود
      image: {
        tags: ["img"],
        tooltip: "درج تصویر",
        icon:
          protoImage && typeof protoImage.icon !== "undefined"
            ? protoImage.icon
            : "image",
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
  }, [appTheme, openImageUpload, resolvedCustomConfig, resolvedStyles]);

  const containerStyle: React.CSSProperties = {
    borderRadius: "0.5rem",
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
          editorRef={(editor) => {
            editorInstanceRef.current = editor;
          }}
          onChange={(html) => onChange(normalizeEditorValue(html))}
          onBlur={(html) => {
            onChange(normalizeEditorValue(html));
            onBlur();
          }}
        />

        <div className="sr-only" aria-hidden>
          <RteImageUploadButton
            restType={uploadRestType}
            triggerRef={imageUploadTriggerRef}
            onUploaded={insertUploadedImage}
          />
        </div>

        {error && (
          <p
            className="body-xs mt-6x text-font-error text-start"
            style={{ color: resolvedStyles.errorColor }}
          >
            {error.message}
          </p>
        )}
      </div>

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
