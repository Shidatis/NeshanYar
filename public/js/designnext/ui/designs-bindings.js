/**
 * DesignBindings — moved verbatim from designs.js (designs-bindings.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            addShapeItem,
            applyCanvasDomSize,
            applyFillColorToSelected,
            applyPageOrientation,
            applyPanelToSelected,
            applyStrokeColorToSelected,
            applyStrokeLineJoinToSelected,
            applyStrokeMiterLimitToSelected,
            beginDrag,
            beginMarquee,
            beginPan,
            beginTextCreate,
            breakApartSelected,
            canStartMarquee,
            canStartPan,
            clearDesign,
            clearMeasure,
            clearPointerReadout,
            clearSizePanelApplyTimer,
            commitStrokeMiterLimitInput,
            convertSelectedTextToCurves,
            deleteSelected,
            drawRulers,
            editingTextBoxFromTarget,
            fitPageToView,
            flipSelected,
            getZoomPivotClient,
            handleMeasureClick,
            handleMeasureMove,
            hideGuides,
            initFontPicker,
            initImportModeUi,
            isEmptyCanvasTarget,
            onAddSvgFileChange,
            onFontFileChange,
            onOpenSvgFileChange,
            onPointerMove,
            onPointerUp,
            onSizePanelCommit,
            onSizePanelInput,
            onUnitChange,
            redoDesign,
            renderPointerReadout,
            setMeasureMode,
            setPanMode,
            setStatus,
            setTool,
            syncSpectrumFromInput,
            trackPointer,
            undoDesign,
            updatePointerReadout,
            updateStageGrid,
            zoomBy,
        } = editor;

        // Fill + stroke spectra are owned by React (DesignColorPicker / @uiw/react-color).
        // Re-resolve color bridge nodes if els was cached before React mounted the paint panel.
        if (!__S.els.fill) {
            __S.els.fill = document.getElementById("designFillColor");
        }
        if (!__S.els.stroke) {
            __S.els.stroke = document.getElementById("designStrokeColor");
        }
        syncSpectrumFromInput("fill", __S.els.fill ? __S.els.fill.value : "#111827");
        syncSpectrumFromInput("stroke", __S.els.stroke ? __S.els.stroke.value : "#111827");

        // Font size is a <select>: "change" only, so one pick = one history step.
        __S.els.fontSize.addEventListener("change", applyPanelToSelected);
        ["input", "change"].forEach(function (evt) {
            __S.els.font.addEventListener(evt, applyPanelToSelected);
            if (__S.els.fill) {
                __S.els.fill.addEventListener(evt, applyFillColorToSelected);
            }
            if (__S.els.stroke) {
                __S.els.stroke.addEventListener(evt, applyStrokeColorToSelected);
            }
            // Range slider: live apply is fine (discrete step values).
            __S.els.strokeWidth.addEventListener(evt, applyPanelToSelected);
        });
        // Number field: commit on change only so typing decimals (e.g. 0.02 cm) is not
        // rewritten mid-input by setStrokeWidthControls(Number("0.") || 0).
        if (__S.els.strokeWidthValue) {
            __S.els.strokeWidthValue.addEventListener("change", applyPanelToSelected);
        }
        // W/H: apply on change (blur/Enter) and after 2s idle; never overwrite focused input during sync.
        [__S.els.boxWidth, __S.els.boxHeight].forEach(function (input) {
            if (!input) {
                return;
            }
            input.addEventListener("input", onSizePanelInput);
            input.addEventListener("change", onSizePanelCommit);
            input.addEventListener("blur", clearSizePanelApplyTimer);
        });

        initFontPicker();
        if (__S.els.fontFile) {
            __S.els.fontFile.addEventListener("change", onFontFileChange);
        }

        __S.els.addBtn.addEventListener("click", function () {
            setTool(__S.tool === "text" ? "select" : "text");
        });
        if (__S.els.selectBtn) {
            __S.els.selectBtn.addEventListener("click", function () {
                if (__S.measureMode) {
                    setMeasureMode(false);
                }
                if (__S.panMode) {
                    setPanMode(false);
                }
                setTool("select");
            });
        }
        document.querySelectorAll("[data-add-shape]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                addShapeItem(btn.getAttribute("data-add-shape"));
            });
        });
        if (__S.els.uploadSvgBtn && __S.els.svgFile) {
            __S.els.uploadSvgBtn.addEventListener("click", function () {
                __S.els.svgFile.click();
            });
            // UI = Open only (Corel File › Open). Import placement (onSvgFileChange / center / click)
            // stays in code but is not wired to any UI control.
            // SVG button = additive import (adds objects at original coords; no page/undo reset).
            // onOpenSvgFileChange (replace document) is kept in code, currently unwired.
            __S.els.svgFile.addEventListener("change", onAddSvgFileChange);
        }
        initImportModeUi();
        try {
            // Old builds stored "click" here; drop it so nothing can resurrect placement mode.
            window.localStorage.removeItem(__S.__designImportApi.__state.IMPORT_MODE_KEY);
        } catch (e) {
            // ignore
        }
        {
            // Open = clear page + open file (openSvgDocument). SVG button stays additive Import.
            const openBtn = document.getElementById("openSvgBtn");
            const openInput = document.getElementById("designOpenSvgFile");
            if (openBtn && openInput) {
                openBtn.addEventListener("click", function () {
                    openInput.click();
                });
                // onOpenSvgFileChange resets input.value in finally.
                openInput.addEventListener("change", onOpenSvgFileChange);
            }
        }
        document.querySelectorAll("[data-stroke-join]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                applyStrokeLineJoinToSelected(btn.getAttribute("data-stroke-join"));
            });
        });
        {
            const mlInput = document.getElementById("designStrokeMiterLimit");
            if (mlInput) {
                mlInput.addEventListener("input", applyStrokeMiterLimitToSelected);
                mlInput.addEventListener("change", commitStrokeMiterLimitInput);
                mlInput.addEventListener("blur", commitStrokeMiterLimitInput);
            }
        }
        __S.els.deleteBtn.addEventListener("click", deleteSelected);
        __S.els.clearBtn.addEventListener("click", clearDesign);
        if (__S.els.undoBtn) {
            __S.els.undoBtn.addEventListener("click", undoDesign);
        }
        if (__S.els.redoBtn) {
            __S.els.redoBtn.addEventListener("click", redoDesign);
        }
        __S.els.exportBtn.addEventListener("click", __S.exportSvg);
        if (__S.els.flipHorizontalBtn) {
            __S.els.flipHorizontalBtn.addEventListener("click", function () {
                flipSelected("horizontal");
            });
        }
        if (__S.els.flipVerticalBtn) {
            __S.els.flipVerticalBtn.addEventListener("click", function () {
                flipSelected("vertical");
            });
        }
        if (__S.els.convertBtn) {
            __S.els.convertBtn.addEventListener("click", convertSelectedTextToCurves);
        }
        if (__S.els.breakApartBtn) {
            __S.els.breakApartBtn.addEventListener("click", breakApartSelected);
        }
        if (__S.els.convertOutlineBtn) {
            __S.els.convertOutlineBtn.addEventListener("click", __S.convertOutlineToObject);
        }
        if (__S.els.weldBtn) {
            __S.els.weldBtn.addEventListener("click", __S.weldSelected);
        }

        if (__S.els.measureBtn) {
            __S.els.measureBtn.addEventListener("click", function () {
                setMeasureMode(!__S.measureMode);
            });
        }
        if (__S.els.panBtn) {
            __S.els.panBtn.addEventListener("click", function () {
                setPanMode(!__S.panMode);
            });
        }
        if (__S.els.clearMeasureBtn) {
            __S.els.clearMeasureBtn.addEventListener("click", function () {
                clearMeasure();
                setStatus("اندازه‌گیری پاک شد.");
            });
        }
        if (__S.els.unitSelect) {
            __S.els.unitSelect.addEventListener("change", onUnitChange);
        }
        if (__S.els.pagePortraitBtn) {
            __S.els.pagePortraitBtn.addEventListener("click", function () {
                applyPageOrientation("portrait");
            });
        }
        if (__S.els.pageLandscapeBtn) {
            __S.els.pageLandscapeBtn.addEventListener("click", function () {
                applyPageOrientation("landscape");
            });
        }

        function bindZoomButton(btn, deltaOrReset) {
            if (!btn) {
                return;
            }
            btn.addEventListener("click", function () {
                const pivot = getZoomPivotClient();
                if (deltaOrReset === "reset") {
                    fitPageToView();
                    return;
                }
                zoomBy(deltaOrReset, pivot.x, pivot.y);
            });
        }

        bindZoomButton(__S.els.zoomInBtn, __S.ZOOM_STEP);
        bindZoomButton(__S.els.zoomOutBtn, -__S.ZOOM_STEP);
        bindZoomButton(__S.els.zoomResetBtn, "reset");
        bindZoomButton(__S.els.zoomInFab, __S.ZOOM_STEP);
        bindZoomButton(__S.els.zoomOutFab, -__S.ZOOM_STEP);
        bindZoomButton(__S.els.zoomResetFab, "reset");

        __S.els.stage.addEventListener(
            "wheel",
            function (event) {
                event.preventDefault();
                trackPointer(event, true);
                const delta = event.deltaY < 0 ? __S.ZOOM_STEP : -__S.ZOOM_STEP;
                zoomBy(delta, event.clientX, event.clientY);
            },
            { passive: false }
        );

        // Hand (Pan) tool: capture phase so a left-drag never reaches boxes / group chrome
        // (no selection, marquee or object move). View-only pan via beginPan -> onPointerMove.
        __S.els.stage.addEventListener(
            "mousedown",
            function (event) {
                if (!__S.panMode || __S.measureMode || event.button !== 0) {
                    return;
                }
                trackPointer(event, true);
                beginPan(event);
            },
            true
        );

        __S.els.stage.addEventListener("mousedown", function (event) {
            trackPointer(event, true);
            if (event.button === 1) {
                event.preventDefault();
            }
            if (__S.measureMode) {
                if (event.target.closest && event.target.closest(".design-textbox-resize, .design-textbox-handle, .design-textbox-rotate")) {
                    return;
                }
                event.preventDefault();
                handleMeasureClick(event);
                return;
            }

            if (canStartPan(event)) {
                const editingText = event.button === 1 ? editingTextBoxFromTarget(event.target) : null;
                if (editingText) {
                    beginDrag(editingText, event, { fromHandle: true });
                    __S.panState = null;
                    return;
                }
                beginPan(event);
                return;
            }
            if (__S.tool === "text" && event.button === 0 && isEmptyCanvasTarget(event.target)) {
                beginTextCreate(event);
                return;
            }
            if (canStartMarquee(event)) {
                beginMarquee(event);
                return;
            }
        });

        // جلوگیری از منوی اسکرول وسط و auto-scroll مرورگر
        __S.els.stage.addEventListener(
            "auxclick",
            function (event) {
                if (event.button === 1) {
                    event.preventDefault();
                }
            },
            true
        );
        window.addEventListener(
            "mousedown",
            function (event) {
                if (event.button === 1 && __S.els.stage && __S.els.stage.contains(event.target)) {
                    event.preventDefault();
                }
            },
            true
        );
        __S.els.stage.addEventListener("contextmenu", function (event) {
            if (__S.panState) {
                event.preventDefault();
            }
        });

        __S.els.stage.addEventListener("mousemove", function (event) {
            trackPointer(event, true);
            handleMeasureMove(event);
        });

        __S.els.stage.addEventListener("mouseenter", function (event) {
            trackPointer(event, true);
        });

        __S.els.stage.addEventListener("mouseleave", function () {
            trackPointer({ clientX: __S.lastPointer.x, clientY: __S.lastPointer.y }, false);
            if (__S.measureMode) {
                hideGuides();
            }
        });

        __S.els.stage.addEventListener("scroll", function () {
            // Pan is transform-based; ignore native scroll (stage overflow:hidden).
            updateStageGrid();
            drawRulers();
            renderPointerReadout();
        });
        document.addEventListener("mousemove", updatePointerReadout);
        document.documentElement.addEventListener("mouseleave", function (event) {
            if (!event.relatedTarget) {
                clearPointerReadout();
            }
        });
        window.addEventListener("resize", function () {
            applyCanvasDomSize();
            drawRulers();
        });

        window.addEventListener("mousemove", onPointerMove);
        window.addEventListener("mouseup", onPointerUp);

        return {
            bindZoomButton,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignBindings = { create };
})();
