/**
 * DesignSelection — moved verbatim from designs.js (designs-selection.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            applyBoxStyles,
            applyCanvasDomSize,
            centerPageInView,
            clearHistoryCoalesce,
            clearMeasure,
            clientToCanvasPoint,
            cloneBoxData,
            createBoxElement,
            createDefaultBox,
            createSvgElement,
            drawRulers,
            ensureCanvasFits,
            getCanvasPoint,
            getSelected,
            getSelectedBoxes,
            hideMarquee,
            isBoxSelected,
            isSvgItem,
            measureTextBox,
            normalizeBoxStrokeModel,
            placementAtCanvasCenter,
            pruneHairlineStyles,
            pushHistory,
            rememberTextSelection,
            renderList,
            renderPointerReadout,
            renderTextInteraction,
            revealCanvasPoint,
            setBoxSizeControls,
            setMeasureMode,
            setPanMode,
            setStatus,
            setStrokeWidthControls,
            syncCanvasStackFromDocument,
            syncGroupChrome,
            syncPanelFromSelected,
            syncTextToolButton,
            toFaDigits,
            updateMarqueeDom,
            updateStageGrid,
        } = editor;

        function applyBoxSize(box) {
            const el = box.el;
            const input = box.input;
            if (!el || !input) {
                return;
            }
            el.style.width = box.width + "px";
            el.style.height = box.height + "px";
            input.style.width = "100%";
            input.style.height = "100%";
            // کشش فقط روی محتوای متن؛ دستگیره‌ها روی کادر بیرونی می‌مانند
            const sx = Number(box.textScaleX) || 1;
            const sy = Number(box.textScaleY) || 1;
            el.style.setProperty("--text-scale-x", String(sx));
            el.style.setProperty("--text-scale-y", String(sy));
        }

        function getContentMinSize(box) {
            const text = box.text || " ";
            const measured = measureTextBox(text, box.fontFamily, box.fontSize, box.letterSpacing, box);
            // padding اینپوت: 6px 10px + border کادر ۱px + حاشیهٔ بیرونی
            const strokePad = Math.max(0, Number(box.strokeWidth) || 0);
            const padX = 20 + 2 + strokePad * 2;
            const padY = 12 + 2 + strokePad * 2;
            const lineH = Math.ceil(box.fontSize * 1.35);
            return {
                width: Math.max(__S.MIN_BOX_WIDTH, measured.width + padX),
                height: Math.max(__S.MIN_BOX_HEIGHT, measured.height + padY, lineH + padY),
                measured,
            };
        }

        function fitBoxToText(box) {
            const input = box.input;
            const el = box.el;
            if (!input || !el) {
                return;
            }
            // Paragraph frame: fixed box size (never grows with text); glyphs wrap to
            // the frame width in DesignVector, overflow is clipped (.is-paragraph CSS).
            // Artistic still hugs text.
            if (box.textMode === "paragraph") {
                el.classList.add("is-paragraph");
                applyBoxSize(box);
                input.scrollTop = 0;
                input.scrollLeft = 0;
                return;
            }
            el.classList.remove("is-paragraph");

            // کادر دور متن می‌نشیند، اما کشش (textScale) پاک نمی‌شود
            const minSize = getContentMinSize(box);
            box.textBaseWidth = minSize.width;
            box.textBaseHeight = minSize.height;
            box.textScaleX = box.textScaleX || 1;
            box.textScaleY = box.textScaleY || 1;
            box.width = box.textBaseWidth * box.textScaleX;
            box.height = box.textBaseHeight * box.textScaleY;
            applyBoxSize(box);
            // اسکرول ناخواسته بعد از تغییر اندازه
            input.scrollTop = 0;
            input.scrollLeft = 0;
            ensureCanvasFits();
        }

        /** اندازهٔ بیرونی از پایه × کشش، بدون اندازه‌گیری دوبارهٔ متن (کشش پاک نمی‌شود). */
        function applyTextScaleSize(box) {
            const baseW = Number(box.textBaseWidth);
            const baseH = Number(box.textBaseHeight);
            const sx = Number(box.textScaleX) || 1;
            const sy = Number(box.textScaleY) || 1;
            if (baseW > 0) {
                box.width = baseW * sx;
            }
            if (baseH > 0) {
                box.height = baseH * sy;
            }
            applyBoxSize(box);
        }

        function clampTextScale(scale) {
            const n = Number(scale);
            if (!Number.isFinite(n)) {
                return 1;
            }
            return Math.max(0.05, n);
        }

        function clampFontSize(size) {
            return Math.max(__S.MIN_FONT_SIZE, Math.min(__S.MAX_FONT_SIZE, Math.round(size)));
        }

        function setFontSizeControl(size) {
            const n = Math.max(1, Math.round(Number(size) || 48));
            const sel = __S.els.fontSize;
            if (!sel) {
                return;
            }
            // Off-list sizes (panel W/H scaling, old documents) get one temporary option so the select shows the real value.
            const stale = sel.querySelector("option[data-custom-size]");
            if (stale && stale.value !== String(n)) {
                stale.remove();
            }
            if (__S.FONT_SIZE_OPTIONS.indexOf(n) === -1 && !sel.querySelector("option[data-custom-size]")) {
                const opt = document.createElement("option");
                opt.value = String(n);
                opt.textContent = n + " pt";
                opt.setAttribute("data-custom-size", "1");
                const next = Array.prototype.find.call(sel.options, function (o) {
                    return Number(o.value) > n;
                });
                sel.insertBefore(opt, next || null);
            }
            sel.value = String(n);
        }

        function syncFontSizePanel(box) {
            if (!box || __S.suppressPanelSync) {
                return;
            }
            __S.suppressPanelSync = true;
            setFontSizeControl(box.fontSize);
            if (__S.els.strokeWidth) {
                setStrokeWidthControls(box.strokeWidth);
            }
            setBoxSizeControls(box.width || 0, box.height || 0, { readOnly: false });
            __S.suppressPanelSync = false;
        }

        function exitTextEdit() {
            if (!__S.editingId) {
                return;
            }
            const box = __S.boxes.find((item) => item.id === __S.editingId);
            __S.editingId = null;
            if (box && box.el) {
                box.el.classList.remove("is-editing");
                renderTextInteraction(box);
            }
            const active = document.activeElement;
            if (box && box.input && active === box.input) {
                box.input.blur();
            }
            clearHistoryCoalesce();
        }

        function enterTextEdit(box) {
            if (!box || isSvgItem(box) || !box.input) {
                return;
            }
        
            if (__S.editingId && __S.editingId !== box.id) {
                exitTextEdit();
            }
        
            __S.editingId = box.id;
            selectBox(box.id);
            box.el.classList.add("is-editing");
        
            box.input.focus({
                preventScroll: true,
            });
        
            /*
             * متن را هنگام ورود به Edit به‌صورت خودکار
             * Select نکن.
             *
             * Browser موقع کلیک، caret را در محل کلیک
             * قرار می‌دهد.
             */
            if (!box.input.value.length) {
                try {
                    box.input.setSelectionRange(0, 0);
                } catch (err) {
                    /* ignore */
                }
            }
        
            setStatus(
                (box.text || "").trim()
                    ? "در حال ویرایش متن. دکمه وسط ماوس این کادر را جابه‌جا می‌کند."
                    : "شروع به تایپ کنید."
            );
            rememberTextSelection(box);
            renderTextInteraction(box);
        }

        function updateSelectionStatus() {
            const count = __S.selectedIds.length;
            if (!count) {
                setStatus("");
                return;
            }
            if (count > 1) {
                setStatus(
                    toFaDigits(count) +
                        " مورد انتخاب شد. برای جابه‌جایی بکشید. Shift یا Ctrl+کلیک برای افزودن."
                );
                return;
            }
            const selected = getSelected();
            if (!selected) {
                setStatus("");
                return;
            }
            if (isSvgItem(selected)) {
                setStatus("شکل انتخاب شد. برای جابه‌جایی بکشید.");
                return;
            }
            setStatus("انتخاب شد. برای جابه‌جایی بکشید. برای ویرایش متن دوبار کلیک کنید.");
        }

        function setSelection(ids, options) {
            // Weld / cut / other removals end in setSelection: drop orphaned hairline tags.
            pruneHairlineStyles();
            const unique = [];
            (ids || []).forEach(function (id) {
                if (id == null || unique.indexOf(id) >= 0) {
                    return;
                }
                if (__S.boxes.some((box) => box.id === id)) {
                    unique.push(id);
                }
            });
            __S.selectedIds = unique;
            __S.selectedId = unique.length ? unique[unique.length - 1] : null;
            const opts = options || {};
            if (!unique.length) {
                __S.selectionStyleOwnerId = null;
            } else if (opts.styleOwnerId != null && unique.indexOf(opts.styleOwnerId) >= 0) {
                __S.selectionStyleOwnerId = opts.styleOwnerId;
            } else if (opts.styleOwner === "first") {
                __S.selectionStyleOwnerId = unique[0];
            } else if (opts.preserveStyleOwner && unique.indexOf(__S.selectionStyleOwnerId) >= 0) {
                // keep existing selectionStyleOwnerId
            } else {
                __S.selectionStyleOwnerId = unique[unique.length - 1];
            }
            if (__S.editingId && __S.editingId !== __S.selectedId) {
                exitTextEdit();
            }
            __S.boxes.forEach((box) => applyBoxStyles(box));
            syncCanvasStackFromDocument();
            syncGroupChrome();
            renderList();
            syncPanelFromSelected();
            renderPointerReadout();
            if (opts.silent) {
                return;
            }
            updateSelectionStatus();
        }

        function selectRangeTo(id) {
            const fromIndex = __S.boxes.findIndex((box) => box.id === __S.selectedId);
            const toIndex = __S.boxes.findIndex((box) => box.id === id);
            if (fromIndex < 0 || toIndex < 0) {
                // Range fallback: keep id selected as Target (do not use add→remove)
                setSelection(__S.selectedIds.filter((item) => item !== id).concat([id]));
                return;
            }
            const start = Math.min(fromIndex, toIndex);
            const end = Math.max(fromIndex, toIndex);
            const rangeIds = __S.boxes.slice(start, end + 1).map((box) => box.id);
            const next = __S.selectedIds.slice();
            rangeIds.forEach(function (rid) {
                if (next.indexOf(rid) < 0) {
                    next.push(rid);
                }
            });
            setSelection(next.filter((item) => item !== id).concat([id]));
        }

        function selectBox(id, options) {
            options = options || {};
            if (id == null) {
                setSelection([], options);
                return;
            }
            if (options.toggle) {
                if (isBoxSelected(id)) {
                    setSelection(
                        __S.selectedIds.filter((item) => item !== id),
                        options
                    );
                } else {
                    setSelection(__S.selectedIds.concat([id]), options);
                }
                return;
            }
            if (options.add) {
                // Shift+click (Corel): unselected → add to end; already selected → remove (not re-target)
                if (isBoxSelected(id)) {
                    setSelection(
                        __S.selectedIds.filter((item) => item !== id),
                        options
                    );
                } else {
                    setSelection(__S.selectedIds.concat([id]), options);
                }
                return;
            }
            setSelection([id], options);
        }

        function beginTextCreate(event) {
            event.preventDefault();
            const point = clientToCanvasPoint(event.clientX, event.clientY);
            __S.textCreateState = {
                startX: point.x,
                startY: point.y,
                startClientX: event.clientX,
                startClientY: event.clientY,
                moved: false,
                rectX: point.x,
                rectY: point.y,
                rectW: 0,
                rectH: 0,
            };
            __S.dragState = null;
            __S.resizeState = null;
            __S.rotateState = null;
            __S.marqueeState = null;
            if (__S.els.marquee) {
                __S.els.marquee.classList.remove("d-none");
                updateMarqueeDom(point.x, point.y, 0, 0);
            }
        }

        function updateTextCreateDrag(event) {
            if (!__S.textCreateState) {
                return;
            }
            if (
                !__S.textCreateState.moved &&
                Math.abs(event.clientX - __S.textCreateState.startClientX) +
                    Math.abs(event.clientY - __S.textCreateState.startClientY) >
                    __S.TEXT_CREATE_DRAG_THRESHOLD
            ) {
                __S.textCreateState.moved = true;
            }
            const point = getCanvasPoint(event);
            const rectX = Math.min(__S.textCreateState.startX, point.x);
            const rectY = Math.min(__S.textCreateState.startY, point.y);
            const rectW = Math.abs(point.x - __S.textCreateState.startX);
            const rectH = Math.abs(point.y - __S.textCreateState.startY);
            __S.textCreateState.rectX = rectX;
            __S.textCreateState.rectY = rectY;
            __S.textCreateState.rectW = rectW;
            __S.textCreateState.rectH = rectH;
            if (__S.textCreateState.moved) {
                updateMarqueeDom(rectX, rectY, rectW, rectH);
            }
        }

        function finishTextCreate() {
            const state = __S.textCreateState;
            __S.textCreateState = null;
            hideMarquee();
            if (!state) {
                return;
            }
            const dragFrame = state.moved && state.rectW >= 8 && state.rectH >= 8;
            if (dragFrame) {
                const w = Math.max(8, state.rectW);
                const h = Math.max(8, state.rectH);
                const box = addTextBox({
                    x: state.rectX,
                    y: state.rectY,
                    width: w,
                    height: h,
                    textBaseWidth: w,
                    textBaseHeight: h,
                    fontSize: __S.PARAGRAPH_DRAG_FONT_SIZE,
                    textMode: "paragraph",
                });
                enterTextEdit(box);
                return;
            }
            const box = addTextBox({
                x: state.startX,
                y: state.startY,
                fontSize: __S.ARTISTIC_CLICK_FONT_SIZE,
                textMode: "artistic",
            });
            enterTextEdit(box);
        }

        function addTextBox(partial) {
            pushHistory();
            const box = createDefaultBox(partial);
            __S.boxes.push(box);
            createBoxElement(box);
            revealCanvasPoint(box.x + (box.width || 0) / 2, box.y + (box.height || 0) / 2);
            selectBox(box.id);
            renderList();
            setStatus("آمادهٔ نوشتن — نشانگر چشمک‌زن را تایپ کنید.");
            return box;
        }

        function deleteSelected() {
            const items = getSelectedBoxes();
            if (!items.length) {
                return;
            }
            pushHistory();
            exitTextEdit();
            const idSet = {};
            items.forEach(function (box) {
                idSet[box.id] = true;
                if (box.el) {
                    box.el.remove();
                }
            });
            for (let i = __S.boxes.length - 1; i >= 0; i--) {
                if (idSet[__S.boxes[i].id]) {
                    __S.boxes.splice(i, 1);
                }
            }
            pruneHairlineStyles();
            setSelection([]);
            setStatus(
                items.length > 1
                    ? toFaDigits(items.length) + " مورد حذف شد. Ctrl+Z برای بازگشت."
                    : "آیتم حذف شد. Ctrl+Z برای بازگشت."
            );
        }

        function isDesignTextEditing() {
            return !!__S.editingId;
        }

        function isPanelFieldFocused() {
            const active = document.activeElement;
            if (!active) {
                return false;
            }
            const tag = active.tagName || "";
            if (tag !== "INPUT" && tag !== "TEXTAREA" && tag !== "SELECT") {
                return false;
            }
            if (active.classList && active.classList.contains("design-textbox-input")) {
                return false;
            }
            return true;
        }

        function copySelected() {
            if (isDesignTextEditing() || isPanelFieldFocused()) {
                return false;
            }
            const items = getSelectedBoxes();
            if (!items.length) {
                setStatus("برای کپی، یک شکل یا متن را انتخاب کنید.");
                return true;
            }
            __S.designClipboard = items.map(function (box) {
                return cloneBoxData(box);
            });
            __S.pasteGeneration = 0;
            setStatus(
                items.length > 1
                    ? toFaDigits(items.length) + " مورد کپی شد (Ctrl+V برای چسباندن)."
                    : "کپی شد (Ctrl+V برای چسباندن)."
            );
            return true;
        }

        function pasteClipboard() {
            if (isDesignTextEditing() || isPanelFieldFocused()) {
                return false;
            }
            if (!__S.designClipboard.length) {
                setStatus("چیزی برای چسباندن کپی نشده. ابتدا Ctrl+C بزنید.");
                return true;
            }
            pushHistory();
            exitTextEdit();
            __S.pasteGeneration += 1;
            const offset = __S.pasteGeneration * __S.PASTE_NUDGE;
            // Group AABB of clipboard items → center that group on the viewport.
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            __S.designClipboard.forEach(function (data) {
                const x = Number(data.x) || 0;
                const y = Number(data.y) || 0;
                const w = Math.max(0, Number(data.width) || 0);
                const h = Math.max(0, Number(data.height) || 0);
                minX = Math.min(minX, x);
                minY = Math.min(minY, y);
                maxX = Math.max(maxX, x + w);
                maxY = Math.max(maxY, y + h);
            });
            if (!Number.isFinite(minX)) {
                minX = minY = 0;
                maxX = maxY = 0;
            }
            const groupW = Math.max(0, maxX - minX);
            const groupH = Math.max(0, maxY - minY);
            const pos = placementAtCanvasCenter(groupW, groupH);
            const dx = pos.x - minX + offset;
            const dy = pos.y - minY + offset;
            const newIds = [];
            let maxRight = 0;
            let maxBottom = 0;
            __S.designClipboard.forEach(function (data) {
                const box = JSON.parse(JSON.stringify(data));
                normalizeBoxStrokeModel(box, false);
                box.id = __S.nextId++;
                box.x = (Number(box.x) || 0) + dx;
                box.y = (Number(box.y) || 0) + dy;
                __S.boxes.push(box);
                if (isSvgItem(box)) {
                    createSvgElement(box);
                } else {
                    createBoxElement(box);
                }
                applyBoxStyles(box);
                newIds.push(box.id);
                maxRight = Math.max(maxRight, box.x + (box.width || 0) + __S.CANVAS_GROW_PAD);
                maxBottom = Math.max(maxBottom, box.y + (box.height || 0) + __S.CANVAS_GROW_PAD);
            });
            ensureCanvasFits(maxRight, maxBottom);
            revealCanvasPoint(pos.x + groupW / 2 + offset, pos.y + groupH / 2 + offset);
            setSelection(newIds);
            renderList();
            setStatus(
                newIds.length > 1
                    ? toFaDigits(newIds.length) + " مورد چسبانده شد."
                    : "چسبانده شد."
            );
            return true;
        }

        function clearDesign() {
            if (!__S.boxes.length) {
                setStatus("چیزی برای پاکسازی نیست.");
                return;
            }
            pushHistory();
            resetDesignContents();
            setStatus("همه پاک شد. Ctrl+Z برای بازگشت.");
        }

        /** Remove all boxes + reset tool/canvas state. No history, no early return, no status. */
        function resetDesignContents() {
            exitTextEdit();
            __S.boxes.splice(0, __S.boxes.length);
            pruneHairlineStyles();
            __S.selectedIds = [];
            __S.selectedId = null;
            hideMarquee();
            __S.marqueeState = null;
            __S.textCreateState = null;
            __S.els.canvas.querySelectorAll(".design-textbox, .design-svgbox").forEach(function (node) {
                node.remove();
            });
            if (__S.els.fontFile) {
                __S.els.fontFile.value = "";
            }
            if (__S.els.svgFile) {
                __S.els.svgFile.value = "";
            }
            __S.els.fileName.value = "design";
            clearMeasure();
            setMeasureMode(false);
            setPanMode(false);
            __S.tool = "select";
            syncTextToolButton();
            __S.pageSizedByContent = false;
            __S.contentOutsetL = 0;
            __S.contentOutsetT = 0;
            __S.panExtraL = __S.panExtraT = __S.panExtraR = __S.panExtraB = 0;
            __S.worldOriginX = 0;
            __S.worldOriginY = 0;
            __S.canvasW = __S.paperW;
            __S.canvasH = __S.paperH;
            __S.baseCanvasW = __S.paperW;
            __S.baseCanvasH = __S.paperH;
            applyCanvasDomSize();
            centerPageInView();
            updateStageGrid();
            drawRulers();
            renderList();
            syncPanelFromSelected();
        }

        return {
            applyBoxSize,
            getContentMinSize,
            fitBoxToText,
            applyTextScaleSize,
            clampTextScale,
            clampFontSize,
            setFontSizeControl,
            syncFontSizePanel,
            exitTextEdit,
            enterTextEdit,
            updateSelectionStatus,
            setSelection,
            selectRangeTo,
            selectBox,
            beginTextCreate,
            updateTextCreateDrag,
            finishTextCreate,
            addTextBox,
            deleteSelected,
            isDesignTextEditing,
            isPanelFieldFocused,
            copySelected,
            pasteClipboard,
            clearDesign,
            resetDesignContents,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignSelection = { create };
})();
