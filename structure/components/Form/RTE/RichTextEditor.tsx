"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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

import "./RichTextEditor.module.css";
import {
    DEFAULT_RTE_CONFIG,
    JODIT_FA_I18N,
    JODIT_PREVIEW_ICON_SVG,
    PREVIEW_FONT_ASSETS_MARKER_ID,
    PREVIEW_FONT_FAMILY,
    PREVIEW_FONT_STYLE_ID,
} from "st/constants/RTE";
import Button from "st/components/Button";
import { useTheme } from "st/hooks/useTheme";
import { isDarkTheme } from "st/constants/theme";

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

const ensurePreviewFontAssets = (doc: Document): void => {
    if (doc.getElementById(PREVIEW_FONT_ASSETS_MARKER_ID)) {
        return;
    }

    const assetsMarker = doc.createElement("meta");
    assetsMarker.id = PREVIEW_FONT_ASSETS_MARKER_ID;
    doc.head.appendChild(assetsMarker);

    const sourceStyles = document.head.querySelectorAll<HTMLStyleElement>("style");
    sourceStyles.forEach((styleTag) => {
        const cssText = styleTag.textContent ?? "";
        if (cssText.includes("iransans") || cssText.includes("--fontfamily-iransans")) {
            doc.head.appendChild(styleTag.cloneNode(true));
        }
    });
};

const ensurePreviewFontStyle = (doc: Document): void => {
    if (!doc.getElementById(PREVIEW_FONT_STYLE_ID)) {
        const styleEl = doc.createElement("style");
        styleEl.id = PREVIEW_FONT_STYLE_ID;
        styleEl.textContent = `
            html, body {
                font-family: ${PREVIEW_FONT_FAMILY} !important;
            }
        `;
        doc.head.appendChild(styleEl);
    }

    doc.body.style.fontFamily = PREVIEW_FONT_FAMILY;
};

const toCssLength = (value: number | string | undefined, fallback: string): string => {
    if (typeof value === "number") return `${value}px`;
    if (typeof value === "string" && value.trim().length > 0) return value;
    return fallback;
};

const applyPreviewDialogStyles = (
    iframe: HTMLIFrameElement,
    previewWidth?: number | string,
    previewHeight?: number | string,
): void => {
    const dialog = iframe.closest<HTMLElement>(".jodit-dialog__box");
    if (!dialog) return;

    const container = dialog.closest<HTMLElement>(".jodit-dialog");

    if (container) {
        container.style.padding = "16px";
        container.style.boxSizing = "border-box";
        container.style.overflow = "hidden";
    }

    dialog.style.width = previewWidth
        ? `min(${toCssLength(previewWidth, "1300px")}, calc(100vw - 32px))`
        : "min(1300px, calc(100vw - 32px))";

    dialog.style.maxWidth = "calc(100vw - 32px)";
    dialog.style.minWidth = "0";
    dialog.style.height = previewHeight
        ? `min(${toCssLength(previewHeight, "88vh")}, calc(100vh - 32px))`
        : "min(88vh, calc(100vh - 32px))";

    dialog.style.maxHeight = "calc(100vh - 32px)";
    dialog.style.boxSizing = "border-box";
    dialog.style.overflow = "hidden";

    const content = dialog.querySelector<HTMLElement>(".jodit-dialog__content");
    if (content) {
        content.style.width = "100%";
        content.style.maxWidth = "100%";
        content.style.minWidth = "0";
        content.style.height = "100%";
        content.style.maxHeight = "100%";
        content.style.padding = "12px";
        content.style.boxSizing = "border-box";
        content.style.overflow = "hidden";
    }

    iframe.style.display = "block";
    iframe.style.width = "100%";
    iframe.style.maxWidth = "100%";
    iframe.style.minWidth = "0";
    iframe.style.height = "100%";
    iframe.style.boxSizing = "border-box";
    iframe.style.border = "0";
};

const applyPreviewFont = (
    previewWidth?: number | string,
    previewHeight?: number | string,
): void => {
    const previewIframes = document.querySelectorAll<HTMLIFrameElement>(
        ".jodit-dialog__content iframe",
    );

    previewIframes.forEach((iframe) => {
        const doc = iframe.contentDocument;
        if (!doc || !doc.head || !doc.body) {
            return;
        }

        ensurePreviewFontAssets(doc);
        ensurePreviewFontStyle(doc);
        applyPreviewDialogStyles(iframe, previewWidth, previewHeight);
    });
};

/** Jodit ships no `fa` pack; tooltips fall back to English without this. */


function RichTextEditor<T extends FieldValues>({
    name,
    control,
    styles,
    customConfig,
    className = "",
}: RichTextEditorProps<T>) {
    const resolvedStyles = styles ?? EMPTY_STYLES;
    const resolvedCustomConfig = customConfig ?? EMPTY_CUSTOM_CONFIG;
    const appTheme = useTheme();

    const [isClient, setIsClient] = useState(false);
    const previewButtonRootsRef = useRef<PreviewButtonEntry[]>([]);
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

                const nativeButton = nativeContainer.querySelector<HTMLElement>(
                    ".jodit-toolbar-button__button",
                );
                if (!nativeButton) {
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
                        onPress={() => nativeButton.click()}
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

            applyPreviewFont(resolvedStyles.previewWidth, resolvedStyles.previewHeight);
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
    }, [isClient, resolvedStyles.previewHeight, resolvedStyles.previewWidth]);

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

        const controls = {
            ...mergedControlsRaw,
            preview: {
                ...basePreview,
                ...previewUser,
                icon:
                    (previewUser.icon as string | undefined) ??
                    JODIT_PREVIEW_ICON_SVG,
                text:
                    (previewUser.text as string | undefined) ?? "پیش‌نمایش",
            },
        };
        return {
            ...merged,
            controls,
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
                fontFamily:
                    resolvedStyles.fontFamily ?? baseStyle.fontFamily,
                fontSize: resolvedStyles.fontSize ?? baseStyle.fontSize,
            },
        };
    }, [appTheme, resolvedCustomConfig, resolvedStyles]);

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
        return <div className="h-[400px] animate-pulse rounded-lg bg-surface-default" />;
    }

    const stringValue = typeof value === "string" ? value : "";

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
                    onChange={(html) => onChange(normalizeEditorValue(html))}
                    onBlur={(html) => {
                        onChange(normalizeEditorValue(html));
                        onBlur();
                    }}
                />

                {error && (
                    <p
                        className="body-xs mt-6x text-start text-font-error"
                        style={{ color: resolvedStyles.errorColor }}
                    >
                        {error.message}
                    </p>
                )}
            </div>
        </div>
    );
}

export default RichTextEditor;
