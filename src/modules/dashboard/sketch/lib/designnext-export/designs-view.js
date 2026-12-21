/**
 * DesignView — moved verbatim from designs.js (designs-view.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            getBoxWorldAABB,
            getSelectedBoxes,
            getUnitConfig,
            markDesignDirty,
            scheduleHairlineZoomRefresh,
            refreshGuides,
            setStatus,
            syncAllBoxChrome,
            syncGroupChrome,
        } = editor;

        function toFaDigits(value) {
            return String(value).replace(/\d/g, function (d) {
                return "۰۱۲۳۴۵۶۷۸۹"[Number(d)];
            });
        }

        function pxToUnit(px) {
            const cfg = getUnitConfig();
            return px / cfg.pxPerUnit;
        }

        function unitToPx(units) {
            const cfg = getUnitConfig();
            return (Number(units) || 0) * cfg.pxPerUnit;
        }

        /** Default outline ~0.2 mm in world/canvas CSS px. */
        function defaultStrokeWidthPx() {
            return __S.DEFAULT_STROKE_MM * __S.UNIT_DEFS.mm.pxPerUnit;
        }

        /**
         * box.strokeWidth is world/canvas CSS px (absolute page thickness).
         * Convert to SVG user units for presentation attributes / outside-stroke layer.
         */
        function canvasStrokeToSvgUserUnits(canvasPx, box) {
            const px = Math.max(0, Number(canvasPx) || 0);
            if (!box) {
                return px;
            }
            const boxW = Math.max(0.0001, Number(box.width) || 1);
            const vb = box.viewBox;
            const vbW = vb && Number(vb.width) > 0 ? Number(vb.width) : boxW;
            return px * (vbW / boxW);
        }

        /** File stroke-width (SVG user units) -> canvas CSS px using box size vs viewBox. */
        function svgUserStrokeToCanvasPx(strokeWidthSvg, boxWidthPx, viewBoxWidth) {
            const sw = Math.max(0, Number(strokeWidthSvg) || 0);
            const boxW = Number(boxWidthPx) || 0;
            const vbW = Number(viewBoxWidth) || 0;
            if (!(boxW > 0) || !(vbW > 0)) {
                return sw;
            }
            return sw * (boxW / vbW);
        }

        function formatLength(px) {
            const cfg = getUnitConfig();
            const value = pxToUnit(px);
            const rounded = Number(value.toFixed(cfg.decimals));
            return toFaDigits(rounded) + " " + cfg.label;
        }


        function getCanvasPoint(event, options) {
            // فضای کاری بی‌نهایت: مختصات آزاد؛ clamp به لبهٔ بوم حذف شد
            void options;
            return clientToCanvasPoint(event.clientX, event.clientY);
        }

        function a4SizePx(orientation) {
            if (orientation === "landscape") {
                return {
                    w: Math.round(__S.A4_MM_H * __S.MM_TO_PX),
                    h: Math.round(__S.A4_MM_W * __S.MM_TO_PX),
                };
            }
            return {
                w: Math.round(__S.A4_MM_W * __S.MM_TO_PX),
                h: Math.round(__S.A4_MM_H * __S.MM_TO_PX),
            };
        }

        function syncPaperDom() {
            if (!__S.els.paper) {
                return;
            }
            // Paper stays at world (0,0); offset inside host by content outset.
            __S.els.paper.style.width = __S.paperW + "px";
            __S.els.paper.style.height = __S.paperH + "px";
            __S.els.paper.style.left = __S.contentOutsetL + "px";
            __S.els.paper.style.top = __S.contentOutsetT + "px";
        }

        function applyViewTransform() {
            if (!__S.els.canvas) {
                return;
            }
            __S.els.canvas.style.transformOrigin = "0 0";
            // Bake -contentOutset into the *scaled* translate. CSS left/top are pre-transform,
            // so left=-outset only cancels child (wx+outset) when zoom===1; under fit-zoom the
            // Page jumped by Δoutset*(zoom-1) whenever ensureCanvasFits grew the host on pointerup.
            // With left/top kept at 0 and tx=panX-outsetL*zoom, screen(wx)=panX+wx*zoom for any zoom,
            // so outset growth + layoutBoxElements stay visually continuous (no pan compensation).
            const tx = __S.panX - __S.contentOutsetL * __S.zoom;
            const ty = __S.panY - __S.contentOutsetT * __S.zoom;
            __S.els.canvas.style.transform =
                "translate(" + tx + "px," + ty + "px) scale(" + __S.zoom + ")";
            scheduleHairlineZoomRefresh();
            if (typeof refreshGuides === "function") {
                refreshGuides();
            }
        }

        function centerPageInView() {
            if (!__S.els.stage) {
                return;
            }
            // Page center -> stage center via pan (no scrollLeft).
            __S.panX = __S.els.stage.clientWidth / 2 - (__S.paperW * __S.zoom) / 2;
            __S.panY = __S.els.stage.clientHeight / 2 - (__S.paperH * __S.zoom) / 2;
            applyViewTransform();
        }

        function computeViewPads() {
            // Legacy no-op: pan uses panX/panY transform, not scaler pads.
            __S.viewPadX = 0;
            __S.viewPadY = 0;
            __S.viewPadR = 0;
            __S.viewPadB = 0;
        }

        function applyCanvasDomSize() {
            if (!__S.els.canvas || !__S.els.canvasScaler) {
                return;
            }
            __S.worldOriginX = 0;
            __S.worldOriginY = 0;
            // World host covers paper ∪ object AABBs (canvasW/H + contentOutset*).
            // Page geometry stays paperW×paperH; pan is transform-only (no scroll).
            __S.els.canvas.style.width = __S.canvasW + "px";
            __S.els.canvas.style.height = __S.canvasH + "px";
            __S.els.canvas.style.minWidth = "0";
            __S.els.canvas.style.minHeight = "0";
            __S.els.canvas.style.overflow = "visible";
            // Origin stays at scaler (0,0); outset shift lives in applyViewTransform (scaled).
            __S.els.canvas.style.left = "0px";
            __S.els.canvas.style.top = "0px";
            // Scaler: thin positioning context (no giant padded scroll surface).
            __S.els.canvasScaler.style.width = "0px";
            __S.els.canvasScaler.style.height = "0px";
            __S.els.canvasScaler.style.minWidth = "0";
            __S.els.canvasScaler.style.minHeight = "0";
            __S.els.canvasScaler.style.marginLeft = "0";
            __S.els.canvasScaler.style.marginTop = "0";
            __S.els.canvasScaler.style.overflow = "visible";
            if (__S.els.stage) {
                __S.els.stage.scrollLeft = 0;
                __S.els.stage.scrollTop = 0;
            }
            syncPaperDom();
            applyViewTransform();
        }

        function setCanvasSize(nextW, nextH, options) {
            // Page stays A4; optional hints only refresh World host from content extents.
            void nextW;
            void nextH;
            pageSizedByContent = false;
            const resized = ensureCanvasFits();
            if (!(options && options.silent)) {
                drawRulers();
            }
            return resized;
        }

        let baseCanvasW = __S.paperW;
        let baseCanvasH = __S.paperH;
        let pageSizedByContent = false;

        function contentExtents() {
            let minX = 0;
            let minY = 0;
            let maxX = __S.paperW;
            let maxY = __S.paperH;
            __S.boxes.forEach(function (box) {
                const x = Number(box.x) || 0;
                const y = Number(box.y) || 0;
                const w = Number(box.width) || 0;
                const h = Number(box.height) || 0;
                minX = Math.min(minX, x);
                minY = Math.min(minY, y);
                maxX = Math.max(maxX, x + w + __S.CANVAS_GROW_PAD);
                maxY = Math.max(maxY, y + h + __S.CANVAS_GROW_PAD);
            });
            return { minX: minX, minY: minY, maxX: maxX, maxY: maxY };
        }

        function contentBounds() {
            const e = contentExtents();
            return { width: Math.max(__S.paperW, e.maxX), height: Math.max(__S.paperH, e.maxY) };
        }

        function ensureCanvasFits(extraX, extraY) {
            // Defer host/outset growth during object drag/resize so Page stays screen-fixed
            // (Corel-like). Expansion runs once on pointerup; mid-gesture negative CSS left is OK.
            if (__S.dragState || __S.resizeState) {
                return false;
            }

            // Expand World DOM host to paper ∪ object AABBs. Never change paperW/paperH.
            const e = contentExtents();
            if (Number.isFinite(Number(extraX))) {
                e.maxX = Math.max(e.maxX, Number(extraX));
            }
            if (Number.isFinite(Number(extraY))) {
                e.maxY = Math.max(e.maxY, Number(extraY));
            }
            const nextOutL = Math.max(0, -e.minX);
            const nextOutT = Math.max(0, -e.minY);
            const hostW = nextOutL + Math.max(__S.paperW, e.maxX);
            const hostH = nextOutT + Math.max(__S.paperH, e.maxY);
            const outsetChanged = nextOutL !== __S.contentOutsetL || nextOutT !== __S.contentOutsetT;
            const sizeChanged = hostW !== __S.canvasW || hostH !== __S.canvasH;
            if (!outsetChanged && !sizeChanged) {
                return false;
            }
            __S.contentOutsetL = nextOutL;
            __S.contentOutsetT = nextOutT;
            __S.canvasW = hostW;
            __S.canvasH = hostH;
            applyCanvasDomSize();
            // Re-place children when outset changes so DOM local stays wx+outset (≥0).
            // Visual stays stable: transform uses pan-outset*zoom and child is at wx+outset,
            // so screen(wx)=pan+wx*zoom before and after (no jump on pointerup).
            if (outsetChanged) {
                layoutBoxElements();
            }
            drawRulers();
            return true;
        }

        /** وقتی اسکرول به لبه نزدیک شود، پد همان سمت را بزرگ می‌کند تا pan در همه جهت‌ها تمام نشود. */
        function ensureInfinitePanRoom() {
            // No-op: infinite pan is via panX/panY transform, not scroll padding.
        }

        function formatZoomLabel(value) {
            const pct = value * 100;
            if (pct < 1) {
                return toFaDigits(Number(pct.toPrecision(2)).toString()) + "٪";
            }
            if (pct < 10) {
                return toFaDigits(pct.toFixed(1)) + "٪";
            }
            return toFaDigits(Math.round(pct)) + "٪";
        }

        function clampZoom(value) {
            const n = Number(value) || __S.ZOOM_MIN;
            // 3 significant digits below 10% so ×1.2 wheel steps never stall at tiny zoom.
            const stepped = n < 0.1 ? Number(n.toPrecision(3)) : Math.round(n * 100) / 100;
            return Math.min(__S.ZOOM_MAX, Math.max(__S.ZOOM_MIN, stepped));
        }

        function getFitZoom() {
            if (!__S.els.stage) {
                return 1;
            }
            const pad = 32;
            const viewW = Math.max(160, __S.els.stage.clientWidth - pad);
            const viewH = Math.max(160, __S.els.stage.clientHeight - pad);
            return clampZoom(Math.min(1, viewW / Math.max(1, __S.canvasW), viewH / Math.max(1, __S.canvasH)));
        }

        function getPaperFitZoom() {
            if (!__S.els.stage) {
                return 0.45;
            }
            const pad = 72;
            const viewW = Math.max(160, __S.els.stage.clientWidth - pad);
            const viewH = Math.max(160, __S.els.stage.clientHeight - pad);
            // کمی کوچک‌تر از جا شدن کامل تا دور ورق خالی دیده شود
            return clampZoom(Math.min(1, viewW / Math.max(1, __S.paperW), viewH / Math.max(1, __S.paperH)) * 0.88);
        }

        function syncOrientationUi() {
            const portrait = __S.pageOrientation !== "landscape";
            if (__S.els.pagePortraitBtn) {
                __S.els.pagePortraitBtn.classList.toggle("is-active", portrait);
                __S.els.pagePortraitBtn.setAttribute("aria-pressed", portrait ? "true" : "false");
            }
            if (__S.els.pageLandscapeBtn) {
                __S.els.pageLandscapeBtn.classList.toggle("is-active", !portrait);
                __S.els.pageLandscapeBtn.setAttribute("aria-pressed", portrait ? "false" : "true");
            }
        }

        function layoutFreshPage() {
            if (!__S.els.stage) {
                return;
            }
            __S.pageSizeMm = null;
            const size = a4SizePx(__S.pageOrientation);
            __S.paperW = size.w;
            __S.paperH = size.h;
            __S.worldOriginX = 0;
            __S.worldOriginY = 0;
            pageSizedByContent = false;
            __S.canvasW = __S.paperW;
            __S.canvasH = __S.paperH;
            baseCanvasW = __S.paperW;
            baseCanvasH = __S.paperH;
            __S.contentOutsetL = 0;
            __S.contentOutsetT = 0;
            __S.panExtraL = __S.panExtraT = __S.panExtraR = __S.panExtraB = 0;
            __S.zoom = getPaperFitZoom();
            applyCanvasDomSize();
            centerPageInView();
            syncZoomUi();
            syncOrientationUi();
            updateStageGrid();
            drawRulers();
        }

        function applyPageOrientation(next) {
            const orient = next === "landscape" ? "landscape" : "portrait";
            __S.pageOrientation = orient;
            // Orientation buttons always return to A4 (drops a custom Open-SVG page size).
            __S.pageSizeMm = null;
            markDesignDirty();
            syncOrientationUi();
            const size = a4SizePx(orient);
            __S.paperW = size.w;
            __S.paperH = size.h;
            __S.worldOriginX = 0;
            __S.worldOriginY = 0;
            pageSizedByContent = false;
            __S.canvasW = __S.paperW;
            __S.canvasH = __S.paperH;
            baseCanvasW = __S.paperW;
            baseCanvasH = __S.paperH;
            __S.contentOutsetL = 0;
            __S.contentOutsetT = 0;
            __S.panExtraL = __S.panExtraT = __S.panExtraR = __S.panExtraB = 0;
            __S.zoom = getPaperFitZoom();
            applyCanvasDomSize();
            layoutBoxElements();
            centerPageInView();
            syncZoomUi();
            updateStageGrid();
            drawRulers();
            setStatus(orient === "landscape" ? "ورق A4 عرضی" : "ورق A4 طولی");
        }

        /** Union of page rect and every box's visual world AABB (rotation/chrome aware). */
        function getDocumentWorldBounds() {
            let minX = 0;
            let minY = 0;
            let maxX = __S.paperW;
            let maxY = __S.paperH;
            __S.boxes.forEach(function (box) {
                if (box.visible === false) {
                    return; // hidden boxes don't drive the fit
                }
                let r = null;
                try {
                    r = getBoxWorldAABB(box);
                } catch (e) {
                    r = null;
                }
                if (!r || !Number.isFinite(r.x) || !Number.isFinite(r.width)) {
                    r = { x: Number(box.x) || 0, y: Number(box.y) || 0, width: Number(box.width) || 0, height: Number(box.height) || 0 };
                }
                const sw = Math.max(0, Number(box.strokeWidth) || 0) * (box.strokeOverride ? 2 : 1);
                minX = Math.min(minX, r.x - sw);
                minY = Math.min(minY, r.y - sw);
                maxX = Math.max(maxX, r.x + r.width + sw);
                maxY = Math.max(maxY, r.y + r.height + sw);
            });
            return { x: minX, y: minY, width: Math.max(1, maxX - minX), height: Math.max(1, maxY - minY) };
        }

        /** View-only fit (zoom + pan) to page ∪ content with ~5% margin. Never moves boxes or page. */
        function fitViewToDocument() {
            if (!__S.els.canvas || !__S.els.stage) {
                return;
            }
            const b = getDocumentWorldBounds();
            const margin = 0.05;
            const w = b.width * (1 + margin * 2);
            const h = b.height * (1 + margin * 2);
            const viewW = Math.max(160, __S.els.stage.clientWidth);
            const viewH = Math.max(160, __S.els.stage.clientHeight);
            __S.zoom = clampZoom(Math.min(viewW / w, viewH / h));
            ensureCanvasFits();
            applyCanvasDomSize();
            const cx = b.x + b.width / 2;
            const cy = b.y + b.height / 2;
            __S.panX = __S.els.stage.clientWidth / 2 - cx * __S.zoom;
            __S.panY = __S.els.stage.clientHeight / 2 - cy * __S.zoom;
            applyViewTransform();
            updateStageGrid();
            syncZoomUi();
            drawRulers();
            syncAllBoxChrome();
        }

        /** Fit now, then once more next frame ONLY if the user hasn't zoomed/panned meanwhile. */
        function fitViewToDocumentSettled() {
            fitViewToDocument();
            if (typeof requestAnimationFrame !== "function") {
                return;
            }
            const rev = __S.viewRevision;
            requestAnimationFrame(function () {
                if (__S.viewRevision === rev) {
                    fitViewToDocument();
                }
            });
        }

        function fitPageToView() {
            if (!__S.els.canvas || !__S.els.stage) {
                return;
            }
            __S.zoom = getPaperFitZoom();
            __S.viewRevision += 1;
            applyCanvasDomSize();
            updateStageGrid();
            centerPageInView();
            syncZoomUi();
            drawRulers();
            syncAllBoxChrome();
            setStatus("ورق در نما جا شد — زوم: " + formatZoomLabel(__S.zoom));
        }

        function updateStageGrid() {
            if (!__S.els.stage) {
                return;
            }
            // Plain white stage — no grid
            __S.els.stage.style.backgroundImage = "none";
            __S.els.stage.style.backgroundSize = "";
            __S.els.stage.style.backgroundPosition = "";
            __S.els.stage.style.backgroundColor = "#ffffff";
        }

        function trackPointer(event, overStage) {
            if (overStage) {
                __S.lastPointer.x = event.clientX;
                __S.lastPointer.y = event.clientY;
                __S.lastPointer.overStage = true;
                return;
            }
            __S.lastPointer.overStage = false;
        }

        function isPointerOverCanvas(clientX, clientY) {
            // کل viewport استیج فضای کاری بی‌نهایت است (نه فقط جعبهٔ finite canvas)
            if (!__S.els.stage) {
                return false;
            }
            const stageRect = __S.els.stage.getBoundingClientRect();
            return (
                clientX >= stageRect.left &&
                clientX <= stageRect.right &&
                clientY >= stageRect.top &&
                clientY <= stageRect.bottom
            );
        }

        function renderPointerReadout() {
            if (!__S.els.pointerCoords) {
                return;
            }
            const centroid = shapesCentroid(getSelectedBoxes());
            let point = centroid;
            if (!point) {
                if (
                    !__S.pointerReadoutClient ||
                    !isPointerOverCanvas(__S.pointerReadoutClient.x, __S.pointerReadoutClient.y)
                ) {
                    __S.els.pointerCoords.textContent = "";
                    __S.els.pointerCoords.classList.add("d-none");
                    return;
                }
                point = clientToCanvasPoint(__S.pointerReadoutClient.x, __S.pointerReadoutClient.y);
            }
            // مبدأ Y پایین ورق A4 است
            const yFromBottom = __S.paperH - point.y;
            __S.els.pointerCoords.textContent =
                "X " + formatLength(point.x) + "    Y " + formatLength(yFromBottom);
            __S.els.pointerCoords.classList.remove("d-none");
        }

        function updatePointerReadout(event) {
            if (!isPointerOverCanvas(event.clientX, event.clientY)) {
                clearPointerReadout();
                return;
            }
            __S.pointerReadoutClient = { x: event.clientX, y: event.clientY };
            renderPointerReadout();
        }

        function clearPointerReadout() {
            __S.pointerReadoutClient = null;
            renderPointerReadout();
        }

        function getZoomPivotClient() {
            // آخرین مکان ماوس روی بوم (حتی اگر الان روی دکمه زوم باشد)
            if (typeof __S.lastPointer.x === "number" && typeof __S.lastPointer.y === "number") {
                return { x: __S.lastPointer.x, y: __S.lastPointer.y };
            }
            if (!__S.els.stage) {
                return { x: 0, y: 0 };
            }
            const rect = __S.els.stage.getBoundingClientRect();
            return {
                x: rect.left + __S.els.stage.clientWidth / 2,
                y: rect.top + __S.els.stage.clientHeight / 2,
            };
        }

        function clientToCanvasPoint(clientX, clientY) {
            const rect = __S.els.stage.getBoundingClientRect();
            return {
                x: (clientX - rect.left - __S.panX) / __S.zoom,
                y: (clientY - rect.top - __S.panY) / __S.zoom,
            };
        }

        function placeOnCanvas(el, worldX, worldY) {
            if (!el) {
                return;
            }
            el.style.left = worldX + __S.contentOutsetL + "px";
            el.style.top = worldY + __S.contentOutsetT + "px";
        }

        function layoutBoxElements() {
            __S.boxes.forEach(function (box) {
                placeOnCanvas(box.el, box.x || 0, box.y || 0);
            });
            syncGroupChrome();
        }

        function shapesCentroid(items) {
            let sx = 0;
            let sy = 0;
            let area = 0;
            (items || []).forEach(function (box) {
                const w = Math.max(1, Number(box.width) || 0);
                const h = Math.max(1, Number(box.height) || 0);
                const a = w * h;
                sx += ((Number(box.x) || 0) + w / 2) * a;
                sy += ((Number(box.y) || 0) + h / 2) * a;
                area += a;
            });
            if (!(area > 0)) {
                return null;
            }
            return { x: sx / area, y: sy / area };
        }

        function ensureCanvasCovers(minX, minY, maxX, maxY) {
            // Refresh host outset/size from requested AABB ∪ current boxes; page stays A4.
            const pad = 80;
            const e = contentExtents();
            e.minX = Math.min(e.minX, Number(minX) || 0);
            e.minY = Math.min(e.minY, Number(minY) || 0);
            e.maxX = Math.max(e.maxX, (Number(maxX) || 0) + pad);
            e.maxY = Math.max(e.maxY, (Number(maxY) || 0) + pad);
            const nextOutL = Math.max(0, -e.minX);
            const nextOutT = Math.max(0, -e.minY);
            const hostW = nextOutL + Math.max(__S.paperW, e.maxX);
            const hostH = nextOutT + Math.max(__S.paperH, e.maxY);
            const outsetChanged = nextOutL !== __S.contentOutsetL || nextOutT !== __S.contentOutsetT;
            const sizeChanged = hostW !== __S.canvasW || hostH !== __S.canvasH;
            if (!outsetChanged && !sizeChanged) {
                return false;
            }
            __S.contentOutsetL = nextOutL;
            __S.contentOutsetT = nextOutT;
            __S.canvasW = hostW;
            __S.canvasH = hostH;
            applyCanvasDomSize();
            layoutBoxElements();
            return true;
        }

        function scrollWorldPointIntoView(wx, wy) {
            if (!__S.els.stage) {
                return;
            }
            const stage = __S.els.stage;
            const sx = __S.panX + wx * __S.zoom;
            const sy = __S.panY + wy * __S.zoom;
            const edge = 72;
            if (sx < edge) {
                __S.panX += edge - sx;
            } else if (sx > stage.clientWidth - edge) {
                __S.panX -= sx - (stage.clientWidth - edge);
            }
            if (sy < edge) {
                __S.panY += edge - sy;
            } else if (sy > stage.clientHeight - edge) {
                __S.panY -= sy - (stage.clientHeight - edge);
            }
            applyViewTransform();
        }

        function applyZoom(nextZoom, clientX, clientY) {
            if (!__S.els.canvas || !__S.els.stage) {
                return;
            }

            const prev = __S.zoom;
            const next = clampZoom(nextZoom);
            if (next === prev) {
                syncZoomUi();
                return;
            }

            const stage = __S.els.stage;
            let pivotClientX = clientX;
            let pivotClientY = clientY;
            if (typeof pivotClientX !== "number" || typeof pivotClientY !== "number") {
                const pivot = getZoomPivotClient();
                pivotClientX = pivot.x;
                pivotClientY = pivot.y;
            }

            // World point under cursor before zoom.
            const before = clientToCanvasPoint(pivotClientX, pivotClientY);

            __S.zoom = next;
            __S.viewRevision += 1;
            const rect = stage.getBoundingClientRect();
            // Keep that world point under the cursor by adjusting pan.
            __S.panX = pivotClientX - rect.left - before.x * __S.zoom;
            __S.panY = pivotClientY - rect.top - before.y * __S.zoom;
            applyViewTransform();
            updateStageGrid();

            syncZoomUi();
            drawRulers();
            syncAllBoxChrome();
            setStatus("زوم: " + formatZoomLabel(__S.zoom) + " — مرجع مکان ماوس");
        }

        function syncZoomUi() {
            if (__S.els.zoomLevelLabel) {
                __S.els.zoomLevelLabel.textContent = formatZoomLabel(__S.zoom);
            }
            if (__S.els.zoomResetFab) {
                __S.els.zoomResetFab.textContent = formatZoomLabel(__S.zoom);
            }
            if (__S.els.zoomInBtn) {
                __S.els.zoomInBtn.disabled = __S.zoom >= __S.ZOOM_MAX;
            }
            if (__S.els.zoomOutBtn) {
                __S.els.zoomOutBtn.disabled = __S.zoom <= __S.ZOOM_MIN;
            }
            if (__S.els.zoomInFab) {
                __S.els.zoomInFab.disabled = __S.zoom >= __S.ZOOM_MAX;
            }
            if (__S.els.zoomOutFab) {
                __S.els.zoomOutFab.disabled = __S.zoom <= __S.ZOOM_MIN;
            }
        }

        function zoomBy(delta, clientX, clientY) {
            const factor = delta > 0 ? 1.2 : 1 / 1.2;
            applyZoom(__S.zoom * factor, clientX, clientY);
        }


        function drawRulers() {
            // Side rulers removed — stage uses full canvas area.
        }

        return {
            toFaDigits,
            pxToUnit,
            unitToPx,
            defaultStrokeWidthPx,
            canvasStrokeToSvgUserUnits,
            svgUserStrokeToCanvasPx,
            formatLength,
            getCanvasPoint,
            a4SizePx,
            syncPaperDom,
            applyViewTransform,
            centerPageInView,
            computeViewPads,
            applyCanvasDomSize,
            setCanvasSize,
            contentExtents,
            contentBounds,
            ensureCanvasFits,
            ensureInfinitePanRoom,
            formatZoomLabel,
            clampZoom,
            getFitZoom,
            getPaperFitZoom,
            syncOrientationUi,
            layoutFreshPage,
            applyPageOrientation,
            getDocumentWorldBounds,
            fitViewToDocument,
            fitViewToDocumentSettled,
            fitPageToView,
            updateStageGrid,
            trackPointer,
            isPointerOverCanvas,
            renderPointerReadout,
            updatePointerReadout,
            clearPointerReadout,
            getZoomPivotClient,
            clientToCanvasPoint,
            placeOnCanvas,
            layoutBoxElements,
            shapesCentroid,
            ensureCanvasCovers,
            scrollWorldPointIntoView,
            applyZoom,
            syncZoomUi,
            zoomBy,
            drawRulers,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {
                get baseCanvasH() {
                    return baseCanvasH;
                },
                set baseCanvasH(v) {
                    baseCanvasH = v;
                },
                get baseCanvasW() {
                    return baseCanvasW;
                },
                set baseCanvasW(v) {
                    baseCanvasW = v;
                },
                get pageSizedByContent() {
                    return pageSizedByContent;
                },
                set pageSizedByContent(v) {
                    pageSizedByContent = v;
                },
            },
        };
    }

    window.DesignView = { create };
})();
