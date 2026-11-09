/**
 * DesignPanels — moved verbatim from designs.js (designs-panels.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            applyBoxStyles,
            applyElementRotation,
            applyFillFromPanel,
            applyOutsideTextStroke,
            applySvgStyles,
            clampFontSize,
            clearHistoryCoalesce,
            cssColorToHex,
            defaultStrokeWidthPx,
            displayStrokeLineJoin,
            displayStrokeMiterLimit,
            effectiveStrokePaint,
            ensureCanvasFits,
            fitBoxToText,
            getFillPanelValue,
            getSelected,
            getSelectedBoxes,
            getSelectionUnionBounds,
            getStrokePanelValue,
            getUnitConfig,
            isSvgItem,
            keepLocalAnchorFixed,
            normalizeFillHex,
            normalizeStrokeLineJoin,
            placeOnCanvas,
            pushHistory,
            pxToUnit,
            renderList,
            renderTextColorPreview,
            setFontSizeControl,
            setStatus,
            syncBoxChromeSize,
            syncFontSizePanel,
            syncSpectrumFromInput,
            unitToPx,
        } = editor;

        function clampBoxDimPx(px) {
            return Math.min(__S.MAX_CANVAS_PX, Math.max(24, Number(px) || 24));
        }

        function setBoxSizeControls(widthPx, heightPx, options) {
            const cfg = getUnitConfig();
            const wPx = Math.max(0, Number(widthPx) || 0);
            const hPx = Math.max(0, Number(heightPx) || 0);
            const decimals = Math.max(0, cfg.decimals || 0);
            const wUnits = Number(pxToUnit(wPx).toFixed(decimals));
            const hUnits = Number(pxToUnit(hPx).toFixed(decimals));
            const readOnly = !!(options && options.readOnly);
            const force = !!(options && options.force);
            const step = decimals > 0 ? String(Math.pow(10, -Math.min(decimals, 2))) : "1";
            // Never clobber mid-edit: skip value while focused except for an explicit apply.
            const wFocused = !force && document.activeElement === __S.els.boxWidth;
            const hFocused = !force && document.activeElement === __S.els.boxHeight;
            if (__S.els.boxWidth) {
                __S.els.boxWidth.step = step;
                if (!wFocused) {
                    __S.els.boxWidth.value = String(wUnits);
                }
                __S.els.boxWidth.readOnly = readOnly;
                __S.els.boxWidth.disabled = readOnly;
                __S.els.boxWidth.dataset.canvasPx = String(wPx);
            }
            if (__S.els.boxHeight) {
                __S.els.boxHeight.step = step;
                if (!hFocused) {
                    __S.els.boxHeight.value = String(hUnits);
                }
                __S.els.boxHeight.readOnly = readOnly;
                __S.els.boxHeight.disabled = readOnly;
                __S.els.boxHeight.dataset.canvasPx = String(hPx);
            }
            const wUnitEl = document.getElementById("designBoxWidthUnit");
            const hUnitEl = document.getElementById("designBoxHeightUnit");
            if (wUnitEl) {
                wUnitEl.textContent = cfg.label;
            }
            if (hUnitEl) {
                hUnitEl.textContent = cfg.label;
            }
            if (__S.els.sizeControls) {
                __S.els.sizeControls.classList.toggle("is-readonly", readOnly);
            }
        }

        function syncBoxSizePanelFromSelection() {
            const selectedCount = __S.selectedIds.length;
            if (selectedCount > 1) {
                const union = getSelectionUnionBounds();
                if (union) {
                    setBoxSizeControls(union.width, union.height, { readOnly: true });
                } else {
                    setBoxSizeControls(0, 0, { readOnly: true });
                }
                return;
            }
            const box = getSelected();
            if (!box) {
                setBoxSizeControls(0, 0, { readOnly: true });
                return;
            }
            setBoxSizeControls(box.width || 0, box.height || 0, { readOnly: false });
        }

        /**
         * Panel W/H → same resize path as handles.
         * SVG: keepLocalAnchorFixed NW (-0.5,-0.5) + applySvgStyles({resize}).
         * Text: font-scale then fitBoxToText (corner-resize style).
         * Multi-select: no-op (inputs read-only).
         */
        function applySizeFromPanel(event) {
            if (__S.suppressPanelSync) {
                return;
            }
            const items = getSelectedBoxes();
            if (items.length !== 1) {
                return;
            }
            const box = items[0];
            const startX = box.x || 0;
            const startY = box.y || 0;
            const startW = Math.max(1, Number(box.width) || 1);
            const startH = Math.max(1, Number(box.height) || 1);
            let nextW = startW;
            let nextH = startH;
            const source = event && event.target;
            if (source === __S.els.boxWidth) {
                nextW = clampBoxDimPx(unitToPx(Number(__S.els.boxWidth && __S.els.boxWidth.value) || 0));
                nextH = startH;
            } else if (source === __S.els.boxHeight) {
                nextW = startW;
                nextH = clampBoxDimPx(unitToPx(Number(__S.els.boxHeight && __S.els.boxHeight.value) || 0));
            } else {
                nextW = clampBoxDimPx(unitToPx(Number(__S.els.boxWidth && __S.els.boxWidth.value) || 0));
                nextH = clampBoxDimPx(unitToPx(Number(__S.els.boxHeight && __S.els.boxHeight.value) || 0));
            }
            if (Math.abs(nextW - startW) < 0.05 && Math.abs(nextH - startH) < 0.05) {
                __S.suppressPanelSync = true;
                setBoxSizeControls(startW, startH, { readOnly: false, force: true });
                __S.suppressPanelSync = false;
                return;
            }
            pushHistory("panel-size");
            if (isSvgItem(box)) {
                if (Math.abs(nextW / startW - nextH / startH) > 0.001) {
                    box.preserveAspectRatio = "none";
                }
                keepLocalAnchorFixed(box, startX, startY, startW, startH, nextW, nextH, -0.5, -0.5);
                if (box.preserveAspectRatio === "none" && box.liveSvg) {
                    box.liveSvg.setAttribute("preserveAspectRatio", "none");
                }
                applySvgStyles(box, { resize: true });
            } else {
                let scale = 1;
                if (source === __S.els.boxWidth) {
                    scale = nextW / startW;
                } else if (source === __S.els.boxHeight) {
                    scale = nextH / startH;
                } else {
                    scale = Math.sqrt(Math.max(0.01, nextW / startW) * Math.max(0.01, nextH / startH));
                }
                scale = Math.max(0.05, scale);
                box.fontSize = clampFontSize((box.fontSize || 48) * scale);
                box.letterSpacing = 0;
                if (box.el) {
                    box.el.style.fontSize = box.fontSize + "px";
                    box.el.style.letterSpacing = box.letterSpacing + "px";
                }
                if (box.input) {
                    box.input.style.fontSize = box.fontSize + "px";
                    box.input.style.letterSpacing = box.letterSpacing + "px";
                }
                if (box.preview) {
                    box.preview.style.fontSize = box.fontSize + "px";
                    box.preview.style.letterSpacing = box.letterSpacing + "px";
                    applyOutsideTextStroke(box.preview, box.strokeWidth, box.stroke);
                }
                applyOutsideTextStroke(box.el, 0, box.stroke);
                if (box.input) {
                    box.input.style.color = "transparent";
                    box.input.style.webkitTextFillColor = "transparent";
                    applyOutsideTextStroke(box.input, 0, box.stroke);
                }
                fitBoxToText(box);
                renderTextColorPreview(box);
                keepLocalAnchorFixed(
                    box,
                    startX,
                    startY,
                    startW,
                    startH,
                    Math.max(1, box.width || startW),
                    Math.max(1, box.height || startH),
                    -0.5,
                    -0.5
                );
                placeOnCanvas(box.el, box.x || 0, box.y || 0);
                applyElementRotation(box.el, box);
                syncBoxChromeSize(box);
                syncFontSizePanel(box);
            }
            __S.suppressPanelSync = true;
            setBoxSizeControls(box.width || nextW, box.height || nextH, { readOnly: false, force: true });
            __S.suppressPanelSync = false;
            ensureCanvasFits();
            setStatus(
                isSvgItem(box)
                    ? "اندازه SVG به‌روز شد."
                    : "اندازه فونت: " + box.fontSize
            );
        }

        const SIZE_PANEL_IDLE_DEBOUNCE_MS = 2000;

        function clearSizePanelApplyTimer() {
            if (__S.sizePanelApplyTimer !== null) {
                clearTimeout(__S.sizePanelApplyTimer);
                __S.sizePanelApplyTimer = null;
            }
        }

        function scheduleSizePanelApply(input) {
            clearSizePanelApplyTimer();
            __S.sizePanelApplyTimer = setTimeout(function () {
                __S.sizePanelApplyTimer = null;
                applySizeFromPanel({ target: input });
            }, SIZE_PANEL_IDLE_DEBOUNCE_MS);
        }

        function onSizePanelInput(event) {
            if (event && event.target) {
                scheduleSizePanelApply(event.target);
            }
        }

        function onSizePanelCommit(event) {
            clearSizePanelApplyTimer();
            applySizeFromPanel(event);
        }

        function setStrokeWidthControls(canvasPx, options) {
            // s11: stroke thickness is shown/entered in the current document unit (like CorelDRAW's
            // outline width); storage remains canvas CSS px. No artificial maximum: CorelDRAW
            // documents no upper limit for a standard outline width.
            const cfg = getUnitConfig();
            const px = Math.max(0, Number(canvasPx) || 0);
            const units = px / cfg.pxPerUnit;
            // Display with 4 significant digits (2..6 decimals, trailing zeros dropped): thin values
            // such as a Corel hairline (0.0762 mm / 0.00762 cm / 0.003 in) are not shown as a fake
            // rounded "0.01". Display only; the model keeps the exact entered width.
            const decimals = units > 0 ? Math.min(6, Math.max(2, 3 - Math.floor(Math.log10(units)))) : 2;
            const rounded = Number(units.toFixed(decimals));
            // Slider range is only a convenience: baseline ~20 mm, and always 2x headroom above the
            // current value so dragging to the end can keep growing. The number input has no max.
            const baseMax = __S.STROKE_SLIDER_MIN_MAX * (__S.UNIT_DEFS.mm.pxPerUnit / cfg.pxPerUnit);
            const max = Math.max(baseMax, rounded * 2);
            const step = "any";
            const force = !!(options && options.force);
            // Never clobber mid-edit (e.g. typing 0.02) unless an explicit apply commits the value.
            const valueFocused =
                !force &&
                __S.els.strokeWidthValue &&
                __S.els.strokeWidthValue.tagName === "INPUT" &&
                document.activeElement === __S.els.strokeWidthValue;
            if (__S.els.strokeWidth) {
                __S.els.strokeWidth.min = "0";
                __S.els.strokeWidth.step = step;
                // While the slider itself is being dragged keep its range stable (only grow if the
                // value would not fit), so the thumb does not jump under the pointer.
                const dragging = document.activeElement === __S.els.strokeWidth;
                const curMax = Number(__S.els.strokeWidth.max) || 0;
                __S.els.strokeWidth.max = String(dragging ? Math.max(curMax, rounded) : max);
                __S.els.strokeWidth.value = String(rounded);
                __S.els.strokeWidth.dataset.canvasPx = String(px);
            }
            if (__S.els.strokeWidthValue) {
                if (__S.els.strokeWidthValue.tagName === "INPUT") {
                    __S.els.strokeWidthValue.min = "0";
                    __S.els.strokeWidthValue.step = step;
                    if (!valueFocused) {
                        __S.els.strokeWidthValue.value = String(rounded);
                    }
                } else {
                    __S.els.strokeWidthValue.textContent = String(rounded);
                }
            }
            const unitEl = document.getElementById("designStrokeWidthUnit");
            if (unitEl) {
                unitEl.textContent = cfg.label;
            }
            return px;
        }

        function readStrokeWidthFromPanel(event) {
            const source = event && event.target;
            let units = 0;
            if (source === __S.els.strokeWidthValue) {
                units = Math.max(0, Number(__S.els.strokeWidthValue.value) || 0);
            } else if (source !== __S.els.strokeWidth && __S.els.strokeWidth) {
                // Not a stroke control (fill / font / spacing...): keep the exact displayed px
                // instead of the slider's step-snapped value (no silent rescale).
                const shownPx = Number(__S.els.strokeWidth.dataset.canvasPx);
                if (Number.isFinite(shownPx) && shownPx >= 0) {
                    return shownPx;
                }
                units = Math.max(0, Number(__S.els.strokeWidth.value) || 0);
            } else {
                units = Math.max(0, Number(__S.els.strokeWidth && __S.els.strokeWidth.value) || 0);
            }
            // Panel stroke values are in the current document unit → canvas CSS px (exact).
            return units * getUnitConfig().pxPerUnit;
        }

        function applyPanelToSelected(event) {
            if (__S.suppressPanelSync) {
                return;
            }
            const items = getSelectedBoxes();
            if (!items.length) {
                return;
            }
            pushHistory("panel");
            // force: write rounded cm back after commit (number input may still be focused).
            const strokeW = setStrokeWidthControls(readStrokeWidthFromPanel(event), { force: true });
            items.forEach(function (box) {
                if (isSvgItem(box)) {
                    if (__S.els.stroke) {
                        box.stroke = normalizeFillHex(__S.els.stroke.value);
                    }
                    box.strokeWidth = strokeW;
                    box.strokeOverride = true;
                    applySvgStyles(box, { repaint: true });
                    return;
                }
                box.fontFamily = __S.els.font.value || "Vazir";
                if (window.DesignVector && typeof DesignVector.describeFont === "function") {
                    const fontId = DesignVector.describeFont(box.fontFamily);
                    if (fontId && (fontId.postScriptName || fontId.subfamily)) {
                        box.fontPostScriptName = fontId.postScriptName || "";
                        box.fontSubfamily = fontId.subfamily || "";
                    } else {
                        delete box.fontPostScriptName;
                        delete box.fontSubfamily;
                    }
                }
                box.fontSize = clampFontSize(Number(__S.els.fontSize.value) || 48);
                box.letterSpacing = 0;
                if (__S.els.stroke) {
                    box.stroke = __S.els.stroke.value;
                }
                box.strokeWidth = strokeW;
                applyBoxStyles(box);
                fitBoxToText(box);
            });
            const primary = getSelected();
            if (primary) {
                if (!isSvgItem(primary)) {
                    setFontSizeControl(primary.fontSize);
                }
                syncSpectrumFromInput("stroke", getStrokePanelValue(primary.stroke));
            }
            renderList();
            __S.updateConvertOutlineButton();
            setStatus(items.length > 1 ? "استایل روی موارد انتخاب‌شده اعمال شد." : "استایل اعمال شد.");
        }

        // ── Outline corner join (Miter / Round / Bevel) + miter limit ──
        /** Common value across items, or null when mixed / empty. */
        function commonStrokeValue(items, key) {
            if (!items.length) {
                return null;
            }
            const first = items[0][key];
            return items.every(function (b) {
                return b[key] === first;
            })
                ? first
                : null;
        }

        /** SVG boxes only: on-screen text stroke is not drawn (stroke:none / 0), so it can't honor joins. */
        function getJoinTargetBoxes() {
            return getSelectedBoxes().filter(function (b) {
                return isSvgItem(b);
            });
        }

        function commonDisplayValue(items, fn) {
            if (!items.length) {
                return null;
            }
            const first = fn(items[0]);
            return items.every(function (b) {
                return fn(b) === first;
            })
                ? first
                : null;
        }

        function syncStrokeJoinPanel(force) {
            const items = getJoinTargetBoxes();
            const join = commonDisplayValue(items, displayStrokeLineJoin);
            document.querySelectorAll("[data-stroke-join]").forEach(function (btn) {
                const on = !!join && btn.getAttribute("data-stroke-join") === join;
                btn.classList.toggle("is-active", on);
                btn.setAttribute("aria-pressed", on ? "true" : "false");
                btn.disabled = !items.length;
                btn.title = items.length || !getSelectedBoxes().length
                    ? btn.getAttribute("data-title") || btn.title
                    : "برای متن پشتیبانی نمی‌شود (حاشیهٔ متن روی صفحه رسم نمی‌شود)";
            });
            const ml = document.getElementById("designStrokeMiterLimit");
            if (ml) {
                ml.disabled = !items.length || join !== "miter";
                const v = commonDisplayValue(items, displayStrokeMiterLimit);
                if (force || document.activeElement !== ml) {
                    ml.value = v == null ? "" : String(v);
                }
            }
        }

        /** Set join on boxes (explicit user value) + repaint; returns changed count. */
        function applyStrokeLineJoinToBoxes(items, join) {
            const j = normalizeStrokeLineJoin(join);
            if (!j) {
                return 0;
            }
            let changed = 0;
            items.forEach(function (box) {
                if (box.strokeLineJoin === j && box.strokeLineJoinUser) {
                    return;
                }
                box.strokeLineJoin = j;
                box.strokeLineJoinUser = true;
                changed += 1;
                applySvgStyles(box, { repaint: true });
            });
            return changed;
        }

        function applyStrokeLineJoinToSelected(join) {
            const items = getJoinTargetBoxes();
            const j = normalizeStrokeLineJoin(join);
            if (!items.length || !j) {
                return;
            }
            if (
                items.every(function (b) {
                    return b.strokeLineJoin === j && b.strokeLineJoinUser;
                })
            ) {
                syncStrokeJoinPanel();
                return;
            }
            clearHistoryCoalesce();
            pushHistory();
            applyStrokeLineJoinToBoxes(items, j);
            syncStrokeJoinPanel();
            renderList();
        }

        /** Valid miter-limit input value or null (empty / NaN / < 1 = invalid, never applied). */
        function readMiterLimitInput(input) {
            if (!input || String(input.value).trim() === "") {
                return null;
            }
            const n = Number(input.value);
            return Number.isFinite(n) && n >= 1 ? n : null;
        }

        function applyStrokeMiterLimitToSelected() {
            const input = document.getElementById("designStrokeMiterLimit");
            const items = getJoinTargetBoxes();
            const ml = readMiterLimitInput(input);
            if (!items.length || ml == null) {
                return false;
            }
            if (
                items.every(function (b) {
                    return b.strokeMiterLimit === ml && b.strokeMiterLimitUser;
                })
            ) {
                return true;
            }
            pushHistory("panel-miterlimit"); // coalesces a spin/typing gesture into one step
            items.forEach(function (box) {
                box.strokeMiterLimit = ml;
                box.strokeMiterLimitUser = true;
                applySvgStyles(box, { repaint: true });
            });
            return true;
        }

        /** blur/change: apply if valid, otherwise revert the input to the stored value. */
        function commitStrokeMiterLimitInput() {
            applyStrokeMiterLimitToSelected();
            clearHistoryCoalesce();
            syncStrokeJoinPanel(true);
        }

        // c3: Outline Position control removed - the stroke is always outside (see paint).

        /** Pure: is one SVG graphic element a closed shape (inside/outside make sense)? */
        function isClosedStrokeElement(el) {
            const tag = String((el && el.tagName) || "").toLowerCase().replace(/^.*:/, "");
            if (tag === "line" || tag === "polyline") {
                return false;
            }
            if (tag === "path") {
                return /[zZ]/.test(String(el.getAttribute("d") || ""));
            }
            return true;
        }

        /**
         * Editor takes over a source (CSS/attribute) stroke so the position can be painted:
         * same effective colour and width, now owned by the box. No-op without a visible stroke.
         */
        function takeOverSourceStroke(box) {
            if (!box || box.strokeOverride) {
                return;
            }
            const eff = effectiveStrokePaint(box) || {};
            if (!(eff.px > 0) || !eff.color) {
                return;
            }
            box.stroke = normalizeFillHex(cssColorToHex(eff.color));
            box.strokeWidth = Math.round(eff.px * 10000) / 10000;
            box.strokeOverride = true;
        }

        function applyFillColorToSelected() {
            if (__S.suppressPanelSync || !__S.els.fill) {
                return;
            }
            const items = getSelectedBoxes();
            if (!items.length) {
                return;
            }
            pushHistory("panel-fill");
            const multi = items.length > 1;
            const fillHex = getFillPanelValue("#111827");
            items.forEach(function (box) {
                if (isSvgItem(box)) {
                    box.fill = normalizeFillHex(fillHex);
                    box.fillOverride = true;
                    applySvgStyles(box, { repaint: true });
                    return;
                }
                if (multi) {
                    box.fill = normalizeFillHex(fillHex);
                    box.charFills = null;
                    applyBoxStyles(box);
                    fitBoxToText(box);
                    return;
                }
                applyFillFromPanel(box, fillHex);
                applyBoxStyles(box);
                fitBoxToText(box);
            });
            syncSpectrumFromInput("fill", fillHex);
            renderList();
            if (multi) {
                setStatus("رنگ پر روی موارد انتخاب‌شده اعمال شد.");
            }
        }

        function applyStrokeColorToSelected() {
            if (__S.suppressPanelSync || !__S.els.stroke) {
                return;
            }
            const items = getSelectedBoxes();
            if (!items.length) {
                return;
            }
            pushHistory("panel-stroke");
            const strokeHex = getStrokePanelValue("#111827");
            items.forEach(function (box) {
                if (isSvgItem(box)) {
                    box.stroke = normalizeFillHex(strokeHex);
                    box.strokeOverride = true;
                    if (!(Number(box.strokeWidth) > 0)) {
                        box.strokeWidth = defaultStrokeWidthPx();
                    }
                    applySvgStyles(box, { repaint: true });
                    return;
                }
                box.stroke = strokeHex;
                applyBoxStyles(box);
            });
            const primary = getSelected();
            if (primary && isSvgItem(primary) && !(Number(primary.strokeWidth) > 0)) {
                primary.strokeWidth = defaultStrokeWidthPx();
            }
            if (primary && Number(primary.strokeWidth) > 0) {
                __S.suppressPanelSync = true;
                setStrokeWidthControls(primary.strokeWidth);
                __S.suppressPanelSync = false;
            }
            syncSpectrumFromInput("stroke", strokeHex);
            __S.updateConvertOutlineButton();
            setStatus(items.length > 1 ? "رنگ حاشیه روی موارد انتخاب‌شده اعمال شد." : "رنگ حاشیه اعمال شد.");
        }

        return {
            clampBoxDimPx,
            setBoxSizeControls,
            syncBoxSizePanelFromSelection,
            applySizeFromPanel,
            clearSizePanelApplyTimer,
            scheduleSizePanelApply,
            onSizePanelInput,
            onSizePanelCommit,
            setStrokeWidthControls,
            readStrokeWidthFromPanel,
            applyPanelToSelected,
            commonStrokeValue,
            getJoinTargetBoxes,
            commonDisplayValue,
            syncStrokeJoinPanel,
            applyStrokeLineJoinToBoxes,
            applyStrokeLineJoinToSelected,
            readMiterLimitInput,
            applyStrokeMiterLimitToSelected,
            commitStrokeMiterLimitInput,
            isClosedStrokeElement,
            takeOverSourceStroke,
            applyFillColorToSelected,
            applyStrokeColorToSelected,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignPanels = { create };
})();
