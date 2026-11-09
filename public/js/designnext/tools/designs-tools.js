/**
 * DesignTools — moved verbatim from designs.js (designs-tools.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            drawRulers,
            exitTextEdit,
            formatLength,
            getBoxBounds,
            getCanvasPoint,
            getSelected,
            getUnitConfig,
            isSvgItem,
            rectsIntersect,
            renderList,
            renderPointerReadout,
            selectionModifier,
            setRotateGestureChrome,
            setSelection,
            setStatus,
            setStrokeWidthControls,
            syncBoxSizePanelFromSelection,
            syncPanelFromSelected,
        } = editor;

        // Measure guides live in #designCanvas (World coords, follow pan/zoom) but are sized to
        // the visible stage (+1 viewport margin each side), not to the page/host box, so they
        // span the whole World viewport like Corel. 1 screen px thick at any zoom. Never exported.
        let guidePoint = null;

        function layoutGuides() {
            if (!guidePoint || !__S.els.guideX || !__S.els.guideY || !__S.els.stage) {
                return;
            }
            const z = __S.zoom > 0 ? __S.zoom : 1;
            const stageW = __S.els.stage.clientWidth || 0;
            const stageH = __S.els.stage.clientHeight || 0;
            // screen(wx) = panX + wx*zoom; child local = wx + contentOutset.
            const visL = -__S.panX / z + __S.contentOutsetL;
            const visT = -__S.panY / z + __S.contentOutsetT;
            const visW = stageW / z;
            const visH = stageH / z;
            const thick = 1 / z;
            const gx = __S.els.guideX.style;
            gx.left = guidePoint.x + __S.contentOutsetL + "px";
            gx.top = visT - visH + "px";
            gx.bottom = "auto";
            gx.height = visH * 3 + "px";
            gx.width = thick + "px";
            const gy = __S.els.guideY.style;
            gy.top = guidePoint.y + __S.contentOutsetT + "px";
            gy.left = visL - visW + "px";
            gy.right = "auto";
            gy.width = visW * 3 + "px";
            gy.height = thick + "px";
        }

        function showGuides(x, y) {
            if (!__S.els.guideX || !__S.els.guideY) {
                return;
            }
            guidePoint = { x: x, y: y };
            __S.els.guideX.classList.remove("d-none");
            __S.els.guideY.classList.remove("d-none");
            layoutGuides();
        }

        /** Re-fit visible guides after pan / zoom (called from applyViewTransform). */
        function refreshGuides() {
            if (!guidePoint || !__S.els.guideX || __S.els.guideX.classList.contains("d-none")) {
                return;
            }
            layoutGuides();
        }

        function hideGuides() {
            guidePoint = null;
            if (__S.els.guideX) {
                __S.els.guideX.classList.add("d-none");
            }
            if (__S.els.guideY) {
                __S.els.guideY.classList.add("d-none");
            }
        }

        function setMeasureVisible(nodes, visible) {
            nodes.forEach(function (node) {
                if (!node) {
                    return;
                }
                node.classList.toggle("d-none", !visible);
            });
        }

        function clearMeasure() {
            __S.measurePoint = null;
            __S.measureResult = null;
            setMeasureVisible(
                [__S.els.measureLine, __S.els.measurePointA, __S.els.measurePointB, __S.els.measureLabel, __S.els.measureLabelBg],
                false
            );
            if (__S.els.measureInfo) {
                __S.els.measureInfo.classList.add("d-none");
                __S.els.measureInfo.textContent = "";
            }
            if (__S.els.clearMeasureBtn) {
                __S.els.clearMeasureBtn.classList.add("d-none");
            }
        }

        function refreshMeasureDisplay() {
            if (__S.measureResult) {
                updateMeasureVisual(__S.measureResult.a, __S.measureResult.b, false);
            }
        }

        function onUnitChange() {
            drawRulers();
            refreshMeasureDisplay();
            renderPointerReadout();
            const cfg = getUnitConfig();
            const selected = getSelected();
            if (selected && __S.els.strokeWidth) {
                __S.suppressPanelSync = true;
                setStrokeWidthControls(selected.strokeWidth || 0);
                syncBoxSizePanelFromSelection();
                __S.suppressPanelSync = false;
            } else if (__S.els.strokeWidth) {
                setStrokeWidthControls(Number(__S.els.strokeWidth.dataset.canvasPx) || 0);
                __S.suppressPanelSync = true;
                syncBoxSizePanelFromSelection();
                __S.suppressPanelSync = false;
            } else {
                __S.suppressPanelSync = true;
                syncBoxSizePanelFromSelection();
                __S.suppressPanelSync = false;
            }
            setStatus("واحد اندازه‌گیری: " + cfg.label);
        }

        function updateMeasureVisual(a, b, commit) {
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            const midX = (a.x + b.x) / 2;
            const midY = (a.y + b.y) / 2;
            const label = formatLength(dist);

            const ax = a.x + __S.contentOutsetL;
            const ay = a.y + __S.contentOutsetT;
            const bx = b.x + __S.contentOutsetL;
            const by = b.y + __S.contentOutsetT;
            const mx = midX + __S.contentOutsetL;
            const my = midY + __S.contentOutsetT;

            __S.els.measureLine.setAttribute("x1", ax);
            __S.els.measureLine.setAttribute("y1", ay);
            __S.els.measureLine.setAttribute("x2", bx);
            __S.els.measureLine.setAttribute("y2", by);

            __S.els.measurePointA.setAttribute("cx", ax);
            __S.els.measurePointA.setAttribute("cy", ay);
            __S.els.measurePointB.setAttribute("cx", bx);
            __S.els.measurePointB.setAttribute("cy", by);

            __S.els.measureLabel.setAttribute("x", mx);
            __S.els.measureLabel.setAttribute("y", my - 14);
            __S.els.measureLabel.textContent = label;

            const approxWidth = Math.max(58, label.length * 7.2);
            __S.els.measureLabelBg.setAttribute("x", mx - approxWidth / 2);
            __S.els.measureLabelBg.setAttribute("y", my - 26);
            __S.els.measureLabelBg.setAttribute("width", approxWidth);
            __S.els.measureLabelBg.setAttribute("height", 20);

            setMeasureVisible(
                [__S.els.measureLine, __S.els.measurePointA, __S.els.measurePointB, __S.els.measureLabel, __S.els.measureLabelBg],
                true
            );

            if (__S.els.measureInfo) {
                __S.els.measureInfo.classList.remove("d-none");
                __S.els.measureInfo.innerHTML =
                    `<div><strong>فاصله:</strong> ${formatLength(dist)}</div>` +
                    `<div><strong>ΔX:</strong> ${formatLength(Math.abs(dx))}</div>` +
                    `<div><strong>ΔY:</strong> ${formatLength(Math.abs(dy))}</div>`;
            }
            if (__S.els.clearMeasureBtn) {
                __S.els.clearMeasureBtn.classList.remove("d-none");
            }

            if (commit) {
                __S.measureResult = { a: { x: a.x, y: a.y }, b: { x: b.x, y: b.y }, dist, dx, dy };
            }
        }

        function updateStageCursorClass() {
            __S.els.stage.classList.toggle("is-measure-mode", __S.measureMode);
            __S.els.stage.classList.toggle("is-pan-mode", __S.panMode && !__S.measureMode);
            __S.els.stage.classList.toggle("is-space-pan", __S.spaceHeld && !__S.measureMode && !__S.panMode);
            __S.els.stage.classList.toggle("is-text-mode", __S.tool === "text" && !__S.measureMode && !__S.panMode);
            __S.els.stage.classList.toggle("is-panning", !!__S.panState);
        }

        function setMeasureMode(enabled) {
            __S.measureMode = !!enabled;
            if (__S.measureMode) {
                if (__S.tool === "text") {
                    __S.tool = "select";
                    syncTextToolButton();
                }
                __S.panMode = false;
                if (__S.els.panBtn) {
                    __S.els.panBtn.classList.remove("active");
                    __S.els.panBtn.setAttribute("aria-pressed", "false");
                }
            }
            updateStageCursorClass();
            syncTextToolButton();
            if (__S.els.measureBtn) {
                __S.els.measureBtn.classList.toggle("active", __S.measureMode);
                __S.els.measureBtn.setAttribute("aria-pressed", __S.measureMode ? "true" : "false");
            }
            if (!__S.measureMode) {
                hideGuides();
                __S.measurePoint = null;
                if (__S.measureResult) {
                    updateMeasureVisual(__S.measureResult.a, __S.measureResult.b, false);
                }
                setStatus("حالت اندازه‌گیری خاموش شد.");
                return;
            }
            __S.selectedId = null;
            exitTextEdit();
            setSelection([], { silent: true });
            renderList();
            syncPanelFromSelected();
            setStatus("روی بوم کلیک کنید: نقطه اول، سپس نقطه دوم برای اندازه‌گیری فاصله.");
        }

        function setPanMode(enabled) {
            __S.panMode = !!enabled;
            if (__S.panMode) {
                if (__S.tool === "text") {
                    __S.tool = "select";
                    syncTextToolButton();
                }
                __S.measureMode = false;
                hideGuides();
                __S.measurePoint = null;
                if (__S.els.measureBtn) {
                    __S.els.measureBtn.classList.remove("active");
                    __S.els.measureBtn.setAttribute("aria-pressed", "false");
                }
                __S.selectedId = null;
                exitTextEdit();
                setSelection([], { silent: true });
                renderList();
                syncPanelFromSelected();
                setStatus("حالت جابه‌جایی فعال است. بوم را با ماوس بکشید.");
            } else {
                setStatus("حالت جابه‌جایی خاموش شد.");
            }
            if (__S.els.panBtn) {
                __S.els.panBtn.classList.toggle("active", __S.panMode);
                __S.els.panBtn.setAttribute("aria-pressed", __S.panMode ? "true" : "false");
            }
            syncTextToolButton();
            updateStageCursorClass();
        }

        function syncTextToolButton() {
            if (__S.els.selectBtn) {
                const selOn = __S.tool === "select" && !__S.measureMode && !__S.panMode;
                __S.els.selectBtn.classList.toggle("active", selOn);
                __S.els.selectBtn.setAttribute("aria-pressed", selOn ? "true" : "false");
            }
            if (!__S.els.addBtn) {
                return;
            }
            const on = __S.tool === "text";
            __S.els.addBtn.classList.toggle("active", on);
            __S.els.addBtn.setAttribute("aria-pressed", on ? "true" : "false");
        }

        function setTool(next) {
            const t = next === "text" ? "text" : "select";
            if (__S.tool === t) {
                syncTextToolButton();
                updateStageCursorClass();
                return;
            }
            __S.tool = t;
            if (__S.tool === "text") {
                __S.panMode = false;
                __S.measureMode = false;
                if (__S.els.panBtn) {
                    __S.els.panBtn.classList.remove("active");
                    __S.els.panBtn.setAttribute("aria-pressed", "false");
                }
                if (__S.els.measureBtn) {
                    __S.els.measureBtn.classList.remove("active");
                    __S.els.measureBtn.setAttribute("aria-pressed", "false");
                }
                hideGuides();
                __S.measurePoint = null;
                __S.selectedId = null;
                exitTextEdit();
                setSelection([], { silent: true });
                renderList();
                syncPanelFromSelected();
                setStatus("ابزار متن فعال — روی بوم کلیک کنید تا متن هنری ساخته شود.");
            } else {
                setStatus("ابزار انتخاب فعال شد.");
            }
            syncTextToolButton();
            updateStageCursorClass();
        }

        function editingTextBoxFromTarget(target) {
            if (!__S.editingId || !target || typeof target.closest !== "function") {
                return null;
            }
            const host = target.closest(".design-textbox");
            if (!host) {
                return null;
            }
            for (let i = 0; i < __S.boxes.length; i++) {
                const item = __S.boxes[i];
                if (item && item.el === host && item.id === __S.editingId && !isSvgItem(item)) {
                    return item;
                }
            }
            return null;
        }

        function canStartPan(event) {
            if (__S.measureMode) {
                return false;
            }
            // دکمه وسط جابه‌جایی بوم است؛ روی تکست‌باکس در حال ویرایش خود کادر جابه‌جا می‌شود
            if (event.button === 1) {
                return true;
            }
            if (event.button !== 0) {
                return false;
            }
            if (__S.panMode || __S.spaceHeld) {
                return true;
            }
            return false;
        }

        function isEmptyCanvasTarget(target) {
            return (
                target === __S.els.stage ||
                target === __S.els.canvas ||
                target === __S.els.canvasScaler ||
                target === __S.els.measureLayer ||
                (target && target.classList && target.classList.contains("design-marquee"))
            );
        }

        function canStartMarquee(event) {
            if (__S.measureMode || __S.panMode || __S.spaceHeld || __S.tool === "text") {
                return false;
            }
            if (event.button !== 0) {
                return false;
            }
            return isEmptyCanvasTarget(event.target);
        }

        function beginPan(event) {
            event.preventDefault();
            event.stopPropagation();
            __S.panState = {
                startX: event.clientX,
                startY: event.clientY,
                startPanX: __S.panX,
                startPanY: __S.panY,
            };
            __S.dragState = null;
            __S.resizeState = null;
            __S.rotateState = null;
            __S.marqueeState = null;
            __S.textCreateState = null;
            setRotateGestureChrome(false);
            updateStageCursorClass();
        }

        function hideMarquee() {
            if (__S.els.marquee) {
                __S.els.marquee.classList.add("d-none");
                __S.els.marquee.style.width = "0px";
                __S.els.marquee.style.height = "0px";
            }
        }

        function updateMarqueeDom(x, y, w, h) {
            if (!__S.els.marquee) {
                return;
            }
            __S.els.marquee.style.left = x + __S.contentOutsetL + "px";
            __S.els.marquee.style.top = y + __S.contentOutsetT + "px";
            __S.els.marquee.style.width = Math.max(0, w) + "px";
            __S.els.marquee.style.height = Math.max(0, h) + "px";
        }

        function beginMarquee(event) {
            event.preventDefault();
            const point = getCanvasPoint(event);
            const additive = !!selectionModifier(event);
            __S.marqueeState = {
                startX: point.x,
                startY: point.y,
                additive,
                moved: false,
                startClientX: event.clientX,
                startClientY: event.clientY,
                baseIds: additive ? __S.selectedIds.slice() : [],
            };
            __S.dragState = null;
            __S.resizeState = null;
            if (!additive) {
                setSelection([], { silent: true });
            }
            if (__S.els.marquee) {
                __S.els.marquee.classList.remove("d-none");
                updateMarqueeDom(point.x, point.y, 0, 0);
            }
        }

        function applyMarqueeSelection(point) {
            const rect = {
                x: Math.min(__S.marqueeState.startX, point.x),
                y: Math.min(__S.marqueeState.startY, point.y),
                width: Math.abs(point.x - __S.marqueeState.startX),
                height: Math.abs(point.y - __S.marqueeState.startY),
            };
            updateMarqueeDom(rect.x, rect.y, rect.width, rect.height);
            const hitIds = __S.boxes
                .filter(function (box) {
                    return rectsIntersect(rect, getBoxBounds(box));
                })
                .map(function (box) {
                    return box.id;
                });
            const ids = __S.marqueeState.baseIds.slice();
            hitIds.forEach(function (id) {
                if (ids.indexOf(id) < 0) {
                    ids.push(id);
                }
            });
            setSelection(ids, {
                silent: true,
                styleOwner: __S.marqueeState.additive ? undefined : "first",
                preserveStyleOwner: __S.marqueeState.additive,
            });
        }

        function handleMeasureClick(event) {
            const point = getCanvasPoint(event);
            if (!__S.measurePoint) {
                __S.measurePoint = point;
                __S.els.measurePointA.setAttribute("cx", point.x);
                __S.els.measurePointA.setAttribute("cy", point.y);
                setMeasureVisible([__S.els.measurePointA], true);
                setMeasureVisible([__S.els.measureLine, __S.els.measurePointB, __S.els.measureLabel, __S.els.measureLabelBg], false);
                setStatus("نقطه اول ثبت شد. نقطه دوم را کلیک کنید.");
                return;
            }
            updateMeasureVisual(__S.measurePoint, point, true);
            __S.measurePoint = null;
            setStatus("فاصله اندازه‌گیری شد. برای اندازه جدید دوباره کلیک کنید.");
        }

        function handleMeasureMove(event) {
            if (!__S.measureMode) {
                return;
            }
            const point = getCanvasPoint(event);
            showGuides(point.x, point.y);
            if (__S.measurePoint) {
                updateMeasureVisual(__S.measurePoint, point, false);
            }
        }

        return {
            showGuides,
            refreshGuides,
            hideGuides,
            setMeasureVisible,
            clearMeasure,
            refreshMeasureDisplay,
            onUnitChange,
            updateMeasureVisual,
            updateStageCursorClass,
            setMeasureMode,
            setPanMode,
            syncTextToolButton,
            setTool,
            editingTextBoxFromTarget,
            canStartPan,
            isEmptyCanvasTarget,
            canStartMarquee,
            beginPan,
            hideMarquee,
            updateMarqueeDom,
            beginMarquee,
            applyMarqueeSelection,
            handleMeasureClick,
            handleMeasureMove,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignTools = { create };
})();
