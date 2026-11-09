/**
 * DesignTextLayout — moved verbatim from designs.js (designs-textlayout.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            applyElementRotation,
            applyHairlineDisplayBoost,
            applyLayerVisibility,
            applyOutsideTextStroke,
            beginDrag,
            ensureCanvasFits,
            enterTextEdit,
            fitBoxToText,
            getFontCssStack,
            isBoxSelected,
            isSvgItem,
            normalizeFillHex,
            placeOnCanvas,
            refreshSvgPaint,
            setStatus,
            syncBoxChromeSize,
            updateStageCursorClass,
        } = editor;

        function hasMultiFill(box) {
            if (!box || !Array.isArray(box.charFills) || !box.charFills.length) {
                return false;
            }
            const first = normalizeFillHex(box.charFills[0] || box.fill);
            for (let i = 1; i < box.charFills.length; i++) {
                if (normalizeFillHex(box.charFills[i] || box.fill) !== first) {
                    return true;
                }
            }
            return false;
        }

        function collapseCharFillsIfUniform(box) {
            if (!box || !Array.isArray(box.charFills)) {
                return;
            }
            if (!box.charFills.length) {
                box.charFills = null;
                return;
            }
            const first = normalizeFillHex(box.charFills[0] || box.fill);
            const allSame = box.charFills.every(function (c) {
                return normalizeFillHex(c || box.fill) === first;
            });
            if (allSame) {
                box.fill = first;
                box.charFills = null;
            }
        }

        function ensureCharFills(box) {
            const text = box.text || "";
            const fallback = normalizeFillHex(box.fill || "#111827");
            if (!Array.isArray(box.charFills) || box.charFills.length !== text.length) {
                const next = [];
                for (let i = 0; i < text.length; i++) {
                    next.push(
                        Array.isArray(box.charFills) && box.charFills[i]
                            ? normalizeFillHex(box.charFills[i])
                            : fallback
                    );
                }
                box.charFills = next;
            }
            return box.charFills;
        }

        function remapCharFills(oldText, oldFills, newText, defaultFill) {
            if (!Array.isArray(oldFills)) {
                return null;
            }
            const fallback = normalizeFillHex(defaultFill || "#111827");
            const oldT = String(oldText || "");
            const newT = String(newText || "");
            let prefix = 0;
            while (prefix < oldT.length && prefix < newT.length && oldT.charAt(prefix) === newT.charAt(prefix)) {
                prefix++;
            }
            let suffix = 0;
            while (
                suffix < oldT.length - prefix &&
                suffix < newT.length - prefix &&
                oldT.charAt(oldT.length - 1 - suffix) === newT.charAt(newT.length - 1 - suffix)
            ) {
                suffix++;
            }
            const result = [];
            for (let i = 0; i < prefix; i++) {
                result.push(normalizeFillHex(oldFills[i] || fallback));
            }
            for (let i = prefix; i < newT.length - suffix; i++) {
                result.push(fallback);
            }
            for (let i = 0; i < suffix; i++) {
                result.push(normalizeFillHex(oldFills[oldT.length - suffix + i] || fallback));
            }
            if (!result.length) {
                return null;
            }
            const first = result[0];
            if (result.every(function (c) {
                return c === first;
            })) {
                return null;
            }
            return result;
        }

        function getActiveFillForPanel(box) {
            if (!box) {
                return "#111827";
            }
            const range = getSavedTextSelection(box);
            if (range && Array.isArray(box.charFills)) {
                const i = Math.min(range.start, Math.max(0, (box.text || "").length - 1));
                if (i >= 0 && box.charFills[i]) {
                    return normalizeFillHex(box.charFills[i]);
                }
            }
            return normalizeFillHex(box.fill || "#111827");
        }

        function getSavedTextSelection(box) {
            if (!box) {
                return null;
            }
            const input = box.input;
            let start = box._selStart;
            let end = box._selEnd;
            if (
                input &&
                document.activeElement === input &&
                typeof input.selectionStart === "number"
            ) {
                start = input.selectionStart;
                end = input.selectionEnd;
            }
            if (typeof start !== "number" || typeof end !== "number" || start === end) {
                return null;
            }
            return {
                start: Math.min(start, end),
                end: Math.max(start, end),
            };
        }

        function rememberTextSelection(box) {
            const input = box && box.input;
            if (!input || typeof input.selectionStart !== "number") {
                return;
            }
            box._selStart = input.selectionStart;
            box._selEnd = input.selectionEnd;
        }

        function groupTextLayoutLines(layout) {
            const byLine = new Map();
            (layout || []).forEach(function (rec) {
                if (!rec) {
                    return;
                }
                let line = byLine.get(rec.lineIndex);
                if (!line) {
                    line = {
                        lineIndex: rec.lineIndex,
                        lineTop: Number(rec.lineTop) || 0,
                        lineHeight: Number(rec.lineHeight) || 0,
                        clusters: new Map(),
                    };
                    byLine.set(rec.lineIndex, line);
                }
                const key = String(rec.clusterStart) + ":" + String(rec.clusterEnd);
                let cluster = line.clusters.get(key);
                if (!cluster) {
                    cluster = {
                        clusterStart: rec.clusterStart,
                        clusterEnd: rec.clusterEnd,
                        visualLeft: rec.visualLeft,
                        visualRight: rec.visualRight,
                        rtl: !!rec.rtl,
                    };
                    line.clusters.set(key, cluster);
                } else {
                    cluster.visualLeft = Math.min(cluster.visualLeft, rec.visualLeft);
                    cluster.visualRight = Math.max(cluster.visualRight, rec.visualRight);
                    cluster.rtl = cluster.rtl || !!rec.rtl;
                }
            });
            const lines = Array.from(byLine.values()).sort(function (a, b) {
                return a.lineIndex - b.lineIndex;
            });
            lines.forEach(function (line) {
                const clusters = Array.from(line.clusters.values());
                line.clusterList = clusters;
                let minStart = Infinity;
                let maxEnd = -Infinity;
                const boundaries = [];
                clusters.forEach(function (cluster) {
                    minStart = Math.min(minStart, cluster.clusterStart);
                    maxEnd = Math.max(maxEnd, cluster.clusterEnd);
                    const startEdge = cluster.rtl ? cluster.visualRight : cluster.visualLeft;
                    const endEdge = cluster.rtl ? cluster.visualLeft : cluster.visualRight;
                    boundaries.push({ index: cluster.clusterStart, x: startEdge });
                    if (cluster.clusterEnd !== cluster.clusterStart) {
                        boundaries.push({ index: cluster.clusterEnd, x: endEdge });
                    }
                });
                line.minStart = Number.isFinite(minStart) ? minStart : 0;
                line.maxEnd = Number.isFinite(maxEnd) ? maxEnd : line.minStart;
                line.boundaries = boundaries;
            });
            return lines;
        }

        function hitTestTextLayout(layout, x, y) {
            const lines = groupTextLayoutLines(layout);
            if (!lines.length) {
                return 0;
            }
            let line = lines[0];
            for (let i = 0; i < lines.length; i++) {
                const top = lines[i].lineTop;
                const bottom = top + (lines[i].lineHeight || 0);
                if (y < top) {
                    line = i === 0 ? lines[0] : lines[i - 1];
                    break;
                }
                line = lines[i];
                if (y < bottom) {
                    break;
                }
            }
            let bestIndex = line.minStart;
            let bestDist = Infinity;
            (line.boundaries || []).forEach(function (boundary) {
                const dist = Math.abs(boundary.x - x);
                if (dist < bestDist) {
                    bestDist = dist;
                    bestIndex = boundary.index;
                }
            });
            return bestIndex;
        }

        function hitTestTextCluster(layout, x, y) {
            const lines = groupTextLayoutLines(layout);
            if (!lines.length) {
                return null;
            }
            let line = lines[0];
            for (let i = 0; i < lines.length; i++) {
                const top = lines[i].lineTop;
                const bottom = top + (lines[i].lineHeight || 0);
                if (y < top) {
                    line = i === 0 ? lines[0] : lines[i - 1];
                    break;
                }
                line = lines[i];
                if (y < bottom) {
                    break;
                }
            }
            const clusters = line.clusterList || [];
            let best = null;
            let bestDist = Infinity;
            for (let i = 0; i < clusters.length; i++) {
                const cluster = clusters[i];
                if (!(cluster.clusterEnd > cluster.clusterStart)) {
                    continue;
                }
                const left = Math.min(cluster.visualLeft, cluster.visualRight);
                const right = Math.max(cluster.visualLeft, cluster.visualRight);
                const mid = (left + right) / 2;
                if (x >= left && x <= right) {
                    const inside = Math.abs(x - mid);
                    if (inside < bestDist) {
                        bestDist = inside;
                        best = cluster;
                    }
                    continue;
                }
                const dist = (x < left ? left - x : x - right) + 1e6;
                if (dist < bestDist) {
                    bestDist = dist;
                    best = cluster;
                }
            }
            if (!best) {
                return null;
            }
            return {
                start: best.clusterStart,
                end: best.clusterEnd,
            };
        }

        function getCaretPosition(layout, textIndex) {
            const lines = groupTextLayoutLines(layout);
            if (!lines.length) {
                return null;
            }
            const index = Math.max(0, Number(textIndex) || 0);
            let line = lines[lines.length - 1];
            for (let i = 0; i < lines.length; i++) {
                const nextStart = i + 1 < lines.length ? lines[i + 1].minStart : Infinity;
                if (index < nextStart) {
                    line = lines[i];
                    break;
                }
            }
            let x = null;
            (line.boundaries || []).forEach(function (boundary) {
                if (boundary.index === index) {
                    x = boundary.x;
                }
            });
            if (x == null) {
                (line.clusterList || []).forEach(function (cluster) {
                    if (x != null || index <= cluster.clusterStart || index >= cluster.clusterEnd) {
                        return;
                    }
                    const span = cluster.clusterEnd - cluster.clusterStart;
                    const t = span ? (index - cluster.clusterStart) / span : 0;
                    const startEdge = cluster.rtl ? cluster.visualRight : cluster.visualLeft;
                    const endEdge = cluster.rtl ? cluster.visualLeft : cluster.visualRight;
                    x = startEdge + (endEdge - startEdge) * t;
                });
            }
            if (x == null && line.boundaries && line.boundaries.length) {
                let best = line.boundaries[0];
                let bestDist = Math.abs(best.index - index);
                line.boundaries.forEach(function (boundary) {
                    const dist = Math.abs(boundary.index - index);
                    if (dist < bestDist) {
                        bestDist = dist;
                        best = boundary;
                    }
                });
                x = best.x;
            }
            if (x == null) {
                return null;
            }
            return {
                x: x,
                y: line.lineTop,
                height: line.lineHeight || 0,
            };
        }

        function selectionRectsFromLayout(layout, selStart, selEnd) {
            const rects = [];
            groupTextLayoutLines(layout).forEach(function (line) {
                let x1 = Infinity;
                let x2 = -Infinity;
                (line.clusterList || []).forEach(function (cluster) {
                    if (cluster.clusterEnd > selStart && cluster.clusterStart < selEnd) {
                        x1 = Math.min(x1, cluster.visualLeft);
                        x2 = Math.max(x2, cluster.visualRight);
                    }
                });
                if (!(x2 > x1)) {
                    return;
                }
                rects.push({
                    x: x1,
                    y: line.lineTop,
                    width: x2 - x1,
                    height: line.lineHeight || 0,
                });
            });
            return rects;
        }

        function textPointerLocal(box, event) {
            const layer = box && box.selectionLayer;
            if (!layer) {
                return null;
            }
            const rect = layer.getBoundingClientRect();
            const width = layer.offsetWidth || rect.width || 1;
            const height = layer.offsetHeight || rect.height || 1;
            return {
                x: ((event.clientX - rect.left) / (rect.width || 1)) * width,
                y: ((event.clientY - rect.top) / (rect.height || 1)) * height,
            };
        }

        function textIndexFromPointer(box, event) {
            const local = textPointerLocal(box, event);
            if (!local) {
                return 0;
            }
            return hitTestTextLayout(box._textLayout, local.x, local.y);
        }

        function applyTextareaSelection(box, start, end) {
            const text = (box.input && box.input.value) || box.text || "";
            const len = text.length;
            let a = Math.max(0, Math.min(len, Number(start) || 0));
            let b = Math.max(0, Math.min(len, Number(end) || 0));
            if (b < a) {
                const swap = a;
                a = b;
                b = swap;
            }
            box._selAnchor = a;
            box._selStart = a;
            box._selEnd = b;
            if (box.input) {
                box.input.focus({ preventScroll: true });
                try {
                    box.input.setSelectionRange(a, b);
                } catch (err) {
                    /* ignore */
                }
            }
            rememberTextSelection(box);
            renderTextInteraction(box);
        }

        function selectTextClusterAtEvent(box, event) {
            const local = textPointerLocal(box, event);
            const cluster = local ? hitTestTextCluster(box._textLayout, local.x, local.y) : null;
            if (cluster && cluster.end > cluster.start) {
                applyTextareaSelection(box, cluster.start, cluster.end);
                return;
            }
            applyTextareaSelection(box, textIndexFromPointer(box, event), textIndexFromPointer(box, event));
        }

        function renderTextInteraction(box) {
            const layer = box && box.selectionLayer;
            if (!layer) {
                return;
            }
            const svg = layer.querySelector("svg");
            const caret = layer.querySelector(".design-text-caret");
            if (!svg || !caret) {
                return;
            }
            const editing = !!(box.el && box.el.classList.contains("is-editing"));
            if (!editing) {
                svg.innerHTML = "";
                caret.style.display = "none";
                return;
            }
            const input = box.input;
            let start = box._selStart;
            let end = box._selEnd;
            if (input && document.activeElement === input && typeof input.selectionStart === "number") {
                start = input.selectionStart;
                end = input.selectionEnd;
            }
            if (typeof start !== "number" || typeof end !== "number") {
                start = 0;
                end = 0;
            }
            const selStart = Math.min(start, end);
            const selEnd = Math.max(start, end);
            const layout = box._textLayout || [];
            if (selStart !== selEnd) {
                caret.style.display = "none";
                const rects = selectionRectsFromLayout(layout, selStart, selEnd);
                let markup = "";
                rects.forEach(function (rect) {
                    markup += '<rect class="text-selection" x="' + rect.x + '" y="' + rect.y + '" width="' + rect.width + '" height="' + rect.height + '"/>';
                });
                svg.innerHTML = markup;
                return;
            }
            svg.innerHTML = "";
            const lineH = (Number(box.fontSize) || 0) * 1.35;
            let caretPos = getCaretPosition(layout, selStart);
            if (!caretPos) {
                // Empty / whitespace-only text has no GlyphRun layout: park the caret
                // at the RTL line start (right inset of the natural frame).
                const inset = __S.textBoxContentInset();
                const frameW = Number(box.textBaseWidth) || layer.offsetWidth || 0;
                caretPos = {
                    x: Math.max(inset.x, frameW - inset.x),
                    y: inset.y,
                    height: lineH,
                };
            }
            const caretH = caretPos.height > 0 ? caretPos.height : lineH;
            const left = caretPos.x + "px";
            const top = caretPos.y + "px";
            const moved = caret.style.display !== "block" || caret.style.left !== left || caret.style.top !== top;
            caret.style.display = "block";
            caret.style.left = left;
            caret.style.top = top;
            caret.style.height = caretH + "px";
            if (moved) {
                // Restart blink so the caret is solid right after typing / moving.
                caret.style.animation = "none";
                void caret.offsetWidth;
                caret.style.animation = "";
            }
        }

        function bindTextHitTesting(box) {
            const layer = box && box.selectionLayer;
            if (!layer || layer._hitBound) {
                return;
            }
            layer._hitBound = true;
            let textClickCount = 0;
            let textClickAt = 0;
            layer.addEventListener("mousedown", function (event) {
                event.preventDefault();
                event.stopPropagation();
                // دکمه وسط روی متن در حال ویرایش: خود کادر جابه‌جا شود (مثل شکل‌ها، با mousemove/mouseup پنجره).
                // نباید در pointerdown انجام شود: preventDefault روی pointerdown رویدادهای سازگار
                // mousedown/mousemove/mouseup را حذف می‌کند و درگ گیر می‌کند (بدون mouseup پایان نمی‌یابد).
                if (event.button === 1) {
                    beginDrag(box, event, { fromHandle: true });
                    __S.panState = null;
                    updateStageCursorClass();
                }
            });
            layer.addEventListener("dblclick", function (event) {
                event.preventDefault();
                event.stopPropagation();
            });
            layer.addEventListener("pointerdown", function (event) {
                if (event.button === 1) {
                    // عمداً preventDefault نمی‌شود — mousedown بالا درگ را شروع می‌کند.
                    event.stopPropagation();
                    return;
                }
                if (event.button !== 0) {
                    return;
                }
                event.preventDefault();
                event.stopPropagation();
                const now = Date.now();
                if (now - textClickAt <= 500) {
                    textClickCount += 1;
                } else {
                    textClickCount = 1;
                }
                textClickAt = now;
                const clicks = Math.max(textClickCount, Number(event.detail) || 0);
                if (__S.editingId !== box.id) {
                    enterTextEdit(box);
                }
                if (clicks >= 3) {
                    const len = ((box.input && box.input.value) || box.text || "").length;
                    applyTextareaSelection(box, 0, len);
                    return;
                }
                if (clicks === 2) {
                    selectTextClusterAtEvent(box, event);
                    return;
                }
                const index = textIndexFromPointer(box, event);
                box._selAnchor = index;
                box._selStart = index;
                box._selEnd = index;
                if (box.input) {
                    box.input.focus({ preventScroll: true });
                    try {
                        box.input.setSelectionRange(index, index);
                    } catch (err) {
                        /* ignore */
                    }
                }
                rememberTextSelection(box);
                renderTextInteraction(box);
                try {
                    layer.setPointerCapture(event.pointerId);
                } catch (err) {
                    /* ignore */
                }
                function onMove(ev) {
                    if (ev.pointerId !== event.pointerId) {
                        return;
                    }
                    if (Math.abs(ev.clientX - event.clientX) + Math.abs(ev.clientY - event.clientY) > 4) {
                        textClickCount = 0;
                    }
                    const current = textIndexFromPointer(box, ev);
                    const anchor = typeof box._selAnchor === "number" ? box._selAnchor : current;
                    const start = Math.min(anchor, current);
                    const end = Math.max(anchor, current);
                    box._selStart = start;
                    box._selEnd = end;
                    if (box.input) {
                        try {
                            box.input.setSelectionRange(start, end);
                        } catch (err2) {
                            /* ignore */
                        }
                    }
                    rememberTextSelection(box);
                    renderTextInteraction(box);
                }
                function onUp(ev) {
                    if (ev.pointerId !== event.pointerId) {
                        return;
                    }
                    layer.removeEventListener("pointermove", onMove);
                    layer.removeEventListener("pointerup", onUp);
                    layer.removeEventListener("pointercancel", onUp);
                }
                layer.addEventListener("pointermove", onMove);
                layer.addEventListener("pointerup", onUp);
                layer.addEventListener("pointercancel", onUp);
            });
        }


        function escapeHtml(text) {
            return String(text || "")
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;");
        }

        function forceMulticolorPreviewPaint(box) {
            const preview = box && box.preview;
            if (!preview || preview.classList.contains("d-none")) {
                return;
            }
            // بوم با transform:scale رندر می‌شود؛ بدون این، گاهی فقط کادر بزرگ می‌شود
            // و گلیف‌های preview تا تعامل بعدی (کلیک) در اندازه قبلی می‌مانند.
            preview.style.transform = "translateZ(0)";
            void preview.offsetWidth;
            preview.style.removeProperty("transform");
        }

        function renderTextColorPreview(box) {
            const preview = box.preview;
            const input = box.input;
            if (!preview || !input || isSvgItem(box)) {
                return;
            }
            input.classList.remove("is-multicolor");
            input.style.color = "transparent";
            input.style.webkitTextFillColor = "transparent";
            applyOutsideTextStroke(input, 0, box.stroke);
            const text = box.text || "";
            const gen = (box._glyphGen = (box._glyphGen || 0) + 1);
            if (!String(text).trim()) {
                preview.innerHTML = "";
                preview.classList.add("d-none");
                box._textLayout = [];
                renderTextInteraction(box);
                return;
            }
            if (!window.DesignVector || typeof DesignVector.textBoxToWeldedPath !== "function") {
                preview.innerHTML = "";
                preview.classList.add("d-none");
                box._textLayout = [];
                renderTextInteraction(box);
                return;
            }
            DesignVector.textBoxToWeldedPath(box, { scaleToCorel: false, origin: "box", joiningClusters: true })
                .then(function (result) {
                    if (box._glyphGen !== gen) {
                        return;
                    }
                    box._textLayout = (result && result.layout) || [];
                    const paths = (result && result.paths) || [];
                    const width = Math.max(1, Number(box.textBaseWidth) || Number(box.width) || 1);
                    const height = Math.max(1, Number(box.textBaseHeight) || Number(box.height) || 1);
                    let markup = '<svg xmlns="http://www.w3.org/2000/svg" overflow="visible" width="' + width + '" height="' + height + '" style="position:absolute;left:-1px;top:-1px;overflow:visible">';
                    paths.forEach(function (part) {
                        if (!part || !part.d) {
                            return;
                        }
                        markup += '<path d="' + escapeHtml(part.d) + '" fill="' + escapeHtml(part.fill || box.fill || "#000000") + '" fill-rule="nonzero" stroke="none"/>';
                    });
                    markup += "</svg>";
                    preview.innerHTML = markup;
                    preview.classList.remove("d-none");
                    renderTextInteraction(box);
                    const warnings = (result && result.warnings) || [];
                    if (warnings.length) {
                        setStatus(warnings.join("\n"));
                    }
                })
                .catch(function (err) {
                    if (box._glyphGen !== gen) {
                        return;
                    }
                    setStatus(err && err.message ? err.message : "\u062a\u0648\u0644\u06cc\u062f outline \u0627\u0632 \u06af\u0644\u06cc\u0641 \u0645\u0645\u06a9\u0646 \u0646\u0634\u062f.");
                });
        }

        function applyFillFromPanel(box, color) {
            const hex = normalizeFillHex(color);
            const range = getSavedTextSelection(box);
            const textLen = (box.text || "").length;

            if (range && range.start < textLen) {
                const start = Math.max(0, range.start);
                const end = Math.min(textLen, range.end);
                if (end > start) {
                    ensureCharFills(box);
                    for (let i = start; i < end; i++) {
                        box.charFills[i] = hex;
                    }
                    collapseCharFillsIfUniform(box);
                    box.fill = hex;
                    setStatus("رنگ بخش انتخاب‌شده اعمال شد.");
                    return;
                }
            }

            box.fill = hex;
            box.charFills = null;
            setStatus("رنگ کل متن اعمال شد.");
        }

        function applyBoxStyles(box) {
            if (isSvgItem(box)) {
                applySvgStyles(box);
                return;
            }
            const el = box.el;
            const input = box.input;
            if (!el || !input) {
                return;
            }
            const stack = getFontCssStack(box.fontFamily);
            el.style.setProperty("--box-font", stack);
            el.style.color = box.fill;
            placeOnCanvas(el, box.x || 0, box.y || 0);
            el.style.fontSize = box.fontSize + "px";
            el.style.letterSpacing = "0px";
            applyElementRotation(el, box);
            applyOutsideTextStroke(el, 0, box.stroke);
            input.style.fontFamily = stack;
            input.style.fontSize = box.fontSize + "px";
            input.style.letterSpacing = "0px";
            input.style.lineHeight = "1.35";
            input.style.color = "transparent";
            input.style.webkitTextFillColor = "transparent";
            applyOutsideTextStroke(input, 0, box.stroke);
            if (input.value !== box.text) {
                input.value = box.text;
            }
            if (box.preview) {
                box.preview.style.fontFamily = stack;
                box.preview.style.fontSize = box.fontSize + "px";
                box.preview.style.letterSpacing = "0px";
                applyOutsideTextStroke(box.preview, 0, box.stroke);
            }
            el.classList.toggle("is-selected", isBoxSelected(box.id));
            el.classList.toggle("is-editing", box.id === __S.editingId);
            fitBoxToText(box);
            renderTextColorPreview(box);
            syncBoxChromeSize(box);
            applyLayerVisibility(box);
        }

        function applySvgStyles(box, options) {
            const el = box.el;
            if (!el) {
                return;
            }
            placeOnCanvas(el, box.x || 0, box.y || 0);
            el.style.width = box.width + "px";
            el.style.height = box.height + "px";
            applyElementRotation(el, box);
            el.classList.toggle("is-selected", isBoxSelected(box.id));
            el.classList.toggle(
                "has-outside-stroke",
                !!(box.strokeOverride && Number(box.strokeWidth) > 0)
            );
            const forcePaint = !!(options && options.repaint);
            if (forcePaint || !box.liveSvg) {
                refreshSvgPaint(box);
            } else if (box.strokeOverride && box.fillOverride !== undefined) {
                // box.strokeWidth is canvas px (constant on resize; Corel without Scale-with-object).
                // Repaint so SVG user-unit stroke tracks box size vs viewBox.
                if (options && options.resize) {
                    // still refresh so geometry-dependent chrome stays in sync if paint baked into markup
                    refreshSvgPaint(box);
                }
            }
            // Display-only hairline floor tracks current on-screen size (resize without repaint).
            applyHairlineDisplayBoost(box);
            // Chrome after paint so geometry AABB can be read from liveSvg.
            syncBoxChromeSize(box);
            applyLayerVisibility(box);
            ensureCanvasFits();
        }

        return {
            hasMultiFill,
            collapseCharFillsIfUniform,
            ensureCharFills,
            remapCharFills,
            getActiveFillForPanel,
            getSavedTextSelection,
            rememberTextSelection,
            groupTextLayoutLines,
            hitTestTextLayout,
            hitTestTextCluster,
            getCaretPosition,
            selectionRectsFromLayout,
            textPointerLocal,
            textIndexFromPointer,
            applyTextareaSelection,
            selectTextClusterAtEvent,
            renderTextInteraction,
            bindTextHitTesting,
            escapeHtml,
            forceMulticolorPreviewPaint,
            renderTextColorPreview,
            applyFillFromPanel,
            applyBoxStyles,
            applySvgStyles,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignTextLayout = { create };
})();
