/**
 * DesignKeyboard — moved verbatim from designs.js (designs-keyboard.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            applyZoom,
            clearMeasure,
            copySelected,
            deleteSelected,
            exitTextEdit,
            getSelected,
            getZoomPivotClient,
            isDesignTextEditing,
            isPanelFieldFocused,
            pasteClipboard,
            redoDesign,
            setMeasureMode,
            setPanMode,
            setSelection,
            setStatus,
            setTool,
            undoDesign,
            updateMeasureVisual,
            updateStageCursorClass,
            zoomBy,
        } = editor;

        const TEXT_ENTRY_INPUT_TYPES = {
            "": true, text: true, number: true, search: true, email: true, url: true,
            tel: true, password: true, date: true, time: true, "datetime-local": true, month: true, week: true,
        };

        /** True only when focus is in a field where Delete/Backspace edits text. */
        function isTextEntryFocused() {
            const active = document.activeElement;
            if (!active || active === document.body) {
                return false;
            }
            if (active.isContentEditable) {
                return true;
            }
            const tag = active.tagName || "";
            if (tag === "TEXTAREA") {
                // Text box editor: blocks only while that box is really being edited.
                if (active.classList && active.classList.contains("design-textbox-input")) {
                    return isDesignTextEditing();
                }
                return !active.readOnly && !active.disabled;
            }
            if (tag === "INPUT") {
                const type = String(active.getAttribute("type") || "").toLowerCase();
                return !!TEXT_ENTRY_INPUT_TYPES[type] && !active.readOnly && !active.disabled;
            }
            return false;
        }

        window.addEventListener("keydown", function (event) {
            if (event.code === "Space" && !event.repeat) {
                const tag = (document.activeElement && document.activeElement.tagName) || "";
                if (tag !== "TEXTAREA" && tag !== "INPUT" && tag !== "SELECT") {
                    event.preventDefault();
                    __S.spaceHeld = true;
                    updateStageCursorClass();
                }
            }
            if ((event.ctrlKey || event.metaKey) && (event.key === "z" || event.key === "Z")) {
                const active = document.activeElement;
                const tag = (active && active.tagName) || "";
                const isBoxText =
                    active &&
                    active.classList &&
                    active.classList.contains("design-textbox-input");
                // هنگام ویرایش متن، undo مرورگر برای خود متن بماند
                if (isBoxText || (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA")) {
                    return;
                }
                event.preventDefault();
                if (event.shiftKey) {
                    redoDesign();
                } else {
                    undoDesign();
                }
                return;
            }
            if ((event.ctrlKey || event.metaKey) && (event.key === "y" || event.key === "Y")) {
                const active = document.activeElement;
                const tag = (active && active.tagName) || "";
                const isBoxText =
                    active &&
                    active.classList &&
                    active.classList.contains("design-textbox-input");
                if (isBoxText || (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA")) {
                    return;
                }
                event.preventDefault();
                redoDesign();
                return;
            }
            if ((event.ctrlKey || event.metaKey) && (event.key === "=" || event.key === "+" || event.key === "-" || event.key === "0")) {
                const tag = (document.activeElement && document.activeElement.tagName) || "";
                if (tag === "TEXTAREA" || tag === "INPUT" || tag === "SELECT") {
                    return;
                }
                const pivot = getZoomPivotClient();
                if (event.key === "0") {
                    event.preventDefault();
                    applyZoom(1, pivot.x, pivot.y);
                    return;
                }
                if (event.key === "-") {
                    event.preventDefault();
                    zoomBy(-__S.ZOOM_STEP, pivot.x, pivot.y);
                    return;
                }
                event.preventDefault();
                zoomBy(__S.ZOOM_STEP, pivot.x, pivot.y);
                return;
            }
            if ((event.ctrlKey || event.metaKey) && (event.key === "a" || event.key === "A" || event.code === "KeyA")) {
                const tag = (document.activeElement && document.activeElement.tagName) || "";
                if (tag !== "TEXTAREA" && tag !== "INPUT" && tag !== "SELECT") {
                    event.preventDefault();
                    setSelection(__S.boxes.map((box) => box.id), { styleOwner: "first" });
                    return;
                }
            }
            if ((event.ctrlKey || event.metaKey) && (event.key === "c" || event.key === "C" || event.code === "KeyC")) {
                if (copySelected()) {
                    event.preventDefault();
                }
                return;
            }
            if ((event.ctrlKey || event.metaKey) && (event.key === "v" || event.key === "V" || event.code === "KeyV")) {
                if (pasteClipboard()) {
                    event.preventDefault();
                }
                return;
            }
            if (event.key === "Escape") {
                if (__S.editingId) {
                    exitTextEdit();
                    setStatus("ویرایش متن تمام شد. برای جابه‌جایی شکل را بکشید.");
                    return;
                }
                if (__S.selectedIds.length) {
                    setSelection([]);
                    return;
                }
                if (__S.panMode) {
                    setPanMode(false);
                    return;
                }
                if (__S.measureMode) {
                    if (__S.measurePoint) {
                        __S.measurePoint = null;
                        if (__S.measureResult) {
                            updateMeasureVisual(__S.measureResult.a, __S.measureResult.b, false);
                        } else {
                            clearMeasure();
                        }
                        setStatus("انتخاب نقطه لغو شد.");
                        return;
                    }
                    setMeasureMode(false);
                    return;
                }
                if (__S.tool === "text") {
                    setTool("select");
                    return;
                }
            }
            if (
                (event.key === "Delete" || event.key === "Backspace") &&
                !event.isComposing &&
                (__S.selectedIds.length || getSelected()) &&
                !isTextEntryFocused()
            ) {
                // Only a real text-entry field blocks Delete/Backspace. Buttons, <select>, range/color
                // inputs keep focus after use and must not swallow the key; a stale editingId (text
                // box no longer focused) must not either. deleteSelected = one undo step.
                event.preventDefault();
                deleteSelected();
            }
        });

        window.addEventListener("keyup", function (event) {
            if (event.code === "Space") {
                __S.spaceHeld = false;
                updateStageCursorClass();
            }
        });

        return {

            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignKeyboard = { create };
})();
