/**
 * تبدیل متن به path با opentype.js و جوش اختیاری (Weld) با paper.js
 * خروجی SVG سازگار با ساختار Corel-like
 */
(function (global) {
    "use strict";

    const CSS_PPI = 96;
    const COREL_UNITS_PER_CM = 1000;
    const PX_TO_CM = 2.54 / CSS_PPI;
    const PX_TO_COREL = PX_TO_CM * COREL_UNITS_PER_CM;
    // باید با .design-textbox-input padding و border کادر یکی باشد
    const TEXT_PAD_X = 10;
    const TEXT_PAD_Y = 6;
    const TEXT_BORDER = 1;

    function textBoxContentInset() {
        return {
            x: TEXT_PAD_X + TEXT_BORDER,
            y: TEXT_PAD_Y + TEXT_BORDER,
        };
    }

    function cssLineBaseline(font, fontSize, padY, lineIndex) {
        const size = Number(fontSize) || 0;
        const upm = Math.max(1, Number(font && font.unitsPerEm) || 1000);
        const ascent = (Number(font && font.ascender) / upm) * size;
        const descent = Math.abs(Number(font && font.descender) / upm) * size;
        const lineHeight = size * 1.35;
        const extra = lineHeight - (ascent + descent);
        const halfLeading = extra / 2;
        return padY + halfLeading + ascent + (Number(lineIndex) || 0) * lineHeight;
    }

    // DesignVectorFonts: moved to designs-vector-fonts.js (window.DesignVectorFonts.create bridge). Hoisted wrappers keep names/identity.
    // Shared live state for every DesignX.create bridge (getters/setters over the editor-local bindings).
    const __S = {
        get FONT_URLS() { return __designVectorFontsApi.__state.FONT_URLS; },
        get PX_TO_COREL() { return PX_TO_COREL; },
        get __designVectorShapingApi() { return __designVectorShapingApi; },
        set __designVectorShapingApi(v) { __designVectorShapingApi = v; },
        get customFontBuffers() { return __designVectorFontsApi.__state.customFontBuffers; },
        get fontCache() { return __designVectorFontsApi.__state.fontCache; },
        get global() { return global; },
        set global(v) { global = v; },
    };

    var __designVectorFontsApi = window.DesignVectorFonts.create({
        state: __S, forEachGlyph, measureGlyphRunWidth, otPathToD, splitGlyphContours,
        toVisualRtlRunWithColors, weldPathData,
    });

    function compactCorelPathD() { return __designVectorFontsApi.compactCorelPathD.apply(this, arguments); }
    function ensureOpentype() { return __designVectorFontsApi.ensureOpentype.apply(this, arguments); }
    function ensurePaper() { return __designVectorFontsApi.ensurePaper.apply(this, arguments); }
    function getHarfBuzzApi() { return __designVectorFontsApi.getHarfBuzzApi.apply(this, arguments); }
    function harfBuzzMissingWarning() { return __designVectorFontsApi.harfBuzzMissingWarning.apply(this, arguments); }
    function hasArabicScript() { return __designVectorFontsApi.hasArabicScript.apply(this, arguments); }
    function needsComplexArabicShaping() { return __designVectorFontsApi.needsComplexArabicShaping.apply(this, arguments); }
    function normalizeHexColor() { return __designVectorFontsApi.normalizeHexColor.apply(this, arguments); }
    function pxToCorelUnits() { return __designVectorFontsApi.pxToCorelUnits.apply(this, arguments); }
    function scalePathDataToCorel() { return __designVectorFontsApi.scalePathDataToCorel.apply(this, arguments); }
    function toVisualRtlRun() { return __designVectorFontsApi.toVisualRtlRun.apply(this, arguments); }

    // DesignVectorShaping: moved to designs-vector-shaping.js (window.DesignVectorShaping.create bridge). Hoisted wrappers keep names/identity.
    var __designVectorShapingApi = window.DesignVectorShaping.create({
        state: __S, ensureOpentype, getHarfBuzzApi, harfBuzzMissingWarning, hasArabicScript,
        needsComplexArabicShaping, splitGlyphContours, weldPathData,
    });

    function collectGlyphWarnings() { return __designVectorShapingApi.collectGlyphWarnings.apply(this, arguments); }
    function describeFont() { return __designVectorShapingApi.describeFont.apply(this, arguments); }
    function emitGlyphPathChunks() { return __designVectorShapingApi.emitGlyphPathChunks.apply(this, arguments); }
    function forEachGlyph() { return __designVectorShapingApi.forEachGlyph.apply(this, arguments); }
    function glyphRunToPathData() { return __designVectorShapingApi.glyphRunToPathData.apply(this, arguments); }
    function layoutLogicalLine() { return __designVectorShapingApi.layoutLogicalLine.apply(this, arguments); }
    function loadFont() { return __designVectorShapingApi.loadFont.apply(this, arguments); }
    function measureGlyphRunWidth() { return __designVectorShapingApi.measureGlyphRunWidth.apply(this, arguments); }
    function measureTextSync() { return __designVectorShapingApi.measureTextSync.apply(this, arguments); }
    function onFontReady() { return __designVectorShapingApi.onFontReady.apply(this, arguments); }
    function otPathToD() { return __designVectorShapingApi.otPathToD.apply(this, arguments); }
    function outlinesFromGlyphRun() { return __designVectorShapingApi.outlinesFromGlyphRun.apply(this, arguments); }
    function prefetchFont() { return __designVectorShapingApi.prefetchFont.apply(this, arguments); }
    function registerCustomFont() { return __designVectorShapingApi.registerCustomFont.apply(this, arguments); }
    function shapeWithHarfBuzz() { return __designVectorShapingApi.shapeWithHarfBuzz.apply(this, arguments); }

    // DesignVectorPath: moved to designs-vector-path.js (window.DesignVectorPath.create bridge). Hoisted wrappers keep names/identity.
    var __designVectorPathApi = window.DesignVectorPath.create({
        state: __S, dropPaperItem, ensurePaper, forEachGlyph, glyphRunToPathData, measureGlyphRunWidth,
        normalizeFillRuleName, normalizeHexColor, otPathToD, paperItemToAbsoluteD,
    });

    function bakeItemToPathData() { return __designVectorPathApi.bakeItemToPathData.apply(this, arguments); }
    function boundsFromPathD() { return __designVectorPathApi.boundsFromPathD.apply(this, arguments); }
    function boundsFullyContain() { return __designVectorPathApi.boundsFullyContain.apply(this, arguments); }
    function boundsOverlap() { return __designVectorPathApi.boundsOverlap.apply(this, arguments); }
    function pathReallyContainsPath() { return __designVectorPathApi.pathReallyContainsPath.apply(this, arguments); }
    function splitCompoundPath() { return __designVectorPathApi.splitCompoundPath.apply(this, arguments); }
    function splitGlyphContours() { return __designVectorPathApi.splitGlyphContours.apply(this, arguments); }
    function splitPathSubpaths() { return __designVectorPathApi.splitPathSubpaths.apply(this, arguments); }
    function toVisualRtlRunWithColors() { return __designVectorPathApi.toVisualRtlRunWithColors.apply(this, arguments); }

    // DesignVectorBoolean: moved to designs-vector-boolean.js (window.DesignVectorBoolean.create bridge). Hoisted wrappers keep names/identity.
    var __designVectorBooleanApi = window.DesignVectorBoolean.create({
        state: __S, boundsFullyContain, pathReallyContainsPath, splitPathSubpaths,
    });

    function buildPathItemFromSubpaths() { return __designVectorBooleanApi.buildPathItemFromSubpaths.apply(this, arguments); }
    function dropPaperItem() { return __designVectorBooleanApi.dropPaperItem.apply(this, arguments); }
    function materializeRegion() { return __designVectorBooleanApi.materializeRegion.apply(this, arguments); }
    function normalizeFillRuleName() { return __designVectorBooleanApi.normalizeFillRuleName.apply(this, arguments); }
    function paperItemToAbsoluteD() { return __designVectorBooleanApi.paperItemToAbsoluteD.apply(this, arguments); }
    function setItemFillRule() { return __designVectorBooleanApi.setItemFillRule.apply(this, arguments); }
    function uniteRegions() { return __designVectorBooleanApi.uniteRegions.apply(this, arguments); }
    function uniteRequired() { return __designVectorBooleanApi.uniteRequired.apply(this, arguments); }

    // DesignVectorStroke: moved to designs-vector-stroke.js (window.DesignVectorStroke.create bridge). Hoisted wrappers keep names/identity.
    var __designVectorStrokeApi = window.DesignVectorStroke.create({
        state: __S, dropPaperItem, materializeRegion, setItemFillRule, splitPathSubpaths, uniteRequired,
    });

    function finalizeOutlineRegion() { return __designVectorStrokeApi.finalizeOutlineRegion.apply(this, arguments); }
    function strokeOutlineRegion() { return __designVectorStrokeApi.strokeOutlineRegion.apply(this, arguments); }
    // DesignVectorWeld: moved to designs-vector-weld.js (window.DesignVectorWeld.create bridge). Hoisted wrappers keep names/identity.
    var __designVectorWeldApi = window.DesignVectorWeld.create({
        state: __S, bakeItemToPathData, boundsFromPathD, boundsOverlap, ensurePaper, finalizeOutlineRegion,
        materializeRegion, normalizeFillRuleName, setItemFillRule, splitPathSubpaths, strokeOutlineRegion,
        uniteRegions, uniteRequired,
    });

    function splitWeldSubpaths() { return __designVectorWeldApi.splitWeldSubpaths.apply(this, arguments); }
    function weldPathData() { return __designVectorWeldApi.weldPathData.apply(this, arguments); }

    // DesignVectorTextPath: moved to designs-vector-textpath.js (window.DesignVectorTextPath.create bridge). Hoisted wrappers keep names/identity.
    var __designVectorTextPathApi = window.DesignVectorTextPath.create({
        state: __S, collectGlyphWarnings, compactCorelPathD, cssLineBaseline, emitGlyphPathChunks,
        ensureOpentype, hasArabicScript, layoutLogicalLine, loadFont, normalizeHexColor, outlinesFromGlyphRun,
        scalePathDataToCorel, textBoxContentInset, weldPathData,
    });

    function textBoxToWeldedPath() { return __designVectorTextPathApi.textBoxToWeldedPath.apply(this, arguments); }

    function getCorelStyleRegistry() {
        const fills = new Map();
        const strokes = new Map();
        let fillIndex = 0;
        let strokeIndex = 0;

        return {
            fillClass(color) {
                const hex = normalizeHexColor(color);
                if (!fills.has(hex)) {
                    fills.set(hex, "fil" + fillIndex++);
                }
                return fills.get(hex);
            },
            strokeClass(color, widthPx) {
                const hex = normalizeHexColor(color);
                const width = Math.max(0, Number(widthPx) || 0);
                const key = hex + "|" + width;
                if (!strokes.has(key)) {
                    strokes.set(key, {
                        className: "str" + strokeIndex++,
                        hex: hex,
                        width: width,
                    });
                }
                return strokes.get(key).className;
            },
            buildCss() {
                const lines = [];
                fills.forEach(function (className, hex) {
                    lines.push("    ." + className + " {fill:" + hex + "}");
                });
                strokes.forEach(function (item) {
                    // Native document thickness (no outside x2). width is canvas CSS px.
                    const sw = Math.max(0.01, item.width * PX_TO_COREL);
                    lines.push(
                        "    ." +
                            item.className +
                            " {stroke:" +
                            item.hex +
                            ";stroke-width:" +
                            Math.round(sw * 100) / 100 +
                            "}"
                    );
                });
                return lines.join("\n");
            },
        };
    }

    // pageFrame: {x,y,width,height} editor CSS px + optional {widthMm,heightMm} exact physical A4.
    // Root width/height/viewBox use exact mm when present (no paperW px round-trip).
    // Object transforms still use world CSS px -> corel via pxToCorelUnits elsewhere.
    // unitCfg: optional { id, label, pxPerUnit, decimals } from getUnitConfig(); root width/height unit suffix.
    function buildCorelSvgDocument(pageFrame, bodyLines, styles, unitCfg) {
        const frame = pageFrame && typeof pageFrame === "object" ? pageFrame : { width: 1, height: 1 };
        const widthMm = Number(frame.widthMm);
        const heightMm = Number(frame.heightMm);
        const hasExactMm = Number.isFinite(widthMm) && widthMm > 0 && Number.isFinite(heightMm) && heightMm > 0;
        // 1 mm = COREL_UNITS_PER_CM/10 user units (1000 uu/cm -> 100 uu/mm).
        const MM_TO_COREL = COREL_UNITS_PER_CM / 10;
        const vbW = hasExactMm
            ? Math.max(1, Math.round(widthMm * MM_TO_COREL))
            : Math.max(1, pxToCorelUnits(frame.width));
        const vbH = hasExactMm
            ? Math.max(1, Math.round(heightMm * MM_TO_COREL))
            : Math.max(1, pxToCorelUnits(frame.height));
        // Root presentation size: convert exact mm -> selected unit (not rounded paper px).
        const cfg = unitCfg && typeof unitCfg === "object" ? unitCfg : null;
        const unitId = (cfg && (cfg.id || cfg.label)) || "cm";
        const unitLabel = (cfg && (cfg.label || cfg.id)) || "cm";
        const decimals = cfg && Number.isFinite(Number(cfg.decimals))
            ? Math.max(0, Number(cfg.decimals))
            : 3;
        const mmToPresentation = function (mm) {
            let raw;
            switch (unitId) {
                case "mm":
                    raw = mm;
                    break;
                case "cm":
                    raw = mm / 10;
                    break;
                case "m":
                    raw = mm / 1000;
                    break;
                case "in":
                    raw = mm / 25.4;
                    break;
                case "px":
                    // Exact mm -> CSS px via CSS_PPI; do not reuse Math.round(paper) path.
                    raw = (mm / 25.4) * CSS_PPI;
                    break;
                default: {
                    // Unknown unit: fall back through pxPerUnit from exact mm->px.
                    const px = (mm / 25.4) * CSS_PPI;
                    const pxPerUnit = cfg && Number(cfg.pxPerUnit) > 0
                        ? Number(cfg.pxPerUnit)
                        : 1 / PX_TO_CM;
                    raw = px / pxPerUnit;
                    break;
                }
            }
            const rounded = Number(Number(raw).toFixed(decimals));
            // No 1px / 0.01 floor: tiny pages (e.g. 0.1mm) must export their exact size.
            return rounded > 0 ? rounded : Number(raw);
        };
        const pxToPresentation = function (px) {
            const pxPerUnit = cfg && Number(cfg.pxPerUnit) > 0
                ? Number(cfg.pxPerUnit)
                : 1 / PX_TO_CM;
            const raw = Number(px) / pxPerUnit;
            const rounded = Number(raw.toFixed(decimals));
            return rounded > 0 ? rounded : Number(raw);
        };
        const widthU = hasExactMm
            ? mmToPresentation(widthMm)
            : pxToPresentation(frame.width);
        const heightU = hasExactMm
            ? mmToPresentation(heightMm)
            : pxToPresentation(frame.height);
        const css = styles.buildCss();

        return (
            '<?xml version="1.0" encoding="UTF-8"?>\n' +
            '<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">\n' +
            "<!-- Creator: DesignNext -->\n" +
            '<svg xmlns="http://www.w3.org/2000/svg" xml:space="preserve" width="' +
            widthU +
            unitLabel +
            '" height="' +
            heightU +
            unitLabel +
            '" version="1.1" ' +
            'style="shape-rendering:geometricPrecision; text-rendering:geometricPrecision; image-rendering:optimizeQuality; fill-rule:evenodd; clip-rule:evenodd" ' +
            'viewBox="0 0 ' +
            vbW +
            " " +
            vbH +
            '"\n' +
            ' xmlns:xlink="http://www.w3.org/1999/xlink">\n' +
            " <defs>\n" +
            '  <style type="text/css">\n' +
            "   <![CDATA[\n" +
            css +
            "\n" +
            "   ]]>\n" +
            "  </style>\n" +
            " </defs>\n" +
            ' <g id="Layer_x0020_1">\n' +
            '  <metadata id="CorelCorpID_0Corel-Layer"/>\n' +
            bodyLines.join("\n") +
            "\n </g>\n" +
            "</svg>\n"
        );
    }


    /**
     * Stroke ribbon -> filled path d.
     * Returns { d } or null. Cleans up Paper items.
     * skipResolve defers resolveCrossings/reorient to the final union.
     */
    function outlinePathFromStroke(d, width, fillRule, strokeStyle) {
        if (!d || !(Number(width) > 0.05)) {
            return null;
        }
        const skipResolve = !!(strokeStyle && strokeStyle.skipResolve);
        try {
            ensurePaper();
            paper.project.clear();
            let region = strokeOutlineRegion(d, width, fillRule, strokeStyle);
            if (!skipResolve) {
                region = finalizeOutlineRegion(region);
            }
            if (!region) {
                paper.project.clear();
                return null;
            }
            const outD = bakeItemToPathData(region);
            dropPaperItem(region);
            paper.project.clear();
            if (!outD || String(outD).replace(/[\sMZLz]/gi, "").length < 8) {
                return null;
            }
            return { d: outD };
        } catch (e) {
            try {
                paper.project.clear();
            } catch (e2) {
                // ignore
            }
            console.warn("outlinePathFromStroke failed:", e);
            return null;
        }
    }

    /**
     * Unite stroke outlines for several path entries.
     * Pre-outlined polygons (entry.outlined) are united as-is.
     * resolveCrossings then reorient run once on the final union.
     * Returns { d } or null.
     */
    function outlinePathsUnited(entries) {
        const list = (entries || []).filter(function (entry) {
            return entry && entry.d && Number(entry.strokeWidth) > 0.05;
        });
        if (!list.length) {
            return null;
        }
        try {
            ensurePaper();
            paper.project.clear();
            let acc = null;
            list.forEach(function (entry) {
                let region = null;
                if (entry.outlined) {
                    region = buildPathItemFromSubpaths(entry.d);
                } else {
                    region = strokeOutlineRegion(entry.d, entry.strokeWidth, entry.fillRule, {
                        lineCap: entry.lineCap,
                        lineJoin: entry.lineJoin,
                        miterLimit: entry.miterLimit,
                    });
                }
                if (region) {
                    acc = uniteRequired(acc, region, "Outline paths union");
                }
            });
            acc = finalizeOutlineRegion(acc);
            if (!acc) {
                paper.project.clear();
                return null;
            }
            const outD = bakeItemToPathData(acc);
            dropPaperItem(acc);
            paper.project.clear();
            if (!outD || String(outD).replace(/[\sMZLz]/gi, "").length < 8) {
                return null;
            }
            return { d: outD };
        } catch (e) {
            try {
                paper.project.clear();
            } catch (e2) {
                // ignore
            }
            console.warn("outlinePathsUnited failed:", e);
            return null;
        }
    }

    /**
     * Drop zero-length segments before stroking (font glyphs often end with a curve that lands
     * exactly on the start point, or carry "L p p" duplicates). A zero-length segment has no
     * tangent and breaks the stroke band at that vertex. Shape is unchanged. Used only by
     * outlinePathForPosition (Convert Outline keeps its own path, step 7).
     */
    function cleanStrokeSubpaths(d) {
        try {
            ensurePaper();
        } catch (e) {
            return d;
        }
        const eps = 1e-6;
        return splitPathSubpaths(d).map(function (sd) {
            let path = null;
            try {
                path = new paper.Path(sd);
            } catch (e) {
                return sd;
            }
            if (!path || !path.segments || path.segments.length < 2) {
                dropPaperItem(path);
                return sd;
            }
            for (let i = path.segments.length - 1; i > 0; i--) {
                const a = path.segments[i - 1];
                const b = path.segments[i];
                if (a.point.getDistance(b.point) < eps) {
                    a.handleOut = b.handleOut;
                    b.remove();
                }
            }
            if (path.closed && path.segments.length > 2) {
                const first = path.firstSegment;
                const last = path.lastSegment;
                if (first.point.getDistance(last.point) < eps) {
                    first.handleIn = last.handleIn;
                    last.remove();
                }
            }
            const out = path.segments.length >= 2 ? path.pathData : sd;
            dropPaperItem(path);
            return out || sd;
        }).join(" ");
    }

    /** In-place: merge consecutive coincident segments (zero-length curves upset Paper booleans). */
    function dropDegenerateSegments(item, eps) {
        const e = eps || 1e-6;
        if (!item || !item.segments) {
            return item;
        }
        for (let i = item.segments.length - 1; i > 0; i--) {
            const a = item.segments[i - 1];
            const b = item.segments[i];
            if (a.point.getDistance(b.point) < e) {
                a.handleOut = b.handleOut;
                b.remove();
            }
        }
        if (item.closed && item.segments.length > 2) {
            const first = item.firstSegment;
            const last = item.lastSegment;
            if (first.point.getDistance(last.point) < e) {
                first.handleIn = last.handleIn;
                last.remove();
            }
        }
        return item;
    }

    /**
     * Robust stroke band (full width `width`) for one subpath: union of simple pieces instead of
     * one long self-overlapping outline. Pieces = one ribbon per curve (left offset forward,
     * right offset back), one join wedge per vertex on its outer side (miter/round/bevel via
     * the shared appendJoin), and caps for open ends. buildClosedStroke/buildOpenStroke draw the
     * whole band as one contour and resolveCrossings can drop whole spans of it on curved glyphs
     * (e.g. the right side of an "O"); per-piece union does not depend on that.
     */
    function ribbonStrokeBand(sd, width, style) {
        const S = __designVectorStrokeApi;
        const radius = (Number(width) || 0) / 2;
        if (!(radius > 0.025)) {
            return null;
        }
        let path = null;
        try {
            path = new paper.Path(sd);
        } catch (e) {
            path = null;
        }
        if (!path || !path.curves || !path.curves.length) {
            dropPaperItem(path);
            return null;
        }
        const st = S.normalizeStrokeStyle(style);
        const closed = !!path.closed;
        const infos = [];
        path.curves.forEach(function (c) {
            const info = S.bezierStrokeRibbon(c, radius);
            if (info) {
                infos.push(info);
            }
        });
        dropPaperItem(path);
        const n = infos.length;
        if (!n) {
            return null;
        }
        const pieces = [];
        infos.forEach(function (info) {
            const r = new paper.Path();
            r.add(S.sideEnd(info, "left", true));
            S.appendOffsetPieces(r, info.left, false);
            r.lineTo(S.sideEnd(info, "right", false));
            S.appendOffsetPieces(r, info.right, true);
            r.closed = true;
            pieces.push(r);
        });
        const joins = closed ? n : n - 1;
        for (let i = 0; i < joins; i++) {
            const a = infos[i];
            const b = infos[(i + 1) % n];
            [1, -1].forEach(function (sign) {
                const side = sign === 1 ? "left" : "right";
                const from = S.sideEnd(a, side, false);
                const to = S.sideEnd(b, side, true);
                if (S.pointDistance(from, to) < 1e-5 || !S.joinSideIsOuter(sign, a.tan1, b.tan0)) {
                    return;
                }
                const wedge = new paper.Path();
                wedge.add(a.p1);
                wedge.add(from);
                S.appendJoin(wedge, from, to, a.p1, a.tan1, b.tan0, radius, st, sign, a.tan1, b.tan0);
                wedge.closed = true;
                pieces.push(wedge);
            });
        }
        if (!closed && st.lineCap !== "butt") {
            const last = infos[n - 1];
            const capEnd = new paper.Path();
            const lFrom = S.sideEnd(last, "left", false);
            capEnd.add(lFrom);
            S.appendCap(capEnd, last.p1, lFrom, S.sideEnd(last, "right", false), last.tan1, radius, true, st.lineCap);
            capEnd.closed = true;
            pieces.push(capEnd);
            const first = infos[0];
            const capStart = new paper.Path();
            const rFrom = S.sideEnd(first, "right", true);
            capStart.add(rFrom);
            S.appendCap(capStart, first.p0, rFrom, S.sideEnd(first, "left", true), first.tan0, radius, false, st.lineCap);
            capStart.closed = true;
            pieces.push(capStart);
        }
        pieces.forEach(function (piece) {
            dropDegenerateSegments(piece);
            setItemFillRule(piece, "nonzero");
        });
        // Balanced pairwise union keeps each boolean small.
        let level = pieces;
        while (level.length > 1) {
            const next = [];
            for (let i = 0; i < level.length; i += 2) {
                next.push(i + 1 < level.length ? uniteRequired(level[i], level[i + 1], "Stroke piece union") : level[i]);
            }
            level = next;
        }
        return level[0] || null;
    }

    /** United stroke band (full width `width`) of every subpath. */
    function positionStrokeBand(subpaths, width, fillRule, style) {
        let acc = null;
        subpaths.forEach(function (sd) {
            const band = ribbonStrokeBand(sd, width, style);
            if (band) {
                acc = uniteRequired(acc, band, "Stroke band union");
            }
        });
        return acc;
    }

    /** Legacy band: shared strokeOutlineRegion (buildClosedStroke / buildOpenStroke) per subpath. */
    function legacyStrokeBand(subpaths, width, fillRule, style) {
        let acc = null;
        subpaths.forEach(function (sd) {
            const band = strokeOutlineRegion(sd, width, fillRule, style);
            if (band) {
                acc = uniteRequired(acc, band, "Stroke band union");
            }
        });
        return acc;
    }

    /** One candidate ring with a given band builder. Returns d or "" (Paper project is cleared). */
    function positionRingWith(bandFn, closed, open, w, fillRule, style, pos, interiorMode) {
        const garbage = [];
        try {
            paper.project.clear();
            let acc = null;
            if (closed.length && interiorMode) {
                // Convert Outline (step 7): filled silhouette = interior ∪ real band.
                // inside -> the band lies inside the interior, so the result is the interior.
                const interior = materializeRegion(closed.join(" "), fillRule != null ? fillRule : "nonzero");
                if (!interior) {
                    paper.project.clear();
                    return "";
                }
                acc = interior;
                if (pos !== "inside") {
                    const band = bandFn(closed, pos === "center" ? w : 2 * w, fillRule, style);
                    if (!band) {
                        paper.project.clear();
                        return "";
                    }
                    acc = uniteRequired(interior, band, "Outline interior union");
                }
            } else if (closed.length && pos === "center") {
                acc = bandFn(closed, w, fillRule, style);
            } else if (closed.length) {
                const band = bandFn(closed, 2 * w, fillRule, style);
                const interior = materializeRegion(closed.join(" "), fillRule != null ? fillRule : "nonzero");
                garbage.push(band, interior);
                if (band && interior) {
                    acc = pos === "outside" ? band.subtract(interior) : band.intersect(interior);
                } else if (band && pos === "outside") {
                    acc = band;
                }
            }
            if (open.length) {
                const openBand = bandFn(open, w, fillRule, style);
                if (openBand) {
                    acc = uniteRequired(acc, openBand, "Open stroke union");
                }
            }
            garbage.forEach(function (item) {
                if (item && item !== acc) {
                    dropPaperItem(item);
                }
            });
            acc = finalizeOutlineRegion(acc);
            const outD = acc ? bakeItemToPathData(acc) : "";
            paper.project.clear();
            return outD && String(outD).replace(/[\sMZLz]/gi, "").length >= 8 ? outD : "";
        } catch (e) {
            try {
                paper.project.clear();
            } catch (e2) {
                // ignore
            }
            return "";
        }
    }

    /**
     * Raster check of a ring against the browser's own stroke (Canvas2D, synchronous):
     * reference = stroke(2w) masked by the fill region (outside: destination-out, inside:
     * destination-in), open subpaths stroked at w; candidate = ring filled nonzero.
     * Returns the mismatch as a fraction of the reference pixels, or null without a canvas.
     */
    function ringRasterMismatch(closed, open, ringD, w, fillRule, style, pos, interiorMode) {
        if (typeof document === "undefined" || typeof Path2D === "undefined") {
            return null;
        }
        let bounds = null;
        try {
            paper.project.clear();
            const probe = buildPathItemFromSubpaths(closed.concat(open).join(" "));
            bounds = probe ? probe.bounds : null;
            paper.project.clear();
        } catch (e) {
            bounds = null;
        }
        if (!bounds || !(bounds.width > 0 || bounds.height > 0)) {
            return null;
        }
        const pad = 2 * w + 2;
        const span = Math.max(bounds.width, bounds.height) + 2 * pad;
        const scale = Math.min(2000 / span, Math.max(500 / span, 8 / w));
        const cw = Math.max(8, Math.ceil((bounds.width + 2 * pad) * scale));
        const ch = Math.max(8, Math.ceil((bounds.height + 2 * pad) * scale));
        function ctxFor() {
            const c = document.createElement("canvas");
            c.width = cw;
            c.height = ch;
            const g = c.getContext("2d");
            g.setTransform(scale, 0, 0, scale, (pad - bounds.x) * scale, (pad - bounds.y) * scale);
            return g;
        }
        const rule = fillRule === "evenodd" ? "evenodd" : "nonzero";
        const ref = ctxFor();
        const cand = ctxFor();
        if (!ref || !cand) {
            return null;
        }
        ref.lineJoin = style.lineJoin === "round" || style.lineJoin === "bevel" ? style.lineJoin : "miter";
        ref.miterLimit = Number(style.miterLimit) >= 1 ? Number(style.miterLimit) : 4;
        ref.lineCap = style.lineCap === "round" || style.lineCap === "square" ? style.lineCap : "butt";
        ref.strokeStyle = "#000";
        ref.fillStyle = "#000";
        let fillOnly = null;
        if (closed.length && interiorMode) {
            // Filled silhouette reference: browser fill + browser stroke (inside adds nothing).
            const closedPath = new Path2D(closed.join(" "));
            if (pos !== "inside") {
                ref.lineWidth = pos === "center" ? w : 2 * w;
                ref.stroke(closedPath);
            }
            ref.fill(closedPath, rule);
            fillOnly = ctxFor();
            fillOnly.fillStyle = "#000";
            fillOnly.fill(closedPath, rule);
        } else if (closed.length) {
            const closedPath = new Path2D(closed.join(" "));
            ref.lineWidth = pos === "center" ? w : 2 * w;
            ref.stroke(closedPath);
            if (pos !== "center") {
                ref.globalCompositeOperation = pos === "outside" ? "destination-out" : "destination-in";
                ref.fill(closedPath, rule);
                ref.globalCompositeOperation = "source-over";
            }
        }
        if (open.length) {
            ref.lineWidth = w;
            ref.stroke(new Path2D(open.join(" ")));
        }
        cand.fillStyle = "#000";
        cand.fill(new Path2D(ringD), "nonzero");
        const a = ref.getImageData(0, 0, cw, ch).data;
        const b = cand.getImageData(0, 0, cw, ch).data;
        const f = fillOnly ? fillOnly.getImageData(0, 0, cw, ch).data : null;
        // Mask compositing and direct fills round edge coverage differently.
        // For narrow bands compare support within one sample in both directions.
        if (!f && w * scale <= 8.001) {
            const threshold = Math.min(24, 32 * w * scale);
            function nearby(data, i) {
                const x = (i >> 2) % cw;
                for (let dy = -1; dy <= 1; dy++) {
                    const j = i + dy * cw * 4;
                    if (data[j] > threshold || (x && data[j - 4] > threshold) ||
                        (x + 1 < cw && data[j + 4] > threshold)) return true;
                }
                return false;
            }
            let samples = 0;
            let missing = 0;
            for (let i = 3; i < a.length; i += 4) {
                const source = a[i] > threshold;
                const target = b[i] > threshold;
                if (source) samples++;
                if (source !== target && !nearby(source ? b : a, i)) missing++;
            }
            return samples ? missing / samples : 1;
        }
        let refPx = 0;
        let bandPx = 0;
        let diff = 0;
        for (let i = 3; i < a.length; i += 4) {
            const ra = a[i] > 127;
            if (ra) {
                refPx++;
                if (f && !(f[i] > 127)) {
                    bandPx++;
                }
            }
            if (ra !== b[i] > 127) {
                diff++;
            }
        }
        // Filled mode: measure against the visible band outside the fill (stricter than the
        // whole silhouette, so a gap in the band is not hidden by a large interior).
        const denom = f && pos !== "inside" && bandPx > 0 ? bandPx : refPx;
        return denom ? diff / denom : (diff ? 1 : 0);
    }

    // A rounded rectangle has four axis-aligned sides with tangent corners.
    // Its stroke must reach all four extrema, even below raster resolution.
    function roundedStrokeBounds(d, w, pos) {
        if (!/[cq]/i.test(d)) return null;
        const path = new paper.Path({ pathData: d, insert: false });
        const curves = path.curves;
        if (!path.closed || curves.length !== 8) return null;
        const bounds = path.bounds;
        const edges = new Set();
        for (const curve of curves) {
            if (!curve.isStraight()) continue;
            const a = curve.point1, b = curve.point2;
            if (a.x === b.x && (a.x === bounds.left || a.x === bounds.right)) edges.add("x" + a.x);
            if (a.y === b.y && (a.y === bounds.top || a.y === bounds.bottom)) edges.add("y" + a.y);
        }
        if (edges.size !== 4 || !curves.every(c => c.getTangentAtTime(1).dot(c.next.getTangentAtTime(0)) > 0.999999)) return null;
        const pad = pos === "outside" ? w : 0;
        return [bounds.left - pad, bounds.top - pad, bounds.right + pad, bounds.bottom + pad];
    }

    function matchesStrokeBounds(d, expected, width) {
        const bounds = window.DesignGeometry.getPathBounds(d);
        if (!bounds) return false;
        const edges = [bounds.x, bounds.y, bounds.x + bounds.width, bounds.y + bounds.height];
        const tolerance = Math.min(0.01, width * 0.05);
        return edges.every((value, i) => Math.abs(value - expected[i]) <= tolerance);
    }

    const RING_MAX_MISMATCH = 0.03;

    /**
     * Stroke-engine real geometry (convert/export): filled region of a stroke at a position.
     *   center  -> stroke band of width w.
     *   outside -> band(2w) minus the closed interior (fill-rule + holes respected).
     *   inside  -> band(2w) intersected with the closed interior.
     * Open subpaths have no inside/outside and always use the centred band(w).
     * width = visible stroke width in the path's own units.
     * Two band builders are tried (per-piece ribbon union, then the shared legacy band); each
     * result is checked against the browser's own stroke raster and the first one within 3%
     * wins. Returns { d, method, mismatch } or null (caller then uses its fallback).
     * options.includeInterior (Convert Outline, step 7): filled silhouette instead of the ring:
     *   center -> interior ∪ band(w); outside -> interior ∪ band(2w); inside -> interior.
     */
    function outlinePathForPosition(d, width, fillRule, strokeStyle, position, options) {
        const interiorMode = !!(options && options.includeInterior);
        const pos = position === "outside" || position === "inside" ? position : "center";
        const w = Number(width) || 0;
        if (!d || !Number.isFinite(w) || w <= 0) return null;
        // Scale both dimensions together to avoid absolute stroke tolerances.
        if (w <= 0.1) {
            const resize = (path, factor) => window.DesignGeometry.transformPathData(
                path, { a: factor, b: 0, c: 0, d: factor, e: 0, f: 0 },
                { decimals: 10, absolute: true }
            );
            // Large paths can lose precision at unit stroke width. Retry at
            // a smaller scale, still above the absolute tolerance threshold.
            for (const target of [1, 0.25]) {
                const scale = target / w;
                if (!Number.isFinite(scale)) return null;
                const scaled = outlinePathForPosition(resize(d, scale), target, fillRule, strokeStyle, position, options);
                if (!scaled || !scaled.d) continue;
                const restored = resize(scaled.d, w / target);
                if (restored) return { ...scaled, d: restored };
            }
            return null;
        }
        const src = strokeStyle || {};
        const style = { lineCap: src.lineCap, lineJoin: src.lineJoin, miterLimit: src.miterLimit };
        try {
            const cleanD = cleanStrokeSubpaths(d);
            ensurePaper();
            const closed = [];
            const open = [];
            splitPathSubpaths(cleanD).forEach(function (sd) {
                (/[zZ]/.test(String(sd)) ? closed : open).push(sd);
            });
            const expected = closed.length === 1 && !open.length && pos !== "center"
                ? roundedStrokeBounds(closed[0], w, pos) : null;
            const methods = [
                { name: "ribbon", fn: positionStrokeBand },
                { name: "legacy", fn: legacyStrokeBand },
            ];
            for (let i = 0; i < methods.length; i++) {
                const ringD = positionRingWith(methods[i].fn, closed, open, w, fillRule, style, pos, interiorMode);
                if (!ringD) {
                    continue;
                }
                if (expected && !matchesStrokeBounds(ringD, expected, w)) continue;
                const mismatch = ringRasterMismatch(closed, open, ringD, w, fillRule, style, pos, interiorMode);
                if (mismatch == null || mismatch <= RING_MAX_MISMATCH) {
                    return { d: ringD, method: methods[i].name, mismatch: mismatch };
                }
            }
            return null;
        } catch (e) {
            try {
                paper.project.clear();
            } catch (e2) {
                // ignore
            }
            console.warn("outlinePathForPosition failed:", e);
            return null;
        }
    }

    global.DesignVector = {
        FONT_URLS: __designVectorFontsApi.__state.FONT_URLS,
        registerCustomFont: registerCustomFont,
        loadFont: loadFont,
        splitGlyphContours: splitGlyphContours,
        splitCompoundPath: splitCompoundPath,
        weldPathData: weldPathData,
        inspectWeldPath: function (d) {
            const parts = splitWeldSubpaths(d);
            return { hasClosed: parts.hasClosed, hasOpen: parts.hasOpen, allClosed: parts.allClosed };
        },
        strokeOutlineRegion: strokeOutlineRegion,
        paperItemToAbsoluteD: paperItemToAbsoluteD,
        outlinePathFromStroke: outlinePathFromStroke,
        outlinePathsUnited: outlinePathsUnited,
        outlinePathForPosition: outlinePathForPosition,
        cleanStrokeSubpaths: cleanStrokeSubpaths,
        textBoxToWeldedPath: textBoxToWeldedPath,
        getCorelStyleRegistry: getCorelStyleRegistry,
        buildCorelSvgDocument: buildCorelSvgDocument,
        pxToCorelUnits: pxToCorelUnits,
        PX_TO_CM: PX_TO_CM,
        textBoxContentInset: textBoxContentInset,
        normalizeHexColor: normalizeHexColor,
        hasArabicScript: hasArabicScript,
        toVisualRtlRun: toVisualRtlRun,
        toVisualRtlRunWithColors: toVisualRtlRunWithColors,
        shapeWithHarfBuzz: shapeWithHarfBuzz,
        layoutLogicalLine: layoutLogicalLine,
        measureTextSync: measureTextSync,
        prefetchFont: prefetchFont,
        onFontReady: onFontReady,
        describeFont: describeFont,
    };
})(window);
