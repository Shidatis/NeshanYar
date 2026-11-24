/**
 * DesignBoxes — moved verbatim from designs.js (designs-boxes.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            applyViewTransform,
            boxRotation,
            clampFontSize,
            drawRulers,
            elementBBoxInSvgUserSpace,
            getActiveFillForPanel,
            getContentMinSize,
            getSvgRenderMapping,
            isInvisibleFrameRect,
            isPaintNone,
            normalizeBoxStrokeModel,
            normalizeFillHex,
            placeOnCanvas,
            pruneHairlineStyles,
            pushHistory,
            selectBox,
            selectRangeTo,
            setFillPanelValue,
            setFontControlValue,
            setFontSizeControl,
            setStatus,
            setStrokePanelValue,
            setStrokeWidthControls,
            syncBoxSizePanelFromSelection,
            syncSpectrumFromInput,
            syncStrokeJoinPanel,
            toFaDigits,
            updateBreakApartButton,
        } = editor;

        function getFontCssStack(fontFamily) {
            // Exact face only. Design-text glyphs are drawn from GlyphRun, not CSS fallback.
            const name = String(fontFamily || "Vazir").replace(/["\\]/g, "");
            return '"' + name + '"';
        }

        function escapeXml(value) {
            return String(value)
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&apos;");
        }

        function sanitizeFileName(name) {
            const cleaned = (name || "design").trim().replace(/[\\/:*?"<>|]+/g, "-");
            return cleaned || "design";
        }

        function waitForFonts(fontFamily, fontSize) {
            if (!document.fonts || !document.fonts.load) {
                return Promise.resolve();
            }
            return document.fonts.load(`${fontSize}px "${fontFamily}"`).catch(function () {
                return undefined;
            });
        }

        function getSelected() {
            return __S.boxes.find((box) => box.id === __S.selectedId) || null;
        }

        function isBoxSelected(id) {
            return __S.selectedIds.indexOf(id) >= 0;
        }

        function getSelectedBoxes() {
            return __S.selectedIds
                .map(function (id) {
                    return __S.boxes.find((box) => box.id === id) || null;
                })
                .filter(Boolean);
        }

        function getSelectionStyleOwner() {
            if (__S.selectionStyleOwnerId == null) return null;
            return __S.boxes.find(function (box) { return box.id === __S.selectionStyleOwnerId; }) || null;
        }

        function getBoxBounds(box) {
            let w = Number(box.width) || 0;
            let h = Number(box.height) || 0;
            if (box.el) {
                w = Math.max(w, box.el.offsetWidth || 0);
                h = Math.max(h, box.el.offsetHeight || 0);
            }
            return {
                x: box.x || 0,
                y: box.y || 0,
                width: Math.max(1, w),
                height: Math.max(1, h),
            };
        }

        /** Axis-aligned world bounds of a box, expanding for rotation. */
        /**
         * Tight geometry AABB of an SVG in the box element's local px
         * (origin = top-left of layout box, before rotation). Text boxes
         * and fallbacks use the full layout box.
         */
        function measureSvgGeometryUserBox(svg) {
            if (!svg) {
                return null;
            }
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            let found = false;
            const shapes = svg.querySelectorAll(
                "path, polygon, polyline, rect, circle, ellipse, line, text, use, image"
            );
            Array.from(shapes).forEach(function (el) {
                try {
                    if (isInvisibleFrameRect(el) || el.closest("[data-outside-stroke='1']")) {
                        return;
                    }
                    const b = elementBBoxInSvgUserSpace(el, svg);
                    if (!b || !(b.width > 0.0001) || !(b.height > 0.0001)) {
                        return;
                    }
                    found = true;
                    minX = Math.min(minX, b.x);
                    minY = Math.min(minY, b.y);
                    maxX = Math.max(maxX, b.x + b.width);
                    maxY = Math.max(maxY, b.y + b.height);
                } catch (e) {
                    // ignore unmeasurable nodes
                }
            });
            if (found && maxX > minX && maxY > minY) {
                return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
            }
            try {
                if (typeof svg.getBBox === "function") {
                    const b = svg.getBBox();
                    if (b && b.width > 0.01 && b.height > 0.01) {
                        return { x: b.x, y: b.y, width: b.width, height: b.height };
                    }
                }
            } catch (e) {
                // not rendered yet
            }
            return null;
        }

        function getBoxChromeLocalAABB(box) {
            const w = Math.max(1, Number(box && box.width) || (box && box.el && box.el.offsetWidth) || 1);
            const h = Math.max(1, Number(box && box.height) || (box && box.el && box.el.offsetHeight) || 1);
            const full = { left: 0, top: 0, width: w, height: h };
            if (!box || !isSvgItem(box)) {
                return full;
            }
            const mapping = getSvgRenderMapping(box);
            if (!mapping) {
                return full;
            }
            const geom = measureSvgGeometryUserBox(box.liveSvg);
            if (!geom || !(geom.width > 0) || !(geom.height > 0)) {
                return full;
            }
            const left = mapping.offsetX + (geom.x - mapping.vb.x) * mapping.scaleX;
            const top = mapping.offsetY + (geom.y - mapping.vb.y) * mapping.scaleY;
            const width = Math.max(1, geom.width * mapping.scaleX);
            const height = Math.max(1, geom.height * mapping.scaleY);
            // Keep chrome inside the layout box; tiny float error only.
            return {
                left: Math.max(0, Math.min(w - 1, left)),
                top: Math.max(0, Math.min(h - 1, top)),
                width: Math.max(1, Math.min(w - Math.max(0, left), width)),
                height: Math.max(1, Math.min(h - Math.max(0, top), height)),
            };
        }

        /** Axis-aligned world bounds of selection chrome (geometry AABB, expanded for rotation). */
        function getBoxWorldAABB(box) {
            const boxW = Math.max(1, Number(box.width) || (box.el && box.el.offsetWidth) || 1);
            const boxH = Math.max(1, Number(box.height) || (box.el && box.el.offsetHeight) || 1);
            let local = getBoxChromeLocalAABB(box);
            const ox = box.x || 0;
            const oy = box.y || 0;
            const rot = boxRotation(box);
            // CSS "rotate(r) scale(fx,fy)" about the box centre: the content (and its chrome)
            // is mirrored inside the layout box before rotation -> mirror the local AABB too.
            if (box.flipX) {
                local = { left: boxW - local.left - local.width, top: local.top, width: local.width, height: local.height };
            }
            if (box.flipY) {
                local = { left: local.left, top: boxH - local.top - local.height, width: local.width, height: local.height };
            }
            const corners = [
                [local.left, local.top],
                [local.left + local.width, local.top],
                [local.left + local.width, local.top + local.height],
                [local.left, local.top + local.height],
            ];
            if (!rot) {
                return {
                    x: ox + local.left,
                    y: oy + local.top,
                    width: local.width,
                    height: local.height,
                };
            }
            // Rotation origin is the layout box center (transform-origin: center).
            const cx = boxW / 2;
            const cy = boxH / 2;
            const rad = (rot * Math.PI) / 180;
            const c = Math.cos(rad);
            const s = Math.sin(rad);
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            corners.forEach(function (p) {
                const dx = p[0] - cx;
                const dy = p[1] - cy;
                const x = ox + cx + dx * c - dy * s;
                const y = oy + cy + dx * s + dy * c;
                if (x < minX) minX = x;
                if (y < minY) minY = y;
                if (x > maxX) maxX = x;
                if (y > maxY) maxY = y;
            });
            return {
                x: minX,
                y: minY,
                width: Math.max(1, maxX - minX),
                height: Math.max(1, maxY - minY),
            };
        }

        /** Union AABB of all currently selected shapes (for group chrome). */
        function getSelectionUnionBounds() {
            const items = getSelectedBoxes();
            if (items.length < 2) {
                return null;
            }
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            items.forEach(function (box) {
                const b = getBoxWorldAABB(box);
                if (b.x < minX) minX = b.x;
                if (b.y < minY) minY = b.y;
                if (b.x + b.width > maxX) maxX = b.x + b.width;
                if (b.y + b.height > maxY) maxY = b.y + b.height;
            });
            if (!Number.isFinite(minX) || !Number.isFinite(minY)) {
                return null;
            }
            return {
                x: minX,
                y: minY,
                width: Math.max(1, maxX - minX),
                height: Math.max(1, maxY - minY),
            };
        }

        function syncGroupChromeSize(el, width, height) {
            if (!el) {
                return;
            }
            const w = Math.max(1, Number(width) || el.offsetWidth || 1);
            const h = Math.max(1, Number(height) || el.offsetHeight || 1);
            const visualMin = Math.min(w, h) * __S.zoom;
            const screen = Math.max(8, Math.min(12, visualMin * 0.06));
            const z = Math.max(0.01, __S.zoom);
            const size = screen / z;
            const border = Math.max(1, 1.5 / z);
            el.style.setProperty("--chrome-size", size + "px");
            el.style.setProperty("--chrome-nudge", "0px");
            el.style.setProperty("--chrome-border", border + "px");
        }


        /** Hide BB chrome/handles while a rotate gesture is active; restore on pointerup/cancel. */
        function setRotateGestureChrome(active) {
            const on = !!active;
            if (__S.els.stage) {
                __S.els.stage.classList.toggle("is-rotate-gesture", on);
            }
            if (__S.els.canvas) {
                __S.els.canvas.classList.toggle("is-rotate-gesture", on);
            }
            if (__S.els.groupChrome) {
                __S.els.groupChrome.classList.toggle("is-rotate-gesture", on);
            }
        }

        function hideGroupChrome() {
            if (!__S.els.groupChrome) {
                return;
            }
            __S.els.groupChrome.classList.add("d-none");
            __S.els.groupChrome.setAttribute("aria-hidden", "true");
        }

        function syncGroupChrome() {
            if (!__S.els.groupChrome) {
                return;
            }
            if (__S.selectedIds.length < 2) {
                hideGroupChrome();
                return;
            }
            const bounds = getSelectionUnionBounds();
            if (!bounds) {
                hideGroupChrome();
                return;
            }
            __S.els.groupChrome.classList.remove("d-none");
            __S.els.groupChrome.setAttribute("aria-hidden", "false");
            placeOnCanvas(__S.els.groupChrome, bounds.x, bounds.y);
            __S.els.groupChrome.style.width = bounds.width + "px";
            __S.els.groupChrome.style.height = bounds.height + "px";
            syncGroupChromeSize(__S.els.groupChrome, bounds.width, bounds.height);
        }

        function rectsIntersect(a, b) {
            return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
        }

        function selectionModifier(event) {
            if (event.ctrlKey || event.metaKey) {
                return "toggle";
            }
            if (event.shiftKey) {
                return "add";
            }
            return "";
        }

        /** Viewport center in world/canvas coordinates (what the user is looking at). */
        /** Viewport center in world/canvas coordinates (what the user is looking at). */
        function getViewportCenterWorld() {
            if (!__S.els.stage) {
                return { x: __S.paperW / 2, y: __S.paperH / 2 };
            }
            const stage = __S.els.stage;
            const z = __S.zoom > 0 ? __S.zoom : 1;
            return {
                x: (stage.clientWidth / 2 - __S.panX) / z,
                y: (stage.clientHeight / 2 - __S.panY) / z,
            };
        }

        /** Top-left so a box of width×height is centered on the current viewport. */
        function placementAtCanvasCenter(width, height) {
            const w = Math.max(0, Number(width) || 0);
            const h = Math.max(0, Number(height) || 0);
            const center = getViewportCenterWorld();
            const stagger = (__S.boxes.length % 8) * 28;
            return {
                x: center.x - w / 2 + stagger,
                y: center.y - h / 2 + stagger,
            };
        }

        function revealCanvasPoint(canvasX, canvasY) {
            if (!__S.els.stage) {
                return;
            }
            const stage = __S.els.stage;
            const sx = __S.panX + canvasX * __S.zoom;
            const sy = __S.panY + canvasY * __S.zoom;
            const margin = 64;
            if (
                sx >= margin &&
                sx <= stage.clientWidth - margin &&
                sy >= margin &&
                sy <= stage.clientHeight - margin
            ) {
                return;
            }
            __S.panX = stage.clientWidth / 2 - canvasX * __S.zoom;
            __S.panY = stage.clientHeight / 2 - canvasY * __S.zoom;
            applyViewTransform();
            drawRulers();
        }

        function createDefaultBox(partial) {
            const box = Object.assign(
                {
                    id: __S.nextId++,
                    kind: "text",
                    text: "",
                    x: 0,
                    y: 0,
                    width: 0,
                    height: 0,
                    fontFamily: "Vazir",
                    fontSize: 48,
                    letterSpacing: 0,
                    fill: "#111827",
                    stroke: "#111827",
                    strokeWidth: 0,
                    charFills: null, // آرایه رنگ هر کاراکتر؛ null = یکدست با fill
                    rotation: 0,
                    flipX: false,
                    flipY: false,
                    textScaleX: 1,
                    textScaleY: 1,
                    textBaseWidth: 0,
                    textBaseHeight: 0,
                    textMode: "artistic",
                    visible: true,
                },
                partial || {}
            );
            normalizeBoxStrokeModel(box, true);
            if (!(partial && partial.fontSize != null)) {
                // Fallback only when caller omits fontSize. Text tool passes 24 (click) / 12 (drag).
                // Object fontSize is independent of zoom — never divide by zoom.
                box.fontSize = clampFontSize(Number(__S.els.fontSize && __S.els.fontSize.value) || 48);
            }
            const explicitX = partial && partial.x != null;
            const explicitY = partial && partial.y != null;
            if (!explicitX || !explicitY) {
                const size = getContentMinSize(box);
                const pos = placementAtCanvasCenter(size.width, size.height);
                if (!explicitX) {
                    box.x = pos.x;
                }
                if (!explicitY) {
                    box.y = pos.y;
                }
            }
            return box;
        }

        function isSvgItem(box) {
            return !!(box && box.kind === "svg");
        }

        function labelForBox(box) {
            if (isSvgItem(box)) {
                return (box.name || (box.convertedFromText ? "منحنی" : "SVG")).slice(0, 28);
            }
            const trimmed = (box.text || "").replace(/\s+/g, " ").trim();
            return trimmed ? trimmed.slice(0, 28) : "تکست باکس خالی";
        }

        function isLayerVisible(box) {
            return !box || box.visible !== false;
        }

        function applyLayerVisibility(box) {
            if (!box || !box.el) {
                return;
            }
            const show = isLayerVisible(box);
            box.el.classList.toggle("d-none", !show);
            box.el.setAttribute("aria-hidden", show ? "false" : "true");
        }

        function setLayerVisible(box, visible) {
            if (!box) {
                return;
            }
            const next = !!visible;
            if ((box.visible !== false) === next) {
                return;
            }
            pushHistory();
            box.visible = next;
            applyLayerVisibility(box);
            renderList();
            setStatus(next ? "لایه نمایش داده شد." : "لایه مخفی شد.");
        }

        function renderList() {
            pruneHairlineStyles();
            if (!__S.els.boxList) {
                return;
            }
            __S.els.boxList.innerHTML = "";
            if (!__S.boxes.length) {
                const empty = document.createElement("div");
                empty.className = "design-box-list-empty";
                empty.textContent = "هنوز لایه‌ای نیست. از نوار بالا «متن» یا «SVG» اضافه کنید.";
                __S.els.boxList.appendChild(empty);
                return;
            }

            __S.boxes.forEach((box, index) => {
                const shown = isLayerVisible(box);
                const item = document.createElement("div");
                item.className =
                    "design-box-list-item" +
                    (isBoxSelected(box.id) ? " active" : "") +
                    (shown ? "" : " is-hidden");

                const visibilityBtn = document.createElement("button");
                visibilityBtn.type = "button";
                visibilityBtn.className = "design-box-list-visibility";
                visibilityBtn.title = shown ? "مخفی کردن لایه" : "نمایش لایه";
                visibilityBtn.setAttribute("aria-label", visibilityBtn.title);
                visibilityBtn.setAttribute("aria-pressed", shown ? "true" : "false");
                const eyeIcon = document.createElement("i");
                eyeIcon.className = shown ? "bi bi-eye" : "bi bi-eye-slash";
                visibilityBtn.appendChild(eyeIcon);
                visibilityBtn.addEventListener("click", function (event) {
                    event.preventDefault();
                    event.stopPropagation();
                    setLayerVisible(box, !isLayerVisible(box));
                });

                const label = document.createElement("span");
                label.textContent = `#${index + 1} — ${labelForBox(box)}`;

                const icon = document.createElement("i");
                icon.className = isSvgItem(box)
                    ? box.shapeKind
                        ? "bi bi-hexagon text-muted"
                        : box.convertedFromText
                        ? "bi bi-bezier2 text-muted"
                        : "bi bi-filetype-svg text-muted"
                    : "bi bi-cursor-text text-muted";

                item.appendChild(visibilityBtn);
                item.appendChild(label);
                item.appendChild(icon);
                item.addEventListener("click", function (event) {
                    const modifier = selectionModifier(event);
                    if (modifier === "toggle") {
                        selectBox(box.id, { toggle: true });
                        return;
                    }
                    if (modifier === "add") {
                        selectRangeTo(box.id);
                        return;
                    }
                    selectBox(box.id);
                });
                __S.els.boxList.appendChild(item);
            });
        }

        /**
         * Stroke width the user actually sees, in canvas px (panel shows it in cm).
         * strokeOverride -> box model. Otherwise the first visibly stroked source element's
         * computed stroke-width (class/CSS/inherited) × element→canvas scale (group/root
         * transforms + viewBox); an editor outside-stroke layer counts half (painted ×2).
         * Read-only: never writes the model or the markup.
         */
        function effectiveStrokePaint(box) {
            if (!box) {
                return { px: 0, color: null };
            }
            const modelPx = Math.max(0, Number(box.strokeWidth) || 0);
            const model = { px: modelPx, color: box.stroke || null };
            if (!isSvgItem(box) || box.strokeOverride) {
                return model;
            }
            const svg = box.liveSvg;
            if (!svg || !svg.isConnected || typeof getComputedStyle !== "function") {
                return model;
            }
            // Display-only hairline boost (head <style>) must not be reported as the width.
            const boost = document.getElementById("dn-hairline-" + box.id);
            const wasDisabled = boost ? boost.disabled : false;
            if (boost) {
                boost.disabled = true;
            }
            try {
                const shapes = svg.querySelectorAll("path, polygon, polyline, rect, circle, ellipse, line, text");
                for (let i = 0; i < shapes.length; i++) {
                    const el = shapes[i];
                    let cs;
                    try {
                        cs = getComputedStyle(el);
                    } catch (e) {
                        continue;
                    }
                    if (cs.display === "none" || cs.visibility === "hidden") {
                        continue;
                    }
                    const stroke = String(cs.stroke || "").trim().toLowerCase();
                    const sw = parseFloat(cs.strokeWidth) || 0;
                    if (!stroke || stroke === "none" || stroke === "transparent" || !(sw > 0)) {
                        continue;
                    }
                    if (Number(cs.strokeOpacity) === 0) {
                        continue;
                    }
                    let scale = 1;
                    if (cs.vectorEffect !== "non-scaling-stroke" && typeof el.getCTM === "function") {
                        const m = el.getCTM();
                        if (m) {
                            const det = Math.abs(m.a * m.d - m.b * m.c);
                            if (det > 0 && Number.isFinite(det)) {
                                scale = Math.sqrt(det);
                            }
                        }
                    }
                    let px = sw * scale;
                    if (el.closest && el.closest("[data-outside-stroke]")) {
                        px /= 2;
                    }
                    return { px: px, color: stroke };
                }
                return { px: 0, color: null };
            } finally {
                if (boost) {
                    boost.disabled = wasDisabled;
                }
            }
        }

        /** Read-only effective stroke width (canvas px) shown in the panel. */
        function effectiveStrokeWidthPx(box) {
            return effectiveStrokePaint(box).px;
        }

        function syncPanelFromSelected() {
            syncStrokeJoinPanel();
            const selectedCount = __S.selectedIds.length;
            const box = getSelected();
            const hasBox = !!box;
            const svgMode = selectedCount > 0 && getSelectedBoxes().every(isSvgItem);
            __S.els.controls.classList.toggle("is-disabled", !hasBox);
            __S.els.controls.classList.toggle("is-svg-mode", svgMode);
            __S.els.deleteBtn.disabled = !hasBox;
            if (__S.els.stage) {
                __S.els.stage.classList.toggle("has-multi-selection", selectedCount > 1);
            }
            if (!box) {
                __S.els.selectionHint.textContent = "یک آیتم انتخاب کنید، تکست بسازید یا SVG آپلود کنید.";
                if (__S.els.breakApartBtn) {
                    __S.els.breakApartBtn.disabled = true;
                }
                if (__S.els.convertOutlineBtn) {
                    __S.els.convertOutlineBtn.disabled = true;
                }
                if (__S.els.weldBtn) {
                    __S.els.weldBtn.disabled = true;
                }
                if (__S.els.convertBtn) {
                    __S.els.convertBtn.disabled = true;
                }
                __S.suppressPanelSync = true;
                syncBoxSizePanelFromSelection();
                __S.suppressPanelSync = false;
                return;
            }
            if (selectedCount > 1) {
                __S.els.selectionHint.textContent =
                    toFaDigits(selectedCount) +
                    " مورد انتخاب شد. بکشید تا با هم جابه‌جا شوند. Shift/Ctrl+کلیک برای افزودن یا حذف.";
                if (__S.els.breakApartBtn) {
                    __S.els.breakApartBtn.disabled = true;
                }
                if (__S.els.convertBtn) {
                    __S.els.convertBtn.disabled = true;
                }
                __S.updateWeldButton();
                __S.updateConvertOutlineButton();
                __S.suppressPanelSync = true;
                var multiFillHex = isPaintNone(box.fill) ? "#111827" : normalizeFillHex(box.fill || box.originalFill || "#111827");
                var multiStrokeHex = normalizeFillHex(box.stroke || box.originalStroke || "#111827");
                setFillPanelValue(multiFillHex);
                setStrokePanelValue(multiStrokeHex);
                setStrokeWidthControls(effectiveStrokeWidthPx(box));
                syncBoxSizePanelFromSelection();
                if (!isSvgItem(box)) {
                    setFontControlValue(box.fontFamily);
                    setFontSizeControl(box.fontSize);
                }
                syncSpectrumFromInput("fill", multiFillHex);
                syncSpectrumFromInput("stroke", multiStrokeHex);
                __S.suppressPanelSync = false;
                return;
            }
            if (__S.els.convertBtn) {
                __S.els.convertBtn.disabled = isSvgItem(box);
            }
            if (svgMode) {
                __S.els.selectionHint.textContent = box.convertedFromText
                    ? "شکل انتخاب شد. بکشید تا جابه‌جا شود. با «جدا کردن اجزا» نقطه‌ها را از بدنه جدا کنید."
                    : isPaintNone(box.fill)
                      ? "داخل شکل خالی است. از رنگ پر برای پرکردن استفاده کنید."
                      : "شکل انتخاب شد. بکشید تا جابه‌جا شود. دستگیره‌ها اندازه را عوض می‌کنند.";
                __S.suppressPanelSync = true;
                var svgFillHex = isPaintNone(box.fill) ? "#111827" : normalizeFillHex(box.fill || box.originalFill || "#111827");
                var svgStrokeHex = normalizeFillHex(box.stroke || box.originalStroke || "#111827");
                setFillPanelValue(svgFillHex);
                setStrokePanelValue(svgStrokeHex);
                setStrokeWidthControls(effectiveStrokeWidthPx(box));
                syncBoxSizePanelFromSelection();
                syncSpectrumFromInput("fill", svgFillHex);
                syncSpectrumFromInput("stroke", svgStrokeHex);
                __S.suppressPanelSync = false;
                updateBreakApartButton(box);
                __S.updateWeldButton();
                __S.updateConvertOutlineButton();
                return;
            }

            if (__S.els.breakApartBtn) {
                __S.els.breakApartBtn.disabled = true;
            }
            if (__S.els.convertOutlineBtn) {
                __S.els.convertOutlineBtn.disabled = true;
            }
            __S.updateWeldButton();

            __S.els.selectionHint.textContent =
                "برای جابه‌جایی بکشید. برای ویرایش متن دوبار کلیک کنید. در حالت ویرایش می‌توانید بخشی از متن را رنگ کنید.";

            __S.suppressPanelSync = true;
            setFontControlValue(box.fontFamily);
            setFontSizeControl(box.fontSize);
            var textFillHex = getActiveFillForPanel(box);
            var textStrokeHex = box.stroke;
            setFillPanelValue(textFillHex);
            setStrokePanelValue(textStrokeHex);
            setStrokeWidthControls(box.strokeWidth);
            syncBoxSizePanelFromSelection();
            syncSpectrumFromInput("fill", textFillHex);
            syncSpectrumFromInput("stroke", textStrokeHex);
            __S.suppressPanelSync = false;
        }

        return {
            getFontCssStack,
            escapeXml,
            sanitizeFileName,
            waitForFonts,
            getSelected,
            isBoxSelected,
            getSelectedBoxes,
            getSelectionStyleOwner,
            getBoxBounds,
            measureSvgGeometryUserBox,
            getBoxChromeLocalAABB,
            getBoxWorldAABB,
            getSelectionUnionBounds,
            syncGroupChromeSize,
            setRotateGestureChrome,
            hideGroupChrome,
            syncGroupChrome,
            rectsIntersect,
            selectionModifier,
            getViewportCenterWorld,
            placementAtCanvasCenter,
            revealCanvasPoint,
            createDefaultBox,
            isSvgItem,
            labelForBox,
            isLayerVisible,
            applyLayerVisibility,
            setLayerVisible,
            renderList,
            syncPanelFromSelected,
            effectiveStrokeWidthPx,
            effectiveStrokePaint,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignBoxes = { create };
})();
