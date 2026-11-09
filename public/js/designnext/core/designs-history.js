/**
 * DesignHistory — moved verbatim from designs.js (designs-history.js).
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
            boxRotation,
            clearFontHoverPreview,
            createBoxElement,
            createSvgElement,
            drawRulers,
            ensureCanvasFits,
            exitTextEdit,
            hideMarquee,
            isSvgItem,
            layoutBoxElements,
            markDesignDirty,
            normalizeBoxStrokeModel,
            pruneHairlineStyles,
            renderList,
            setRotateGestureChrome,
            setSelection,
            setStatus,
            syncPanelFromSelected,
            updateStageCursorClass,
        } = editor;

        function isHistoryDomKey(key) {
            return (
                key === "el" ||
                key === "input" ||
                key === "preview" ||
                key === "handle" ||
                key === "rotateHandle" ||
                key === "liveSvg" ||
                key === "inner" ||
                key === "content" ||
                key === "selectionLayer"
            );
        }

        function cloneBoxData(box) {
            const data = {};
            Object.keys(box).forEach(function (key) {
                if (isHistoryDomKey(key) || key.charAt(0) === "_") {
                    return;
                }
                const value = box[key];
                if (value == null) {
                    data[key] = value;
                    return;
                }
                const t = typeof value;
                if (t === "function") {
                    return;
                }
                if (t === "object") {
                    if (typeof Node !== "undefined" && value instanceof Node) {
                        return;
                    }
                    try {
                        data[key] = JSON.parse(JSON.stringify(value));
                    } catch (e) {
                        // skip non-serializable
                    }
                    return;
                }
                data[key] = value;
            });
            // هندسه همیشه صریح کپی شود (عرض/ارتفاع/چرخش برای undo حیاتی‌اند)
            data.x = Number(box.x) || 0;
            data.y = Number(box.y) || 0;
            data.width = Number(box.width) || 0;
            data.height = Number(box.height) || 0;
            data.rotation = boxRotation(box);
            data.flipX = !!box.flipX;
            data.flipY = !!box.flipY;
            if (box.preserveAspectRatio != null) {
                data.preserveAspectRatio = String(box.preserveAspectRatio);
            }
            if (box.fontSize != null) {
                data.fontSize = Number(box.fontSize) || 0;
            }
            if (box.strokeWidth != null) {
                data.strokeWidth = Number(box.strokeWidth) || 0;
            }
            // مقیاس کشش متن باید در undo بماند؛ باکس‌های قدیمی بدون فیلد، مقیاس ۱
            if (box.kind !== "svg") {
                data.textScaleX = Number(box.textScaleX) || 1;
                data.textScaleY = Number(box.textScaleY) || 1;
                data.textBaseWidth = Number(box.textBaseWidth) || 0;
                data.textBaseHeight = Number(box.textBaseHeight) || 0;
            }
            data.visible = box.visible !== false;
            return data;
        }

        function captureDesignSnapshot() {
            // Never let a hover-previewed font leak into history.
            if (__S.fontHoverPreview) {
                clearFontHoverPreview();
            }
            return {
                boxes: __S.boxes.map(cloneBoxData),
                selectedIds: __S.selectedIds.slice(),
                selectionStyleOwnerId: __S.selectionStyleOwnerId,
                nextId: __S.nextId,
                canvasW: __S.canvasW,
                canvasH: __S.canvasH,
            };
        }

        function clearHistoryCoalesce() {
            __S.historyCoalesce = null;
        }

        function updateHistoryButtons() {
            if (__S.els.undoBtn) {
                __S.els.undoBtn.disabled = !__S.undoStack.length;
            }
            if (__S.els.redoBtn) {
                __S.els.redoBtn.disabled = !__S.redoStack.length;
            }
        }

        /** قبل از هر تغییر ماندگار در سند فراخوانی شود. coalesceKey جلوی ثبت تکراری در یک ژست را می‌گیرد. */
        function pushHistory(coalesceKey) {
            if (__S.historySuspended) {
                return;
            }
            // Every mutation (incl. coalesced typing / panel edits) passes here first.
            markDesignDirty();
            if (coalesceKey && __S.historyCoalesce === coalesceKey) {
                return;
            }
            __S.historyCoalesce = coalesceKey || null;
            __S.undoStack.push(captureDesignSnapshot());
            if (__S.undoStack.length > __S.HISTORY_LIMIT) {
                __S.undoStack.shift();
            }
            __S.redoStack.length = 0;
            updateHistoryButtons();
        }

        function rebuildBoxesFromSnapshot(snap) {
            __S.historySuspended = true;
            try {
                exitTextEdit();
                __S.boxes.forEach(function (box) {
                    if (box.el) {
                        box.el.remove();
                    }
                });
                __S.boxes.length = 0;
                pruneHairlineStyles();
                (snap.boxes || []).forEach(function (data) {
                    const box = JSON.parse(JSON.stringify(data));
                    // Legacy snapshots (no stroke model fields) keep round/round.
                    normalizeBoxStrokeModel(box, false);
                    __S.boxes.push(box);
                    if (isSvgItem(box)) {
                        createSvgElement(box);
                    } else {
                        createBoxElement(box);
                    }
                    applyBoxStyles(box);
                });
                let maxId = 0;
                __S.boxes.forEach(function (box) {
                    maxId = Math.max(maxId, Number(box.id) || 0);
                });
                __S.nextId = Math.max(Number(snap.nextId) || 1, maxId + 1);
                if (snap.canvasW && snap.canvasH) {
                    __S.canvasW = snap.canvasW;
                    __S.canvasH = snap.canvasH;
                }
                __S.worldOriginX = 0;
                __S.worldOriginY = 0;
                ensureCanvasFits();
                applyCanvasDomSize();
                layoutBoxElements();
                const ids = (snap.selectedIds || []).filter(function (id) {
                    return __S.boxes.some(function (box) {
                        return box.id === id;
                    });
                });
                setSelection(ids, { silent: true, styleOwnerId: snap.selectionStyleOwnerId });
                renderList();
                syncPanelFromSelected();
                drawRulers();
            } finally {
                __S.historySuspended = false;
                clearHistoryCoalesce();
            }
        }

        function cancelPointerGestures() {
            if (__S.dragState) {
                (__S.dragState.items || []).forEach(function (item) {
                    if (item.box && item.box.el) {
                        item.box.el.classList.remove("is-dragging");
                    }
                });
                __S.dragState = null;
            }
            if (__S.resizeState) {
                if (__S.resizeState.box && __S.resizeState.box.el) {
                    __S.resizeState.box.el.classList.remove("is-resizing");
                }
                document.body.style.cursor = "";
                __S.resizeState = null;
            }
            if (__S.rotateState) {
                (__S.rotateState.items || []).forEach(function (item) {
                    if (item.box && item.box.el) {
                        item.box.el.classList.remove("is-rotating");
                    }
                });
                __S.rotateState = null;
                setRotateGestureChrome(false);
            }
            if (__S.groupResizeState) {
                (__S.groupResizeState.items || []).forEach(function (item) {
                    if (item.box && item.box.el) {
                        item.box.el.classList.remove("is-resizing");
                    }
                });
                document.body.style.cursor = "";
                __S.groupResizeState = null;
            }
            if (__S.groupRotateState) {
                (__S.groupRotateState.items || []).forEach(function (item) {
                    if (item.box && item.box.el) {
                        item.box.el.classList.remove("is-rotating");
                    }
                });
                __S.groupRotateState = null;
                setRotateGestureChrome(false);
            }
            if (__S.marqueeState) {
                hideMarquee();
                __S.marqueeState = null;
            }
            if (__S.textCreateState) {
                hideMarquee();
                __S.textCreateState = null;
            }
            if (__S.panState) {
                __S.panState = null;
                updateStageCursorClass();
            }
        }

        /** اسنپ‌شات از قبلِ ژست را فقط اگر تغییر واقعی بود به پشتهٔ undo اضافه کن. */
        function commitGestureHistory(state) {
            if (!state || !state.changed || !state.beforeSnap) {
                return;
            }
            if (__S.historySuspended) {
                return;
            }
            markDesignDirty();
            __S.historyCoalesce = null;
            __S.undoStack.push(state.beforeSnap);
            if (__S.undoStack.length > __S.HISTORY_LIMIT) {
                __S.undoStack.shift();
            }
            __S.redoStack.length = 0;
            updateHistoryButtons();
        }

        function undoDesign() {
            if (!__S.undoStack.length) {
                setStatus("مرحلهٔ قبلی برای بازگشت نیست.");
                updateHistoryButtons();
                return;
            }
            cancelPointerGestures();
            clearHistoryCoalesce();
            __S.redoStack.push(captureDesignSnapshot());
            rebuildBoxesFromSnapshot(__S.undoStack.pop());
            markDesignDirty();
            updateHistoryButtons();
            setStatus("بازگشت انجام شد (Ctrl+Z).");
        }

        function redoDesign() {
            if (!__S.redoStack.length) {
                setStatus("مرحلهٔ بعدی برای بازگردانی نیست.");
                updateHistoryButtons();
                return;
            }
            cancelPointerGestures();
            clearHistoryCoalesce();
            __S.undoStack.push(captureDesignSnapshot());
            rebuildBoxesFromSnapshot(__S.redoStack.pop());
            markDesignDirty();
            updateHistoryButtons();
            setStatus("بازانجام شد (Ctrl+Y).");
        }

        return {
            isHistoryDomKey,
            cloneBoxData,
            captureDesignSnapshot,
            clearHistoryCoalesce,
            updateHistoryButtons,
            pushHistory,
            rebuildBoxesFromSnapshot,
            cancelPointerGestures,
            commitGestureHistory,
            undoDesign,
            redoDesign,
        };
    }

    window.DesignHistory = { create };
})();
