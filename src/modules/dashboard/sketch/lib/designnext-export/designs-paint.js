/**
 * DesignPaint — moved verbatim from designs.js (designs-paint.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            canvasStrokeToSvgUserUnits,
            isSvgItem,
            mountSvgInto,
            normalizeFillHex,
            rgbToHex,
            roundSvgStrokeNumber,
            svgUserStrokeToCanvasPx,
            uniquifyBoxSvgIds,
            withMountedSvg,
        } = editor;

        function isPaintNone(value) {
            const v = String(value || "")
                .trim()
                .toLowerCase();
            return !v || v === "none" || v === "transparent";
        }

        function isInvisibleFrameRect(el) {
            const tag = svgNodeTag(el);
            if (tag !== "rect") {
                return false;
            }
            if (el.getAttribute("data-tp-frame") === "1") {
                return true;
            }
            const styleFill = extractCssColor(el.getAttribute("style"), "fill");
            const styleStroke = extractCssColor(el.getAttribute("style"), "stroke");
            const fillAttr = el.getAttribute("fill") || styleFill;
            if (!fillAttr) {
                return false;
            }
            const strokeAttr = el.getAttribute("stroke") || styleStroke || "none";
            return isPaintNone(fillAttr) && isPaintNone(strokeAttr);
        }

        function stripInvisibleFrameRects(root) {
            if (!root || !root.querySelectorAll) {
                return;
            }
            Array.from(root.querySelectorAll("rect")).forEach(function (el) {
                if (isInvisibleFrameRect(el)) {
                    el.parentNode && el.parentNode.removeChild(el);
                }
            });
        }

        function extractCssColor(cssText, prop) {
            if (!cssText) {
                return null;
            }
            const re = new RegExp("(?:^|[;{]\\s*)" + prop + "\\s*:\\s*([^;}{]+)", "i");
            const m = String(cssText).match(re);
            return m ? m[1].trim() : null;
        }

        function cssColorToHex(color) {
            if (!color) {
                return "#111827";
            }
            const raw = String(color).trim();
            if (/^#[0-9a-fA-F]{3}$|^#[0-9a-fA-F]{6}$/.test(raw)) {
                return normalizeFillHex(raw);
            }
            const rgbMatch = raw.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
            if (rgbMatch) {
                return rgbToHex(Number(rgbMatch[1]), Number(rgbMatch[2]), Number(rgbMatch[3]));
            }
            try {
                const canvas = document.createElement("canvas");
                canvas.width = 1;
                canvas.height = 1;
                const ctx = canvas.getContext("2d");
                ctx.fillStyle = "#000000";
                ctx.fillStyle = raw;
                const computed = String(ctx.fillStyle || "");
                const m = computed.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
                if (m) {
                    return rgbToHex(Number(m[1]), Number(m[2]), Number(m[3]));
                }
                if (/^#[0-9a-fA-F]{6}$/i.test(computed)) {
                    return normalizeFillHex(computed);
                }
            } catch (e) {
                // ignore
            }
            return "#111827";
        }

        function detectSvgPaint(svg) {
            const result = {
                fill: "#111827",
                stroke: "#111827",
                strokeWidth: 0,
                paintMode: "single",
                strokeMode: "none",
            };
            if (!svg) {
                return result;
            }

            // Class maps from <style> (Corel .fil0 / .str0 etc.) — fills, strokes, stroke-widths.
            const classFillMap = {};
            const classStrokeMap = {};
            const classStrokeWidthMap = {};
            Array.from(svg.querySelectorAll("style")).forEach(function (styleEl) {
                const css = styleEl.textContent || "";
                const ruleRe = /\.([A-Za-z_][\w-]*)\s*\{([^}]*)\}/g;
                let ruleMatch;
                while ((ruleMatch = ruleRe.exec(css))) {
                    const cls = ruleMatch[1];
                    const body = ruleMatch[2];
                    const fill = extractCssColor(body, "fill");
                    if (fill && !isPaintNone(fill) && !/^url\(/i.test(fill)) {
                        classFillMap[cls] = fill;
                    }
                    const stroke = extractCssColor(body, "stroke");
                    if (stroke && !isPaintNone(stroke) && !/^url\(/i.test(stroke)) {
                        classStrokeMap[cls] = stroke;
                    }
                    const swRaw = extractCssColor(body, "stroke-width");
                    const swNum = parseFloat(swRaw);
                    if (Number.isFinite(swNum) && swNum > 0) {
                        classStrokeWidthMap[cls] = swNum;
                    }
                }
            });

            const styleColors = [];
            Array.from(svg.querySelectorAll("style")).forEach(function (styleEl) {
                const css = styleEl.textContent || "";
                const fillMatches = css.match(/fill\s*:\s*([^;}{]+)/gi) || [];
                fillMatches.forEach(function (part) {
                    const color = part.split(":").slice(1).join(":").trim();
                    if (!isPaintNone(color) && !/^url\(/i.test(color)) {
                        styleColors.push(color);
                    }
                });
                const strokeMatch = css.match(/stroke\s*:\s*([^;}{]+)/i);
                if (strokeMatch && !isPaintNone(strokeMatch[1]) && !/^url\(/i.test(strokeMatch[1])) {
                    result.stroke = strokeMatch[1].trim();
                }
                const swMatch = css.match(/stroke-width\s*:\s*([^;}{]+)/i);
                if (swMatch) {
                    const swNum = parseFloat(swMatch[1]);
                    if (Number.isFinite(swNum) && swNum > 0 && !(result.strokeWidth > 0)) {
                        result.strokeWidth = swNum;
                    }
                }
            });
            if (styleColors.length) {
                result.fill = styleColors[0];
            }

            const resolveShapePaint = function (el) {
                let fill =
                    el.getAttribute("fill") ||
                    extractCssColor(el.getAttribute("style"), "fill") ||
                    (el.style && el.style.fill) ||
                    null;
                let stroke =
                    el.getAttribute("stroke") ||
                    extractCssColor(el.getAttribute("style"), "stroke") ||
                    (el.style && el.style.stroke) ||
                    null;
                let swRaw =
                    el.getAttribute("stroke-width") ||
                    extractCssColor(el.getAttribute("style"), "stroke-width") ||
                    null;
                let swNum = parseFloat(swRaw);
                if (!Number.isFinite(swNum) || swNum <= 0) {
                    swNum = 0;
                }
                const classes = String(el.getAttribute("class") || "").split(/\s+/);
                classes.forEach(function (cls) {
                    if (!cls) {
                        return;
                    }
                    if ((!fill || isPaintNone(fill) || /^url\(/i.test(fill)) && classFillMap[cls]) {
                        fill = classFillMap[cls];
                    }
                    if ((!stroke || isPaintNone(stroke) || /^url\(/i.test(stroke)) && classStrokeMap[cls]) {
                        stroke = classStrokeMap[cls];
                    }
                    if (!(swNum > 0) && classStrokeWidthMap[cls]) {
                        swNum = classStrokeWidthMap[cls];
                    }
                });
                // Stroke color from class may pair with stroke-width from another class on same node.
                if (stroke && !isPaintNone(stroke) && !/^url\(/i.test(stroke) && !(swNum > 0)) {
                    // SVG default stroke-width is 1 when stroke is set without an explicit width.
                    swNum = 1;
                }
                return { fill: fill, stroke: stroke, strokeWidth: swNum };
            };

            const shapes = svg.querySelectorAll(
                "path, polygon, polyline, rect, circle, ellipse, line, text, tspan"
            );
            for (let i = 0; i < shapes.length; i++) {
                const el = shapes[i];
                if (el.closest("[data-outside-stroke='1']") || isInvisibleFrameRect(el)) {
                    continue;
                }
                const paint = resolveShapePaint(el);
                if (
                    result.fill === "#111827" &&
                    paint.fill &&
                    !isPaintNone(paint.fill) &&
                    !/^url\(/i.test(paint.fill)
                ) {
                    result.fill = paint.fill;
                }
                if (paint.stroke && !isPaintNone(paint.stroke) && !/^url\(/i.test(paint.stroke)) {
                    result.stroke = paint.stroke;
                    if (paint.strokeWidth > 0) {
                        result.strokeWidth = paint.strokeWidth;
                    }
                }
                if (result.fill !== "#111827" && result.strokeWidth > 0) {
                    break;
                }
            }

            // Only count paints actually used by graphic nodes — not every rule in <style>.
            const distinctFills = [];
            const distinctStrokeKeys = [];
            const rememberFill = function (raw) {
                if (!raw || isPaintNone(raw) || /^url\(/i.test(raw)) {
                    return;
                }
                const hex = cssColorToHex(raw);
                if (distinctFills.indexOf(hex) < 0) {
                    distinctFills.push(hex);
                }
            };
            const rememberStroke = function (raw, widthSvg) {
                if (!raw || isPaintNone(raw) || /^url\(/i.test(raw)) {
                    return;
                }
                const hex = cssColorToHex(raw);
                const w = Math.max(0, Number(widthSvg) || 0);
                // Treat missing/zero width with a present stroke as SVG default 1 for grouping.
                const key = hex + "|" + (w > 0 ? String(Math.round(w * 1000) / 1000) : "1");
                if (distinctStrokeKeys.indexOf(key) < 0) {
                    distinctStrokeKeys.push(key);
                }
                if (!(result.strokeWidth > 0) && w > 0) {
                    result.strokeWidth = w;
                }
                result.stroke = raw;
            };

            Array.from(shapes).forEach(function (el) {
                if (el.closest("[data-outside-stroke='1']") || isInvisibleFrameRect(el)) {
                    return;
                }
                const paint = resolveShapePaint(el);
                if (paint.fill && !isPaintNone(paint.fill) && !/^url\(/i.test(paint.fill)) {
                    rememberFill(paint.fill);
                } else {
                    const classes = String(el.getAttribute("class") || "").split(/\s+/);
                    classes.forEach(function (cls) {
                        if (cls && classFillMap[cls]) {
                            rememberFill(classFillMap[cls]);
                        }
                    });
                }
                if (paint.stroke && !isPaintNone(paint.stroke) && !/^url\(/i.test(paint.stroke)) {
                    rememberStroke(paint.stroke, paint.strokeWidth);
                }
            });

            result.fill = cssColorToHex(result.fill);
            result.stroke = cssColorToHex(result.stroke);
            result.paintMode = distinctFills.length > 1 ? "mixed" : "single";
            if (distinctFills.length === 1) {
                result.fill = distinctFills[0];
            }
            if (distinctStrokeKeys.length === 0) {
                result.strokeMode = "none";
                result.strokeWidth = 0;
            } else if (distinctStrokeKeys.length === 1) {
                result.strokeMode = "single";
                const parts = distinctStrokeKeys[0].split("|");
                result.stroke = parts[0];
                const w = parseFloat(parts[1]);
                if (Number.isFinite(w) && w > 0) {
                    result.strokeWidth = w;
                }
            } else {
                result.strokeMode = "mixed";
                // Keep a representative stroke for panel display; do not force override on import.
                const parts = distinctStrokeKeys[0].split("|");
                result.stroke = parts[0];
                const w = parseFloat(parts[1]);
                if (Number.isFinite(w) && w > 0) {
                    result.strokeWidth = w;
                }
            }
            return result;
        }

        /**
         * Map file stroke-width (SVG user units) into stored box.strokeWidth (canvas CSS px).
         * Source document units only — never bake outsideStrokeWidth(*2) or visibility-boost into storage.
         * *2 is paint-only in applyOutsideStrokeLayer / applyOutsideTextStroke.
         */
        function svgStrokeWidthToPanelPx(strokeWidthSvg, boxWidthPx, viewBoxWidth) {
            // Store canvas CSS px (physical thickness); panel shows document units (cm).
            return svgUserStrokeToCanvasPx(strokeWidthSvg, boxWidthPx, viewBoxWidth);
        }

        /**
         * Import stroke props for the panel. Always keep strokeOverride false on import so
         * original class CSS (.strN) paints exactly like the file (browser/Corel SVG).
         * Forcing override here replaced CSS with the outside-stroke layer and could look
         * thinner/weaker than the source even when the panel number matched user units.
         * User edits (panel stroke color/width) set strokeOverride true and repaint.
         */
        function strokeImportFromDetected(detected, boxWidthPx, viewBoxWidth) {
            const stroke = normalizeFillHex((detected && detected.stroke) || "#111827");
            const mode = (detected && detected.strokeMode) || "none";
            const svgSw = Math.max(0, Number(detected && detected.strokeWidth) || 0);
            if ((mode === "single" || mode === "mixed") && svgSw > 0) {
                const panelSw = svgStrokeWidthToPanelPx(svgSw, boxWidthPx, viewBoxWidth);
                if (panelSw > 0) {
                    return { stroke: stroke, strokeWidth: panelSw, strokeOverride: false };
                }
            }
            return { stroke: stroke, strokeWidth: 0, strokeOverride: false };
        }

        // ─── Per-box stroke model (steps 1–2) ─────────────────────────────────────
        // New boxes: miter / butt / 4. Legacy boxes (fields missing: old snapshot, undo,
        // clipboard) keep round / round — what applyOutsideStrokeLayer always painted before.
        // strokePosition: center | outside | inside (see normalizeBoxStrokeModel).
        // strokeScaleWithObject: stored only, no effect yet.
        const STROKE_JOINS = { miter: 1, round: 1, bevel: 1 };
        const STROKE_CAPS = { butt: 1, round: 1, square: 1 };
        const STROKE_POSITIONS = { center: 1, outside: 1, inside: 1 };

        /** Valid join or null. */
        function normalizeStrokeLineJoin(value) {
            const v = String(value == null ? "" : value).trim().toLowerCase();
            return STROKE_JOINS[v] ? v : null;
        }

        function clampStrokeMiterLimit(value) {
            const n = Number(value);
            return Number.isFinite(n) && n >= 1 ? n : 4;
        }

        /**
         * stroke-linejoin declared in imported SVG markup (attr, inline style, <style> rule), first
         * valid one wins; null when the file doesn't declare one.
         */
        function detectSvgLineJoin(markup) {
            const text = String(markup || "");
            const re = /stroke-linejoin\s*(?:=\s*["']|:\s*)\s*([A-Za-z-]+)/gi;
            let m;
            while ((m = re.exec(text))) {
                const j = normalizeStrokeLineJoin(m[1]);
                if (j) {
                    return j;
                }
            }
            return null;
        }

        /** "mixed" stays "mixed"; otherwise a valid join or null. */
        function normalizeStrokeJoinSource(value) {
            return value === "mixed" ? "mixed" : normalizeStrokeLineJoin(value);
        }

        /** "mixed" | number >= 1 | null. */
        function normalizeMiterLimitSource(value) {
            if (value === "mixed") {
                return "mixed";
            }
            if (value == null || value === "") {
                return null;
            }
            const n = Number(value);
            return Number.isFinite(n) && n >= 1 ? n : null;
        }

        /**
         * Pure: effective stroke-linejoin / stroke-miterlimit of STROKED graphic elements.
         * getStyle(el) returns {stroke, strokeWidth, strokeLinejoin, strokeMiterlimit} (computed).
         * Different values -> "mixed"; no stroked element -> null.
         */
        function summarizeStrokeSources(elements, getStyle) {
            const joins = {};
            const limits = {};
            (elements || []).forEach(function (el) {
                let cs;
                try {
                    cs = getStyle(el);
                } catch (e) {
                    cs = null;
                }
                if (!cs) {
                    return;
                }
                const stroke = String(cs.stroke || "").trim().toLowerCase();
                const sw = parseFloat(cs.strokeWidth);
                if (!stroke || stroke === "none" || /^rgba\(.*,\s*0\)$/.test(stroke) || sw === 0) {
                    return;
                }
                const j = normalizeStrokeLineJoin(cs.strokeLinejoin) || "miter";
                joins[j] = 1;
                const ml = Number(cs.strokeMiterlimit);
                limits[Number.isFinite(ml) && ml >= 1 ? ml : 4] = 1;
            });
            const jk = Object.keys(joins);
            const lk = Object.keys(limits);
            return {
                strokeLineJoinSource: jk.length > 1 ? "mixed" : jk.length ? jk[0] : null,
                strokeMiterLimitSource: lk.length > 1 ? "mixed" : lk.length ? Number(lk[0]) : null,
            };
        }

        const STROKE_GRAPHIC_SELECTOR = "path, polygon, polyline, rect, circle, ellipse, line, text, tspan";

        /** Mount the object's markup and read computed stroke join / miter limit of stroked elements. */
        function detectSvgStrokeSourceFields(markup) {
            const empty = { strokeLineJoinSource: null, strokeMiterLimitSource: null };
            try {
                const doc = new DOMParser().parseFromString(String(markup || ""), "image/svg+xml");
                const root = doc && doc.documentElement;
                if (!root || doc.querySelector("parsererror") || svgNodeTag(root) !== "svg") {
                    return empty;
                }
                return withMountedSvg(root, function (mounted) {
                    const els = Array.from(mounted.querySelectorAll(STROKE_GRAPHIC_SELECTOR)).filter(function (el) {
                        return !el.closest("defs, clipPath, mask, symbol, marker, pattern");
                    });
                    const summary = summarizeStrokeSources(els, function (el) {
                        return window.getComputedStyle(el);
                    });
                    if (editor.readPaintParts) summary.paintParts = editor.readPaintParts(mounted);
                    return summary;
                });
            } catch (e) {
                return empty;
            }
        }

        /**
         * Join priority: (1) user-set (strokeLineJoinUser), (2) imported file's single join
         * (strokeLineJoinSource; "mixed" = not one value -> skip), (3) existing/legacy, (4) miter.
         */
        function resolveStrokeLineJoin(box, legacy) {
            const current = normalizeStrokeLineJoin(box.strokeLineJoin);
            if (box.strokeLineJoinUser && current) {
                return current;
            }
            const source = normalizeStrokeLineJoin(box.strokeLineJoinSource);
            if (source) {
                return source;
            }
            if (current) {
                return current;
            }
            return legacy ? "round" : "miter";
        }

        function resolveStrokeMiterLimit(box) {
            const current = Number(box.strokeMiterLimit);
            const currentOk = Number.isFinite(current) && current >= 1;
            if (box.strokeMiterLimitUser && currentOk) {
                return current;
            }
            const source = box.strokeMiterLimitSource;
            if (typeof source === "number") {
                return source;
            }
            return currentOk ? current : 4;
        }

        /** Panel value: user value, else single source/current value; "mixed" source -> null. */
        function displayStrokeLineJoin(box) {
            if (!box.strokeLineJoinUser && box.strokeLineJoinSource === "mixed") {
                return null;
            }
            return normalizeStrokeLineJoin(box.strokeLineJoin);
        }

        function displayStrokeMiterLimit(box) {
            if (!box.strokeMiterLimitUser && box.strokeMiterLimitSource === "mixed") {
                return null;
            }
            return clampStrokeMiterLimit(box.strokeMiterLimit);
        }

        /**
         * Live on-screen only (never serialized): when the user picked a join / miter limit and the
         * box still paints with the file's own stroke (strokeOverride=false), force them on graphic
         * elements with !important so file classes can't win. Width/position untouched.
         * strokeOverride=true is handled by applyOutsideStrokeLayer.
         */
        function applyLiveStrokeJoin(liveSvg, box) {
            if (!liveSvg || !box || box.strokeOverride) {
                return;
            }
            const join = box.strokeLineJoinUser ? normalizeStrokeLineJoin(box.strokeLineJoin) : null;
            const ml = box.strokeMiterLimitUser ? clampStrokeMiterLimit(box.strokeMiterLimit) : null;
            if (!join && ml == null) {
                return;
            }
            Array.from(liveSvg.querySelectorAll(STROKE_GRAPHIC_SELECTOR)).forEach(function (el) {
                if (!el.style || el.closest("[data-outside-stroke='1']")) {
                    return;
                }
                if (join) {
                    el.style.setProperty("stroke-linejoin", join, "important");
                }
                if (ml != null) {
                    el.style.setProperty("stroke-miterlimit", String(ml), "important");
                }
            });
        }

        function normalizeBoxStrokeModel(box, isNew) {
            if (!box || typeof box !== "object") {
                return box;
            }
            const legacy = !isNew && box.strokeLineJoin == null;
            box.strokeLineJoinUser = !!box.strokeLineJoinUser;
            box.strokeLineJoinSource = normalizeStrokeJoinSource(box.strokeLineJoinSource);
            box.strokeMiterLimitUser = !!box.strokeMiterLimitUser;
            box.strokeMiterLimitSource = normalizeMiterLimitSource(box.strokeMiterLimitSource);
            box.strokeLineJoin = resolveStrokeLineJoin(box, legacy);
            if (!STROKE_CAPS[box.strokeLineCap]) {
                box.strokeLineCap = legacy || (!isNew && box.strokeLineJoin === "round" && box.strokeLineCap == null)
                    ? "round"
                    : "butt";
            }
            box.strokeMiterLimit = resolveStrokeMiterLimit(box);
            // Outline position: center | outside | inside (stroke-engine step 1).
            // New objects (drawn shapes, text, imported files) start "center". Legacy boxes
            // (history / clipboard written before this field) that own their stroke
            // (strokeOverride) were always painted outside -> keep "outside" so they look unchanged.
            // c3: Outline Position removed - the stroke is ALWAYS outside the shape.
            // Any stored value (legacy "center"/"inside", missing, unknown) becomes "outside".
            box.strokePosition = "outside";
            // s12: Behind Fill removed; a saved/imported flag is ignored and stripped on load.
            delete box.strokeBehindFill;
            box.strokeScaleWithObject = !!box.strokeScaleWithObject;
            return box;
        }

        function outsideStrokeWidth(width) {
            return Math.max(0, Number(width) || 0) * 2;
        }

        function applyOutsideTextStroke(target, width, color) {
            if (!target || !target.style) {
                return;
            }
            const w = Math.max(0, Number(width) || 0);
            if (w > 0) {
                // fill روی stroke کشیده می‌شود تا نیمهٔ داخلی پوشانده شود
                target.style.paintOrder = "stroke fill";
                target.style.webkitTextStroke = outsideStrokeWidth(w) + "px " + color;
            } else {
                target.style.paintOrder = "";
                target.style.webkitTextStroke = "0 transparent";
            }
        }

        function svgGraphicKeepOut() {
            return {
                defs: 1,
                style: 1,
                title: 1,
                desc: 1,
                metadata: 1,
                clippath: 1,
                mask: 1,
                filter: 1,
                lineargradient: 1,
                radialgradient: 1,
                pattern: 1,
            };
        }

        function svgNodeTag(node) {
            return String((node && node.tagName) || "")
                .toLowerCase()
                .replace(/^.*:/, "");
        }

        function clearOutsideStrokeLayer(svg) {
            if (!svg || !svg.querySelectorAll) {
                return;
            }
            Array.from(svg.querySelectorAll("[data-outside-stroke='1']")).forEach(function (node) {
                node.remove();
            });
        }

        function stripElementStroke(el) {
            el.setAttribute("stroke", "none");
            el.setAttribute("stroke-width", "0");
            if (el.style) {
                // Inline none must win over class .strN; use explicit values (not only remove).
                el.style.stroke = "none";
                el.style.strokeWidth = "0";
            }
        }

        function listSvgGraphicChildren(svg) {
            const keepOut = svgGraphicKeepOut();
            const nodes = [];
            Array.from(svg.childNodes).forEach(function (node) {
                if (node.nodeType !== 1) {
                    return;
                }
                if (keepOut[svgNodeTag(node)] || node.getAttribute("data-outside-stroke") === "1") {
                    return;
                }
                nodes.push(node);
            });
            return nodes;
        }

        /** Shape inside defs / clipPath / mask / pattern / marker / symbol: never painted directly. */
        function isInSvgResource(el, svg) {
            let node = el && el.parentNode;
            while (node && node !== svg && node.nodeType === 1) {
                const tag = svgNodeTag(node);
                if (tag === "defs" || tag === "clippath" || tag === "mask" || tag === "pattern" || tag === "marker" || tag === "symbol") {
                    return true;
                }
                node = node.parentNode;
            }
            return false;
        }

        /**
         * Centre stroke (stroke-engine step 3): inline !important paint on every visible graphic
         * element (beats source class/inline CSS, same as the old layer clones). Width is in SVG
         * user units ("px" in SVG CSS == user unit of the element's coordinate system).
         */
        function paintNativeCenterStroke(svg, stroke, widthUnits, cornerStyles) {
            const width = String(widthUnits) + "px";
            Array.from(svg.querySelectorAll("path, polygon, polyline, rect, circle, ellipse, line, text, tspan, use")).forEach(function (el) {
                if (!el.style || el.closest("[data-outside-stroke='1']") || isInvisibleFrameRect(el) || isInSvgResource(el, svg)) {
                    return;
                }
                el.setAttribute("stroke", stroke);
                el.setAttribute("stroke-width", String(widthUnits));
                el.style.setProperty("stroke", stroke, "important");
                el.style.setProperty("stroke-width", width, "important");
                cornerStyles(el);
            });
        }

        /** Pure: closed graphic (inside/outside meaningful)? line/polyline/path without Z are open. */
        function isClosedStrokeElement(el) {
            const tag = svgNodeTag(el);
            if (tag === "line" || tag === "polyline") {
                return false;
            }
            if (tag === "path") {
                return /[zZ]/.test(String(el.getAttribute("d") || ""));
            }
            return true;
        }

        const STROKE_SHAPE_TAGS = { path: 1, polygon: 1, polyline: 1, rect: 1, circle: 1, ellipse: 1, line: 1, text: 1, tspan: 1, use: 1 };
        let strokeMaskSeq = 0;

        /** Parallel element lists (node itself first) for an original subtree and its deep clone. */
        function pairedElements(orig, clone) {
            const a = [orig].concat(Array.from(orig.querySelectorAll("*")));
            const b = [clone].concat(Array.from(clone.querySelectorAll("*")));
            return a.length === b.length ? { a: a, b: b } : null;
        }

        /** Mask rect in root user space: viewBox (or bbox) plus a generous margin for the stroke. */
        function strokeMaskFrame(svg, widthUnits) {
            let x = 0, y = 0, w = 0, h = 0;
            try {
                const vb = svg.viewBox && svg.viewBox.baseVal;
                if (vb && vb.width > 0 && vb.height > 0) {
                    x = vb.x; y = vb.y; w = vb.width; h = vb.height;
                } else if (typeof svg.getBBox === "function") {
                    const bb = svg.getBBox();
                    x = bb.x; y = bb.y; w = bb.width; h = bb.height;
                }
            } catch (e) {
                // ignore -> fallback below
            }
            if (!(w > 0) || !(h > 0)) {
                w = h = 10000;
                x = y = -5000;
            }
            const m = 2 * Math.max(w, h) + 4 * (Number(widthUnits) || 0);
            return { x: x - m, y: y - m, width: w + 2 * m, height: h + 2 * m };
        }

        /**
         * Masked position layer. Stroke clones at 2w with the box join/cap/miter.
         *   outside: layer BEHIND the graphics; mask = white frame minus the closed interiors.
         *   inside (step 5): layer ABOVE the graphics; mask = black frame plus the interiors.
         * Interior clones keep the original classes/attributes, so fill-rule and holes (O / B)
         * are respected. Mask + layer carry data-outside-stroke="1" (readers skip
         * them; clearOutsideStrokeLayer removes them).
         */
        function paintMaskedPositionLayer(svg, graphicNodes, stroke, widthUnits, opt) {
            const ns = "http://www.w3.org/2000/svg";
            const doc = svg.ownerDocument || document;
            const inside = opt.position === "inside";
            const backColor = inside ? "#000" : "#fff";
            const interiorColor = inside ? "#fff" : "#000";
            const painted = String(outsideStrokeWidth(widthUnits));
            const strokeGroup = doc.createElementNS(ns, "g");
            strokeGroup.setAttribute("data-outside-stroke", "1");
            strokeGroup.setAttribute("data-dn-stroke-pos", inside ? "inside" : "outside");
            strokeGroup.setAttribute("fill", "none");
            strokeGroup.setAttribute("stroke", stroke);
            strokeGroup.setAttribute("stroke-width", painted);
            strokeGroup.setAttribute("stroke-linejoin", opt.lineJoin);
            strokeGroup.setAttribute("stroke-linecap", opt.lineCap);
            strokeGroup.setAttribute("stroke-miterlimit", opt.miterLimit);
            strokeGroup.setAttribute("pointer-events", "none");
            opt.cornerStyles(strokeGroup);

            const maskDefs = doc.createElementNS(ns, "defs");
            maskDefs.setAttribute("data-outside-stroke", "1");
            const mask = doc.createElementNS(ns, "mask");
            const maskId = "dn-stroke-mask-" + (++strokeMaskSeq);
            const frame = strokeMaskFrame(svg, widthUnits);
            mask.setAttribute("id", maskId);
            mask.setAttribute("maskUnits", "userSpaceOnUse");
            mask.setAttribute("maskContentUnits", "userSpaceOnUse");
            ["x", "y", "width", "height"].forEach(function (k) {
                mask.setAttribute(k, String(frame[k]));
            });
            const white = doc.createElementNS(ns, "rect");
            ["x", "y", "width", "height"].forEach(function (k) {
                white.setAttribute(k, String(frame[k]));
            });
            white.setAttribute("fill", backColor);
            white.setAttribute("stroke", "none");
            mask.appendChild(white);
            maskDefs.appendChild(mask);

            let anyMasked = false;
            graphicNodes.forEach(function (node) {
                const strokeClone = node.cloneNode(true);
                const maskClone = node.cloneNode(true);
                const pairS = pairedElements(node, strokeClone);
                const pairM = pairedElements(node, maskClone);
                (pairS ? pairS.a : []).forEach(function (orig, i) {
                    const sEl = pairS.b[i];
                    const mEl = pairM ? pairM.b[i] : null;
                    const tag = svgNodeTag(orig);
                    if (mEl && mEl.style) {
                        mEl.style.setProperty("stroke", "none", "important");
                        mEl.style.setProperty("opacity", "1", "important");
                        mEl.style.setProperty("fill-opacity", "1", "important");
                        if (STROKE_SHAPE_TAGS[tag]) {
                            mEl.style.setProperty("fill", interiorColor, "important");
                        }
                    }
                    if (!STROKE_SHAPE_TAGS[tag]) {
                        return;
                    }
                    const skip = isInvisibleFrameRect(orig) || isInSvgResource(orig, svg);
                    if (!skip && !isClosedStrokeElement(orig)) {
                        // Open path: no inside/outside -> native centre stroke at the real width.
                        if (orig.style) {
                            orig.setAttribute("stroke", stroke);
                            orig.setAttribute("stroke-width", String(widthUnits));
                            orig.style.setProperty("stroke", stroke, "important");
                            orig.style.setProperty("stroke-width", String(widthUnits) + "px", "important");
                            opt.cornerStyles(orig);
                        }
                        if (sEl.style) {
                            sEl.style.setProperty("display", "none", "important");
                        }
                        if (mEl && mEl.style) {
                            mEl.style.setProperty("display", "none", "important");
                        }
                        return;
                    }
                    if (!skip) {
                        anyMasked = true;
                    }
                    sEl.setAttribute("fill", "none");
                    sEl.setAttribute("stroke", stroke);
                    sEl.setAttribute("stroke-width", painted);
                    sEl.setAttribute("stroke-linejoin", opt.lineJoin);
                    sEl.setAttribute("stroke-linecap", opt.lineCap);
                    sEl.setAttribute("stroke-miterlimit", opt.miterLimit);
                    sEl.removeAttribute("class");
                    if (sEl.style) {
                        sEl.style.fill = "none";
                        sEl.style.removeProperty("stroke");
                        sEl.style.removeProperty("stroke-width");
                        opt.cornerStyles(sEl);
                    }
                });
                strokeGroup.appendChild(strokeClone);
                maskClone.removeAttribute("id");
                mask.appendChild(maskClone);
            });
            stripInvisibleFrameRects(strokeGroup);
            Array.from(mask.querySelectorAll("[id]")).forEach(function (el) {
                el.removeAttribute("id");
            });
            if (!anyMasked) {
                return; // only open paths: native centre strokes already painted
            }
            strokeGroup.setAttribute("mask", "url(#" + maskId + ")");
            svg.insertBefore(maskDefs, graphicNodes[0]);
            if (inside) {
                // Inside: in front of the fill; outside: behind it (masked to the outside).
                const last = graphicNodes[graphicNodes.length - 1];
                last.parentNode.insertBefore(strokeGroup, last.nextSibling);
            } else {
                svg.insertBefore(strokeGroup, graphicNodes[0]);
            }
        }

        /**
         * حاشیه را پشت fill می‌کشد با ضخامت دو برابر تا فقط بیرون شکل دیده شود.
         * fill روی لایهٔ اصلی، درز اتصال حروف هم‌پوشان را هم می‌پوشاند.
         */
        function applyOutsideStrokeLayer(svg, stroke, strokeWidthUnits, strokeModel) {
            // No box passed -> legacy round/round (previous hardcoded look).
            let model = strokeModel || {};
            const lineJoin = STROKE_JOINS[model.strokeLineJoin] ? model.strokeLineJoin : "round";
            const lineCap = STROKE_CAPS[model.strokeLineCap] ? model.strokeLineCap : "round";
            const miterLimitNum = Number(model.strokeMiterLimit);
            const miterLimit = String(Number.isFinite(miterLimitNum) && miterLimitNum >= 1 ? miterLimitNum : 4);
            // Inline !important on the outside-stroke layer only: beats source CSS
            // (e.g. `path{stroke-linejoin:round !important}`) that the cloned nodes still match.
            function applyStrokeCornerStyles(el) {
                if (!el || !el.style) {
                    return;
                }
                el.style.setProperty("stroke-linejoin", lineJoin, "important");
                el.style.setProperty("stroke-linecap", lineCap, "important");
                el.style.setProperty("stroke-miterlimit", miterLimit, "important");
            }
            clearOutsideStrokeLayer(svg);
            const shapeSelector = "path, polygon, polyline, rect, circle, ellipse, line, text, tspan, use";
            Array.from(svg.querySelectorAll(shapeSelector)).forEach(function (el) {
                if (el.closest("[data-outside-stroke='1']")) {
                    return;
                }
                stripElementStroke(el);
            });
            if (!(strokeWidthUnits > 0)) {
                return;
            }
            // c3: position is fixed to outside whatever the model says (old data, other code paths).
            model = Object.assign({}, model, { strokePosition: "outside" });
            if (model.strokePosition === "center") {
                // Stroke-engine step 3: true centred stroke = native stroke on the elements
                // themselves (real width, same z-order as the fill, no clone layer). This is
                // exactly what export emits (native per-path stroke), so screen == file.
                paintNativeCenterStroke(svg, stroke, Math.max(0, Number(strokeWidthUnits) || 0), applyStrokeCornerStyles);
                return;
            }

            const graphicNodes = listSvgGraphicChildren(svg);
            if (!graphicNodes.length) {
                return;
            }
            if (model.strokePosition === "outside" || model.strokePosition === "inside") {
                // Stroke-engine step 4: 2w clones behind the fill, masked so nothing shows inside
                // the closed geometry (transparent / no-fill shapes stay clean). Open elements
                // fall back to a native centre stroke. Geometry is untouched.
                paintMaskedPositionLayer(svg, graphicNodes, stroke, strokeWidthUnits, {
                    position: model.strokePosition,
                    lineJoin: lineJoin,
                    lineCap: lineCap,
                    miterLimit: miterLimit,
                    cornerStyles: applyStrokeCornerStyles,
                });
                return;
            }

            const ns = "http://www.w3.org/2000/svg";
            const doc = svg.ownerDocument || document;
            const strokeGroup = doc.createElementNS(ns, "g");
            // Centered: true width, painted ABOVE the fill (bounds don't grow). Outside: *2 behind fill.
            const centered = model.strokePosition === "center";
            const paintedWidth = String(centered ? Math.max(0, Number(strokeWidthUnits) || 0) : outsideStrokeWidth(strokeWidthUnits));
            strokeGroup.setAttribute("data-outside-stroke", "1");
            strokeGroup.setAttribute("fill", "none");
            strokeGroup.setAttribute("stroke", stroke);
            strokeGroup.setAttribute("stroke-width", paintedWidth);
            strokeGroup.setAttribute("stroke-linejoin", lineJoin);
            strokeGroup.setAttribute("stroke-linecap", lineCap);
            strokeGroup.setAttribute("stroke-miterlimit", miterLimit);
            applyStrokeCornerStyles(strokeGroup);
            strokeGroup.setAttribute("pointer-events", "none");

            graphicNodes.forEach(function (node) {
                strokeGroup.appendChild(node.cloneNode(true));
            });
            stripInvisibleFrameRects(strokeGroup);

            Array.from(strokeGroup.querySelectorAll("*")).forEach(function (el) {
                el.setAttribute("fill", "none");
                el.setAttribute("stroke", stroke);
                // Presentation attribute = SVG user units (matches file / viewBox).
                // Avoid inline style stroke-width: unitless CSS lengths are px in engines
                // and would not track viewBox scale the same way as class .strN widths.
                el.setAttribute("stroke-width", paintedWidth);
                el.setAttribute("stroke-linejoin", lineJoin);
                el.setAttribute("stroke-linecap", lineCap);
                el.setAttribute("stroke-miterlimit", miterLimit);
                el.removeAttribute("class");
                if (el.style) {
                    el.style.fill = "none";
                    el.style.removeProperty("stroke");
                    el.style.removeProperty("stroke-width");
                    // Box model wins over source inline/CSS join/cap/miter on the outside-stroke clones.
                    applyStrokeCornerStyles(el);
                }
            });

            if (centered) {
                const last = graphicNodes[graphicNodes.length - 1];
                last.parentNode.insertBefore(strokeGroup, last.nextSibling);
            } else {
                svg.insertBefore(strokeGroup, graphicNodes[0]);
            }
        }

        function paintSvgDocument(svg, box) {
            if (!svg || !box) {
                return;
            }
            const fillOverride = !!box.fillOverride;
            const strokeOverride = !!box.strokeOverride;
            if (!fillOverride && !strokeOverride) {
                return;
            }

            const fill = normalizeFillHex(box.fill || "#111827");
            const stroke = normalizeFillHex(box.stroke || "#111827");
            // box.strokeWidth = world/canvas CSS px. Convert to SVG user units for paint.
            // outsideStrokeWidth(*2) then paints behind fill so visible ring ~= panel thickness.
            const strokeWidthPx = Math.max(0, Number(box.strokeWidth) || 0);
            const strokeWidthUnits = canvasStrokeToSvgUserUnits(strokeWidthPx, box);

            Array.from(svg.querySelectorAll("style")).forEach(function (styleEl) {
                let css = styleEl.textContent || "";
                if (fillOverride) {
                    css = css.replace(/fill\s*:\s*([^;}{]+)/gi, function (full, value) {
                        if (isPaintNone(value) || (!box.replacePaintServers && /^url\(/i.test(value))) {
                            return full;
                        }
                        return "fill:" + fill;
                    });
                }
                if (strokeOverride) {
                    // stroke روی لایهٔ جداگانه است؛ کلاس‌های اصلی نباید حاشیهٔ داخلی بکشند
                    css = css.replace(/stroke\s*:\s*([^;}{]+)/gi, function (full, value) {
                        if (isPaintNone(value) || /^url\(/i.test(value)) {
                            return full;
                        }
                        return "stroke:none";
                    });
                    if (/stroke-width\s*:/i.test(css)) {
                        css = css.replace(/stroke-width\s*:\s*[^;}{]+/gi, "stroke-width:0");
                    }
                }
                styleEl.textContent = css;
            });

            const shapes = svg.querySelectorAll(
                "path, polygon, polyline, rect, circle, ellipse, line, text, tspan"
            );
            Array.from(shapes).forEach(function (el) {
                if (el.closest("[data-outside-stroke='1']") || isInvisibleFrameRect(el)) {
                    return;
                }
                if (fillOverride) {
                    const fillAttr = el.getAttribute("fill");
                    const styleFill = extractCssColor(el.getAttribute("style"), "fill") || (el.style && el.style.fill);
                    const current = fillAttr || styleFill;
                    if (!box.replacePaintServers && /^url\(/i.test(String(current || ""))) {
                        return;
                    }
                    el.setAttribute("fill", fill);
                    if (el.style) {
                        el.style.fill = fill;
                    }
                }
            });

            if (strokeOverride) {
                applyOutsideStrokeLayer(svg, stroke, strokeWidthPx > 0 ? strokeWidthUnits : 0, box);
            }
        }

        function serializeSvgBoxMarkup(svg) {
            if (!svg) {
                return { markup: "", inner: "" };
            }
            const markup = new XMLSerializer().serializeToString(svg);
            const inner = Array.from(svg.childNodes)
                .map(function (node) {
                    return new XMLSerializer().serializeToString(node);
                })
                .join("");
            return { markup: markup, inner: inner };
        }

        // ─── Display-only hairline boost ───────────────────────────────────────────
        // Rules live in ONE managed <style> per box (hairlineStyleEls, keyed by box id) in
        // document.head, scoped to the box host ([data-dn-hairline="<id>"]), OUTSIDE box.liveSvg,
        // so serializeSvgBoxMarkup, Break Apart, Weld, measuring and Export never see them.
        // Per stroke (selector / attribute value / inline value): screen = w * userToScreen
        // (box scale × zoom). Only if screen < 1.5 monitor px: display width = 1.5 / userToScreen;
        // otherwise NO rule. Never a shared multiplier.
        const HAIRLINE_MIN_DISPLAY_PX = 1.5;
        const hairlineSourceCache = new WeakMap();
        const hairlineStyleEls = new Map();
        let hairlineZoomRaf = 0;
        let hairlineLastZoom = null;

        function collectSourceStrokeWidths(markup) {
            const out = { cssRules: [], attrs: [], inline: [] };
            let docEl;
            try {
                docEl = new DOMParser().parseFromString(markup, "image/svg+xml").documentElement;
            } catch (e) {
                return out;
            }
            if (!docEl || docEl.querySelector("parsererror")) {
                return out;
            }
            const seenSel = {};
            Array.from(docEl.querySelectorAll("style")).forEach(function (styleEl) {
                const css = String(styleEl.textContent || "").replace(/\/\*[\s\S]*?\*\//g, "");
                const re = /([^{}]+)\{([^{}]*)\}/g;
                let m;
                while ((m = re.exec(css))) {
                    const sw = m[2].match(/stroke-width\s*:\s*([\d.+\-eE]+)/i);
                    const n = sw ? parseFloat(sw[1]) : NaN;
                    const sel = m[1].trim();
                    if (n > 0 && sel && !/^@/.test(sel)) {
                        // Later rule for same selector wins (CSS order).
                        if (seenSel[sel] != null) {
                            out.cssRules[seenSel[sel]].width = n;
                        } else {
                            seenSel[sel] = out.cssRules.length;
                            out.cssRules.push({ selector: sel, width: n });
                        }
                    }
                }
            });
            const seenAttr = {};
            Array.from(docEl.querySelectorAll("[stroke-width]")).forEach(function (el) {
                const raw = String(el.getAttribute("stroke-width")).trim();
                const n = parseFloat(raw);
                if (n > 0 && /^[\d.+\-eE]+$/.test(raw) && !seenAttr[raw]) {
                    seenAttr[raw] = 1;
                    out.attrs.push({ raw: raw, width: n });
                }
            });
            const seenInline = {};
            Array.from(docEl.querySelectorAll("[style]")).forEach(function (el) {
                const m = String(el.getAttribute("style")).match(/stroke-width\s*:\s*([\d.+\-eE]+)/i);
                const n = m ? parseFloat(m[1]) : NaN;
                if (n > 0 && !seenInline[m[1]]) {
                    seenInline[m[1]] = 1;
                    out.inline.push({ raw: m[1], width: n });
                }
            });
            return out;
        }

        /**
         * Pure: display-only CSS. userToScreen = monitor px per SVG user unit (box scale × zoom).
         * Each stroke independently: rule only when w*userToScreen < minPx; then width = minPx/userToScreen.
         */
        function buildHairlineBoostCss(scopeSel, widths, userToScreen, minPx) {
            if (!(userToScreen > 0) || !Number.isFinite(userToScreen)) {
                return "";
            }
            const floor = Math.max(0.1, Number(minPx) || HAIRLINE_MIN_DISPLAY_PX);
            const target = roundSvgStrokeNumber(floor / userToScreen);
            const needs = function (w) {
                return w * userToScreen < floor;
            };
            const decl = "{stroke-width:" + target + " !important}";
            const rules = [];
            widths.cssRules.forEach(function (r) {
                if (!needs(r.width)) {
                    return;
                }
                rules.push(
                    r.selector
                        .split(",")
                        .map(function (part) {
                            return scopeSel + " svg " + part.trim();
                        })
                        .join(",") + decl
                );
            });
            widths.attrs.forEach(function (a) {
                if (needs(a.width)) {
                    rules.push(scopeSel + ' svg [stroke-width="' + a.raw + '"]' + decl);
                }
            });
            widths.inline.forEach(function (a) {
                if (needs(a.width)) {
                    rules.push(
                        scopeSel + ' svg [style*="stroke-width:' + a.raw + '"],' +
                            scopeSel + ' svg [style*="stroke-width: ' + a.raw + '"]' + decl
                    );
                }
            });
            return rules.join("\n");
        }

        function removeHairlineStyle(boxId) {
            const el = hairlineStyleEls.get(boxId);
            if (el && el.parentNode) {
                el.parentNode.removeChild(el);
            }
            hairlineStyleEls.delete(boxId);
        }

        /** Drop tags for boxes no longer in boxes[] (delete, clear, cut, weld, break apart, load/undo). */
        function pruneHairlineStyles() {
            if (!hairlineStyleEls.size) {
                return;
            }
            const live = new Set(
                __S.boxes.map(function (b) {
                    return b.id;
                })
            );
            Array.from(hairlineStyleEls.keys()).forEach(function (id) {
                if (!live.has(id)) {
                    removeHairlineStyle(id);
                }
            });
        }

        // ─── Display-only convert hairline (box.displayHairline) ─────────────────────
        // Convert Outline objects carry no real stroke; the editor shows a ~1 monitor px black
        // outline on top instead. It is a cloned layer inside liveSvg marked
        // data-outside-stroke="1" (the existing editor-only convention: Export, Weld, Convert,
        // Break Apart and fill/stroke probes skip it) and is added AFTER serializeSvgBoxMarkup,
        // so box.svgMarkup never contains it. Width: vector-effect non-scaling-stroke measures in
        // the SVG viewport (CSS px); the canvas zoom is a CSS scale, so width = 1 / (monitor px per canvas px).
        // A real stroke set later (strokeOverride + width > 0 + colour) clears the flag.
        const DISPLAY_HAIRLINE_PX = 1;

        /** Monitor px per canvas px: the canvas's rendered width over its layout width (zoom and
         *  any fit scale of the stage); falls back to the zoom value before layout. */
        function canvasScreenScale() {
            const canvas = __S.els && __S.els.canvas;
            try {
                if (canvas && canvas.offsetWidth > 0) {
                    const r = canvas.getBoundingClientRect();
                    const k = r.width / canvas.offsetWidth;
                    if (k > 0 && Number.isFinite(k)) {
                        return k;
                    }
                }
            } catch (e) {
                // fall back to zoom
            }
            return __S.zoom > 0 ? __S.zoom : 1;
        }

        function boxHasRealStroke(box) {
            return !!(box && box.strokeOverride && Number(box.strokeWidth) > 0 && !isPaintNone(box.stroke));
        }

        function applyConvertDisplayHairline(box) {
            const svg = box && box.liveSvg;
            if (box && box.displayHairline && boxHasRealStroke(box)) {
                delete box.displayHairline;
            }
            if (!svg) {
                return;
            }
            let layer = svg.querySelector("[data-dn-display-hairline]");
            if (!box.displayHairline) {
                if (layer && layer.parentNode) {
                    layer.parentNode.removeChild(layer);
                }
                return;
            }
            const z = canvasScreenScale();
            const width = String(roundSvgStrokeNumber(DISPLAY_HAIRLINE_PX / z)) + "px";
            const join = STROKE_JOINS[box.strokeLineJoin] ? box.strokeLineJoin : "miter";
            const cap = STROKE_CAPS[box.strokeLineCap] ? box.strokeLineCap : "butt";
            const ml = Number(box.strokeMiterLimit);
            if (!layer) {
                const ns = "http://www.w3.org/2000/svg";
                const doc = svg.ownerDocument || document;
                layer = doc.createElementNS(ns, "g");
                layer.setAttribute("data-outside-stroke", "1");
                layer.setAttribute("data-dn-display-hairline", "1");
                layer.setAttribute("pointer-events", "none");
                layer.setAttribute("fill", "none");
                Array.from(svg.childNodes).forEach(function (node) {
                    if (node.nodeType !== 1) {
                        return;
                    }
                    const tag = svgNodeTag(node);
                    if (tag === "defs" || tag === "style" || tag === "title" || tag === "desc" || tag === "metadata") {
                        return;
                    }
                    if (node.getAttribute("data-outside-stroke") === "1") {
                        return;
                    }
                    layer.appendChild(node.cloneNode(true));
                });
                Array.from(layer.querySelectorAll("[data-outside-stroke]")).forEach(function (el) {
                    if (el.parentNode) {
                        el.parentNode.removeChild(el);
                    }
                });
                Array.from(layer.querySelectorAll("[id]")).forEach(function (el) {
                    el.removeAttribute("id");
                });
                stripInvisibleFrameRects(layer);
                svg.appendChild(layer);
            }
            Array.from(layer.querySelectorAll("*")).forEach(function (el) {
                if (!el.style) {
                    return;
                }
                el.style.setProperty("opacity", "1", "important");
                el.style.setProperty("mask", "none", "important");
                if (!STROKE_SHAPE_TAGS[svgNodeTag(el)]) {
                    return;
                }
                el.removeAttribute("class");
                el.style.setProperty("fill", "none", "important");
                el.style.setProperty("stroke", "#000000", "important");
                el.style.setProperty("stroke-opacity", "1", "important");
                el.style.setProperty("stroke-width", width, "important");
                el.style.setProperty("vector-effect", "non-scaling-stroke", "important");
                el.style.setProperty("stroke-linejoin", join, "important");
                el.style.setProperty("stroke-linecap", cap, "important");
                el.style.setProperty("stroke-miterlimit", String(Number.isFinite(ml) && ml >= 1 ? ml : 4), "important");
                el.style.setProperty("paint-order", "normal", "important");
            });
        }

        function applyHairlineDisplayBoost(box) {
            if (!box || box.id == null || typeof document === "undefined") {
                return;
            }
            applyConvertDisplayHairline(box);
            const source = box.svgMarkupOriginal || box.svgMarkup;
            const vb = box.viewBox;
            // Editor owns stroke once overridden; missing source/host -> no boost.
            if (!box.inner || box.strokeOverride || !source || !vb || !(vb.width > 0) || !(box.width > 0)) {
                removeHairlineStyle(box.id);
                return;
            }
            let cached = hairlineSourceCache.get(box);
            if (!cached || cached.source !== source) {
                cached = { source: source, widths: collectSourceStrokeWidths(source) };
                hairlineSourceCache.set(box, cached);
            }
            const sx = box.width / vb.width;
            const sy = vb.height > 0 && box.height > 0 ? box.height / vb.height : sx;
            const z = __S.zoom > 0 ? __S.zoom : 1;
            const userToScreen = Math.min(sx, sy) * z;
            const scopeSel = '[data-dn-hairline="' + box.id + '"]';
            const css = buildHairlineBoostCss(scopeSel, cached.widths, userToScreen, HAIRLINE_MIN_DISPLAY_PX);
            box.inner.setAttribute("data-dn-hairline", String(box.id));
            if (!css) {
                removeHairlineStyle(box.id);
                return;
            }
            let styleEl = hairlineStyleEls.get(box.id);
            if (!styleEl || !styleEl.isConnected) {
                styleEl = document.getElementById("dn-hairline-" + box.id) || document.createElement("style");
                styleEl.id = "dn-hairline-" + box.id;
                styleEl.setAttribute("data-dn-display-only", "hairline");
                if (!styleEl.isConnected) {
                    document.head.appendChild(styleEl);
                }
                hairlineStyleEls.set(box.id, styleEl);
            }
            if (styleEl.textContent !== css) {
                styleEl.textContent = css;
            }
        }

        /** Zoom changed -> recompute (one rAF per frame; skipped when zoom unchanged). */
        function scheduleHairlineZoomRefresh() {
            if (hairlineLastZoom === __S.zoom || hairlineZoomRaf) {
                return;
            }
            const run = function () {
                hairlineZoomRaf = 0;
                hairlineLastZoom = __S.zoom;
                pruneHairlineStyles();
                __S.boxes.forEach(function (box) {
                    if (isSvgItem(box)) {
                        applyHairlineDisplayBoost(box);
                    }
                });
            };
            if (typeof requestAnimationFrame === "function") {
                hairlineZoomRaf = requestAnimationFrame(run);
            } else {
                run();
            }
        }

        function refreshSvgPaint(box) {
            if (!isSvgItem(box) || !box.inner) {
                return;
            }
            const sourceMarkup = box.svgMarkupOriginal || box.svgMarkup;
            if (!sourceMarkup) {
                return;
            }
            const preserve =
                box.preserveAspectRatio ||
                (box.convertedFromText || box.shapeKind ? "none" : "xMidYMid meet");
            const liveSvg = mountSvgInto(box.inner, sourceMarkup, {
                preserveAspectRatio: preserve,
            });
            box.liveSvg = liveSvg;
            if (!liveSvg) {
                return;
            }
            uniquifyBoxSvgIds(liveSvg, box.id);
            stripInvisibleFrameRects(liveSvg);
            if (box.fillOverride || box.strokeOverride) {
                paintSvgDocument(liveSvg, box);
                const painted = serializeSvgBoxMarkup(liveSvg);
                box.svgMarkup = painted.markup;
                box.svgInner = painted.inner;
            } else {
                box.svgMarkup = box.svgMarkupOriginal || box.svgMarkup;
                box.svgInner = box.svgInnerOriginal || box.svgInner;
            }
            applyLiveStrokeJoin(liveSvg, box);
            applyHairlineDisplayBoost(box);
        }

        return {
            isPaintNone,
            isInvisibleFrameRect,
            stripInvisibleFrameRects,
            extractCssColor,
            cssColorToHex,
            detectSvgPaint,
            svgStrokeWidthToPanelPx,
            strokeImportFromDetected,
            normalizeStrokeLineJoin,
            clampStrokeMiterLimit,
            detectSvgLineJoin,
            normalizeStrokeJoinSource,
            normalizeMiterLimitSource,
            summarizeStrokeSources,
            detectSvgStrokeSourceFields,
            resolveStrokeLineJoin,
            resolveStrokeMiterLimit,
            displayStrokeLineJoin,
            displayStrokeMiterLimit,
            applyLiveStrokeJoin,
            normalizeBoxStrokeModel,
            outsideStrokeWidth,
            applyOutsideTextStroke,
            svgGraphicKeepOut,
            svgNodeTag,
            clearOutsideStrokeLayer,
            stripElementStroke,
            listSvgGraphicChildren,
            applyOutsideStrokeLayer,
            paintSvgDocument,
            serializeSvgBoxMarkup,
            collectSourceStrokeWidths,
            buildHairlineBoostCss,
            removeHairlineStyle,
            pruneHairlineStyles,
            applyHairlineDisplayBoost,
            scheduleHairlineZoomRefresh,
            refreshSvgPaint,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignPaint = { create };
})();
