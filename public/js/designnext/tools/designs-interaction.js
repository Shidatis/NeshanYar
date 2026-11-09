/**
 * DesignInteraction — moved verbatim from designs.js (designs-interaction.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            applyBoxSize,
            applyElementRotation,
            applyMarqueeSelection,
            applySvgStyles,
            applyTextScaleSize,
            applyViewTransform,
            boxRotation,
            captureDesignSnapshot,
            clampTextScale,
            clearHistoryCoalesce,
            commitGestureHistory,
            drawRulers,
            ensureCanvasFits,
            enterTextEdit,
            finishTextCreate,
            fitBoxToText,
            getCanvasPoint,
            getSelectedBoxes,
            getSelectionUnionBounds,
            hideMarquee,
            isBoxSelected,
            isSvgItem,
            keepLocalAnchorFixed,
            normalizeRotation,
            placeOnCanvas,
            pointerAngleFromBox,
            pointerAngleFromPivot,
            renderPointerReadout,
            resizeCursorFor,
            resizeDirMetrics,
            rotatePointAround,
            rotateVector,
            selectBox,
            selectionModifier,
            setBoxSizeControls,
            setRotateGestureChrome,
            setStatus,
            setStrokeWidthControls,
            syncBoxChromeSize,
            syncFontSizePanel,
            syncGroupChrome,
            toFaDigits,
            updateSelectionStatus,
            updateStageCursorClass,
            updateStageGrid,
            updateTextCreateDrag,
        } = editor;

        function beginDrag(box, event, options) {
            event.preventDefault();
            event.stopPropagation();
            const modifier = selectionModifier(event);
            const alreadyIn = isBoxSelected(box.id);
            const countBefore = __S.selectedIds.length;

            if (modifier === "toggle") {
                selectBox(box.id, { toggle: true, silent: true });
                if (!isBoxSelected(box.id)) {
                    updateSelectionStatus();
                    return;
                }
            } else if (modifier === "add") {
                // Shift: Corel add/remove (handled inside selectBox)
                selectBox(box.id, { add: true, silent: true });
                if (!isBoxSelected(box.id)) {
                    updateSelectionStatus();
                    return;
                }
            } else if (!alreadyIn) {
                selectBox(box.id);
            }
            // already selected + no modifier: leave selectedIds / Target alone

            const point = getCanvasPoint(event, { free: true });
            const items = getSelectedBoxes().map(function (item) {
                return {
                    box: item,
                    startX: Number(item.x) || 0,
                    startY: Number(item.y) || 0,
                };
            });
            __S.dragState = {
                box,
                items,
                startPointX: point.x,
                startPointY: point.y,
                startClientX: event.clientX,
                startClientY: event.clientY,
                moved: false,
                changed: false,
                beforeSnap: captureDesignSnapshot(),
                maybeEdit:
                    alreadyIn &&
                    countBefore === 1 &&
                    __S.selectedIds.length === 1 &&
                    !isSvgItem(box) &&
                    __S.editingId !== box.id &&
                    !(options && options.fromHandle) &&
                    !modifier,
            };
            __S.resizeState = null;
            __S.rotateState = null;
            __S.groupResizeState = null;
            __S.groupRotateState = null;
            __S.marqueeState = null;
            __S.textCreateState = null;
            setRotateGestureChrome(false);
            items.forEach(function (item) {
                item.box.el.classList.add("is-dragging");
            });
        }

        function beginResize(box, direction, event) {
            event.preventDefault();
            event.stopPropagation();
            selectBox(box.id);
            if (!isSvgItem(box)) {
                fitBoxToText(box);
            }
            const resizeCursor = resizeCursorFor(direction, boxRotation(box));
            document.body.style.cursor = resizeCursor;
            // اسنپ‌شات قبل از هر تغییر؛ فقط در pointerup اگر واقعاً عوض شد commit می‌شود
            __S.resizeState = {
                box,
                direction,
                startX: event.clientX,
                startY: event.clientY,
                startBoxX: box.x || 0,
                startBoxY: box.y || 0,
                startWidth: Math.max(1, box.width || box.el.offsetWidth),
                startHeight: Math.max(1, box.height || box.el.offsetHeight),
                startFontSize: box.fontSize || 48,
                startLetterSpacing: box.letterSpacing || 0,
                startStrokeWidth: box.strokeWidth || 0,
                startTextScaleX: Number(box.textScaleX) || 1,
                startTextScaleY: Number(box.textScaleY) || 1,
                startTextBaseWidth: Math.max(1, Number(box.textBaseWidth) || Number(box.width) || 1),
                startTextBaseHeight: Math.max(1, Number(box.textBaseHeight) || Number(box.height) || 1),
                startRotation: boxRotation(box),
                beforeSnap: captureDesignSnapshot(),
                changed: false,
                cursor: resizeCursor,
            };
            __S.dragState = null;
            __S.rotateState = null;
            __S.groupResizeState = null;
            __S.groupRotateState = null;
            setRotateGestureChrome(false);
            box.el.classList.add("is-resizing");
        }

        function beginRotate(box, event) {
            event.preventDefault();
            event.stopPropagation();
            if (!isBoxSelected(box.id) || __S.selectedIds.length === 1) {
                selectBox(box.id);
            }
            const items = getSelectedBoxes();
            __S.rotateState = {
                box: box,
                items: items.map(function (item) {
                    return {
                        box: item,
                        startRotation: boxRotation(item),
                    };
                }),
                startAngle: pointerAngleFromBox(event, box),
                beforeSnap: captureDesignSnapshot(),
                changed: false,
            };
            __S.dragState = null;
            __S.resizeState = null;
            __S.groupResizeState = null;
            __S.groupRotateState = null;
            items.forEach(function (item) {
                if (item.el) {
                    item.el.classList.add("is-rotating");
                }
            });
            setRotateGestureChrome(true);
        }

        /**
         * Group resize (Corel-like) around opposite-edge/corner anchor of selection union AABB.
         * Corner = free world scaleX/scaleY (independent width/height); side = axis stretch only when ALL items have rotation ~ 0.
         * Policy: if any selected object is rotated, side handles do not apply (status only) —
         * anisotropic world stretch would need shear/bake; corners stay enabled (AABB free resize).
         */
        function beginGroupResize(direction, event) {
            event.preventDefault();
            event.stopPropagation();
            const items = getSelectedBoxes();
            if (items.length < 2) {
                return;
            }
            const dir = direction || "se";
            const isSide = dir === "n" || dir === "s" || dir === "e" || dir === "w";
            const hasRotated = items.some(function (box) {
                return Math.abs(boxRotation(box)) > 0.05;
            });
            // Safer path: side stretch on rotated selection is skipped (no wrong geometry).
            if (isSide && hasRotated) {
                setStatus(
                    "کشش عرض/ارتفاع گروهی فقط وقتی همهٔ اشیاء بدون چرخش‌اند (محور‌موازى) فعال است — روی انتخاب چرخیده فقط گوشه‌ها (عرض/ارتفاع مستقل) کار می‌کنند."
                );
                return;
            }
            const bounds = getSelectionUnionBounds();
            if (!bounds) {
                return;
            }
            items.forEach(function (box) {
                if (!isSvgItem(box) && box.kind === "text") {
                    fitBoxToText(box);
                }
            });
            const startBounds = getSelectionUnionBounds() || bounds;
            const resizeCursor = resizeCursorFor(dir, 0);
            document.body.style.cursor = resizeCursor;
            __S.groupResizeState = {
                direction: dir,
                isSide: isSide,
                startX: event.clientX,
                startY: event.clientY,
                startBounds: {
                    x: startBounds.x,
                    y: startBounds.y,
                    width: startBounds.width,
                    height: startBounds.height,
                },
                items: items.map(function (box) {
                    const w = Math.max(1, Number(box.width) || (box.el && box.el.offsetWidth) || 1);
                    const h = Math.max(1, Number(box.height) || (box.el && box.el.offsetHeight) || 1);
                    const cx = (Number(box.x) || 0) + w / 2;
                    const cy = (Number(box.y) || 0) + h / 2;
                    return {
                        box: box,
                        startCenterX: cx,
                        startCenterY: cy,
                        startBoxX: Number(box.x) || 0,
                        startBoxY: Number(box.y) || 0,
                        startWidth: w,
                        startHeight: h,
                        startRotation: boxRotation(box),
                        startFlipX: !!box.flipX,
                        startFlipY: !!box.flipY,
                        startStrokeWidth: Number(box.strokeWidth) || 0,
                        startTextScaleX: Number(box.textScaleX) || 1,
                        startTextScaleY: Number(box.textScaleY) || 1,
                        startTextBaseWidth: Math.max(1, Number(box.textBaseWidth) || w),
                        startTextBaseHeight: Math.max(1, Number(box.textBaseHeight) || h),
                        startFontSize: box.fontSize || 48,
                    };
                }),
                beforeSnap: captureDesignSnapshot(),
                changed: false,
                cursor: resizeCursor,
            };
            __S.dragState = null;
            __S.resizeState = null;
            __S.rotateState = null;
            __S.groupRotateState = null;
            __S.marqueeState = null;
            __S.textCreateState = null;
            setRotateGestureChrome(false);
            __S.groupResizeState.items.forEach(function (item) {
                if (item.box && item.box.el) {
                    item.box.el.classList.add("is-resizing");
                }
            });
        }

        /**
         * Group rotate: orbit each object center around selection-union pivot; bump each rotation by delta.
         * Separate from beginRotate (which only rotates each item about its own center).
         */
        function beginGroupRotate(event) {
            event.preventDefault();
            event.stopPropagation();
            const items = getSelectedBoxes();
            if (items.length < 2) {
                return;
            }
            const bounds = getSelectionUnionBounds();
            if (!bounds) {
                return;
            }
            const pivot = {
                x: bounds.x + bounds.width / 2,
                y: bounds.y + bounds.height / 2,
            };
            __S.groupRotateState = {
                pivot: pivot,
                items: items.map(function (box) {
                    const w = Math.max(1, Number(box.width) || (box.el && box.el.offsetWidth) || 1);
                    const h = Math.max(1, Number(box.height) || (box.el && box.el.offsetHeight) || 1);
                    return {
                        box: box,
                        startCenterX: (Number(box.x) || 0) + w / 2,
                        startCenterY: (Number(box.y) || 0) + h / 2,
                        startWidth: w,
                        startHeight: h,
                        startRotation: boxRotation(box),
                    };
                }),
                startAngle: pointerAngleFromPivot(event, pivot),
                beforeSnap: captureDesignSnapshot(),
                changed: false,
            };
            __S.dragState = null;
            __S.resizeState = null;
            __S.rotateState = null;
            __S.groupResizeState = null;
            __S.marqueeState = null;
            __S.textCreateState = null;
            __S.groupRotateState.items.forEach(function (item) {
                if (item.box && item.box.el) {
                    item.box.el.classList.add("is-rotating");
                }
            });
            setRotateGestureChrome(true);
        }


        function onPointerMove(event) {
            // اگر mouseup گم شد (رها کردن بیرون پنجره و ...)، با اولین حرکت بدون دکمه درگ/پن را تمام کن
            // تا کادر به نشانگر نچسبد و نشانگر grabbing گیر نکند.
            if (
                (__S.dragState || __S.panState) &&
                event &&
                event.type === "mousemove" &&
                typeof event.buttons === "number" &&
                event.buttons === 0
            ) {
                onPointerUp();
                return;
            }
            if (__S.panState) {
                const dx = event.clientX - __S.panState.startX;
                const dy = event.clientY - __S.panState.startY;
                __S.panX = __S.panState.startPanX + dx;
                __S.panY = __S.panState.startPanY + dy;
                __S.viewRevision += 1;
                applyViewTransform();
                updateStageGrid();
                drawRulers();
                return;
            }

            if (__S.textCreateState) {
                updateTextCreateDrag(event);
                return;
            }

            if (__S.marqueeState) {
                if (
                    !__S.marqueeState.moved &&
                    Math.abs(event.clientX - __S.marqueeState.startClientX) +
                        Math.abs(event.clientY - __S.marqueeState.startClientY) >
                        4
                ) {
                    __S.marqueeState.moved = true;
                }
                if (__S.marqueeState.moved) {
                    applyMarqueeSelection(getCanvasPoint(event));
                }
                return;
            }

            if (__S.groupRotateState) {
                const state = __S.groupRotateState;
                const pivot = state.pivot;
                let delta = pointerAngleFromPivot(event, pivot) - state.startAngle;
                if (event.shiftKey) {
                    delta = Math.round(delta / 15) * 15;
                }
                (state.items || []).forEach(function (item) {
                    const rotated = rotatePointAround(
                        item.startCenterX,
                        item.startCenterY,
                        pivot.x,
                        pivot.y,
                        delta
                    );
                    const w = item.startWidth;
                    const h = item.startHeight;
                    item.box.x = rotated.x - w / 2;
                    item.box.y = rotated.y - h / 2;
                    const next = normalizeRotation(item.startRotation + delta);
                    if (
                        next !== item.startRotation ||
                        Math.abs((item.box.x || 0) - (item.startCenterX - w / 2)) > 0.01 ||
                        Math.abs((item.box.y || 0) - (item.startCenterY - h / 2)) > 0.01
                    ) {
                        state.changed = true;
                    }
                    item.box.rotation = next;
                    placeOnCanvas(item.box.el, item.box.x || 0, item.box.y || 0);
                    applyElementRotation(item.box.el, item.box);
                });
                syncGroupChrome();
                return;
            }

            if (__S.groupResizeState) {
                const state = __S.groupResizeState;
                state.changed = true;
                const startB = state.startBounds;
                const screenDx = (event.clientX - state.startX) / __S.zoom;
                const screenDy = (event.clientY - state.startY) / __S.zoom;
                const dir = state.direction;
                const metrics = resizeDirMetrics(dir, startB.width, startB.height, screenDx, screenDy);
                const isEdgeX = dir === "e" || dir === "w";
                const isEdgeY = dir === "n" || dir === "s";
                let scaleX = 1;
                let scaleY = 1;
                if (isEdgeX) {
                    scaleX = Math.max(0.05, metrics.sx);
                    scaleY = 1;
                } else if (isEdgeY) {
                    scaleX = 1;
                    scaleY = Math.max(0.05, metrics.sy);
                } else {
                    // Corner: free scaleX/scaleY (independent width/height), like single-object corner.
                    scaleX = Math.max(0.05, metrics.sx);
                    scaleY = Math.max(0.05, metrics.sy);
                }
                const anchorX = startB.x + startB.width * (0.5 + metrics.anchorX);
                const anchorY = startB.y + startB.height * (0.5 + metrics.anchorY);
                (state.items || []).forEach(function (item) {
                    const box = item.box;
                    let newW = Math.min(__S.MAX_CANVAS_PX, Math.max(8, item.startWidth * scaleX));
                    let newH = Math.min(__S.MAX_CANVAS_PX, Math.max(8, item.startHeight * scaleY));
                    // Re-derive scales from clamped size so centers stay consistent.
                    const usedSx = newW / item.startWidth;
                    const usedSy = newH / item.startHeight;
                    const newCenterX = anchorX + (item.startCenterX - anchorX) * usedSx;
                    const newCenterY = anchorY + (item.startCenterY - anchorY) * usedSy;
                    box.x = newCenterX - newW / 2;
                    box.y = newCenterY - newH / 2;
                    box.width = newW;
                    box.height = newH;
                    box.rotation = item.startRotation;
                    box.flipX = item.startFlipX;
                    box.flipY = item.startFlipY;
                    box.strokeWidth = item.startStrokeWidth;
                    if (!isSvgItem(box) && box.kind === "text") {
                        // Do NOT change fontSize; scale via textScaleX/Y like single-object text resize.
                        box.fontSize = item.startFontSize;
                        box.textScaleX = clampTextScale(item.startTextScaleX * usedSx);
                        box.textScaleY = clampTextScale(item.startTextScaleY * usedSy);
                        box.textBaseWidth = item.startTextBaseWidth;
                        box.textBaseHeight = item.startTextBaseHeight;
                        box.width = Math.max(1, box.textBaseWidth * box.textScaleX);
                        box.height = Math.max(1, box.textBaseHeight * box.textScaleY);
                        box.x = newCenterX - box.width / 2;
                        box.y = newCenterY - box.height / 2;
                        applyBoxSize(box);
                        placeOnCanvas(box.el, box.x || 0, box.y || 0);
                        applyElementRotation(box.el, box);
                        syncBoxChromeSize(box);
                    } else if (isSvgItem(box)) {
                        if (isEdgeX || isEdgeY || Math.abs(usedSx - usedSy) > 0.001) {
                            box.preserveAspectRatio = "none";
                            if (box.liveSvg) {
                                box.liveSvg.setAttribute("preserveAspectRatio", "none");
                            }
                        }
                        // Stroke thickness preserved (startStrokeWidth already restored).
                        // Defer ensureCanvasFits / full paint to pointerup (same as group move).
                        placeOnCanvas(box.el, box.x || 0, box.y || 0);
                        box.el.style.width = box.width + "px";
                        box.el.style.height = box.height + "px";
                        applyElementRotation(box.el, box);
                        syncBoxChromeSize(box);
                    } else {
                        placeOnCanvas(box.el, box.x || 0, box.y || 0);
                        if (box.el) {
                            box.el.style.width = box.width + "px";
                            box.el.style.height = box.height + "px";
                        }
                        applyElementRotation(box.el, box);
                    }
                });
                syncGroupChrome();
                return;
            }


            if (__S.rotateState) {
                const current = pointerAngleFromBox(event, __S.rotateState.box);
                let delta = current - __S.rotateState.startAngle;
                (__S.rotateState.items || []).forEach(function (item) {
                    let next = item.startRotation + delta;
                    if (event.shiftKey) {
                        next = Math.round(next / 15) * 15;
                    }
                    next = normalizeRotation(next);
                    if (next !== item.startRotation) {
                        __S.rotateState.changed = true;
                    }
                    item.box.rotation = next;
                    applyElementRotation(item.box.el, item.box);
                });
                syncGroupChrome();
                return;
            }

            if (__S.resizeState) {
                __S.resizeState.changed = true;
                const box = __S.resizeState.box;
                const screenDx = (event.clientX - __S.resizeState.startX) / __S.zoom;
                const screenDy = (event.clientY - __S.resizeState.startY) / __S.zoom;
                // حرکت ماوس را به محورهای خود شکل (بعد از چرخش) تبدیل کن
                const local = rotateVector(screenDx, screenDy, -__S.resizeState.startRotation);
                const dx = local.x;
                const dy = local.y;
                const dir = __S.resizeState.direction;
                const metrics = resizeDirMetrics(dir, __S.resizeState.startWidth, __S.resizeState.startHeight, dx, dy);
                const isEdgeX = dir === "e" || dir === "w";
                const isEdgeY = dir === "n" || dir === "s";
                let scale = 1;
                if (isEdgeX) {
                    scale = metrics.sx;
                } else if (isEdgeY) {
                    scale = metrics.sy;
                } else {
                    scale = Math.sqrt(Math.max(0.01, metrics.sx) * Math.max(0.01, metrics.sy));
                }
                scale = Math.max(0.05, scale);

                if (isSvgItem(box)) {
                    let nextW = __S.resizeState.startWidth;
                    let nextH = __S.resizeState.startHeight;
                    const anchorX = metrics.anchorX;
                    const anchorY = metrics.anchorY;
                    if (isEdgeX) {
                        const signed = dir === "e" ? dx : -dx;
                        nextW = Math.min(__S.MAX_CANVAS_PX, Math.max(24, __S.resizeState.startWidth + signed));
                        nextH = __S.resizeState.startHeight;
                        box.preserveAspectRatio = "none";
                    } else if (isEdgeY) {
                        const signed = dir === "s" ? dy : -dy;
                        nextW = __S.resizeState.startWidth;
                        nextH = Math.min(__S.MAX_CANVAS_PX, Math.max(24, __S.resizeState.startHeight + signed));
                        box.preserveAspectRatio = "none";
                    } else {
                        // Corners (nw/ne/sw/se): width and height follow the pointer independently.
                        const signedX = dir.indexOf("w") >= 0 ? -dx : dx;
                        const signedY = dir.indexOf("n") >= 0 ? -dy : dy;
                        nextW = Math.min(__S.MAX_CANVAS_PX, Math.max(24, __S.resizeState.startWidth + signedX));
                        nextH = Math.min(__S.MAX_CANVAS_PX, Math.max(24, __S.resizeState.startHeight + signedY));
                        box.preserveAspectRatio = "none";
                        // Corel default without Scale-with-object: stroke thickness stays constant.
                    }
                    keepLocalAnchorFixed(
                        box,
                        __S.resizeState.startBoxX,
                        __S.resizeState.startBoxY,
                        __S.resizeState.startWidth,
                        __S.resizeState.startHeight,
                        nextW,
                        nextH,
                        anchorX,
                        anchorY
                    );
                    if (box.preserveAspectRatio === "none" && box.liveSvg) {
                        box.liveSvg.setAttribute("preserveAspectRatio", "none");
                    }
                    applySvgStyles(box, { resize: true });
                    __S.suppressPanelSync = true;
                    setStrokeWidthControls(box.strokeWidth);
                    setBoxSizeControls(box.width, box.height, { readOnly: false });
                    __S.suppressPanelSync = false;
                    return;
                }

                // Text handles change textScale only. fontSize is not written during the drag.
                if (box.kind === "text") {
                    const startSx = __S.resizeState.startTextScaleX;
                    const startSy = __S.resizeState.startTextScaleY;
                    let nextSx = startSx;
                    let nextSy = startSy;
                    if (isEdgeX) {
                        // East/West: textScaleX only.
                        nextSx = clampTextScale(startSx * scale);
                        nextSy = startSy;
                    } else if (isEdgeY) {
                        // North/South: textScaleY only.
                        nextSx = startSx;
                        nextSy = clampTextScale(startSy * scale);
                    } else {
                        // Corners: same drag factor on both axes; preserve current stretch ratio.
                        nextSx = clampTextScale(startSx * scale);
                        nextSy = clampTextScale(startSy * scale);
                    }
                    const baseW = __S.resizeState.startTextBaseWidth;
                    const baseH = __S.resizeState.startTextBaseHeight;
                    const nextW = Math.max(1, baseW * nextSx);
                    const nextH = Math.max(1, baseH * nextSy);
                    box.textScaleX = nextSx;
                    box.textScaleY = nextSy;
                    box.textBaseWidth = baseW;
                    box.textBaseHeight = baseH;
                    box.strokeWidth = __S.resizeState.startStrokeWidth;
                    keepLocalAnchorFixed(
                        box,
                        __S.resizeState.startBoxX,
                        __S.resizeState.startBoxY,
                        __S.resizeState.startWidth,
                        __S.resizeState.startHeight,
                        nextW,
                        nextH,
                        metrics.anchorX,
                        metrics.anchorY
                    );
                    applyBoxSize(box);
                    placeOnCanvas(box.el, box.x || 0, box.y || 0);
                    applyElementRotation(box.el, box);
                    syncBoxChromeSize(box);
                    __S.suppressPanelSync = true;
                    setBoxSizeControls(box.width, box.height, { readOnly: false });
                    __S.suppressPanelSync = false;
                    return;
                }
                return;
            }

            if (!__S.dragState) {
                return;
            }
            if (
                !__S.dragState.moved &&
                Math.abs(event.clientX - __S.dragState.startClientX) +
                    Math.abs(event.clientY - __S.dragState.startClientY) >
                    4
            ) {
                __S.dragState.moved = true;
                __S.dragState.changed = true;
                __S.dragState.maybeEdit = false;
            }
            if (!__S.dragState.moved) {
                return;
            }
            const point = getCanvasPoint(event, { free: true });
            const dx = point.x - __S.dragState.startPointX;
            const dy = point.y - __S.dragState.startPointY;
            const items = __S.dragState.items || [];
            items.forEach(function (item) {
                const box = item.box;
                box.x = item.startX + dx;
                box.y = item.startY + dy;
                placeOnCanvas(box.el, box.x, box.y);
            });
            // Host/outset growth deferred to pointerup (avoids Page jump with the shape).
            syncGroupChrome();
            renderPointerReadout();
        }

        function onPointerUp() {
            clearHistoryCoalesce();
            if (__S.panState) {
                __S.panState = null;
                updateStageCursorClass();
                setStatus("بوم جابه‌جا شد.");
                return;
            }
            if (__S.textCreateState) {
                finishTextCreate();
                return;
            }

            if (__S.marqueeState) {
                hideMarquee();
                __S.marqueeState = null;
                updateSelectionStatus();
                return;
            }

            if (__S.groupRotateState) {
                const state = __S.groupRotateState;
                const items = state.items || [];
                const angle = items[0] ? boxRotation(items[0].box) : 0;
                items.forEach(function (item) {
                    if (item.box && item.box.el) {
                        item.box.el.classList.remove("is-rotating");
                    }
                });
                __S.groupRotateState = null;
                setRotateGestureChrome(false);
                commitGestureHistory(state);
                syncGroupChrome();
                if (state.changed) {
                    ensureCanvasFits();
                    setStatus("چرخش گروه: " + toFaDigits(Math.round(angle)) + "°");
                }
                return;
            }
            if (__S.groupResizeState) {
                const state = __S.groupResizeState;
                (state.items || []).forEach(function (item) {
                    if (item.box && item.box.el) {
                        item.box.el.classList.remove("is-resizing");
                    }
                });
                document.body.style.cursor = "";
                __S.groupResizeState = null;
                if (state.changed) {
                    (state.items || []).forEach(function (item) {
                        const box = item.box;
                        if (!box) {
                            return;
                        }
                        if (!isSvgItem(box) && box.kind === "text") {
                            applyTextScaleSize(box);
                        } else if (isSvgItem(box)) {
                            applySvgStyles(box, {
                                resize: true,
                                repaint: !!box.strokeOverride || Number(box.strokeWidth) > 0,
                            });
                        }
                    });
                    ensureCanvasFits();
                    if (state.isSide) {
                        const sideLabel =
                            state.direction === "e" || state.direction === "w"
                                ? "عرض"
                                : "ارتفاع";
                        setStatus("کشش " + sideLabel + " گروه اعمال شد (ضخامت خط ثابت؛ متن با textScale).");
                    } else {
                        setStatus("تغییر اندازه آزاد گروه به‌روز شد (عرض و ارتفاع مستقل؛ ضخامت خط ثابت؛ متن با textScale).");
                    }
                }
                commitGestureHistory(state);
                syncGroupChrome();
                return;
            }

            if (__S.rotateState) {
                const state = __S.rotateState;
                const items = state.items || [];
                const angle = items[0] ? boxRotation(items[0].box) : 0;
                items.forEach(function (item) {
                    if (item.box && item.box.el) {
                        item.box.el.classList.remove("is-rotating");
                    }
                });
                __S.rotateState = null;
                setRotateGestureChrome(false);
                commitGestureHistory(state);
                syncGroupChrome();
                if (state.changed) {
                    setStatus("چرخش: " + toFaDigits(Math.round(angle)) + "°");
                }
                return;
            }
            if (__S.resizeState) {
                const state = __S.resizeState;
                const box = state.box;
                box.el.classList.remove("is-resizing");
                document.body.style.cursor = "";
                if (isSvgItem(box)) {
                    if (state.changed) {
                        applySvgStyles(box, {
                            resize: true,
                            repaint: !!box.strokeOverride || Number(box.strokeWidth) > 0,
                        });
                        __S.suppressPanelSync = true;
                        setStrokeWidthControls(box.strokeWidth || 0);
                        setBoxSizeControls(box.width, box.height, { readOnly: false });
                        __S.suppressPanelSync = false;
                        setStatus("اندازه SVG به‌روز شد.");
                    }
                    __S.resizeState = null;
                    if (state.changed) {
                        ensureCanvasFits();
                    }
                    commitGestureHistory(state);
                    return;
                }
                if (state.changed) {
                    if (box.kind === "text") {
                        applyTextScaleSize(box);
                        syncFontSizePanel(box);
                        const sx = Math.round((Number(box.textScaleX) || 1) * 100) / 100;
                        const sy = Math.round((Number(box.textScaleY) || 1) * 100) / 100;
                        setStatus("مقیاس متن: " + sx + " × " + sy);
                    }
                }
                __S.resizeState = null;
                if (state.changed) {
                    ensureCanvasFits();
                }
                commitGestureHistory(state);
                return;
            }
            if (!__S.dragState) {
                return;
            }
            const state = __S.dragState;
            const box = state.box;
            const shouldEdit = state.maybeEdit && !state.moved;
            const moved = state.moved;
            const items = state.items || [{ box: state.box }];
            items.forEach(function (item) {
                if (item.box && item.box.el) {
                    item.box.el.classList.remove("is-dragging");
                }
            });
            __S.dragState = null;
            if (shouldEdit) {
                enterTextEdit(box);
                return;
            }
            commitGestureHistory(state);
            if (moved) {
                ensureCanvasFits();
                drawRulers();
                setStatus("موقعیت به‌روز شد.");
            }
        }

        return {
            beginDrag,
            beginResize,
            beginRotate,
            beginGroupResize,
            beginGroupRotate,
            onPointerMove,
            onPointerUp,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignInteraction = { create };
})();
