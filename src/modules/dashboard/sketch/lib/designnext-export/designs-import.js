/**
 * DesignImport — moved verbatim from designs.js (designs-import.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            addSvgItem,
            addSvgObjects,
            applyBoxSize,
            applyCanvasDomSize,
            applyElementRotation,
            applySvgStyles,
            applyTextScaleSize,
            buildMiniSvgForLogicalObject,
            buildTpRestoredObjectSpecs,
            cancelPointerGestures,
            captureDesignSnapshot,
            clampTextScale,
            clearHistoryCoalesce,
            clientToCanvasPoint,
            contentFramesOutsideDeclaredPage,
            detectSvgLogicalObjects,
            drawRulers,
            ensureCanvasFits,
            exitTextEdit,
            fitBoxToText,
            fitViewToDocumentSettled,
            getSelectedBoxes,
            getSelectionUnionBounds,
            inferUnitsPerCm,
            isSvgItem,
            layoutBoxElements,
            layoutFreshPage,
            maxStrokeExtent,
            measureSvgContentBox,
            normalizeSvgContentIntoFrame,
            parseSvgLength,
            placeOnCanvas,
            pushHistory,
            readDeclaredViewBox,
            rebuildBoxesFromSnapshot,
            renderList,
            resetDesignContents,
            sanitizeSvgRoot,
            scopeSvgIdsAndClasses,
            setSelection,
            setStatus,
            shapeBBoxInSvg,
            stripDnIdx,
            stripInvisibleFrameRects,
            syncBoxChromeSize,
            syncGroupChrome,
            syncOrientationUi,
            updateHistoryButtons,
            updateSelectionStatus,
            updateStageGrid,
            withMountedSvg,
        } = editor;

        // ─── Import modes & source-document → page mm mapping ───────────────────────
        // Three coordinate spaces stay separate:
        //   1) SVG internal geometry (user units, box.viewBox / markup) — never touched here
        //   2) Document coords: box.x/y/width/height in CSS px (page origin 0,0); import math in mm
        //   3) Screen: only via pan/zoom (clientToCanvasPoint)
        const IMPORT_MODE_KEY = "designnext.importMode";
        const IMPORT_MODES = ["center", "click", "preserve"];
        const MM_PER_CSS_PX = 25.4 / __S.CSS_PPI;
        const CSS_LENGTH_MM = {
            "": MM_PER_CSS_PX,
            px: MM_PER_CSS_PX,
            mm: 1,
            cm: 10,
            q: 0.25,
            in: 25.4,
            pt: 25.4 / 72,
            pc: 25.4 / 6,
        };
        let importPlacementState = null;

        function getImportMode() {
            try {
                const v = window.localStorage.getItem(IMPORT_MODE_KEY);
                if (IMPORT_MODES.indexOf(v) >= 0) {
                    return v;
                }
            } catch (e) {
                // storage unavailable
            }
            return "center";
        }

        function setImportMode(mode) {
            const m = IMPORT_MODES.indexOf(mode) >= 0 ? mode : "center";
            try {
                window.localStorage.setItem(IMPORT_MODE_KEY, m);
            } catch (e) {
                // ignore
            }
            return m;
        }

        /** "210mm" -> { ok, mm, unit }. %, em, ex, unknown units -> { ok:false, ambiguous:true }. */
        function parseSvgLengthMm(value) {
            if (value == null) {
                return null;
            }
            const str = String(value).trim();
            if (!str) {
                return null;
            }
            const m = str.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*([a-z%]*)$/i);
            if (!m) {
                return { ok: false, ambiguous: true, raw: str };
            }
            const num = parseFloat(m[1]);
            const unit = m[2].toLowerCase();
            if (!(num > 0) || !Object.prototype.hasOwnProperty.call(CSS_LENGTH_MM, unit)) {
                return { ok: false, ambiguous: true, raw: str };
            }
            return { ok: true, mm: num * CSS_LENGTH_MM[unit], unit: unit || "px", raw: str };
        }

        /** Corel only when confidently detected: generator comment/metadata, Corel layer ids, or Corel class+style signature. */
        function detectCorelSvg(svg, rawText, opts) {
            const text = String(rawText || "");
            if (/Creator:\s*CorelDRAW|CorelDRAW|Corel\s+Corporation/i.test(text)) {
                return true;
            }
            const ignoreLayerIds = !!(opts && opts.ignoreLayerIds);
            try {
                if (!ignoreLayerIds && svg.querySelector('[id^="Layer_x0020_"], [id^="Слой_x0020_"]')) {
                    return true;
                }
            } catch (e) {
                // ignore selector errors
            }
            const styleText = Array.from(svg.getElementsByTagName("style"))
                .map(function (n) {
                    return n.textContent || "";
                })
                .join("\n");
            const corelClasses = /\.fil\d+\s*\{/.test(styleText) && /\.str\d+\s*\{/.test(styleText);
            const rootStyle = ignoreLayerIds ? String(svg.getAttribute("style") || "") : "";
            const corelRoot =
                /geometricPrecision/i.test((svg.getAttribute("shape-rendering") || "") + rootStyle) &&
                /optimizeQuality/i.test((svg.getAttribute("image-rendering") || "") + rootStyle);
            return corelClasses && corelRoot;
        }

        function parsePreserveAspectRatioAttr(attr) {
            const parts = String(attr || "")
                .trim()
                .replace(/^defer\s+/i, "")
                .split(/\s+/)
                .filter(Boolean);
            const align = parts[0] || "xMidYMid";
            const meetOrSlice = (parts[1] || "meet").toLowerCase() === "slice" ? "slice" : "meet";
            if (align === "none") {
                return { align: "none", meetOrSlice: meetOrSlice, ax: 0, ay: 0 };
            }
            const am = align.match(/^x(Min|Mid|Max)Y(Min|Mid|Max)$/);
            const f = { Min: 0, Mid: 0.5, Max: 1 };
            return {
                align: am ? align : "xMidYMid",
                meetOrSlice: meetOrSlice,
                ax: am ? f[am[1]] : 0.5,
                ay: am ? f[am[2]] : 0.5,
            };
        }

        /**
         * Source SVG user units -> page mm (origin = source viewport top-left = our page 0,0).
         * xMm = offsetXmm + x * mmPerUserX (viewBox x/y subtracted inside offset).
         */
        function computeSourceDocMapping(svg, rawText) {
            const vb = readDeclaredViewBox(svg);
            const wL = parseSvgLengthMm(svg.getAttribute("width"));
            const hL = parseSvgLengthMm(svg.getAttribute("height"));
            const isCorel = detectCorelSvg(svg, rawText);
            const par = parsePreserveAspectRatioAttr(svg.getAttribute("preserveAspectRatio"));
            const warnings = [];
            let basis = "width/height";
            let vpW = wL && wL.ok ? wL.mm : null;
            let vpH = hL && hL.ok ? hL.mm : null;
            if ((wL && !wL.ok) || (hL && !hL.ok)) {
                warnings.push(
                    "واحد width/height مبهم است (" +
                        [wL && !wL.ok ? wL.raw : null, hL && !hL.ok ? hL.raw : null].filter(Boolean).join(" / ") +
                        ")"
                );
            }
            if (vb) {
                if (vpW != null && vpH == null) {
                    vpH = vpW * (vb.height / vb.width);
                    basis = "width+viewBox";
                } else if (vpH != null && vpW == null) {
                    vpW = vpH * (vb.width / vb.height);
                    basis = "height+viewBox";
                } else if (vpW == null && vpH == null) {
                    if (isCorel) {
                        // CorelDRAW convention: 1000 user units = 1 cm.
                        vpW = vb.width * 0.01;
                        vpH = vb.height * 0.01;
                        basis = "corel-1000/cm";
                    } else {
                        vpW = vb.width * MM_PER_CSS_PX;
                        vpH = vb.height * MM_PER_CSS_PX;
                        basis = "user-unit=px";
                    }
                }
            } else {
                basis = "no-viewBox:user-unit=px";
            }
            if (warnings.length && basis.indexOf("user-unit=px") >= 0) {
                warnings.push("فرض شد ۱ واحد = ۱px (۹۶dpi)");
            }
            let sx = MM_PER_CSS_PX;
            let sy = MM_PER_CSS_PX;
            let offX = 0;
            let offY = 0;
            if (vb && vpW > 0 && vpH > 0) {
                sx = vpW / vb.width;
                sy = vpH / vb.height;
                if (par.align !== "none") {
                    const s = par.meetOrSlice === "slice" ? Math.max(sx, sy) : Math.min(sx, sy);
                    sx = s;
                    sy = s;
                    offX = (vpW - vb.width * s) * par.ax;
                    offY = (vpH - vb.height * s) * par.ay;
                }
                offX -= vb.x * sx;
                offY -= vb.y * sy;
            }
            return {
                mmPerUserX: sx,
                mmPerUserY: sy,
                offsetXmm: offX,
                offsetYmm: offY,
                pageWmm: vpW,
                // Present-but-invalid root size (zero/negative/non-finite/unparsable/%/unknown unit).
                // Import only warns + falls back; Open rejects (parseSvgForOpen).
                invalidWidth: !!(wL && (!wL.ok || !Number.isFinite(wL.mm))),
                invalidHeight: !!(hL && (!hL.ok || !Number.isFinite(hL.mm))),
                widthRaw: wL ? wL.raw : null,
                heightRaw: hL ? hL.raw : null,
                pageHmm: vpH,
                align: par.align,
                isCorel: isCorel,
                basis: basis,
                warnings: warnings,
                unitsPerCm: 10 / sx,
            };
        }

        function sourceRectToMm(map, r) {
            return {
                x: map.offsetXmm + r.x * map.mmPerUserX,
                y: map.offsetYmm + r.y * map.mmPerUserY,
                width: r.width * map.mmPerUserX,
                height: r.height * map.mmPerUserY,
            };
        }

        function importGroupBoundsMm(parsed) {
            const rects =
                parsed.mode === "objects"
                    ? (parsed.objects || []).map(function (o) {
                          return o.srcMm;
                      })
                    : [parsed.srcMm];
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            rects.forEach(function (r) {
                if (!r) {
                    return;
                }
                minX = Math.min(minX, r.x);
                minY = Math.min(minY, r.y);
                maxX = Math.max(maxX, r.x + r.width);
                maxY = Math.max(maxY, r.y + r.height);
            });
            if (!Number.isFinite(minX)) {
                return { x: 0, y: 0, width: 0, height: 0 };
            }
            return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
        }

        /** Translate whole set by (dxMm, dyMm) and create boxes (single undo step). Sizes unchanged. */
        function commitImportedSvg(parsed, fileName, dxMm, dyMm, modeLabel) {
            let created = null;
            if (parsed.mode === "objects") {
                parsed.objects.forEach(function (o) {
                    o.x = (o.srcMm.x + dxMm) * __S.MM_TO_PX;
                    o.y = (o.srcMm.y + dyMm) * __S.MM_TO_PX;
                });
                created = addSvgObjects(parsed);
            } else {
                parsed.originX = (parsed.srcMm.x + dxMm) * __S.MM_TO_PX;
                parsed.originY = (parsed.srcMm.y + dyMm) * __S.MM_TO_PX;
                parsed.revealAfterPlace = true;
                created = addSvgItem(parsed, fileName);
            }
            const g = importGroupBoundsMm(parsed);
            const notes = [];
            notes.push(
                "ورود SVG (" +
                    modeLabel +
                    ") — " +
                    (g.width / 10).toFixed(2) +
                    "×" +
                    (g.height / 10).toFixed(2) +
                    " cm، مبنای واحد: " +
                    ((parsed.docMap && parsed.docMap.basis) || "?")
            );
            if (parsed.docMap && parsed.docMap.warnings.length) {
                notes.push("⚠ " + parsed.docMap.warnings.join("؛ "));
            }
            if (g.width * __S.MM_TO_PX > __S.MAX_CANVAS_PX || g.height * __S.MM_TO_PX > __S.MAX_CANVAS_PX) {
                notes.push("⚠ اندازه از حد بوم بزرگ‌تر است");
            }
            setStatus(notes.join(" — "));
            return created;
        }

        function placeImportedSvg(parsed, fileName, mode) {
            // UI is Open-only: placement modes (center/click) are disabled regardless of localStorage.
            // Any stray caller gets "preserve" (original coordinates), never a click ghost.
            mode = "preserve";
            const g = importGroupBoundsMm(parsed);
            if (mode === "preserve") {
                return commitImportedSvg(parsed, fileName, 0, 0, "حفظ موقعیت اصلی");
            }
            if (mode === "click") {
                beginImportPlacement(parsed, fileName, g);
                return null;
            }
            const pageCx = __S.paperW / 2 / __S.MM_TO_PX;
            const pageCy = __S.paperH / 2 / __S.MM_TO_PX;
            return commitImportedSvg(
                parsed,
                fileName,
                pageCx - (g.x + g.width / 2),
                pageCy - (g.y + g.height / 2),
                "وسط صفحه"
            );
        }

        /** Mode 2: crosshair + ghost; click places group center; Esc cancels (nothing added, no undo). */
        function beginImportPlacement(parsed, fileName, g) {
            cancelImportPlacement(true);
            const ghost = document.createElement("div");
            ghost.className = "design-import-ghost";
            ghost.style.cssText =
                "position:absolute;pointer-events:none;border:1px dashed #2563eb;background:rgba(37,99,235,.08);z-index:50;";
            ghost.style.width = g.width * __S.MM_TO_PX + "px";
            ghost.style.height = g.height * __S.MM_TO_PX + "px";
            ghost.style.display = "none";
            __S.els.canvas.appendChild(ghost);
            const prevCursor = __S.els.stage.style.cursor;
            __S.els.stage.style.cursor = "crosshair";
            const state = {
                parsed: parsed,
                fileName: fileName,
                g: g,
                ghost: ghost,
                prevCursor: prevCursor,
            };
            state.onMove = function (event) {
                const p = clientToCanvasPoint(event.clientX, event.clientY);
                ghost.style.display = "block";
                placeOnCanvas(ghost, p.x - (g.width * __S.MM_TO_PX) / 2, p.y - (g.height * __S.MM_TO_PX) / 2);
            };
            state.onDown = function (event) {
                if (event.button !== 0) {
                    return;
                }
                event.preventDefault();
                event.stopPropagation();
                const p = clientToCanvasPoint(event.clientX, event.clientY);
                const st = importPlacementState;
                cancelImportPlacement(true);
                commitImportedSvg(
                    st.parsed,
                    st.fileName,
                    p.x / __S.MM_TO_PX - (g.x + g.width / 2),
                    p.y / __S.MM_TO_PX - (g.y + g.height / 2),
                    "جای‌گذاری با کلیک"
                );
            };
            state.onKey = function (event) {
                if (event.key === "Escape") {
                    event.preventDefault();
                    event.stopPropagation();
                    cancelImportPlacement(false);
                }
            };
            __S.els.stage.addEventListener("mousemove", state.onMove, true);
            __S.els.stage.addEventListener("mousedown", state.onDown, true);
            window.addEventListener("keydown", state.onKey, true);
            importPlacementState = state;
            setStatus("برای جای‌گذاری SVG روی بوم کلیک کنید (Esc = لغو)");
        }

        function cancelImportPlacement(silent) {
            const state = importPlacementState;
            if (!state) {
                return;
            }
            importPlacementState = null;
            __S.els.stage.removeEventListener("mousemove", state.onMove, true);
            __S.els.stage.removeEventListener("mousedown", state.onDown, true);
            window.removeEventListener("keydown", state.onKey, true);
            if (state.ghost && state.ghost.parentNode) {
                state.ghost.parentNode.removeChild(state.ghost);
            }
            __S.els.stage.style.cursor = state.prevCursor || "";
            if (!silent) {
                setStatus("ورود SVG لغو شد.");
            }
        }

        /**
         * Separate command (not part of import): uniform scale (aspect kept) of the whole
         * selection around its own center so its union AABB fits the page. Relative spacing kept.
         */
        function fitSelectionToPage() {
            const items = getSelectedBoxes();
            if (!items.length) {
                setStatus("ابتدا اشیایی را برای «جا در صفحه» انتخاب کنید.");
                return;
            }
            items.forEach(function (box) {
                if (!isSvgItem(box) && box.kind === "text") {
                    fitBoxToText(box);
                }
            });
            const b = getSelectionUnionBounds();
            if (!b || !(b.width > 0) || !(b.height > 0)) {
                return;
            }
            const s = Math.min(__S.paperW / b.width, __S.paperH / b.height);
            if (!(s > 0) || Math.abs(s - 1) < 1e-6) {
                setStatus("انتخاب همین حالا اندازهٔ صفحه است.");
                return;
            }
            pushHistory();
            const cx = b.x + b.width / 2;
            const cy = b.y + b.height / 2;
            items.forEach(function (box) {
                const w = Math.max(0.01, Number(box.width) || (box.el && box.el.offsetWidth) || 1);
                const h = Math.max(0.01, Number(box.height) || (box.el && box.el.offsetHeight) || 1);
                const ncx = cx + ((Number(box.x) || 0) + w / 2 - cx) * s;
                const ncy = cy + ((Number(box.y) || 0) + h / 2 - cy) * s;
                if (!isSvgItem(box) && box.kind === "text") {
                    box.textBaseWidth = Math.max(1, Number(box.textBaseWidth) || w);
                    box.textBaseHeight = Math.max(1, Number(box.textBaseHeight) || h);
                    box.textScaleX = clampTextScale((Number(box.textScaleX) || 1) * s);
                    box.textScaleY = clampTextScale((Number(box.textScaleY) || 1) * s);
                    box.width = Math.max(1, box.textBaseWidth * box.textScaleX);
                    box.height = Math.max(1, box.textBaseHeight * box.textScaleY);
                    box.x = ncx - box.width / 2;
                    box.y = ncy - box.height / 2;
                    applyBoxSize(box);
                    placeOnCanvas(box.el, box.x, box.y);
                    applyElementRotation(box.el, box);
                    syncBoxChromeSize(box);
                    applyTextScaleSize(box);
                    return;
                }
                box.width = w * s;
                box.height = h * s;
                box.x = ncx - box.width / 2;
                box.y = ncy - box.height / 2;
                placeOnCanvas(box.el, box.x, box.y);
                if (box.el) {
                    box.el.style.width = box.width + "px";
                    box.el.style.height = box.height + "px";
                }
                applyElementRotation(box.el, box);
                if (isSvgItem(box)) {
                    syncBoxChromeSize(box);
                    applySvgStyles(box, {
                        resize: true,
                        repaint: !!box.strokeOverride || Number(box.strokeWidth) > 0,
                    });
                }
            });
            ensureCanvasFits();
            syncGroupChrome();
            renderList();
            updateSelectionStatus();
            setStatus("جا در صفحه — مقیاس یکنواخت ×" + s.toFixed(3) + " حول مرکز انتخاب");
        }

        function initImportModeUi() {
            const select = document.getElementById("importModeSelect");
            if (select) {
                select.value = getImportMode();
                select.addEventListener("change", function () {
                    select.value = setImportMode(select.value);
                });
            }
            // #fitToPageBtn removed from UI; fitSelectionToPage kept unused. Null-safe wiring.
            const fitBtn = document.getElementById("fitToPageBtn");
            if (fitBtn) {
                fitBtn.addEventListener("click", fitSelectionToPage);
            }
        }

        function parseUploadedSvg(text, fileName) {
            const cleaned = String(text || "")
                .replace(/^\uFEFF/, "")
                .replace(/<\?xml[\s\S]*?\?>/i, "")
                .replace(/<!DOCTYPE[\s\S]*?>/i, "")
                .trim();
            const doc = new DOMParser().parseFromString(cleaned, "image/svg+xml");
            if (doc.querySelector("parsererror")) {
                throw new Error("فایل SVG معتبر نیست.");
            }
            const svg = doc.documentElement;
            if (!svg || String(svg.tagName).toLowerCase() !== "svg") {
                throw new Error("ریشهٔ فایل باید <svg> باشد.");
            }
            // Source-document mapping (user units -> page mm) from the ORIGINAL root attributes.
            const docMap = computeSourceDocMapping(svg, cleaned);
            sanitizeSvgRoot(svg);
            stripInvisibleFrameRects(svg);
            if (!svg.getAttribute("xmlns")) {
                svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
            }

            const declaredVb = readDeclaredViewBox(svg);
            const unitsPerCm = inferUnitsPerCm(svg, declaredVb);
            const sheetWpx = parseSvgLength(svg.getAttribute("width"), 0);
            const sheetHpx = parseSvgLength(svg.getAttribute("height"), 0);
            const restored = __S.restoreTpBoxes(svg);
            const pxPerCm = __S.CSS_PPI / 2.54;
            const baseName = (fileName || "svg").replace(/\.svg$/i, "");

            // Task Planner multi-box restore: one editor box per data-tp-* group.
            if (restored && restored.multi) {
                const objects = buildTpRestoredObjectSpecs(svg);
                if (!objects.length) {
                    throw new Error("بازیابی Task Planner ناموفق بود.");
                }
                return {
                    mode: "objects",
                    objects: objects,
                    fileName: fileName,
                    unitsPerCm: unitsPerCm,
                    docMap: docMap,
                    fromTaskPlanner: true,
                };
            }

            // Task Planner single-box restore — keep legacy one-box path.
            if (restored) {
                let widthPx = restored.width;
                let heightPx = restored.height;
                const viewBox = restored.viewBox;
                const originX = restored.x;
                const originY = restored.y;
                svg.removeAttribute("width");
                svg.removeAttribute("height");
                const inner = Array.from(svg.childNodes)
                    .map(function (node) {
                        return new XMLSerializer().serializeToString(node);
                    })
                    .join("");
                if (!inner.trim()) {
                    throw new Error("محتوای SVG خالی است.");
                }
                return {
                    mode: "single",
                    viewBox: viewBox,
                    markup: new XMLSerializer().serializeToString(svg),
                    inner: inner,
                    name: fileName,
                    widthPx: widthPx,
                    heightPx: heightPx,
                    originX: originX,
                    originY: originY,
                    unitsPerCm: unitsPerCm,
                    fromTaskPlanner: true,
                    docMap: docMap,
                    rotation: Number(restored.rotation) || 0,
                };
            }

            // Normal Corel-like import: one box per Level-2 logical object.
            // Do NOT normalize/explode — keep groups intact.
            // Import math in mm: user units -> mm via docMap (viewBox offset, units,
            // preserveAspectRatio). px only via MM_TO_PX when boxes are created.
            const scale = docMap.mmPerUserX * __S.MM_TO_PX;
            const scaleY = docMap.mmPerUserY * __S.MM_TO_PX;
            editor.applySvgPaintDefaults?.(svg);
            const importUnitsPerCm = docMap.unitsPerCm;
            // Logical objects are chosen on the SOURCE tree once (root hoisted), tagged with
            // data-dn-idx, then matched in the mounted clone by attribute (never by position).
            // Foreign data-dn-idx in the input file must never be matched as ours.
            Array.from(svg.querySelectorAll("[" + __S.DN_IDX_ATTR + "]")).forEach(function (el) {
                el.removeAttribute(__S.DN_IDX_ATTR);
            });
            const sourceLogical = detectSvgLogicalObjects(svg, cleaned);
            sourceLogical.forEach(function (el, i) {
                el.setAttribute(__S.DN_IDX_ATTR, String(i));
            });
            // Namespace this file (ids, url(#)/href refs, classes, <style> selectors) AFTER logical
            // detection (layer-id rules need original ids) and BEFORE mounting/markup, so its rules
            // can never restyle boxes from other files living inline in the same HTML document.
            const sourceLogicalOrigIds = sourceLogical.map(function (el) {
                return el.getAttribute("id") || "";
            });
            scopeSvgIdsAndClasses(svg);
            const idxWarnings = [];
            const measured = withMountedSvg(svg, function (mounted) {
                const logical = Array.from(mounted.querySelectorAll("[" + __S.DN_IDX_ATTR + "]"));
                const items = [];
                logical.forEach(function (el) {
                    const index = Number(el.getAttribute(__S.DN_IDX_ATTR));
                    const sourceEl = Number.isInteger(index) ? sourceLogical[index] || null : null;
                    if (!sourceEl) {
                        idxWarnings.push("شیء بدون نگاشت منبع رد شد");
                        console.warn("parseUploadedSvg: no source element for", __S.DN_IDX_ATTR, index);
                        return;
                    }
                    let bbox = shapeBBoxInSvg(mounted, el);
                    if (!bbox || !(bbox.width > 0.0001 || bbox.height > 0.0001)) {
                        return;
                    }
                    const pad = maxStrokeExtent(el) || (bbox.width && bbox.height ? 0 :
                        parseFloat(window.getComputedStyle(el).strokeWidth) / 2 || 0.5);
                    const frame = {
                        x: bbox.x - pad,
                        y: bbox.y - pad,
                        width: Math.max(0.0001, bbox.width + pad * 2),
                        height: Math.max(0.0001, bbox.height + pad * 2),
                    };
                    const markup = stripDnIdx(buildMiniSvgForLogicalObject(svg, sourceEl, frame));
                    const docEl = new DOMParser().parseFromString(markup, "image/svg+xml").documentElement;
                    const inner = Array.from(docEl.childNodes)
                        .map(function (node) {
                            return new XMLSerializer().serializeToString(node);
                        })
                        .join("");
                    items.push({
                        elIndex: index,
                        frame: frame,
                        markup: markup,
                        inner: inner,
                        widthPx: frame.width * scale,
                        heightPx: frame.height * scaleY,
                        srcMm: sourceRectToMm(docMap, frame),
                        name:
                            (sourceLogicalOrigIds[index] || baseName) +
                            (logical.length > 1 ? " " + (index + 1) : ""),
                    });
                });
                return items;
            });
            sourceLogical.forEach(function (el) {
                el.removeAttribute(__S.DN_IDX_ATTR);
            });
            if (idxWarnings.length) {
                docMap.warnings.push(idxWarnings.length + " شیء بدون نگاشت منبع رد شد");
            }

            if (!measured.length) {
                // Fallback: whole file as one box (empty logical split).
                const contentBox = measureSvgContentBox(svg);
                let srcRect;
                if (contentBox && contentBox.width > 0 && contentBox.height > 0) {
                    srcRect = contentBox;
                } else if (declaredVb) {
                    srcRect = declaredVb;
                } else {
                    srcRect = {
                        x: 0,
                        y: 0,
                        width: parseSvgLength(svg.getAttribute("width"), 100),
                        height: parseSvgLength(svg.getAttribute("height"), 100),
                    };
                }
                const srcMm = sourceRectToMm(docMap, srcRect);
                const viewBox = normalizeSvgContentIntoFrame(svg);
                const parNone = docMap.align === "none";
                svg.setAttribute("preserveAspectRatio", parNone ? "none" : "xMidYMid meet");
                svg.removeAttribute("width");
                svg.removeAttribute("height");
                const inner = Array.from(svg.childNodes)
                    .map(function (node) {
                        return new XMLSerializer().serializeToString(node);
                    })
                    .join("");
                if (!inner.trim()) {
                    throw new Error("محتوای SVG خالی است.");
                }
                return {
                    mode: "single",
                    viewBox: viewBox,
                    markup: new XMLSerializer().serializeToString(svg),
                    inner: inner,
                    name: fileName,
                    widthPx: srcMm.width * __S.MM_TO_PX,
                    heightPx: srcMm.height * __S.MM_TO_PX,
                    srcMm: srcMm,
                    exactSize: true,
                    preserveAspectRatio: parNone ? "none" : null,
                    originX: null,
                    originY: null,
                    unitsPerCm: importUnitsPerCm,
                    docMap: docMap,
                    cornerOutsidePage: false,
                    fromTaskPlanner: false,
                    rotation: 0,
                };
            }

            // No auto-fit / pageFit / stagger here: geometry stays at source size in mm.
            // Placement (center / click / preserve) happens in placeImportedSvg.
            const outsidePage = !!(
                declaredVb &&
                contentFramesOutsideDeclaredPage(
                    measured.map(function (item) {
                        return item.frame;
                    }),
                    declaredVb
                )
            );
            const objects = measured.map(function (item) {
                return {
                    name: item.name,
                    sourceIndex: item.elIndex,
                    x: 0,
                    y: 0,
                    widthPx: item.widthPx,
                    heightPx: item.heightPx,
                    srcMm: item.srcMm,
                    exactSize: true,
                    frame: item.frame,
                    markup: item.markup,
                    inner: item.inner,
                    unitsPerCm: importUnitsPerCm,
                    fromTaskPlanner: false,
                    rotation: 0,
                };
            });

            return {
                mode: "objects",
                objects: objects,
                fileName: fileName,
                unitsPerCm: importUnitsPerCm,
                docMap: docMap,
                cornerOutsidePage: outsidePage,
                fromTaskPlanner: false,
            };
        }

        // ─── Open SVG as a new standalone document ─────────────────────────────────
        // Distinct from Import (center/click/preserve). Objects keep exact source coords
        // (commitImportedSvg(..., 0, 0)); page = source width/height in mm (no rounding);
        // only zoom/pan change afterwards. History is suspended during Open, then cleared.
        const PAGE_MIN_MM = 0.1;
        const PAGE_MAX_MM = 100000; // 100 m

        /** Persian error string, or null when w×h mm is a usable page size. */
        function validatePageSizeMm(w, h) {
            const W = Number(w);
            const H = Number(h);
            if (
                !Number.isFinite(W) ||
                !Number.isFinite(H) ||
                !Number.isFinite(W * __S.MM_TO_PX) ||
                !Number.isFinite(H * __S.MM_TO_PX)
            ) {
                return "اندازهٔ صفحهٔ فایل عدد معتبر نیست (بی‌نهایت یا نامعتبر).";
            }
            if (!(W > 0) || !(H > 0)) {
                return "اندازهٔ صفحهٔ فایل باید بزرگ‌تر از صفر باشد.";
            }
            if (W < PAGE_MIN_MM || H < PAGE_MIN_MM) {
                return "اندازهٔ صفحهٔ فایل کوچک‌تر از حداقل " + PAGE_MIN_MM + " mm است.";
            }
            if (W > PAGE_MAX_MM || H > PAGE_MAX_MM) {
                return "اندازهٔ صفحهٔ فایل بزرگ‌تر از حداکثر " + PAGE_MAX_MM + " mm (۱۰۰ متر) است.";
            }
            return null;
        }

        /**
         * { w, h, warnings, basis } when the file declares a size; null when it declares none
         * (caller keeps A4 + warning). Throws Error(persian) when declared size is invalid/out of range.
         */
        function pageSizeFromDocMap(map) {
            if (!map || (map.pageWmm == null && map.pageHmm == null)) {
                return null;
            }
            const err = validatePageSizeMm(map.pageWmm, map.pageHmm);
            if (err) {
                throw new Error(err);
            }
            return {
                w: Number(map.pageWmm),
                h: Number(map.pageHmm),
                warnings: (map.warnings || []).slice(),
                basis: map.basis,
            };
        }

        function applyCustomPageSizeMm(wMm, hMm) {
            const err = validatePageSizeMm(wMm, hMm);
            if (err) {
                throw new Error(err);
            }
            __S.pageSizeMm = { w: Number(wMm), h: Number(hMm) };
            __S.pageOrientation = __S.pageSizeMm.w > __S.pageSizeMm.h ? "landscape" : "portrait";
            __S.paperW = __S.pageSizeMm.w * __S.MM_TO_PX;
            __S.paperH = __S.pageSizeMm.h * __S.MM_TO_PX;
            __S.worldOriginX = 0;
            __S.worldOriginY = 0;
            __S.pageSizedByContent = false;
            __S.canvasW = __S.paperW;
            __S.canvasH = __S.paperH;
            __S.baseCanvasW = __S.paperW;
            __S.baseCanvasH = __S.paperH;
            __S.contentOutsetL = 0;
            __S.contentOutsetT = 0;
            __S.panExtraL = __S.panExtraT = __S.panExtraR = __S.panExtraB = 0;
            applyCanvasDomSize();
            layoutBoxElements();
            syncOrientationUi();
            updateStageGrid();
            drawRulers();
        }

        function capturePageState() {
            return {
                pageSizeMm: __S.pageSizeMm ? { w: __S.pageSizeMm.w, h: __S.pageSizeMm.h } : null,
                pageOrientation: __S.pageOrientation,
                paperW: __S.paperW,
                paperH: __S.paperH,
            };
        }

        function restorePageState(p) {
            if (p.pageSizeMm) {
                applyCustomPageSizeMm(p.pageSizeMm.w, p.pageSizeMm.h);
            } else {
                __S.pageSizeMm = null;
                __S.pageOrientation = p.pageOrientation;
                __S.paperW = p.paperW;
                __S.paperH = p.paperH;
                __S.canvasW = __S.baseCanvasW = __S.paperW;
                __S.canvasH = __S.baseCanvasH = __S.paperH;
                applyCanvasDomSize();
                layoutBoxElements();
                syncOrientationUi();
                updateStageGrid();
                drawRulers();
            }
            ensureCanvasFits();
        }

        /** Parse + validate only; throws on invalid input. Never touches the document. */
        const OPEN_NON_RENDER_CONTAINERS =
            "defs, clipPath, clippath, mask, symbol, marker, pattern, metadata, title, desc, style, script, linearGradient, radialGradient, filter";
        const OPEN_RENDERABLE = "path, rect, circle, ellipse, line, polyline, polygon, text, image, use";

        /** At least one drawable element outside defs/clipPath/mask/symbol/marker/pattern/metadata. */
        function svgHasRenderableGraphic(text) {
            let doc;
            try {
                doc = new DOMParser().parseFromString(String(text || ""), "image/svg+xml");
            } catch (e) {
                return false;
            }
            if (!doc || doc.querySelector("parsererror")) {
                return false;
            }
            const root = doc.documentElement;
            if (!root || String(root.tagName).toLowerCase() !== "svg") {
                return false;
            }
            return Array.from(root.querySelectorAll(OPEN_RENDERABLE)).some(function (el) {
                if (el.closest(OPEN_NON_RENDER_CONTAINERS)) {
                    return false;
                }
                const tag = String(el.tagName).toLowerCase().replace(/^.*:/, "");
                if (tag === "use") {
                    const href = el.getAttribute("href") || el.getAttribute("xlink:href") || "";
                    const id = href.charAt(0) === "#" ? href.slice(1) : "";
                    if (!id) {
                        return false;
                    }
                    return Array.from(root.querySelectorAll("[id]")).some(function (n) {
                        return n.getAttribute("id") === id;
                    });
                }
                if (tag === "image") {
                    return !!(el.getAttribute("href") || el.getAttribute("xlink:href"));
                }
                if (tag === "text") {
                    return !!String(el.textContent || "").trim();
                }
                return true;
            });
        }

        function parseSvgForOpen(text, fileName) {
            if (!svgHasRenderableGraphic(String(text || "").replace(/^\uFEFF/, "").replace(/<\?xml[\s\S]*?\?>/i, "").replace(/<!DOCTYPE[\s\S]*?>/i, ""))) {
                throw new Error("فایل SVG هیچ عنصر قابل‌نمایش (بیرون از defs/clipPath/mask/…) ندارد.");
            }
            const parsed = parseUploadedSvg(text, fileName);
            const dm = parsed.docMap || {};
            if (dm.invalidWidth || dm.invalidHeight) {
                const bad = [];
                if (dm.invalidWidth) {
                    bad.push("width=\"" + dm.widthRaw + "\"");
                }
                if (dm.invalidHeight) {
                    bad.push("height=\"" + dm.heightRaw + "\"");
                }
                throw new Error(
                    "اندازهٔ ریشهٔ SVG نامعتبر است (" +
                        bad.join("، ") +
                        "): باید عدد مثبت با واحد px/mm/cm/in/pt/pc یا بدون واحد باشد."
                );
            }
            // Validate declared page size now (throws) so the document is never touched on failure.
            parsed.openPage = pageSizeFromDocMap(parsed.docMap);
            const ok =
                parsed &&
                ((parsed.mode === "objects" && parsed.objects && parsed.objects.length) ||
                    (parsed.mode === "single" && parsed.markup && String(parsed.inner || "").trim()));
            if (!ok) {
                throw new Error("فایل SVG هیچ شیء قابل بازکردنی ندارد.");
            }
            return parsed;
        }

        /**
         * Returns true when opened. options.confirm(message) overrides window.confirm (tests).
         * Cancel / invalid file / exception during commit -> document, page, history, dirty unchanged.
         */
        function openSvgDocument(text, fileName, options) {
            const opts = options || {};
            let parsed;
            try {
                parsed = parseSvgForOpen(text, fileName);
            } catch (err) {
                setStatus("باز کردن ناموفق: " + (err && err.message ? err.message : "SVG نامعتبر"));
                return false;
            }
            if (__S.designDirty) {
                const ask = opts.confirm || function (msg) {
                    return window.confirm(msg);
                };
                if (!ask("تغییرات ذخیره‌نشده (Export نشده) از بین می‌رود. سند جدید باز شود؟")) {
                    setStatus("باز کردن لغو شد.");
                    return false;
                }
            }
            const page = parsed.openPage;
            // Snapshot for rollback.
            const before = {
                snap: captureDesignSnapshot(),
                page: capturePageState(),
                undo: __S.undoStack.slice(),
                redo: __S.redoStack.slice(),
                dirty: __S.designDirty,
                fileName: __S.els.fileName ? __S.els.fileName.value : "",
            };
            const wasSuspended = __S.historySuspended;
            __S.historySuspended = true;
            try {
                cancelImportPlacement(true);
                cancelPointerGestures();
                resetDesignContents();
                if (page) {
                    applyCustomPageSizeMm(page.w, page.h);
                } else {
                    __S.pageSizeMm = null;
                    layoutFreshPage();
                }
                if (parsed.fromTaskPlanner) {
                    if (parsed.mode === "objects") {
                        addSvgObjects(parsed);
                    } else {
                        addSvgItem(parsed, fileName);
                    }
                } else {
                    commitImportedSvg(parsed, fileName, 0, 0, "باز کردن");
                }
                if (!__S.boxes.length) {
                    throw new Error("هیچ شیئی ساخته نشد.");
                }
            } catch (err) {
                console.error(err);
                try {
                    rebuildBoxesFromSnapshot(before.snap);
                    restorePageState(before.page);
                } catch (e2) {
                    console.error(e2);
                }
                __S.undoStack.length = 0;
                Array.prototype.push.apply(__S.undoStack, before.undo);
                __S.redoStack.length = 0;
                Array.prototype.push.apply(__S.redoStack, before.redo);
                __S.designDirty = before.dirty;
                if (__S.els.fileName) {
                    __S.els.fileName.value = before.fileName;
                }
                updateHistoryButtons();
                setStatus("باز کردن ناموفق: " + (err && err.message ? err.message : "خطا"));
                return false;
            } finally {
                __S.historySuspended = wasSuspended;
                clearHistoryCoalesce();
            }
            __S.undoStack.length = 0;
            __S.redoStack.length = 0;
            updateHistoryButtons();
            __S.designDirty = false;
            if (__S.els.fileName) {
                __S.els.fileName.value = String(fileName || "design").replace(/\.svg$/i, "");
            }
            // View-only: zoom/pan so page ∪ all opened objects are visible. Run now and again
            // after the next frame so any pending layout/reveal cannot override it.
            fitViewToDocumentSettled();
            const warn = []
                .concat(page ? page.warnings : ["اندازهٔ صفحه از فایل قابل تشخیص نبود — A4 ماند"])
                .filter(Boolean);
            setStatus(
                "«" +
                    fileName +
                    "» باز شد — صفحه " +
                    (__S.paperW / __S.MM_TO_PX).toFixed(2) +
                    "×" +
                    (__S.paperH / __S.MM_TO_PX).toFixed(2) +
                    " mm" +
                    (page && page.basis ? " (" + page.basis + ")" : "") +
                    (warn.length ? " ⚠ " + warn.join("؛ ") : "")
            );
            return true;
        }

        function onOpenSvgFileChange(event) {
            const input = event.target;
            const file = input.files && input.files[0];
            if (!file) {
                return;
            }
            file.text()
                .then(function (text) {
                    openSvgDocument(text, file.name);
                })
                .catch(function (err) {
                    setStatus("خواندن فایل ناموفق: " + (err && err.message ? err.message : ""));
                })
                .finally(function () {
                    input.value = "";
                });
        }

        /**
         * SVG button (additive): add the file's objects to the CURRENT document at their original
         * file coordinates (preserve). Same parse/validation pipeline as Open (parseSvgForOpen →
         * parseUploadedSvg: computeSourceDocMapping, Corel units, structural groups, data-dn-idx).
         * Never clears boxes, never changes page size, keeps undo/redo; the whole import = 1 undo step.
         * On any error the document, history and dirty flag are restored untouched. View-only fit after.
         */
        function importSvgAdditive(text, fileName, onPageSize) {
            let parsed;
            try {
                parsed = parseSvgForOpen(text, fileName);
                if (onPageSize) onPageSize(parsed.openPage);
            } catch (err) {
                setStatus("افزودن SVG ناموفق: " + (err && err.message ? err.message : "SVG نامعتبر"));
                return false;
            }
            const before = {
                snap: captureDesignSnapshot(),
                undo: __S.undoStack.slice(),
                redo: __S.redoStack.slice(),
                dirty: __S.designDirty,
                count: __S.boxes.length,
            };
            const wasSuspended = __S.historySuspended;
            let created = [];
            try {
                cancelImportPlacement(true);
                cancelPointerGestures();
                exitTextEdit();
                clearHistoryCoalesce();
                pushHistory(); // the single undo step for the whole import (also marks dirty)
                __S.historySuspended = true; // inner addSvgObjects/addSvgItem pushHistory -> no-op
                let result;
                if (parsed.fromTaskPlanner) {
                    result = parsed.mode === "objects" ? addSvgObjects(parsed) : addSvgItem(parsed, fileName);
                } else {
                    result = commitImportedSvg(parsed, fileName, 0, 0, "افزودن به سند");
                }
                created = Array.isArray(result) ? result : result ? [result] : [];
                if (!created.length || __S.boxes.length <= before.count) {
                    throw new Error("هیچ شیئی ساخته نشد.");
                }
            } catch (err) {
                console.error(err);
                __S.historySuspended = true;
                try {
                    rebuildBoxesFromSnapshot(before.snap);
                } catch (e2) {
                    console.error(e2);
                }
                __S.undoStack.length = 0;
                Array.prototype.push.apply(__S.undoStack, before.undo);
                __S.redoStack.length = 0;
                Array.prototype.push.apply(__S.redoStack, before.redo);
                __S.designDirty = before.dirty;
                __S.historySuspended = wasSuspended;
                clearHistoryCoalesce();
                updateHistoryButtons();
                setStatus("افزودن SVG ناموفق: " + (err && err.message ? err.message : "خطا"));
                return false;
            }
            __S.historySuspended = wasSuspended;
            clearHistoryCoalesce();
            __S.designDirty = true;
            updateHistoryButtons();
            setSelection(
                created.map(function (box) {
                    return box.id;
                }),
                { styleOwner: "first", silent: true }
            );
            // View-only: zoom/pan to page ∪ all boxes (includes the new ones). Geometry untouched.
            fitViewToDocumentSettled();
            const warn = (parsed.docMap && parsed.docMap.warnings) || [];
            setStatus(
                "«" + fileName + "» — " + created.length + " شیء به سند اضافه شد (موقعیت اصلی)" +
                    (warn.length ? " ⚠ " + warn.join("؛ ") : "")
            );
            return true;
        }

        function onAddSvgFileChange(event) {
            const input = event.target;
            const file = input.files && input.files[0];
            if (!file) {
                return;
            }
            file.text()
                .then(function (text) {
                    importSvgAdditive(text, file.name);
                })
                .catch(function (err) {
                    setStatus("خواندن فایل ناموفق: " + (err && err.message ? err.message : ""));
                })
                .finally(function () {
                    input.value = "";
                });
        }

        /** Legacy Import entry — neutralized: any caller now gets Open (never placement). */
        function onSvgFileChange(event) {
            return onOpenSvgFileChange(event);
        }

        function onSvgFileChangeLegacyImport(event) {
            const file = event.target.files && event.target.files[0];
            if (!file) {
                return;
            }
            if (!/\.svg$/i.test(file.name) && file.type !== "image/svg+xml") {
                setStatus("فقط فایل SVG مجاز است.");
                event.target.value = "";
                return;
            }
            setStatus("در حال خواندن SVG…");
            file
                .text()
                .then(function (text) {
                    const parsed = parseUploadedSvg(text, file.name);
                    if (parsed.fromTaskPlanner) {
                        // Task Planner data-tp restore: unchanged legacy path.
                        if (parsed.mode === "objects") {
                            addSvgObjects(parsed);
                        } else {
                            addSvgItem(parsed, file.name);
                        }
                        return;
                    }
                    placeImportedSvg(parsed, file.name, getImportMode());
                })
                .catch(function (err) {
                    console.error(err);
                    setStatus(err && err.message ? err.message : "آپلود SVG ناموفق بود.");
                })
                .finally(function () {
                    event.target.value = "";
                });
        }

        return {
            getImportMode,
            setImportMode,
            parseSvgLengthMm,
            detectCorelSvg,
            parsePreserveAspectRatioAttr,
            computeSourceDocMapping,
            sourceRectToMm,
            importGroupBoundsMm,
            commitImportedSvg,
            placeImportedSvg,
            beginImportPlacement,
            cancelImportPlacement,
            fitSelectionToPage,
            initImportModeUi,
            parseUploadedSvg,
            validatePageSizeMm,
            pageSizeFromDocMap,
            applyCustomPageSizeMm,
            capturePageState,
            restorePageState,
            svgHasRenderableGraphic,
            parseSvgForOpen,
            openSvgDocument,
            onOpenSvgFileChange,
            importSvgAdditive,
            onAddSvgFileChange,
            onSvgFileChange,
            onSvgFileChangeLegacyImport,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {
                get IMPORT_MODE_KEY() {
                    return IMPORT_MODE_KEY;
                },
            },
        };
    }

    window.DesignImport = { create };
})();
