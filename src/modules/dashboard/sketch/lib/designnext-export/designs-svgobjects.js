/**
 * DesignSvgObjects — moved verbatim from designs.js (designs-svgobjects.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            collectSvgResourceMarkup,
            createSvgElement,
            detectSvgPaint,
            detectSvgStrokeSourceFields,
            ensureCanvasFits,
            escapeXml,
            inferUnitsPerCm,
            normalizeBoxStrokeModel,
            parseSvgLength,
            placementAtCanvasCenter,
            pushHistory,
            readDeclaredViewBox,
            renderList,
            revealCanvasPoint,
            selectBox,
            setSelection,
            setStatus,
            strokeImportFromDetected,
            updateSelectionStatus,
        } = editor;

        function parentTransformList(el, stopAt) {
            const transforms = [];
            let node = el && el.parentElement;
            while (node && node !== stopAt) {
                const t = node.getAttribute && node.getAttribute("transform");
                if (t) {
                    transforms.unshift(t);
                }
                node = node.parentElement;
            }
            return transforms;
        }

        function withMountedSvg(svg, fn) {
            const host = document.createElement("div");
            host.style.cssText =
                "position:absolute;left:-99999px;top:0;width:800px;height:800px;overflow:visible;opacity:0;pointer-events:none;";
            const clone = document.importNode(svg, true);
            if (!clone.getAttribute("width")) {
                clone.setAttribute("width", "800");
            }
            if (!clone.getAttribute("height")) {
                clone.setAttribute("height", "800");
            }
            clone.style.overflow = "visible";
            host.appendChild(clone);
            document.body.appendChild(host);
            try {
                return fn(clone);
            } finally {
                host.remove();
            }
        }


        function roundSvgStrokeNumber(value) {
            const n = Number(value);
            if (!Number.isFinite(n) || n <= 0) {
                return 0;
            }
            // Keep enough precision for Corel hairlines (7.62 / 17.64) after boost.
            return Math.round(n * 1000) / 1000;
        }

        /**
         * Scale every stroke-width in a mini-SVG (CSS rules + presentation attrs).
         * Used when Corel page-unit hairlines become sub-pixel after tight world viewBoxes.
         */
        function scaleSvgMarkupStrokes(markup, factor) {
            if (!(factor > 1.001) || !markup) {
                return markup;
            }
            let out = String(markup);
            out = out.replace(/stroke-width\s*:\s*([\d.+\-eE]+)/gi, function (full, raw) {
                const v = parseFloat(raw);
                if (!(v > 0)) {
                    return full;
                }
                return "stroke-width:" + roundSvgStrokeNumber(v * factor);
            });
            out = out.replace(/stroke-width\s*=\s*(["'])([\d.+\-eE]+)\1/gi, function (full, quote, raw) {
                const v = parseFloat(raw);
                if (!(v > 0)) {
                    return full;
                }
                return "stroke-width=" + quote + roundSvgStrokeNumber(v * factor) + quote;
            });
            return out;
        }

        function patchSvgMarkupViewBox(markup, frame) {
            if (!markup || !frame) {
                return markup;
            }
            const vb =
                'viewBox="' +
                frame.x +
                " " +
                frame.y +
                " " +
                frame.width +
                " " +
                frame.height +
                '"';
            if (/viewBox\s*=/.test(markup)) {
                return String(markup).replace(/viewBox\s*=\s*(["'][^"']*["']|[^\s>]+)/i, vb);
            }
            return String(markup).replace(/<svg\b/i, "<svg " + vb);
        }

        function extractSvgInnerMarkup(markup) {
            try {
                const docEl = new DOMParser().parseFromString(markup, "image/svg+xml").documentElement;
                if (!docEl) {
                    return "";
                }
                return Array.from(docEl.childNodes)
                    .map(function (node) {
                        return new XMLSerializer().serializeToString(node);
                    })
                    .join("");
            } catch (e) {
                return "";
            }
        }

        /**
         * Corel often exports geometry in world coords far outside the page viewBox while
         * stroke-width stays in page units (≈0.2–0.5pt). After a tight per-object viewBox,
         * those hairlines rasterize to ≪1 CSS px and vanish on white fills.
         * Boost stroke user-units so on-screen thickness at import size is at least minPx.
         */
        /**
         * DEPRECATED — no longer called. It rewrote stroke-widths, padded the frame, and clamped
         * size (8px / MAX_CANVAS_PX), i.e. mutated stored geometry. Use applyHairlineDisplayBoost.
         */
        function ensureMiniSvgStrokeVisibility(markup, frame, widthPx, heightPx, minPx) {
            const result = {
                markup: markup,
                frame: frame,
                widthPx: widthPx,
                heightPx: heightPx,
                inner: null,
                boosted: false,
                factor: 1,
            };
            if (!markup || !frame || !(frame.width > 0) || !(widthPx > 0)) {
                return result;
            }
            const floor = Math.max(0.75, Number(minPx) || 1.5);
            let detected;
            try {
                detected = detectSvgPaint(
                    new DOMParser().parseFromString(markup, "image/svg+xml").documentElement
                );
            } catch (e) {
                return result;
            }
            // Use the thinnest stroke in the mini-SVG so every hairline clears the floor.
            let sw = Math.max(0, Number(detected && detected.strokeWidth) || 0);
            try {
                const docEl = new DOMParser().parseFromString(markup, "image/svg+xml").documentElement;
                const widths = [];
                Array.from(docEl.querySelectorAll("style")).forEach(function (styleEl) {
                    const css = styleEl.textContent || "";
                    const re = /stroke-width\s*:\s*([\d.+\-eE]+)/gi;
                    let m;
                    while ((m = re.exec(css))) {
                        const n = parseFloat(m[1]);
                        if (n > 0) {
                            widths.push(n);
                        }
                    }
                });
                Array.from(docEl.querySelectorAll("[stroke-width]")).forEach(function (el) {
                    const n = parseFloat(el.getAttribute("stroke-width"));
                    if (n > 0) {
                        widths.push(n);
                    }
                });
                if (widths.length) {
                    sw = Math.min.apply(null, widths);
                }
            } catch (e2) {
                // keep detected.strokeWidth
            }
            if (!(sw > 0)) {
                return result;
            }
            const screenPx = (sw * widthPx) / frame.width;
            if (!(screenPx > 0) || screenPx >= floor) {
                return result;
            }
            const factor = floor / screenPx;
            // Pad for the thickest stroke after boost (scale max the same factor).
            let maxSw = Math.max(0, Number(detected && detected.strokeWidth) || 0, sw);
            try {
                const docEl2 = new DOMParser().parseFromString(markup, "image/svg+xml").documentElement;
                Array.from(docEl2.querySelectorAll("style")).forEach(function (styleEl) {
                    const css = styleEl.textContent || "";
                    const re = /stroke-width\s*:\s*([\d.+\-eE]+)/gi;
                    let m;
                    while ((m = re.exec(css))) {
                        const n = parseFloat(m[1]);
                        if (n > maxSw) {
                            maxSw = n;
                        }
                    }
                });
            } catch (e3) {}
            const extraPad = 0.5 * maxSw * (factor - 1);
            const newFrame = {
                x: frame.x - extraPad,
                y: frame.y - extraPad,
                width: Math.max(0.0001, frame.width + extraPad * 2),
                height: Math.max(0.0001, frame.height + extraPad * 2),
            };
            const scaleX = widthPx / frame.width;
            const scaleY = heightPx / frame.height;
            let nextMarkup = scaleSvgMarkupStrokes(markup, factor);
            nextMarkup = patchSvgMarkupViewBox(nextMarkup, newFrame);
            result.markup = nextMarkup;
            result.frame = newFrame;
            result.widthPx = Math.min(__S.MAX_CANVAS_PX, Math.max(8, newFrame.width * scaleX));
            result.heightPx = Math.min(__S.MAX_CANVAS_PX, Math.max(8, newFrame.height * scaleY));
            result.inner = extractSvgInnerMarkup(nextMarkup);
            result.boosted = true;
            result.factor = factor;
            return result;
        }

        function contentFramesOutsideDeclaredPage(frames, declaredVb) {
            if (!declaredVb || !(declaredVb.width > 0) || !(declaredVb.height > 0) || !frames || !frames.length) {
                return false;
            }
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            frames.forEach(function (f) {
                if (!f) {
                    return;
                }
                minX = Math.min(minX, f.x);
                minY = Math.min(minY, f.y);
                maxX = Math.max(maxX, f.x + f.width);
                maxY = Math.max(maxY, f.y + f.height);
            });
            if (!(maxX > minX) || !(maxY > minY)) {
                return false;
            }
            const ix0 = Math.max(minX, declaredVb.x);
            const iy0 = Math.max(minY, declaredVb.y);
            const ix1 = Math.min(maxX, declaredVb.x + declaredVb.width);
            const iy1 = Math.min(maxY, declaredVb.y + declaredVb.height);
            const inter = Math.max(0, ix1 - ix0) * Math.max(0, iy1 - iy0);
            const area = (maxX - minX) * (maxY - minY);
            // Corel quirk: art lives almost entirely outside the page viewBox.
            return area > 0 && inter / area < 0.05;
        }


        /**
         * Open-tag for one ancestor <g> carrying transform + presentation so a
         * mini-SVG clone keeps inherited fill-rule / paint / class from parents.
         */
        function ancestorPresentationOpenTag(node) {
            if (!node || typeof node.getAttribute !== "function") {
                return "";
            }
            const PRESENTATION = [
                "fill-rule",
                "clip-rule",
                "fill",
                "stroke",
                "stroke-width",
                "opacity",
                "fill-opacity",
                "stroke-opacity",
                "stroke-linecap",
                "stroke-linejoin",
                "stroke-miterlimit",
                "stroke-dasharray",
                "stroke-dashoffset",
            ];
            const parts = [];
            const t = node.getAttribute("transform");
            if (t && String(t).trim()) {
                parts.push('transform="' + escapeXml(String(t).trim()) + '"');
            }
            const cls = node.getAttribute("class");
            if (cls && String(cls).trim()) {
                parts.push('class="' + escapeXml(String(cls).trim()) + '"');
            }
            const style = node.getAttribute("style");
            if (style && String(style).trim()) {
                parts.push('style="' + escapeXml(String(style).trim()) + '"');
            }
            PRESENTATION.forEach(function (prop) {
                const attr = node.getAttribute(prop);
                if (attr != null && String(attr).trim() !== "") {
                    parts.push(prop + '="' + escapeXml(String(attr).trim()) + '"');
                }
            });
            if (!parts.length) {
                return "";
            }
            return "<g " + parts.join(" ") + ">";
        }

        function buildMiniSvgForLogicalObject(sourceSvg, el, frame) {
            const resources = collectSvgResourceMarkup(sourceSvg);
            const clone = el.cloneNode(true);
            let inner = new XMLSerializer().serializeToString(clone);
            // Rebuild ancestor chain (near -> far) so inherited fill-rule / paint /
            // opacity / class/style survive extraction from the parent document.
            const ancestors = [];
            let node = el && el.parentElement;
            while (node && node !== sourceSvg) {
                ancestors.push(node);
                node = node.parentElement;
            }
            ancestors.forEach(function (anc) {
                const open = ancestorPresentationOpenTag(anc);
                if (open) {
                    inner = open + inner + "</g>";
                }
            });
            // Root <svg> can carry fill-rule / clip-rule (often in style) and other
            // presentation that would otherwise be lost when the loop stops at sourceSvg.
            // Root presentation (class incl. root-scope class, style/CSS vars, fill-rule, opacity…)
            // is applied EXACTLY ONCE, on the new mini <svg>. The inner wrapper for the original
            // root keeps only its transform (never class/style/opacity again -> no 0.5×0.5).
            const rootNoTransform = sourceSvg.cloneNode(false);
            rootNoTransform.removeAttribute("transform");
            const rootTag = ancestorPresentationOpenTag(rootNoTransform);
            const miniRootAttrs = rootTag ? " " + rootTag.slice(3, -1) : "";
            const rootT = String(sourceSvg.getAttribute("transform") || "").trim();
            const rootOpen = rootT ? '<g transform="' + escapeXml(rootT) + '">' : "";
            if (rootOpen) {
                inner = rootOpen + inner + "</g>";
            }
            return (
                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
                frame.x +
                " " +
                frame.y +
                " " +
                frame.width +
                " " +
                frame.height +
                '"' +
                miniRootAttrs +
                ' overflow="visible" preserveAspectRatio="none">' +
                resources +
                inner +
                "</svg>"
            );
        }

        function svgUserToCanvasScale(svg, declaredVb, unitsPerCm) {
            const sheetWpx = parseSvgLength(svg.getAttribute("width"), 0);
            const pxPerCm = __S.CSS_PPI / 2.54;
            if (sheetWpx > 0 && declaredVb && declaredVb.width > 0) {
                return sheetWpx / declaredVb.width;
            }
            if (unitsPerCm == null) {
                return 1;
            }
            return pxPerCm / unitsPerCm;
        }

        function createBoxFromSvgObject(spec) {
            let frame = spec.frame;
            let markup = spec.markup;
            let inner = spec.inner;
            // Normal import (spec.exactSize): keep source size exactly — no 8px floor / MAX clamp
            // (relative spacing must not change). Task Planner restore keeps legacy clamp.
            const minSide = spec.exactSize ? 0.01 : 8;
            const maxSide = spec.exactSize ? Infinity : __S.MAX_CANVAS_PX;
            let width = Math.min(maxSide, Math.max(minSide, Number(spec.widthPx) || minSide));
            let height = Math.min(maxSide, Math.max(minSide, Number(spec.heightPx) || minSide));
            // Store stroke from SOURCE markup (document units -> canvas px) before visibility boost.
            // outsideStrokeWidth(*2) is paint-only — never bake it (or boost factor) into strokeWidth.
            let detectedSource = null;
            try {
                detectedSource = detectSvgPaint(
                    new DOMParser().parseFromString(markup, "image/svg+xml").documentElement
                );
            } catch (eDetect) {
                detectedSource = null;
            }
            const strokeImport = strokeImportFromDetected(
                detectedSource,
                width,
                frame && frame.width
            );
            // Stored markup / frame(viewBox) / width / height / strokeWidth come from SOURCE only.
            // Sub-pixel hairline visibility is display-only: applyHairlineDisplayBoost (scoped CSS
            // outside the SVG DOM), never baked into markup, frame, or size.
            let detected = detectedSource;
            try {
                detected = detectSvgPaint(
                    new DOMParser().parseFromString(markup, "image/svg+xml").documentElement
                );
            } catch (eAfter) {
                // keep detectedSource
            }
            if (!detected) {
                detected = { fill: "#111827", paintMode: "single" };
            }
            return normalizeBoxStrokeModel({
                id: __S.nextId++,
                kind: "svg",
                // Source join (never force miter over a round declared in the file).
                ...detectSvgStrokeSourceFields(markup),
                name: spec.name || "svg",
                sourceIndex: spec.sourceIndex,
                x: Number(spec.x) || 0,
                y: Number(spec.y) || 0,
                width: width,
                height: height,
                viewBox: {
                    x: frame.x,
                    y: frame.y,
                    width: frame.width,
                    height: frame.height,
                },
                svgMarkup: markup,
                svgInner: inner,
                svgMarkupOriginal: markup,
                svgInnerOriginal: inner,
                unitsPerCm: spec.unitsPerCm,
                fill: detected.fill,
                stroke: strokeImport.stroke,
                strokeWidth: strokeImport.strokeWidth,
                originalFill: detected.fill,
                originalStroke: strokeImport.stroke,
                fillOverride: false,
                strokeOverride: strokeImport.strokeOverride,
                paintMode: detected.paintMode || "single",
                convertedFromText: !!spec.fromTaskPlanner,
                preserveAspectRatio: "none",
                rotation: Number(spec.rotation) || 0,
                flipX: !!spec.flipX,
                flipY: !!spec.flipY,
                visible: true,
            }, true);
        }

        function addSvgObjects(parsed) {
            const specs = (parsed && parsed.objects) || [];
            if (!specs.length) {
                throw new Error("محتوای SVG خالی است.");
            }

            pushHistory();
            const created = [];
            specs.forEach(function (spec) {
                const box = createBoxFromSvgObject(spec);
                __S.boxes.push(box);
                createSvgElement(box);
                created.push(box);
            });

            let maxRight = 0;
            let maxBottom = 0;
            let sumCx = 0;
            let sumCy = 0;
            created.forEach(function (box) {
                maxRight = Math.max(maxRight, box.x + box.width);
                maxBottom = Math.max(maxBottom, box.y + box.height);
                sumCx += box.x + box.width / 2;
                sumCy += box.y + box.height / 2;
            });
            ensureCanvasFits(maxRight + __S.CANVAS_GROW_PAD, maxBottom + __S.CANVAS_GROW_PAD);
            revealCanvasPoint(sumCx / created.length, sumCy / created.length);
            setSelection(
                created.map(function (box) {
                    return box.id;
                }),
                { styleOwner: "first", silent: true }
            );
            renderList();
            updateSelectionStatus();
            const baseName = (parsed.fileName || "svg").replace(/\\.svg$/i, "");
            setStatus(
                "SVG «" +
                    baseName +
                    "» — " +
                    created.length +
                    " شیء منطقی (مثل Corel) اضافه شد"
            );
            return created;
        }

        function buildTpRestoredObjectSpecs(svg) {
            const groups = Array.from(svg.querySelectorAll("[data-tp-w]")).filter(function (el) {
                return !el.parentElement || !el.parentElement.closest("[data-tp-w]");
            });
            const resources = collectSvgResourceMarkup(svg);
            const unitsPerCm = inferUnitsPerCm(svg, readDeclaredViewBox(svg));
            return groups
                .map(function (g, index) {
                    const x = parseFloat(g.getAttribute("data-tp-x"));
                    const y = parseFloat(g.getAttribute("data-tp-y"));
                    const w = parseFloat(g.getAttribute("data-tp-w"));
                    const h = parseFloat(g.getAttribute("data-tp-h"));
                    const vbParts = String(g.getAttribute("data-tp-vb") || "")
                        .trim()
                        .split(/[\\s,]+/)
                        .map(Number);
                    const vb =
                        vbParts.length === 4 &&
                        vbParts.every(function (n) {
                            return Number.isFinite(n);
                        })
                            ? { x: vbParts[0], y: vbParts[1], width: vbParts[2], height: vbParts[3] }
                            : { x: 0, y: 0, width: w, height: h };
                    if (!(w > 0 && h > 0 && vb.width > 0 && vb.height > 0)) {
                        return null;
                    }
                    g.removeAttribute("transform");
                    const clone = g.cloneNode(true);
                    ["data-tp-x", "data-tp-y", "data-tp-w", "data-tp-h", "data-tp-r", "data-tp-vb"].forEach(
                        function (attr) {
                            clone.removeAttribute(attr);
                        }
                    );
                    const inner =
                        resources + new XMLSerializer().serializeToString(clone);
                    const markup =
                        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
                        vb.x +
                        " " +
                        vb.y +
                        " " +
                        vb.width +
                        " " +
                        vb.height +
                        '" overflow="visible" preserveAspectRatio="none">' +
                        inner +
                        "</svg>";
                    return {
                        name: (g.getAttribute("id") || "tp") + (groups.length > 1 ? " " + (index + 1) : ""),
                        x: x,
                        y: y,
                        widthPx: w,
                        heightPx: h,
                        frame: vb,
                        markup: markup,
                        inner: inner,
                        unitsPerCm: unitsPerCm,
                        fromTaskPlanner: true,
                        rotation: parseFloat(g.getAttribute("data-tp-r")) || 0,
                    };
                })
                .filter(Boolean);
        }


        function addSvgItem(parsed, fileName) {
            const exact = !!parsed.exactSize;
            const width = exact
                ? Math.max(0.01, Number(parsed.widthPx) || 100)
                : Math.min(__S.MAX_CANVAS_PX, Math.max(8, Number(parsed.widthPx) || 100));
            const height = exact
                ? Math.max(0.01, Number(parsed.heightPx) || 100)
                : Math.min(__S.MAX_CANVAS_PX, Math.max(8, Number(parsed.heightPx) || 100));
            // Explicit origin: Task Planner single-box restore, or placeImportedSvg (import modes).
            // Fresh SVG imports leave origin unset → center on current viewport.
            const hasOrigin = Number.isFinite(parsed.originX) && Number.isFinite(parsed.originY);
            const pos = hasOrigin ? null : placementAtCanvasCenter(width, height);
            const x = hasOrigin ? Number(parsed.originX) || 0 : pos.x;
            const y = hasOrigin ? Number(parsed.originY) || 0 : pos.y;
            const detected = detectSvgPaint(
                new DOMParser().parseFromString(parsed.markup, "image/svg+xml").documentElement
            );
            const vbW = parsed.viewBox && parsed.viewBox.width;
            const strokeImport = strokeImportFromDetected(detected, width, vbW);

            const box = {
                id: __S.nextId++,
                kind: "svg",
                name: (fileName || "svg").replace(/\.svg$/i, ""),
                x: x,
                y: y,
                width: width,
                height: height,
                viewBox: parsed.viewBox,
                svgMarkup: parsed.markup,
                svgInner: parsed.inner,
                svgMarkupOriginal: parsed.markup,
                svgInnerOriginal: parsed.inner,
                unitsPerCm: parsed.unitsPerCm,
                fill: detected.fill,
                stroke: strokeImport.stroke,
                strokeWidth: strokeImport.strokeWidth,
                originalFill: detected.fill,
                originalStroke: strokeImport.stroke,
                fillOverride: false,
                strokeOverride: strokeImport.strokeOverride,
                paintMode: detected.paintMode || "single",
                convertedFromText: !!parsed.fromTaskPlanner,
                rotation: Number(parsed.rotation) || 0,
                flipX: !!parsed.flipX,
                flipY: !!parsed.flipY,
            };
            Object.assign(box, detectSvgStrokeSourceFields(parsed.markup));
            normalizeBoxStrokeModel(box, true);
            if (parsed.preserveAspectRatio) {
                box.preserveAspectRatio = parsed.preserveAspectRatio;
            }
            pushHistory();
            __S.boxes.push(box);
            createSvgElement(box);
            ensureCanvasFits(x + width + __S.CANVAS_GROW_PAD, y + height + __S.CANVAS_GROW_PAD);
            if (!hasOrigin || parsed.revealAfterPlace) {
                revealCanvasPoint(x + width / 2, y + height / 2);
            }
            selectBox(box.id);
            renderList();
            const cmW = width / (__S.CSS_PPI / 2.54);
            const cmH = height / (__S.CSS_PPI / 2.54);
            setStatus(
                "SVG «" +
                    box.name +
                    "» اضافه شد — اندازه واقعی: " +
                    cmW.toFixed(2) +
                    "×" +
                    cmH.toFixed(2) +
                    " cm"
            );
            return box;
        }

        return {
            parentTransformList,
            withMountedSvg,
            roundSvgStrokeNumber,
            scaleSvgMarkupStrokes,
            patchSvgMarkupViewBox,
            extractSvgInnerMarkup,
            ensureMiniSvgStrokeVisibility,
            contentFramesOutsideDeclaredPage,
            ancestorPresentationOpenTag,
            buildMiniSvgForLogicalObject,
            svgUserToCanvasScale,
            createBoxFromSvgObject,
            addSvgObjects,
            buildTpRestoredObjectSpecs,
            addSvgItem,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignSvgObjects = { create };
})();
