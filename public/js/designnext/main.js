(function () {
    "use strict";

    const els = {
        canvas: document.getElementById("designCanvas"),
        canvasScaler: document.getElementById("designCanvasScaler"),
        stage: document.getElementById("designStage"),
        board: document.getElementById("designBoard"),
        measureLayer: document.getElementById("designMeasureLayer"),
        measureLine: document.getElementById("measureLine"),
        measurePointA: document.getElementById("measurePointA"),
        measurePointB: document.getElementById("measurePointB"),
        measureLabel: document.getElementById("measureLabel"),
        measureLabelBg: document.getElementById("measureLabelBg"),
        measureInfo: document.getElementById("designMeasureInfo"),
        guideX: document.getElementById("designGuideX"),
        guideY: document.getElementById("designGuideY"),
        measureBtn: document.getElementById("measureToolBtn"),
        clearMeasureBtn: document.getElementById("clearMeasureBtn"),
        panBtn: document.getElementById("panToolBtn"),
        unitSelect: document.getElementById("designUnitSelect"),
        pagePortraitBtn: document.getElementById("pagePortraitBtn"),
        pageLandscapeBtn: document.getElementById("pageLandscapeBtn"),
        paper: document.getElementById("designPaper"),
        zoomInBtn: document.getElementById("zoomInBtn"),
        zoomOutBtn: document.getElementById("zoomOutBtn"),
        zoomResetBtn: document.getElementById("zoomResetBtn"),
        zoomLevelLabel: document.getElementById("zoomLevelLabel"),
        zoomInFab: document.getElementById("zoomInFab"),
        zoomOutFab: document.getElementById("zoomOutFab"),
        zoomResetFab: document.getElementById("zoomResetFab"),
        boxList: document.getElementById("designBoxList"),
        controls: document.getElementById("designControls"),
        selectionHint: document.getElementById("selectionHint"),
        font: document.getElementById("designFontSelect"),
        fontPicker: document.getElementById("designFontPicker"),
        fontPickerBtn: document.getElementById("designFontPickerBtn"),
        fontPickerBtnName: document.getElementById("designFontPickerBtnName"),
        fontPickerBtnFormat: document.getElementById("designFontPickerBtnFormat"),
        fontPickerPanel: document.getElementById("designFontPickerPanel"),
        fontPickerSearch: document.getElementById("designFontPickerSearch"),
        fontPickerList: document.getElementById("designFontPickerList"),
        fontFile: document.getElementById("designFontFile"),
        fontSize: document.getElementById("designFontSizeInput"),
        letterSpacing: document.getElementById("designLetterSpacingInput"),
        letterSpacingValue: document.getElementById("designLetterSpacingValue"),
        fill: document.getElementById("designFillColor"),
        fillSpectrum: document.getElementById("designFillSpectrum"),
        stroke: document.getElementById("designStrokeColor"),
        strokeSpectrum: document.getElementById("designStrokeSpectrum"),
        strokeWidth: document.getElementById("designStrokeWidthInput"),
        strokeWidthValue: document.getElementById("designStrokeWidthValue"),
        boxWidth: document.getElementById("designBoxWidth"),
        boxHeight: document.getElementById("designBoxHeight"),
        sizeControls: document.getElementById("designSizeControls"),
        flipHorizontalBtn: document.getElementById("flipHorizontalBtn"),
        flipVerticalBtn: document.getElementById("flipVerticalBtn"),
        convertBtn: document.getElementById("convertToCurvesBtn"),
        breakApartBtn: document.getElementById("breakApartBtn"),
        convertOutlineBtn: document.getElementById("convertOutlineBtn"),
        weldBtn: document.getElementById("weldShapesBtn"),
        fileName: document.getElementById("designFileName"),
        status: document.getElementById("designStatus"),
        pointerCoords: document.getElementById("designPointerCoords"),
        addBtn: document.getElementById("addTextBoxBtn"),
        selectBtn: document.getElementById("selectToolBtn"),
        uploadSvgBtn: document.getElementById("uploadSvgBtn"),
        svgFile: document.getElementById("designSvgFile"),
        deleteBtn: document.getElementById("deleteTextBoxBtn"),
        undoBtn: document.getElementById("undoDesignBtn"),
        redoBtn: document.getElementById("redoDesignBtn"),
        exportBtn: document.getElementById("exportSvgBtn"),
        clearBtn: document.getElementById("clearDesignBtn"),
    };

    if (!els.canvas || !els.addBtn) {
        return;
    }

    const marqueeEl = document.createElement("div");
    marqueeEl.className = "design-marquee d-none";
    marqueeEl.setAttribute("aria-hidden", "true");
    els.canvas.appendChild(marqueeEl);
    els.marquee = marqueeEl;

    const groupChromeEl = document.createElement("div");
    groupChromeEl.className = "design-group-chrome d-none";
    groupChromeEl.setAttribute("aria-hidden", "true");
    const groupMoveHandle = document.createElement("div");
    groupMoveHandle.className = "design-textbox-handle";
    groupMoveHandle.title = "جابه‌جایی گروه";
    groupChromeEl.appendChild(groupMoveHandle);
    ["nw", "n", "ne", "e", "se", "s", "sw", "w"].forEach(function (dir) {
        const handle = document.createElement("div");
        handle.className = "design-textbox-resize design-textbox-resize-" + dir;
        handle.dataset.resize = dir;
        const isSideHandle = dir === "n" || dir === "s" || dir === "e" || dir === "w";
        handle.title = isSideHandle
            ? "کشش عرض/ارتفاع گروه (فقط انتخاب بدون چرخش)"
            : "تغییر اندازه آزاد گروه (عرض و ارتفاع مستقل)";
        groupChromeEl.appendChild(handle);
    });
    const groupRotateHandle = document.createElement("div");
    groupRotateHandle.className = "design-textbox-rotate";
    groupRotateHandle.title = "چرخش گروه — Shift برای گام ۱۵ درجه";
    groupRotateHandle.innerHTML = '<i class="bi bi-arrow-clockwise" aria-hidden="true"></i>';
    groupChromeEl.appendChild(groupRotateHandle);
    els.canvas.appendChild(groupChromeEl);
    els.groupChrome = groupChromeEl;
    els.groupChromeMove = groupMoveHandle;
    els.groupChromeRotate = groupRotateHandle;

    groupMoveHandle.addEventListener("mousedown", function (event) {
        if (event.button !== 0) {
            return;
        }
        const primary = getSelected() || getSelectedBoxes()[0];
        if (!primary) {
            return;
        }
        beginDrag(primary, event, { fromHandle: true });
    });
    groupChromeEl.querySelectorAll(".design-textbox-resize").forEach(function (handle) {
        handle.addEventListener("mousedown", function (event) {
            if (event.button !== 0) {
                return;
            }
            beginGroupResize(handle.dataset.resize, event);
        });
    });
    groupRotateHandle.addEventListener("mousedown", function (event) {
        if (event.button !== 0) {
            return;
        }
        beginGroupRotate(event);
    });

    const customFonts = new Map();
    const boxes = [];
    let selectedId = null;
    let selectedIds = [];
    let selectionStyleOwnerId = null;
    let editingId = null;
    let nextId = 1;
    let suppressPanelSync = false;
    /** Font-picker hover preview: { family, saved: [{ box, fields }] } or null. Visual only, never in history. */
    let fontHoverPreview = null;
    let fontHoverTimer = 0;
    let fontHoverFamily = "";
    let sizePanelApplyTimer = null;
    let dragState = null;
    let resizeState = null;
    let rotateState = null;
    let groupResizeState = null;
    let groupRotateState = null;
    let panState = null;
    let marqueeState = null;
    /** Pending text-tool click/drag create (artistic click vs paragraph frame). */
    let textCreateState = null;
    let measureMode = false;
    let panMode = false;
    /** @type {"select"|"text"} Corel-like tool; text = click artistic / drag paragraph frame */
    let tool = "select";
    let spaceHeld = false;
    let measurePoint = null;
    let measureResult = null;
    let zoom = 1;
    // Bumped on every USER zoom/pan (wheel, drag-pan, zoom buttons/keys, fit-page button).
    // Programmatic fits never bump it.
    let viewRevision = 0;
    // Camera offset of World relative to Viewport (screen px). Corel-style pan.
    let panX = 0;
    let panY = 0;
    let lastPointer = { x: null, y: null, overStage: false };
    let pointerReadoutClient = null;
    const HISTORY_LIMIT = 50;
    const undoStack = [];
    const redoStack = [];
    let historySuspended = false;
    /** Unsaved changes since startup / last successful Open / last successful Export. */
    let designDirty = false;
    function markDesignDirty() {
        designDirty = true;
    }
    let historyCoalesce = null;
    /** کپی داخلی طراحی (Ctrl+C / Ctrl+V) — مستقل از کلیپ‌بورد سیستم */
    let designClipboard = [];
    let pasteGeneration = 0;
    const PASTE_NUDGE = 24;
    const MIN_BOX_WIDTH = 48;
    const MIN_BOX_HEIGHT = 36;
    const MIN_FONT_SIZE = 6;
    const MAX_FONT_SIZE = 200;
    /** Font size dropdown (labels "N pt"); value is stored 1:1 in box.fontSize (CSS px). Mirror of DesignPage.tsx. */
    const FONT_SIZE_OPTIONS = [6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 28, 32, 36, 40, 48, 60, 72, 96, 120, 144, 160, 180, 200];
    /** Click artistic text size (not panel / not zoom). */
    const ARTISTIC_CLICK_FONT_SIZE = 24;
    /** Drag-created paragraph frame size. */
    const PARAGRAPH_DRAG_FONT_SIZE = 12;
    const TEXT_CREATE_DRAG_THRESHOLD = 4;
    // Slider max baseline in mm; converted to current unit in setStrokeWidthControls.
    const STROKE_SLIDER_MIN_MAX = 20;
    const DEFAULT_STROKE_MM = 0.2;
    // فاصلهٔ امن اطراف محتوا داخل میزبان DOM (نه مدل اصلیِ بزرگ‌شدن بوم)
    const CANVAS_GROW_PAD = 400;
    const spectrumControllers = { fill: null, stroke: null };
    // Low enough to fit PAGE_MAX_MM (100 m ≈ 377953 px) in ~200 px of stage.
    const ZOOM_MIN = 0.0005;
    const ZOOM_MAX = 4;
    const ZOOM_STEP = 0.1;
    // استاندارد CSS: 96px = 1in
    const CSS_PPI = 96;
    const PX_PER_METER = CSS_PPI / 0.0254;
    // سقف اندازهٔ یک شکل (نه اندازهٔ فضای کاری بی‌نهایت)
    const MAX_CANVAS_M = 10;
    const MAX_CANVAS_PX = Math.round(MAX_CANVAS_M * PX_PER_METER);
    const MIN_CANVAS_W = 1200;
    const MIN_CANVAS_H = 800;
    // مدل Figma/Corel: مبدأ سند ثابت (0,0)؛ نما روی صفحهٔ بی‌کران pan می‌شود
    const VIEW_PAN_PAD = 480;
    const VIEW_PAN_EDGE = 96;
    // A4: 210×297mm — ورق به‌صورت artboard شناور در فضای بی‌نهایت
    const A4_MM_W = 210;
    const A4_MM_H = 297;
    const MM_TO_PX = CSS_PPI / 25.4;
    let pageOrientation = "portrait";
    let paperW = Math.round(A4_MM_W * MM_TO_PX);
    let paperH = Math.round(A4_MM_H * MM_TO_PX);
    /** Custom page from Open SVG (exact mm, no rounding); null = A4 via pageOrientation. */
    let pageSizeMm = null;
    // میزبان DOM برای اشیاء در ربع مثبت نسبت به مبدأ ثابت؛ منفی‌ها با pad چپ/بالا پوشش داده می‌شوند
    let canvasW = paperW;
    let canvasH = paperH;
    let viewPadX = VIEW_PAN_PAD; // چپ (alias)
    let viewPadY = VIEW_PAN_PAD; // بالا (alias)
    let viewPadR = VIEW_PAN_PAD;
    let viewPadB = VIEW_PAN_PAD;
    // outset محتوا در مختصات جهان وقتی اشیاء به چپ/بالای مبدأ می‌روند (px جهان)
    let contentOutsetL = 0;
    let contentOutsetT = 0;
    // پد اضافه برای pan بی‌نهایت (بدون جابه‌جایی مبدأ سند)
    let panExtraL = 0;
    let panExtraT = 0;
    let panExtraR = 0;
    let panExtraB = 0;
    let panRoomGuard = false;
    // مبدأ سند همیشه (0,0) — ثابت مثل Figma/Corel؛ جابه‌جا نمی‌شود
    let worldOriginX = 0;
    let worldOriginY = 0;
    const UNIT_DEFS = {
        px: { id: "px", label: "px", pxPerUnit: 1, minor: 10, mid: 50, major: 100, decimals: 0 },
        mm: { id: "mm", label: "mm", pxPerUnit: CSS_PPI / 25.4, minor: 1, mid: 5, major: 10, decimals: 1 },
        cm: { id: "cm", label: "cm", pxPerUnit: CSS_PPI / 2.54, minor: 0.5, mid: 1, major: 5, decimals: 2 },
        m: { id: "m", label: "m", pxPerUnit: CSS_PPI / 0.0254, minor: 0.01, mid: 0.05, major: 0.1, decimals: 3 },
        in: { id: "in", label: "in", pxPerUnit: CSS_PPI, minor: 0.125, mid: 0.25, major: 1, decimals: 2 },
    };

    // Keep weld state connected to this editor instance (including undo/redo).
    const { updateWeldButton, weldSelected, weldExplodedParts, updateConvertOutlineButton, convertOutlineToObject } = window.DesignWeld.create({
        boxes,
        geometry: window.DesignGeometry,
        allocateId: () => nextId++,
        getSelectedBoxes,
        getSelectionStyleOwner,
        isSvgItem,
        refreshSvgPaint,
        listSvgShapeElements,
        effectiveFillRule,
        boundsFromPathData,
        boxRotation,
        extractCssColor,
        outsideStrokeWidth,
        isPaintNone,
        normalizeFillHex,
        pushHistory,
        applySvgStyles,
        renderList,
        setStatus,
        createSvgElement,
        ensureCanvasFits,
        selectBox,
        setSelection,
        toFaDigits,
        weldButton: els.weldBtn,
        convertOutlineButton: els.convertOutlineBtn,
        canvasGrowPad: CANVAS_GROW_PAD,
        defaultStrokeWidthPx,
        getSvgRenderMapping,
    });

    // SVG Export lives in designs-export.js (same bridge pattern as DesignWeld).
    // Function deps are hoisted declarations; mutable page state is read live via getters.
    const {
        restoreTpBoxes,
        textBoxContentInset,
        buildExportSvg,
        exportSvg,
    } = window.DesignExport.create({
        A4_MM_H,
        A4_MM_W,
        CSS_PPI,
        boxRotation,
        boxes,
        clearOutsideStrokeLayer,
        cssColorToHex,
        effectiveFillRule,
        els,
        escapeXml,
        extractCssColor,
        getCorelStyleRegistry,
        getUnitConfig,
        hasMultiFill,
        isBoxSelected,
        isLayerVisible,
        isPaintNone,
        isSvgItem,
        listSvgShapeElements,
        measureTextBox,
        mountSvgInto,
        normalizeFillHex,
        pxToCorelUnits,
        sanitizeFileName,
        setStatus,
        stripInvisibleFrameRects,
        svgUserStrokeToCanvasPx,
        textBoxToPaths,
        transformTextPathsToVisualGeometry,
        uniquifyBoxSvgIds,
        getPageState: () => ({ paperW, paperH, pageOrientation, pageSizeMm }),
        markDocumentClean: () => {
            designDirty = false;
        },
    });

    function getUnitConfig() {
        const key = (els.unitSelect && els.unitSelect.value) || "mm";
        return UNIT_DEFS[key] || UNIT_DEFS.px;
    }

    if (window.DesignVector && typeof DesignVector.onFontReady === "function") {
        DesignVector.onFontReady(function (familyName) {
            const fontId = typeof DesignVector.describeFont === "function" ? DesignVector.describeFont(familyName) : null;
            boxes.forEach(function (box) {
                if (!box || isSvgItem(box) || box.fontFamily !== familyName) {
                    return;
                }
                if (fontId && fontId.postScriptName) {
                    box.fontPostScriptName = fontId.postScriptName;
                }
                if (fontId && fontId.subfamily) {
                    box.fontSubfamily = fontId.subfamily;
                }
                fitBoxToText(box);
                renderTextColorPreview(box);
                syncBoxChromeSize(box);
            });
        });
    }

    function setStatus(message) {
        if (els.status) {
            els.status.textContent = message || "";
        }
    }

    // DesignHistory: moved to designs-history.js (window.DesignHistory.create bridge). Hoisted wrappers keep names/identity.
    // Shared live state for every DesignX.create bridge (getters/setters over the editor-local bindings).
    const __S = {
        get A4_MM_H() { return A4_MM_H; },
        get A4_MM_W() { return A4_MM_W; },
        get ARTISTIC_CLICK_FONT_SIZE() { return ARTISTIC_CLICK_FONT_SIZE; },
        get CANVAS_GROW_PAD() { return CANVAS_GROW_PAD; },
        get CSS_PPI() { return CSS_PPI; },
        get DEFAULT_STROKE_MM() { return DEFAULT_STROKE_MM; },
        get DN_IDX_ATTR() { return __designSvgScopeApi.__state.DN_IDX_ATTR; },
        get FONT_SIZE_OPTIONS() { return FONT_SIZE_OPTIONS; },
        get HISTORY_LIMIT() { return HISTORY_LIMIT; },
        get MAX_CANVAS_PX() { return MAX_CANVAS_PX; },
        get MAX_FONT_SIZE() { return MAX_FONT_SIZE; },
        get MIN_BOX_HEIGHT() { return MIN_BOX_HEIGHT; },
        get MIN_BOX_WIDTH() { return MIN_BOX_WIDTH; },
        get MIN_FONT_SIZE() { return MIN_FONT_SIZE; },
        get MM_TO_PX() { return MM_TO_PX; },
        get PARAGRAPH_DRAG_FONT_SIZE() { return PARAGRAPH_DRAG_FONT_SIZE; },
        get PASTE_NUDGE() { return PASTE_NUDGE; },
        get STROKE_SLIDER_MIN_MAX() { return STROKE_SLIDER_MIN_MAX; },
        get TEXT_CREATE_DRAG_THRESHOLD() { return TEXT_CREATE_DRAG_THRESHOLD; },
        get UNIT_DEFS() { return UNIT_DEFS; },
        get ZOOM_MAX() { return ZOOM_MAX; },
        get ZOOM_MIN() { return ZOOM_MIN; },
        get ZOOM_STEP() { return ZOOM_STEP; },
        get __designImportApi() { return __designImportApi; },
        set __designImportApi(v) { __designImportApi = v; },
        get baseCanvasH() { return __designViewApi.__state.baseCanvasH; },
        set baseCanvasH(v) { __designViewApi.__state.baseCanvasH = v; },
        get baseCanvasW() { return __designViewApi.__state.baseCanvasW; },
        set baseCanvasW(v) { __designViewApi.__state.baseCanvasW = v; },
        get boxes() { return boxes; },
        get canvasH() { return canvasH; },
        set canvasH(v) { canvasH = v; },
        get canvasW() { return canvasW; },
        set canvasW(v) { canvasW = v; },
        get contentOutsetL() { return contentOutsetL; },
        set contentOutsetL(v) { contentOutsetL = v; },
        get contentOutsetT() { return contentOutsetT; },
        set contentOutsetT(v) { contentOutsetT = v; },
        get convertOutlineToObject() { return convertOutlineToObject; },
        get customFonts() { return customFonts; },
        get designClipboard() { return designClipboard; },
        set designClipboard(v) { designClipboard = v; },
        get designDirty() { return designDirty; },
        set designDirty(v) { designDirty = v; },
        get dragState() { return dragState; },
        set dragState(v) { dragState = v; },
        get editingId() { return editingId; },
        set editingId(v) { editingId = v; },
        get els() { return els; },
        get exportSvg() { return exportSvg; },
        get fontHoverFamily() { return fontHoverFamily; },
        set fontHoverFamily(v) { fontHoverFamily = v; },
        get fontHoverPreview() { return fontHoverPreview; },
        set fontHoverPreview(v) { fontHoverPreview = v; },
        get fontHoverTimer() { return fontHoverTimer; },
        set fontHoverTimer(v) { fontHoverTimer = v; },
        get groupResizeState() { return groupResizeState; },
        set groupResizeState(v) { groupResizeState = v; },
        get groupRotateState() { return groupRotateState; },
        set groupRotateState(v) { groupRotateState = v; },
        get historyCoalesce() { return historyCoalesce; },
        set historyCoalesce(v) { historyCoalesce = v; },
        get historySuspended() { return historySuspended; },
        set historySuspended(v) { historySuspended = v; },
        get lastPointer() { return lastPointer; },
        set lastPointer(v) { lastPointer = v; },
        get marqueeState() { return marqueeState; },
        set marqueeState(v) { marqueeState = v; },
        get measureMode() { return measureMode; },
        set measureMode(v) { measureMode = v; },
        get measurePoint() { return measurePoint; },
        set measurePoint(v) { measurePoint = v; },
        get measureResult() { return measureResult; },
        set measureResult(v) { measureResult = v; },
        get nextId() { return nextId; },
        set nextId(v) { nextId = v; },
        get pageOrientation() { return pageOrientation; },
        set pageOrientation(v) { pageOrientation = v; },
        get pageSizeMm() { return pageSizeMm; },
        set pageSizeMm(v) { pageSizeMm = v; },
        get pageSizedByContent() { return __designViewApi.__state.pageSizedByContent; },
        set pageSizedByContent(v) { __designViewApi.__state.pageSizedByContent = v; },
        get panExtraB() { return panExtraB; },
        set panExtraB(v) { panExtraB = v; },
        get panExtraL() { return panExtraL; },
        set panExtraL(v) { panExtraL = v; },
        get panExtraR() { return panExtraR; },
        set panExtraR(v) { panExtraR = v; },
        get panExtraT() { return panExtraT; },
        set panExtraT(v) { panExtraT = v; },
        get panMode() { return panMode; },
        set panMode(v) { panMode = v; },
        get panState() { return panState; },
        set panState(v) { panState = v; },
        get panX() { return panX; },
        set panX(v) { panX = v; },
        get panY() { return panY; },
        set panY(v) { panY = v; },
        get paperH() { return paperH; },
        set paperH(v) { paperH = v; },
        get paperW() { return paperW; },
        set paperW(v) { paperW = v; },
        get pasteGeneration() { return pasteGeneration; },
        set pasteGeneration(v) { pasteGeneration = v; },
        get pointerReadoutClient() { return pointerReadoutClient; },
        set pointerReadoutClient(v) { pointerReadoutClient = v; },
        get redoStack() { return redoStack; },
        get resizeState() { return resizeState; },
        set resizeState(v) { resizeState = v; },
        get restoreTpBoxes() { return restoreTpBoxes; },
        get rotateState() { return rotateState; },
        set rotateState(v) { rotateState = v; },
        get selectedId() { return selectedId; },
        set selectedId(v) { selectedId = v; },
        get selectedIds() { return selectedIds; },
        set selectedIds(v) { selectedIds = v; },
        get selectionStyleOwnerId() { return selectionStyleOwnerId; },
        set selectionStyleOwnerId(v) { selectionStyleOwnerId = v; },
        get sizePanelApplyTimer() { return sizePanelApplyTimer; },
        set sizePanelApplyTimer(v) { sizePanelApplyTimer = v; },
        get spaceHeld() { return spaceHeld; },
        set spaceHeld(v) { spaceHeld = v; },
        get spectrumControllers() { return spectrumControllers; },
        get suppressPanelSync() { return suppressPanelSync; },
        set suppressPanelSync(v) { suppressPanelSync = v; },
        get textBoxContentInset() { return textBoxContentInset; },
        get textCreateState() { return textCreateState; },
        set textCreateState(v) { textCreateState = v; },
        get tool() { return tool; },
        set tool(v) { tool = v; },
        get undoStack() { return undoStack; },
        get updateConvertOutlineButton() { return updateConvertOutlineButton; },
        get updateWeldButton() { return updateWeldButton; },
        get viewPadB() { return viewPadB; },
        set viewPadB(v) { viewPadB = v; },
        get viewPadR() { return viewPadR; },
        set viewPadR(v) { viewPadR = v; },
        get viewPadX() { return viewPadX; },
        set viewPadX(v) { viewPadX = v; },
        get viewPadY() { return viewPadY; },
        set viewPadY(v) { viewPadY = v; },
        get viewRevision() { return viewRevision; },
        set viewRevision(v) { viewRevision = v; },
        get weldSelected() { return weldSelected; },
        get worldOriginX() { return worldOriginX; },
        set worldOriginX(v) { worldOriginX = v; },
        get worldOriginY() { return worldOriginY; },
        set worldOriginY(v) { worldOriginY = v; },
        get zoom() { return zoom; },
        set zoom(v) { zoom = v; },
    };

    var __designHistoryApi = window.DesignHistory.create({
        state: __S, applyBoxStyles, applyCanvasDomSize, boxRotation, clearFontHoverPreview, createBoxElement,
        createSvgElement, drawRulers, ensureCanvasFits, exitTextEdit, hideMarquee, isSvgItem,
        layoutBoxElements, markDesignDirty, normalizeBoxStrokeModel, pruneHairlineStyles, renderList,
        setRotateGestureChrome, setSelection, setStatus, syncPanelFromSelected, updateStageCursorClass,
    });

    function cancelPointerGestures() { return __designHistoryApi.cancelPointerGestures.apply(this, arguments); }
    function captureDesignSnapshot() { return __designHistoryApi.captureDesignSnapshot.apply(this, arguments); }
    function clearHistoryCoalesce() { return __designHistoryApi.clearHistoryCoalesce.apply(this, arguments); }
    function cloneBoxData() { return __designHistoryApi.cloneBoxData.apply(this, arguments); }
    function commitGestureHistory() { return __designHistoryApi.commitGestureHistory.apply(this, arguments); }
    function pushHistory() { return __designHistoryApi.pushHistory.apply(this, arguments); }
    function rebuildBoxesFromSnapshot() { return __designHistoryApi.rebuildBoxesFromSnapshot.apply(this, arguments); }
    function redoDesign() { return __designHistoryApi.redoDesign.apply(this, arguments); }
    function undoDesign() { return __designHistoryApi.undoDesign.apply(this, arguments); }
    function updateHistoryButtons() { return __designHistoryApi.updateHistoryButtons.apply(this, arguments); }
    // DesignView: moved to designs-view.js (window.DesignView.create bridge). Hoisted wrappers keep names/identity.
    var __designViewApi = window.DesignView.create({
        state: __S, getBoxWorldAABB, getSelectedBoxes, getUnitConfig, markDesignDirty,
        scheduleHairlineZoomRefresh, setStatus, syncAllBoxChrome, syncGroupChrome, refreshGuides,
    });

    function applyCanvasDomSize() { return __designViewApi.applyCanvasDomSize.apply(this, arguments); }
    function applyPageOrientation() { return __designViewApi.applyPageOrientation.apply(this, arguments); }
    function applyViewTransform() { return __designViewApi.applyViewTransform.apply(this, arguments); }
    function applyZoom() { return __designViewApi.applyZoom.apply(this, arguments); }
    function canvasStrokeToSvgUserUnits() { return __designViewApi.canvasStrokeToSvgUserUnits.apply(this, arguments); }
    function centerPageInView() { return __designViewApi.centerPageInView.apply(this, arguments); }
    function clearPointerReadout() { return __designViewApi.clearPointerReadout.apply(this, arguments); }
    function clientToCanvasPoint() { return __designViewApi.clientToCanvasPoint.apply(this, arguments); }
    function defaultStrokeWidthPx() { return __designViewApi.defaultStrokeWidthPx.apply(this, arguments); }
    function drawRulers() { return __designViewApi.drawRulers.apply(this, arguments); }
    function ensureCanvasFits() { return __designViewApi.ensureCanvasFits.apply(this, arguments); }
    function fitPageToView() { return __designViewApi.fitPageToView.apply(this, arguments); }
    function fitViewToDocumentSettled() { return __designViewApi.fitViewToDocumentSettled.apply(this, arguments); }
    function formatLength() { return __designViewApi.formatLength.apply(this, arguments); }
    function getCanvasPoint() { return __designViewApi.getCanvasPoint.apply(this, arguments); }
    function getZoomPivotClient() { return __designViewApi.getZoomPivotClient.apply(this, arguments); }
    function layoutBoxElements() { return __designViewApi.layoutBoxElements.apply(this, arguments); }
    function layoutFreshPage() { return __designViewApi.layoutFreshPage.apply(this, arguments); }
    function placeOnCanvas() { return __designViewApi.placeOnCanvas.apply(this, arguments); }
    function pxToUnit() { return __designViewApi.pxToUnit.apply(this, arguments); }
    function renderPointerReadout() { return __designViewApi.renderPointerReadout.apply(this, arguments); }
    function svgUserStrokeToCanvasPx() { return __designViewApi.svgUserStrokeToCanvasPx.apply(this, arguments); }
    function syncOrientationUi() { return __designViewApi.syncOrientationUi.apply(this, arguments); }
    function toFaDigits() { return __designViewApi.toFaDigits.apply(this, arguments); }
    function trackPointer() { return __designViewApi.trackPointer.apply(this, arguments); }
    function unitToPx() { return __designViewApi.unitToPx.apply(this, arguments); }
    function updatePointerReadout() { return __designViewApi.updatePointerReadout.apply(this, arguments); }
    function updateStageGrid() { return __designViewApi.updateStageGrid.apply(this, arguments); }
    function zoomBy() { return __designViewApi.zoomBy.apply(this, arguments); }

    // DesignTools: moved to designs-tools.js (window.DesignTools.create bridge). Hoisted wrappers keep names/identity.
    var __designToolsApi = window.DesignTools.create({
        state: __S, drawRulers, exitTextEdit, formatLength, getBoxBounds, getCanvasPoint, getSelected,
        getUnitConfig, isSvgItem, rectsIntersect, renderList, renderPointerReadout, selectionModifier,
        setRotateGestureChrome, setSelection, setStatus, setStrokeWidthControls,
        syncBoxSizePanelFromSelection, syncPanelFromSelected,
    });

    function applyMarqueeSelection() { return __designToolsApi.applyMarqueeSelection.apply(this, arguments); }
    function beginMarquee() { return __designToolsApi.beginMarquee.apply(this, arguments); }
    function beginPan() { return __designToolsApi.beginPan.apply(this, arguments); }
    function canStartMarquee() { return __designToolsApi.canStartMarquee.apply(this, arguments); }
    function canStartPan() { return __designToolsApi.canStartPan.apply(this, arguments); }
    function clearMeasure() { return __designToolsApi.clearMeasure.apply(this, arguments); }
    function editingTextBoxFromTarget() { return __designToolsApi.editingTextBoxFromTarget.apply(this, arguments); }
    function handleMeasureClick() { return __designToolsApi.handleMeasureClick.apply(this, arguments); }
    function handleMeasureMove() { return __designToolsApi.handleMeasureMove.apply(this, arguments); }
    function hideGuides() { return __designToolsApi.hideGuides.apply(this, arguments); }
    // Guarded: applyViewTransform may run before DesignTools.create during startup.
    function refreshGuides() { return __designToolsApi ? __designToolsApi.refreshGuides.apply(this, arguments) : void 0; }
    function hideMarquee() { return __designToolsApi.hideMarquee.apply(this, arguments); }
    function isEmptyCanvasTarget() { return __designToolsApi.isEmptyCanvasTarget.apply(this, arguments); }
    function onUnitChange() { return __designToolsApi.onUnitChange.apply(this, arguments); }
    function setMeasureMode() { return __designToolsApi.setMeasureMode.apply(this, arguments); }
    function setPanMode() { return __designToolsApi.setPanMode.apply(this, arguments); }
    function setTool() { return __designToolsApi.setTool.apply(this, arguments); }
    function syncTextToolButton() { return __designToolsApi.syncTextToolButton.apply(this, arguments); }
    function updateMarqueeDom() { return __designToolsApi.updateMarqueeDom.apply(this, arguments); }
    function updateMeasureVisual() { return __designToolsApi.updateMeasureVisual.apply(this, arguments); }
    function updateStageCursorClass() { return __designToolsApi.updateStageCursorClass.apply(this, arguments); }

    // DesignBoxes: moved to designs-boxes.js (window.DesignBoxes.create bridge). Hoisted wrappers keep names/identity.
    var __designBoxesApi = window.DesignBoxes.create({
        state: __S, applyViewTransform, boxRotation, clampFontSize, drawRulers, elementBBoxInSvgUserSpace,
        getActiveFillForPanel, getContentMinSize, getSvgRenderMapping, isInvisibleFrameRect, isPaintNone,
        normalizeBoxStrokeModel, normalizeFillHex, placeOnCanvas, pruneHairlineStyles, pushHistory, selectBox,
        selectRangeTo, setFillPanelValue, setFontControlValue, setFontSizeControl, setStatus,
        setStrokePanelValue, setStrokeWidthControls, syncBoxSizePanelFromSelection, syncSpectrumFromInput,
        syncStrokeJoinPanel, toFaDigits, updateBreakApartButton,
    });

    function applyLayerVisibility() { return __designBoxesApi.applyLayerVisibility.apply(this, arguments); }
    function createDefaultBox() { return __designBoxesApi.createDefaultBox.apply(this, arguments); }
    function effectiveStrokePaint() { return __designBoxesApi.effectiveStrokePaint.apply(this, arguments); }
    function escapeXml() { return __designBoxesApi.escapeXml.apply(this, arguments); }
    function getBoxBounds() { return __designBoxesApi.getBoxBounds.apply(this, arguments); }
    function getBoxChromeLocalAABB() { return __designBoxesApi.getBoxChromeLocalAABB.apply(this, arguments); }
    function getBoxWorldAABB() { return __designBoxesApi.getBoxWorldAABB.apply(this, arguments); }
    function getFontCssStack() { return __designBoxesApi.getFontCssStack.apply(this, arguments); }
    function getSelected() { return __designBoxesApi.getSelected.apply(this, arguments); }
    function getSelectedBoxes() { return __designBoxesApi.getSelectedBoxes.apply(this, arguments); }
    function getSelectionStyleOwner() { return __designBoxesApi.getSelectionStyleOwner.apply(this, arguments); }
    function getSelectionUnionBounds() { return __designBoxesApi.getSelectionUnionBounds.apply(this, arguments); }
    function isBoxSelected() { return __designBoxesApi.isBoxSelected.apply(this, arguments); }
    function isLayerVisible() { return __designBoxesApi.isLayerVisible.apply(this, arguments); }
    function isSvgItem() { return __designBoxesApi.isSvgItem.apply(this, arguments); }
    function placementAtCanvasCenter() { return __designBoxesApi.placementAtCanvasCenter.apply(this, arguments); }
    function rectsIntersect() { return __designBoxesApi.rectsIntersect.apply(this, arguments); }
    function renderList() { return __designBoxesApi.renderList.apply(this, arguments); }
    function revealCanvasPoint() { return __designBoxesApi.revealCanvasPoint.apply(this, arguments); }
    function sanitizeFileName() { return __designBoxesApi.sanitizeFileName.apply(this, arguments); }
    function selectionModifier() { return __designBoxesApi.selectionModifier.apply(this, arguments); }
    function setRotateGestureChrome() { return __designBoxesApi.setRotateGestureChrome.apply(this, arguments); }
    function syncGroupChrome() { return __designBoxesApi.syncGroupChrome.apply(this, arguments); }
    function syncPanelFromSelected() { return __designBoxesApi.syncPanelFromSelected.apply(this, arguments); }

    // DesignColor: moved to designs-color.js (window.DesignColor.create bridge). Hoisted wrappers keep names/identity.
    var __designColorApi = window.DesignColor.create({
        state: __S,
    });

    function getFillPanelValue() { return __designColorApi.getFillPanelValue.apply(this, arguments); }
    function getStrokePanelValue() { return __designColorApi.getStrokePanelValue.apply(this, arguments); }
    function normalizeFillHex() { return __designColorApi.normalizeFillHex.apply(this, arguments); }
    function rgbToHex() { return __designColorApi.rgbToHex.apply(this, arguments); }
    function setFillPanelValue() { return __designColorApi.setFillPanelValue.apply(this, arguments); }
    function setStrokePanelValue() { return __designColorApi.setStrokePanelValue.apply(this, arguments); }
    function syncSpectrumFromInput() { return __designColorApi.syncSpectrumFromInput.apply(this, arguments); }
    // DesignTextLayout: moved to designs-textlayout.js (window.DesignTextLayout.create bridge). Hoisted wrappers keep names/identity.
    var __designTextLayoutApi = window.DesignTextLayout.create({
        state: __S, applyElementRotation, applyHairlineDisplayBoost, applyLayerVisibility,
        applyOutsideTextStroke, beginDrag, ensureCanvasFits, enterTextEdit, fitBoxToText, getFontCssStack,
        isBoxSelected, isSvgItem, normalizeFillHex, placeOnCanvas, refreshSvgPaint, setStatus,
        syncBoxChromeSize, updateStageCursorClass,
    });

    function applyBoxStyles() { return __designTextLayoutApi.applyBoxStyles.apply(this, arguments); }
    function applyFillFromPanel() { return __designTextLayoutApi.applyFillFromPanel.apply(this, arguments); }
    function applySvgStyles() { return __designTextLayoutApi.applySvgStyles.apply(this, arguments); }
    function bindTextHitTesting() { return __designTextLayoutApi.bindTextHitTesting.apply(this, arguments); }
    function getActiveFillForPanel() { return __designTextLayoutApi.getActiveFillForPanel.apply(this, arguments); }
    function hasMultiFill() { return __designTextLayoutApi.hasMultiFill.apply(this, arguments); }
    function remapCharFills() { return __designTextLayoutApi.remapCharFills.apply(this, arguments); }
    function rememberTextSelection() { return __designTextLayoutApi.rememberTextSelection.apply(this, arguments); }
    function renderTextColorPreview() { return __designTextLayoutApi.renderTextColorPreview.apply(this, arguments); }
    function renderTextInteraction() { return __designTextLayoutApi.renderTextInteraction.apply(this, arguments); }
    function selectTextClusterAtEvent() { return __designTextLayoutApi.selectTextClusterAtEvent.apply(this, arguments); }

    // DesignPaint: moved to designs-paint.js (window.DesignPaint.create bridge). Hoisted wrappers keep names/identity.
    var __designPaintApi = window.DesignPaint.create({
        state: __S, canvasStrokeToSvgUserUnits, isSvgItem, mountSvgInto, normalizeFillHex, rgbToHex,
        roundSvgStrokeNumber, svgUserStrokeToCanvasPx, uniquifyBoxSvgIds, withMountedSvg,
    });

    function applyHairlineDisplayBoost() { return __designPaintApi.applyHairlineDisplayBoost.apply(this, arguments); }
    function applyOutsideTextStroke() { return __designPaintApi.applyOutsideTextStroke.apply(this, arguments); }
    function clearOutsideStrokeLayer() { return __designPaintApi.clearOutsideStrokeLayer.apply(this, arguments); }
    function cssColorToHex() { return __designPaintApi.cssColorToHex.apply(this, arguments); }
    function detectSvgPaint() { return __designPaintApi.detectSvgPaint.apply(this, arguments); }
    function detectSvgStrokeSourceFields() { return __designPaintApi.detectSvgStrokeSourceFields.apply(this, arguments); }
    function displayStrokeLineJoin() { return __designPaintApi.displayStrokeLineJoin.apply(this, arguments); }
    function displayStrokeMiterLimit() { return __designPaintApi.displayStrokeMiterLimit.apply(this, arguments); }
    function extractCssColor() { return __designPaintApi.extractCssColor.apply(this, arguments); }
    function isInvisibleFrameRect() { return __designPaintApi.isInvisibleFrameRect.apply(this, arguments); }
    function isPaintNone() { return __designPaintApi.isPaintNone.apply(this, arguments); }
    function normalizeBoxStrokeModel() { return __designPaintApi.normalizeBoxStrokeModel.apply(this, arguments); }
    function normalizeStrokeLineJoin() { return __designPaintApi.normalizeStrokeLineJoin.apply(this, arguments); }
    function outsideStrokeWidth() { return __designPaintApi.outsideStrokeWidth.apply(this, arguments); }
    function pruneHairlineStyles() { return __designPaintApi.pruneHairlineStyles.apply(this, arguments); }
    function refreshSvgPaint() { return __designPaintApi.refreshSvgPaint.apply(this, arguments); }
    function removeHairlineStyle() { return __designPaintApi.removeHairlineStyle.apply(this, arguments); }
    function scheduleHairlineZoomRefresh() { return __designPaintApi.scheduleHairlineZoomRefresh.apply(this, arguments); }
    function stripInvisibleFrameRects() { return __designPaintApi.stripInvisibleFrameRects.apply(this, arguments); }
    function strokeImportFromDetected() { return __designPaintApi.strokeImportFromDetected.apply(this, arguments); }
    function svgGraphicKeepOut() { return __designPaintApi.svgGraphicKeepOut.apply(this, arguments); }
    function svgNodeTag() { return __designPaintApi.svgNodeTag.apply(this, arguments); }

    // DesignChrome: moved to designs-chrome.js (window.DesignChrome.create bridge). Hoisted wrappers keep names/identity.
    var __designChromeApi = window.DesignChrome.create({
        state: __S, applyBoxSize, applyBoxStyles, beginDrag, beginPan, beginResize, beginRotate,
        bindTextHitTesting, enterTextEdit, fitBoxToText, getActiveFillForPanel, getBoxChromeLocalAABB,
        getBoxWorldAABB, getCanvasPoint, getSelectedBoxes, isSvgItem, mountBoxElementOnCanvas, normalizeBoxStrokeModel,
        placeOnCanvas, pushHistory, remapCharFills, rememberTextSelection, renderList, renderTextColorPreview,
        renderTextInteraction, selectBox, selectTextClusterAtEvent, setFillPanelValue, setStatus,
        syncBoxSizePanelFromSelection, syncGroupChrome, syncSpectrumFromInput, toFaDigits,
    });

    function applyElementRotation() { return __designChromeApi.applyElementRotation.apply(this, arguments); }
    function attachCommonBoxChrome() { return __designChromeApi.attachCommonBoxChrome.apply(this, arguments); }
    function boxRotation() { return __designChromeApi.boxRotation.apply(this, arguments); }
    function createBoxElement() { return __designChromeApi.createBoxElement.apply(this, arguments); }
    function flipSelected() { return __designChromeApi.flipSelected.apply(this, arguments); }
    function keepLocalAnchorFixed() { return __designChromeApi.keepLocalAnchorFixed.apply(this, arguments); }
    function normalizeRotation() { return __designChromeApi.normalizeRotation.apply(this, arguments); }
    function pointerAngleFromBox() { return __designChromeApi.pointerAngleFromBox.apply(this, arguments); }
    function pointerAngleFromPivot() { return __designChromeApi.pointerAngleFromPivot.apply(this, arguments); }
    function resizeCursorFor() { return __designChromeApi.resizeCursorFor.apply(this, arguments); }
    function resizeDirMetrics() { return __designChromeApi.resizeDirMetrics.apply(this, arguments); }
    function rotatePointAround() { return __designChromeApi.rotatePointAround.apply(this, arguments); }
    function rotateVector() { return __designChromeApi.rotateVector.apply(this, arguments); }
    function syncAllBoxChrome() { return __designChromeApi.syncAllBoxChrome.apply(this, arguments); }
    function syncBoxChromeSize() { return __designChromeApi.syncBoxChromeSize.apply(this, arguments); }

    // DesignSvgMount: moved to designs-svgmount.js (window.DesignSvgMount.create bridge). Hoisted wrappers keep names/identity.
    var __designSvgMountApi = window.DesignSvgMount.create({
        state: __S, applySvgStyles, attachCommonBoxChrome, elementBBoxInSvgUserSpace, extractCssColor,
        isInvisibleFrameRect, normalizeBoxStrokeModel,
    });

    function createSvgElement() { return __designSvgMountApi.createSvgElement.apply(this, arguments); }
    function inferUnitsPerCm() { return __designSvgMountApi.inferUnitsPerCm.apply(this, arguments); }
    function maxStrokeExtent() { return __designSvgMountApi.maxStrokeExtent.apply(this, arguments); }
    function measureSvgContentBox() { return __designSvgMountApi.measureSvgContentBox.apply(this, arguments); }
    function mountBoxElementOnCanvas() { return __designSvgMountApi.mountBoxElementOnCanvas.apply(this, arguments); }
    function mountSvgInto() { return __designSvgMountApi.mountSvgInto.apply(this, arguments); }
    function normalizeSvgContentIntoFrame() { return __designSvgMountApi.normalizeSvgContentIntoFrame.apply(this, arguments); }
    function parseSvgLength() { return __designSvgMountApi.parseSvgLength.apply(this, arguments); }
    function readDeclaredViewBox() { return __designSvgMountApi.readDeclaredViewBox.apply(this, arguments); }
    function sanitizeSvgRoot() { return __designSvgMountApi.sanitizeSvgRoot.apply(this, arguments); }
    function syncCanvasStackFromDocument() { return __designSvgMountApi.syncCanvasStackFromDocument.apply(this, arguments); }

    // DesignShapes: moved to designs-shapes.js (window.DesignShapes.create bridge). Hoisted wrappers keep names/identity.
    var __designShapesApi = window.DesignShapes.create({
        state: __S, createSvgElement, defaultStrokeWidthPx, ensureCanvasFits, normalizeBoxStrokeModel,
        normalizeFillHex, placementAtCanvasCenter, pushHistory, renderList, revealCanvasPoint, selectBox,
        setStatus,
    });

    function addShapeItem() { return __designShapesApi.addShapeItem.apply(this, arguments); }
    function svgLogicalObjectTags() { return __designShapesApi.svgLogicalObjectTags.apply(this, arguments); }

    // DesignSvgScope: moved to designs-svgscope.js (window.DesignSvgScope.create bridge). Hoisted wrappers keep names/identity.
    var __designSvgScopeApi = window.DesignSvgScope.create({
        state: __S, detectCorelSvg, svgGraphicKeepOut, svgLogicalObjectTags, svgNodeTag,
    });

    function collectSvgResourceMarkup() { return __designSvgScopeApi.collectSvgResourceMarkup.apply(this, arguments); }
    function detectSvgLogicalObjects() { return __designSvgScopeApi.detectSvgLogicalObjects.apply(this, arguments); }
    function scopeSvgIdsAndClasses() { return __designSvgScopeApi.scopeSvgIdsAndClasses.apply(this, arguments); }
    function stripDnIdx() { return __designSvgScopeApi.stripDnIdx.apply(this, arguments); }
    function uniquifyBoxSvgIds() { return __designSvgScopeApi.uniquifyBoxSvgIds.apply(this, arguments); }

    // DesignSvgObjects: moved to designs-svgobjects.js (window.DesignSvgObjects.create bridge). Hoisted wrappers keep names/identity.
    var __designSvgObjectsApi = window.DesignSvgObjects.create({
        state: __S, collectSvgResourceMarkup, createSvgElement, detectSvgPaint, detectSvgStrokeSourceFields,
        ensureCanvasFits, escapeXml, inferUnitsPerCm, normalizeBoxStrokeModel, parseSvgLength,
        placementAtCanvasCenter, pushHistory, readDeclaredViewBox, renderList, revealCanvasPoint, selectBox,
        setSelection, setStatus, strokeImportFromDetected, updateSelectionStatus,
    });

    function addSvgItem() { return __designSvgObjectsApi.addSvgItem.apply(this, arguments); }
    function addSvgObjects() { return __designSvgObjectsApi.addSvgObjects.apply(this, arguments); }
    function buildMiniSvgForLogicalObject() { return __designSvgObjectsApi.buildMiniSvgForLogicalObject.apply(this, arguments); }
    function buildTpRestoredObjectSpecs() { return __designSvgObjectsApi.buildTpRestoredObjectSpecs.apply(this, arguments); }
    function contentFramesOutsideDeclaredPage() { return __designSvgObjectsApi.contentFramesOutsideDeclaredPage.apply(this, arguments); }
    function roundSvgStrokeNumber() { return __designSvgObjectsApi.roundSvgStrokeNumber.apply(this, arguments); }
    function withMountedSvg() { return __designSvgObjectsApi.withMountedSvg.apply(this, arguments); }

    // DesignImport: moved to designs-import.js (window.DesignImport.create bridge). Hoisted wrappers keep names/identity.
    var __designImportApi = window.DesignImport.create({
        state: __S, addSvgItem, addSvgObjects, applyBoxSize, applyCanvasDomSize, applyElementRotation,
        applySvgStyles, applyTextScaleSize, buildMiniSvgForLogicalObject, buildTpRestoredObjectSpecs,
        cancelPointerGestures, captureDesignSnapshot, clampTextScale, clearHistoryCoalesce,
        clientToCanvasPoint, contentFramesOutsideDeclaredPage, detectSvgLogicalObjects, drawRulers,
        ensureCanvasFits, exitTextEdit, fitBoxToText, fitViewToDocumentSettled, getSelectedBoxes,
        getSelectionUnionBounds, inferUnitsPerCm, isSvgItem, layoutBoxElements, layoutFreshPage,
        maxStrokeExtent, measureSvgContentBox, normalizeSvgContentIntoFrame, parseSvgLength, placeOnCanvas,
        pushHistory, readDeclaredViewBox, rebuildBoxesFromSnapshot, renderList, resetDesignContents,
        sanitizeSvgRoot, scopeSvgIdsAndClasses, setSelection, setStatus, shapeBBoxInSvg, stripDnIdx,
        stripInvisibleFrameRects, syncBoxChromeSize, syncGroupChrome, syncOrientationUi, updateHistoryButtons,
        updateSelectionStatus, updateStageGrid, withMountedSvg,
    });

    function detectCorelSvg() { return __designImportApi.detectCorelSvg.apply(this, arguments); }
    function initImportModeUi() { return __designImportApi.initImportModeUi.apply(this, arguments); }
    function onAddSvgFileChange() { return __designImportApi.onAddSvgFileChange.apply(this, arguments); }
    function onOpenSvgFileChange() { return __designImportApi.onOpenSvgFileChange.apply(this, arguments); }
    // DesignSelection: moved to designs-selection.js (window.DesignSelection.create bridge). Hoisted wrappers keep names/identity.
    var __designSelectionApi = window.DesignSelection.create({
        state: __S, applyBoxStyles, applyCanvasDomSize, centerPageInView, clearHistoryCoalesce, clearMeasure,
        clientToCanvasPoint, cloneBoxData, createBoxElement, createDefaultBox, createSvgElement, drawRulers,
        ensureCanvasFits, getCanvasPoint, getSelected, getSelectedBoxes, hideMarquee, isBoxSelected,
        isSvgItem, measureTextBox, normalizeBoxStrokeModel, placementAtCanvasCenter, pruneHairlineStyles,
        pushHistory, rememberTextSelection, renderList, renderPointerReadout, renderTextInteraction,
        revealCanvasPoint, setBoxSizeControls, setMeasureMode, setPanMode, setStatus, setStrokeWidthControls,
        syncCanvasStackFromDocument, syncGroupChrome, syncPanelFromSelected, syncTextToolButton, toFaDigits,
        updateMarqueeDom, updateStageGrid,
    });

    function applyBoxSize() { return __designSelectionApi.applyBoxSize.apply(this, arguments); }
    function applyTextScaleSize() { return __designSelectionApi.applyTextScaleSize.apply(this, arguments); }
    function beginTextCreate() { return __designSelectionApi.beginTextCreate.apply(this, arguments); }
    function clampFontSize() { return __designSelectionApi.clampFontSize.apply(this, arguments); }
    function clampTextScale() { return __designSelectionApi.clampTextScale.apply(this, arguments); }
    function clearDesign() { return __designSelectionApi.clearDesign.apply(this, arguments); }
    function copySelected() { return __designSelectionApi.copySelected.apply(this, arguments); }
    function deleteSelected() { return __designSelectionApi.deleteSelected.apply(this, arguments); }
    function enterTextEdit() { return __designSelectionApi.enterTextEdit.apply(this, arguments); }
    function exitTextEdit() { return __designSelectionApi.exitTextEdit.apply(this, arguments); }
    function finishTextCreate() { return __designSelectionApi.finishTextCreate.apply(this, arguments); }
    function fitBoxToText() { return __designSelectionApi.fitBoxToText.apply(this, arguments); }
    function getContentMinSize() { return __designSelectionApi.getContentMinSize.apply(this, arguments); }
    function isDesignTextEditing() { return __designSelectionApi.isDesignTextEditing.apply(this, arguments); }
    function isPanelFieldFocused() { return __designSelectionApi.isPanelFieldFocused.apply(this, arguments); }
    function pasteClipboard() { return __designSelectionApi.pasteClipboard.apply(this, arguments); }
    function resetDesignContents() { return __designSelectionApi.resetDesignContents.apply(this, arguments); }
    function selectBox() { return __designSelectionApi.selectBox.apply(this, arguments); }
    function selectRangeTo() { return __designSelectionApi.selectRangeTo.apply(this, arguments); }
    function setFontSizeControl() { return __designSelectionApi.setFontSizeControl.apply(this, arguments); }
    function setSelection() { return __designSelectionApi.setSelection.apply(this, arguments); }
    function syncFontSizePanel() { return __designSelectionApi.syncFontSizePanel.apply(this, arguments); }
    function updateSelectionStatus() { return __designSelectionApi.updateSelectionStatus.apply(this, arguments); }
    function updateTextCreateDrag() { return __designSelectionApi.updateTextCreateDrag.apply(this, arguments); }


    // DesignPanels: moved to designs-panels.js (window.DesignPanels.create bridge). Hoisted wrappers keep names/identity.
    var __designPanelsApi = window.DesignPanels.create({
        state: __S, applyBoxStyles, applyElementRotation, applyFillFromPanel, applyOutsideTextStroke,
        applySvgStyles, clampFontSize, clearHistoryCoalesce, cssColorToHex, defaultStrokeWidthPx, displayStrokeLineJoin,
        displayStrokeMiterLimit, effectiveStrokePaint, ensureCanvasFits, fitBoxToText, getFillPanelValue, getSelected,
        getSelectedBoxes, getSelectionUnionBounds, getStrokePanelValue, getUnitConfig, isSvgItem,
        keepLocalAnchorFixed, normalizeFillHex, normalizeStrokeLineJoin, placeOnCanvas, pushHistory, pxToUnit,
        renderList, renderTextColorPreview, setFontSizeControl, setStatus, syncBoxChromeSize,
        syncFontSizePanel, syncSpectrumFromInput, unitToPx,
    });

    function applyFillColorToSelected() { return __designPanelsApi.applyFillColorToSelected.apply(this, arguments); }
    function applyPanelToSelected() { return __designPanelsApi.applyPanelToSelected.apply(this, arguments); }
    function applyStrokeColorToSelected() { return __designPanelsApi.applyStrokeColorToSelected.apply(this, arguments); }
    function applyStrokeLineJoinToSelected() { return __designPanelsApi.applyStrokeLineJoinToSelected.apply(this, arguments); }
    function applyStrokeMiterLimitToSelected() { return __designPanelsApi.applyStrokeMiterLimitToSelected.apply(this, arguments); }
    function clearSizePanelApplyTimer() { return __designPanelsApi.clearSizePanelApplyTimer.apply(this, arguments); }
    function commitStrokeMiterLimitInput() { return __designPanelsApi.commitStrokeMiterLimitInput.apply(this, arguments); }
    function onSizePanelCommit() { return __designPanelsApi.onSizePanelCommit.apply(this, arguments); }
    function onSizePanelInput() { return __designPanelsApi.onSizePanelInput.apply(this, arguments); }
    function setBoxSizeControls() { return __designPanelsApi.setBoxSizeControls.apply(this, arguments); }
    function setStrokeWidthControls() { return __designPanelsApi.setStrokeWidthControls.apply(this, arguments); }
    function syncBoxSizePanelFromSelection() { return __designPanelsApi.syncBoxSizePanelFromSelection.apply(this, arguments); }
    function syncStrokeJoinPanel() { return __designPanelsApi.syncStrokeJoinPanel.apply(this, arguments); }

    // DesignInteraction: moved to designs-interaction.js (window.DesignInteraction.create bridge). Hoisted wrappers keep names/identity.
    var __designInteractionApi = window.DesignInteraction.create({
        state: __S, applyBoxSize, applyElementRotation, applyMarqueeSelection, applySvgStyles,
        applyTextScaleSize, applyViewTransform, boxRotation, captureDesignSnapshot, clampTextScale,
        clearHistoryCoalesce, commitGestureHistory, drawRulers, ensureCanvasFits, enterTextEdit,
        finishTextCreate, fitBoxToText, getCanvasPoint, getSelectedBoxes, getSelectionUnionBounds,
        hideMarquee, isBoxSelected, isSvgItem, keepLocalAnchorFixed, normalizeRotation, placeOnCanvas,
        pointerAngleFromBox, pointerAngleFromPivot, renderPointerReadout, resizeCursorFor, resizeDirMetrics,
        rotatePointAround, rotateVector, selectBox, selectionModifier, setBoxSizeControls,
        setRotateGestureChrome, setStatus, setStrokeWidthControls, syncBoxChromeSize, syncFontSizePanel,
        syncGroupChrome, toFaDigits, updateSelectionStatus, updateStageCursorClass, updateStageGrid,
        updateTextCreateDrag,
    });

    function beginDrag() { return __designInteractionApi.beginDrag.apply(this, arguments); }
    function beginGroupResize() { return __designInteractionApi.beginGroupResize.apply(this, arguments); }
    function beginGroupRotate() { return __designInteractionApi.beginGroupRotate.apply(this, arguments); }
    function beginResize() { return __designInteractionApi.beginResize.apply(this, arguments); }
    function beginRotate() { return __designInteractionApi.beginRotate.apply(this, arguments); }
    function onPointerMove() { return __designInteractionApi.onPointerMove.apply(this, arguments); }
    function onPointerUp() { return __designInteractionApi.onPointerUp.apply(this, arguments); }

    function measureTextBox(text, fontFamily, fontSize, letterSpacing, box) {
        const source = Object.assign({}, box && typeof box === "object" ? box : {}, {
            text: text,
            fontFamily: fontFamily || (box && box.fontFamily) || "Vazir",
            fontSize: fontSize,
            letterSpacing: letterSpacing,
        });
        if (window.DesignVector && typeof DesignVector.measureTextSync === "function") {
            const sync = DesignVector.measureTextSync(source);
            if (sync) {
                return sync;
            }
            if (typeof DesignVector.prefetchFont === "function") {
                DesignVector.prefetchFont(source);
            }
        }
        const lines = (text || " ").replace(/\r\n/g, "\n").split("\n");
        const lineHeight = Math.ceil((Number(fontSize) || 0) * 1.35);
        let maxWidth = 0;
        const lineWidths = lines.map(function (line) {
            const content = line || " ";
            const width = Math.max(1, Array.from(content).length * (Number(fontSize) || 0) * 0.5);
            maxWidth = Math.max(maxWidth, width);
            return width;
        });
        return {
            width: Math.ceil(maxWidth),
            height: Math.ceil(Math.max(1, lines.length) * lineHeight),
            lineHeight: lineHeight,
            lines: lines,
            lineWidths: lineWidths,
            provisional: true,
        };
    }

    // DesignText: moved to designs-text.js (window.DesignText.create bridge). Hoisted wrappers keep names/identity.
    var __designTextApi = window.DesignText.create({
        state: __S, applyBoxStyles, boxRotation, collectSvgResourceMarkup, createSvgElement, cssColorToHex,
        escapeXml, exitTextEdit, getSelected, isInvisibleFrameRect, isPaintNone, isSvgItem,
        measureSvgContentBox, normalizeBoxStrokeModel, normalizeFillHex, pushHistory, refreshSvgPaint,
        removeHairlineStyle, renderList, selectBox, setStatus, syncPanelFromSelected,
    });

    function boundsFromPathData() { return __designTextApi.boundsFromPathData.apply(this, arguments); }
    function breakApartSelected() { return __designTextApi.breakApartSelected.apply(this, arguments); }
    function convertSelectedTextToCurves() { return __designTextApi.convertSelectedTextToCurves.apply(this, arguments); }
    function effectiveFillRule() { return __designTextApi.effectiveFillRule.apply(this, arguments); }
    function elementBBoxInSvgUserSpace() { return __designTextApi.elementBBoxInSvgUserSpace.apply(this, arguments); }
    function getCorelStyleRegistry() { return __designTextApi.getCorelStyleRegistry.apply(this, arguments); }
    function getSvgRenderMapping() { return __designTextApi.getSvgRenderMapping.apply(this, arguments); }
    function listSvgShapeElements() { return __designTextApi.listSvgShapeElements.apply(this, arguments); }
    function pxToCorelUnits() { return __designTextApi.pxToCorelUnits.apply(this, arguments); }
    function shapeBBoxInSvg() { return __designTextApi.shapeBBoxInSvg.apply(this, arguments); }
    function textBoxToPaths() { return __designTextApi.textBoxToPaths.apply(this, arguments); }
    function transformTextPathsToVisualGeometry() { return __designTextApi.transformTextPathsToVisualGeometry.apply(this, arguments); }
    function updateBreakApartButton() { return __designTextApi.updateBreakApartButton.apply(this, arguments); }

    // DesignFontPicker: moved to designs-fontpicker.js (window.DesignFontPicker.create bridge). Hoisted wrappers keep names/identity.
    var __designFontPickerApi = window.DesignFontPicker.create({
        state: __S, applyBoxStyles, applyPanelToSelected, getFontCssStack, getSelected, getSelectedBoxes,
        isSvgItem, setStatus, syncGroupChrome,
    });

    function clearFontHoverPreview() { return __designFontPickerApi.clearFontHoverPreview.apply(this, arguments); }
    function initFontPicker() { return __designFontPickerApi.initFontPicker.apply(this, arguments); }
    function onFontFileChange() { return __designFontPickerApi.onFontFileChange.apply(this, arguments); }
    function setFontControlValue() { return __designFontPickerApi.setFontControlValue.apply(this, arguments); }

    // DesignBindings: moved to designs-bindings.js (window.DesignBindings.create bridge). Hoisted wrappers keep names/identity.
    var __designBindingsApi = window.DesignBindings.create({
        state: __S, addShapeItem, applyCanvasDomSize, applyFillColorToSelected, applyPageOrientation,
        applyPanelToSelected, applyStrokeColorToSelected, applyStrokeLineJoinToSelected,
        applyStrokeMiterLimitToSelected, beginDrag, beginMarquee, beginPan, beginTextCreate,
        breakApartSelected, canStartMarquee, canStartPan, clearDesign, clearMeasure, clearPointerReadout,
        clearSizePanelApplyTimer, commitStrokeMiterLimitInput, convertSelectedTextToCurves, deleteSelected,
        drawRulers, editingTextBoxFromTarget, fitPageToView, flipSelected, getZoomPivotClient,
        handleMeasureClick, handleMeasureMove, hideGuides, initFontPicker, initImportModeUi,
        isEmptyCanvasTarget, onAddSvgFileChange, onFontFileChange, onOpenSvgFileChange, onPointerMove,
        onPointerUp, onSizePanelCommit, onSizePanelInput, onUnitChange, redoDesign, renderPointerReadout,
        setMeasureMode, setPanMode, setStatus, setTool, syncSpectrumFromInput, trackPointer, undoDesign,
        updatePointerReadout, updateStageGrid, zoomBy,
    });



    // DesignKeyboard: moved to designs-keyboard.js (window.DesignKeyboard.create bridge). Hoisted wrappers keep names/identity.
    var __designKeyboardApi = window.DesignKeyboard.create({
        state: __S, applyZoom, clearMeasure, copySelected, deleteSelected, exitTextEdit, getSelected,
        getZoomPivotClient, isDesignTextEditing, isPanelFieldFocused, pasteClipboard, redoDesign,
        setMeasureMode, setPanMode, setSelection, setStatus, setTool, undoDesign, updateMeasureVisual,
        updateStageCursorClass, zoomBy,
    });



    applyCanvasDomSize();
    updateStageGrid();
    drawRulers();
    // Sync W/H (+ stroke) panel units with designUnitSelect / getUnitConfig.
    if (typeof onUnitChange === "function") {
        onUnitChange();
    }
    layoutFreshPage();
    requestAnimationFrame(function () {
        layoutFreshPage();
        centerPageInView();
    });
    undoStack.length = 0;
    redoStack.length = 0;
    clearHistoryCoalesce();
    updateHistoryButtons();
    designDirty = false;
    setStatus("از نوار بالا «متن» یا شکل اضافه کنید. جابه‌جایی بوم: دکمه وسط ماوس یا Space. کپی: Ctrl+C — چسباندن: Ctrl+V — بازگشت: Ctrl+Z");
})();
