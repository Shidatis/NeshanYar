/**
 * DesignText — moved verbatim from designs.js (designs-text.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            applyBoxStyles,
            boxRotation,
            collectSvgResourceMarkup,
            createSvgElement,
            cssColorToHex,
            escapeXml,
            exitTextEdit,
            getSelected,
            isInvisibleFrameRect,
            isPaintNone,
            isSvgItem,
            measureSvgContentBox,
            normalizeBoxStrokeModel,
            normalizeFillHex,
            pushHistory,
            refreshSvgPaint,
            removeHairlineStyle,
            renderList,
            selectBox,
            setStatus,
            syncPanelFromSelected,
        } = editor;

        function pxToCorelUnits(px) {
            if (window.DesignVector && typeof DesignVector.pxToCorelUnits === "function") {
                return DesignVector.pxToCorelUnits(px);
            }
            return Math.round(Number(px) * ((2.54 / __S.CSS_PPI) * 1000));
        }

        function getCorelStyleRegistry() {
            if (window.DesignVector && typeof DesignVector.getCorelStyleRegistry === "function") {
                return DesignVector.getCorelStyleRegistry();
            }
            throw new Error("ماژول DesignVector بارگذاری نشده است.");
        }

        /**
         * Bake textScaleX/Y into path geometry around the text-box content origin
         * (0,0), matching CSS transform-origin: 0 0 on .design-textbox-content.
         * Paths must already be natural (fontSize, unscaled frame). Does not scale
         * by box.width/textBaseWidth.
         */
        function transformTextPathsToVisualGeometry(box, paths) {
            const list = Array.isArray(paths) ? paths : [];
            const scaleX = Number(box && box.textScaleX) || 1;
            const scaleY = Number(box && box.textScaleY) || 1;
            if (scaleX === 1 && scaleY === 1) {
                return list;
            }
            const transform =
                window.DesignGeometry && typeof DesignGeometry.transformPath === "function"
                    ? DesignGeometry.transformPath
                    : null;
            if (!transform) {
                return list;
            }
            return list.map(function (item) {
                if (!item || !item.d) {
                    return item;
                }
                const baked = transform(item.d, {
                    scaleX: scaleX,
                    scaleY: scaleY,
                });
                if (!baked || String(baked).replace(/[\sMZLz]/gi, "").length < 3) {
                    return item;
                }
                const next = Object.assign({}, item);
                next.d = baked;
                return next;
            });
        }

        function textBoxToPaths(box, options) {
            if (!window.DesignVector || typeof DesignVector.textBoxToWeldedPath !== "function") {
                return Promise.reject(new Error("کتابخانه تبدیل به منحنی (opentype/paper) در دسترس نیست."));
            }
            return DesignVector.textBoxToWeldedPath(box, options);
        }

        function usableCurvePaths(result) {
            return ((result && result.paths) || []).filter(function (p) {
                return p && p.d && String(p.d).replace(/[\sMZ]/gi, "").length > 0;
            });
        }

        function buildCurvesSvgFromPaths(width, height, paths) {
            const w = Math.max(1, Number(width) || 1);
            const h = Math.max(1, Number(height) || 1);
            const inner = paths
                .map(function (item) {
                    const fill = escapeXml(item.fill || "#000000");
                    return (
                        `<path d="${item.d}" fill="${fill}" fill-rule="nonzero" stroke="none"` +
                        (item.role ? ` data-role="${escapeXml(item.role)}"` : "") +
                        `/>`
                    );
                })
                .join("");
            return {
                viewBox: { x: 0, y: 0, width: w, height: h },
                markup:
                    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" overflow="visible" preserveAspectRatio="none">` +
                    inner +
                    `</svg>`,
                inner: inner,
            };
        }

        function boundsFromPathData(d) {
            const tokens = String(d || "")
                .replace(/,/g, " ")
                .trim()
                .match(/[MmLlHhVvCcSsQqTtAaZz]|-?\d*\.?\d+(?:e[-+]?\d+)?/g);
            if (!tokens || tokens.length < 3) {
                return null;
            }
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            let found = false;
            let i = 0;
            let x = 0;
            let y = 0;
            let cmd = "L";
            function add(px, py) {
                if (!Number.isFinite(px) || !Number.isFinite(py)) {
                    return;
                }
                found = true;
                minX = Math.min(minX, px);
                minY = Math.min(minY, py);
                maxX = Math.max(maxX, px);
                maxY = Math.max(maxY, py);
            }
            function take() {
                return Number(tokens[i++]);
            }
            while (i < tokens.length) {
                const t = tokens[i];
                if (/^[MmLlHhVvCcSsQqTtAaZz]$/.test(t)) {
                    cmd = t;
                    i++;
                    if (/^[Zz]$/.test(cmd)) {
                        continue;
                    }
                }
                const rel = cmd === cmd.toLowerCase();
                const uc = cmd.toUpperCase();
                if (!(i < tokens.length) || !Number.isFinite(Number(tokens[i]))) {
                    break;
                }
                if (uc === "M" || uc === "L" || uc === "T") {
                    let nx = take();
                    let ny = take();
                    if (rel) {
                        nx += x;
                        ny += y;
                    }
                    x = nx;
                    y = ny;
                    add(x, y);
                    if (uc === "M") {
                        cmd = rel ? "l" : "L";
                    }
                } else if (uc === "H") {
                    let nx = take();
                    if (rel) {
                        nx += x;
                    }
                    x = nx;
                    add(x, y);
                } else if (uc === "V") {
                    let ny = take();
                    if (rel) {
                        ny += y;
                    }
                    y = ny;
                    add(x, y);
                } else if (uc === "C") {
                    let x1 = take();
                    let y1 = take();
                    let x2 = take();
                    let y2 = take();
                    let nx = take();
                    let ny = take();
                    if (rel) {
                        x1 += x;
                        y1 += y;
                        x2 += x;
                        y2 += y;
                        nx += x;
                        ny += y;
                    }
                    add(x1, y1);
                    add(x2, y2);
                    x = nx;
                    y = ny;
                    add(x, y);
                } else if (uc === "S" || uc === "Q") {
                    let x1 = take();
                    let y1 = take();
                    let nx = take();
                    let ny = take();
                    if (rel) {
                        x1 += x;
                        y1 += y;
                        nx += x;
                        ny += y;
                    }
                    add(x1, y1);
                    x = nx;
                    y = ny;
                    add(x, y);
                } else if (uc === "A") {
                    take();
                    take();
                    take();
                    take();
                    take();
                    let nx = take();
                    let ny = take();
                    if (rel) {
                        nx += x;
                        ny += y;
                    }
                    x = nx;
                    y = ny;
                    add(x, y);
                } else {
                    i++;
                }
            }
            if (!found || !(maxX > minX) || !(maxY > minY)) {
                return null;
            }
            return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
        }

        function unionPathBounds(paths) {
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            let found = false;
            (paths || []).forEach(function (item) {
                const b = boundsFromPathData(item && item.d);
                if (!b) {
                    return;
                }
                found = true;
                minX = Math.min(minX, b.x);
                minY = Math.min(minY, b.y);
                maxX = Math.max(maxX, b.x + b.width);
                maxY = Math.max(maxY, b.y + b.height);
            });
            if (!found) {
                return null;
            }
            return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
        }

        function fitCurvesToGlyphBounds(originX, originY, originW, originH, paths, strokeWidth) {
            const parsed = buildCurvesSvgFromPaths(originW, originH, paths);
            let content = unionPathBounds(paths);
            if (!content || !(content.width > 0 && content.height > 0)) {
                try {
                    const doc = new DOMParser().parseFromString(parsed.markup, "image/svg+xml");
                    const svg = doc.documentElement;
                    if (svg && String(svg.tagName).toLowerCase() === "svg") {
                        content = measureSvgContentBox(svg);
                    }
                } catch (e) {
                    content = null;
                }
            }
            if (!content || !(content.width > 0 && content.height > 0)) {
                return {
                    parsed: parsed,
                    x: originX,
                    y: originY,
                    width: originW,
                    height: originH,
                };
            }
            const pad = Math.max(2, (Number(strokeWidth) || 0) + 2);
            const frame = {
                x: content.x - pad,
                y: content.y - pad,
                width: content.width + pad * 2,
                height: content.height + pad * 2,
            };
            return {
                parsed: {
                    viewBox: frame,
                    markup:
                        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${frame.x} ${frame.y} ${frame.width} ${frame.height}" overflow="visible" preserveAspectRatio="none">` +
                        parsed.inner +
                        `</svg>`,
                    inner: parsed.inner,
                },
                x: originX + frame.x,
                y: originY + frame.y,
                width: frame.width,
                height: frame.height,
            };
        }

        function convertSelectedTextToCurves() {
            const box = getSelected();
            if (!box || isSvgItem(box)) {
                return;
            }
            if (!(box.text || "").trim()) {
                setStatus("متن خالی را نمی‌توان به منحنی تبدیل کرد.");
                return;
            }

            if (__S.els.convertBtn) {
                __S.els.convertBtn.disabled = true;
            }
            exitTextEdit();
            setStatus("در حال تبدیل به منحنی…");

            textBoxToPaths(box, { scaleToCorel: false, origin: "box", joiningClusters: true })
                .then(function (result) {
                    const paths = transformTextPathsToVisualGeometry(box, usableCurvePaths(result));
                    if (!paths.length) {
                        throw new Error("مسیر منحنی ساخته نشد.");
                    }

                    pushHistory();
                    const width = Math.max(1, box.width || (box.el && box.el.offsetWidth) || 1);
                    const height = Math.max(1, box.height || (box.el && box.el.offsetHeight) || 1);
                    const strokeWidth = Number(box.strokeWidth) || 0;
                    // pathها از قبل در مختصات همان باکس متن‌اند؛ برش به ink ابعاد را کوچک می‌کند.
                    const parsed = buildCurvesSvgFromPaths(width, height, paths);
                    const name = (box.text || "").replace(/\s+/g, " ").trim().slice(0, 28) || "منحنی";
                    const fill = normalizeFillHex(box.fill || "#111827");
                    const stroke = normalizeFillHex(box.stroke || "#111827");

                    if (box.el) {
                        box.el.remove();
                    }

                    box.kind = "svg";
                    box.convertedFromText = true;
                    box.name = name;
                    box.width = width;
                    box.height = height;
                    box.viewBox = parsed.viewBox;
                    box.svgMarkup = parsed.markup;
                    box.svgInner = parsed.inner;
                    box.svgMarkupOriginal = parsed.markup;
                    box.svgInnerOriginal = parsed.inner;
                    box.unitsPerCm = null;
                    box.fill = fill;
                    box.stroke = stroke;
                    box.strokeWidth = strokeWidth;
                    box.originalFill = fill;
                    box.originalStroke = stroke;
                    box.fillOverride = false;
                    box.strokeOverride = strokeWidth > 0;

                    delete box.text;
                    delete box.fontFamily;
                    delete box.fontSize;
                    delete box.letterSpacing;
                    delete box.charFills;
                    delete box.weld;
                    delete box.input;
                    delete box.preview;
                    delete box.selectionLayer;
                    delete box._textLayout;
                    delete box.handle;
                    delete box.rotateHandle;
                    delete box.weldLayer;
                    delete box._selStart;
                    delete box._selEnd;
                    delete box.textScaleX;
                    delete box.textScaleY;
                    delete box.textBaseWidth;
                    delete box.textBaseHeight;

                    createSvgElement(box);
                    __S.boxes.forEach(function (item) {
                        applyBoxStyles(item);
                    });
                    renderList();
                    syncPanelFromSelected();
                    const glyphWarnings = (result && result.warnings) || [];
                    const convertedMsg = "متن به منحنی تبدیل شد. برای رنگ جداگانه، «جدا کردن اجزا» را بزنید.";
                    setStatus(glyphWarnings.length ? glyphWarnings.join("\n") + "\n" + convertedMsg : convertedMsg);
                })
                .catch(function (err) {
                    console.error(err);
                    setStatus(err && err.message ? err.message : "تبدیل به منحنی ناموفق بود.");
                })
                .finally(function () {
                    if (__S.els.convertBtn) {
                        __S.els.convertBtn.disabled = false;
                    }
                });
        }

        function svgShapeSelector() {
            return "path, polygon, polyline, rect, circle, ellipse, line";
        }

        function listSvgShapeElements(svg) {
            if (!svg || !svg.querySelectorAll) {
                return [];
            }
            return Array.from(svg.querySelectorAll(svgShapeSelector())).filter(function (el) {
                if (el.closest("[data-outside-stroke]")) {
                    return false;
                }
                return !isInvisibleFrameRect(el);
            });
        }

        function parseFillRuleToken(value) {
            const token = String(value || "")
                .trim()
                .toLowerCase();
            if (token === "evenodd" || token === "even-odd") {
                return "evenodd";
            }
            if (token === "nonzero" || token === "non-zero") {
                return "nonzero";
            }
            return "";
        }

        function ownFillRule(el) {
            if (!el || typeof el.getAttribute !== "function") {
                return "";
            }
            const fromAttr = parseFillRuleToken(el.getAttribute("fill-rule"));
            if (fromAttr) {
                return fromAttr;
            }
            return parseFillRuleToken(el.style && el.style.fillRule);
        }

        // fill-rule در SVG ارث‌بری می‌شود؛ attribute، سپس والدها، سپس computed CSS.
        function effectiveFillRule(el) {
            let node = el;
            while (node) {
                const rule = ownFillRule(node);
                if (rule) {
                    return rule;
                }
                node = node.parentElement;
            }
            if (el && el.isConnected && typeof getComputedStyle === "function") {
                try {
                    const computed = parseFillRuleToken(getComputedStyle(el).fillRule);
                    if (computed) {
                        return computed;
                    }
                } catch (e) {
                    // detached / non-rendered nodes
                }
            }
            return "nonzero";
        }

        function explodeShapeElements(svg) {
            const expanded = [];
            // Same split as imported SVG: subpaths, containment, hole stays with its outer.
            // data-role is metadata only (body/dot) and must not skip inspecting path d.
            const splitter =
                window.DesignVector && typeof DesignVector.splitCompoundPath === "function"
                    ? DesignVector.splitCompoundPath
                    : null;
            listSvgShapeElements(svg).forEach(function (el) {
                const tag = String(el.tagName || "").toLowerCase().replace(/^.*:/, "");
                if (tag !== "path") {
                    expanded.push(el);
                    return;
                }
                const d = el.getAttribute("d") || "";
                const rule = effectiveFillRule(el);
                const parts = splitter ? splitter(d, rule) : [{ d: d, fillRule: rule }];
                if (!parts || parts.length <= 1) {
                    expanded.push(el);
                    return;
                }
                const role = String(el.getAttribute("data-role") || "").toLowerCase();
                parts.forEach(function (part) {
                    if (!part || !part.d) {
                        return;
                    }
                    const clone = el.cloneNode(true);
                    clone.setAttribute("d", part.d);
                    clone.setAttribute("fill-rule", part.fillRule || rule);
                    // Break Apart reads the live element's effective paint (not serialized).
                    clone.__dnBreakSource = el;
                    if (role === "body" || role === "dot") {
                        clone.setAttribute("data-role", role);
                    }
                    expanded.push(clone);
                });
            });
            return expanded;
        }

        function getTextBreakApartParts(box) {
            if (!box) {
                return [];
            }
            if (!box.liveSvg && isSvgItem(box)) {
                refreshSvgPaint(box);
            }
            const svg = box.liveSvg;
            if (!svg) {
                return [];
            }
            // Break Apart returns the split parts directly. Do not re-weld here.
            // Text-to-curves still welds connected letter bodies on its own path.
            return explodeShapeElements(svg);
        }

        function explodeImportedSvgElements(svg) {
            const expanded = [];
            const splitter =
                window.DesignVector && typeof DesignVector.splitCompoundPath === "function"
                    ? DesignVector.splitCompoundPath
                    : null;
            listSvgShapeElements(svg).forEach(function (el) {
                const tag = String(el.tagName || "").toLowerCase().replace(/^.*:/, "");
                const rule = effectiveFillRule(el);
                if (tag !== "path") {
                    expanded.push({ sourceElement: el, d: null, fillRule: rule });
                    return;
                }
                const d = el.getAttribute("d") || "";
                const parts = splitter ? splitter(d, rule) : [{ d: d, fillRule: rule }];
                if (!parts || parts.length <= 1) {
                    expanded.push({ sourceElement: el, d: d || null, fillRule: rule });
                    return;
                }
                parts.forEach(function (part) {
                    if (!part || !part.d) {
                        return;
                    }
                    expanded.push({
                        sourceElement: el,
                        d: part.d,
                        fillRule: part.fillRule || rule,
                    });
                });
            });
            return expanded;
        }

        function getSvgBreakApartParts(box) {
            if (!box) {
                return [];
            }
            if (!box.liveSvg && isSvgItem(box)) {
                refreshSvgPaint(box);
            }
            const svg = box.liveSvg;
            if (!svg) {
                return [];
            }
            // SVG وارداتی: بدون weldExplodedParts
            return explodeImportedSvgElements(svg);
        }

        function getBreakApartParts(box) {
            if (!box || !isSvgItem(box)) {
                return [];
            }
            if (box.convertedFromText) {
                return getTextBreakApartParts(box);
            }
            return getSvgBreakApartParts(box);
        }

        function countSvgShapes(box) {
            if (!box) {
                return 0;
            }
            return getBreakApartParts(box).length;
        }

        function updateBreakApartButton(box) {
            if (!__S.els.breakApartBtn) {
                return;
            }
            const count = isSvgItem(box) ? countSvgShapes(box) : 0;
            __S.els.breakApartBtn.disabled = count < 2;
        }

        function ancestorTransformList(el, svg) {
            const transforms = [];
            let node = el;
            while (node && node !== svg) {
                const t = node.getAttribute && node.getAttribute("transform");
                if (t) {
                    transforms.unshift(t);
                }
                node = node.parentElement;
            }
            return transforms;
        }

        function measureDetachedShapeBBox(el) {
            if (!el) {
                return null;
            }
            const host = document.createElement("div");
            host.style.cssText =
                "position:absolute;left:-99999px;top:0;width:800px;height:800px;overflow:visible;opacity:0;pointer-events:none;";
            const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
            svg.setAttribute("width", "800");
            svg.setAttribute("height", "800");
            svg.style.overflow = "visible";
            const clone = el.cloneNode(true);
            svg.appendChild(clone);
            host.appendChild(svg);
            document.body.appendChild(host);
            try {
                if (typeof clone.getBBox !== "function") {
                    return null;
                }
                const b = clone.getBBox();
                if (!b || !(b.width > 0.05) || !(b.height > 0.05)) {
                    return null;
                }
                return { x: b.x, y: b.y, width: b.width, height: b.height };
            } catch (e) {
                return null;
            } finally {
                host.remove();
            }
        }

        function elementBBoxInSvgUserSpace(el, svg) {
            if (!el || !svg || typeof el.getBBox !== "function") {
                return null;
            }
            let b;
            try {
                b = el.getBBox();
            } catch (e) {
                return null;
            }
            if (!b || !(b.width > 0.0001) || !(b.height > 0.0001)) {
                return null;
            }

            const elMatrix = typeof el.getScreenCTM === "function" ? el.getScreenCTM() : null;
            const rootMatrix = typeof svg.getScreenCTM === "function" ? svg.getScreenCTM() : null;
            if (!elMatrix || !rootMatrix) {
                return { x: b.x, y: b.y, width: b.width, height: b.height };
            }

            let matrix;
            try {
                matrix = rootMatrix.inverse().multiply(elMatrix);
            } catch (e) {
                return null;
            }

            const points = [
                [b.x, b.y],
                [b.x + b.width, b.y],
                [b.x, b.y + b.height],
                [b.x + b.width, b.y + b.height],
            ];
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            points.forEach(function (xy) {
                let p;
                if (typeof DOMPoint === "function") {
                    p = new DOMPoint(xy[0], xy[1]).matrixTransform(matrix);
                } else if (typeof svg.createSVGPoint === "function") {
                    const pt = svg.createSVGPoint();
                    pt.x = xy[0];
                    pt.y = xy[1];
                    p = pt.matrixTransform(matrix);
                } else {
                    p = { x: xy[0], y: xy[1] };
                }
                minX = Math.min(minX, p.x);
                minY = Math.min(minY, p.y);
                maxX = Math.max(maxX, p.x);
                maxY = Math.max(maxY, p.y);
            });
            return {
                x: minX,
                y: minY,
                width: maxX - minX,
                height: maxY - minY,
            };
        }

        function shapeBBoxInSvg(svg, el) {
            if (!svg || !el) {
                return null;
            }
            if (svg.contains && svg.contains(el)) {
                const b = elementBBoxInSvgUserSpace(el, svg);
                if (b && b.width > 0.0001 && b.height > 0.0001) {
                    return b;
                }
            }
            const detached = measureDetachedShapeBBox(el);
            if (detached) {
                return detached;
            }
            return null;
        }

        /**
         * BBox for a Break Apart part. Prefer live sourceElement (keeps ancestor CTM).
         * When overrideD is set (split compound path), temporarily apply it on the
         * live node, measure, then restore — avoids detached-clone transform loss.
         */
        function shapeBBoxForBreakApartPart(svg, sourceEl, overrideD) {
            if (!sourceEl) {
                return null;
            }
            const d = overrideD != null && String(overrideD).trim() !== "" ? String(overrideD) : null;
            if (!d) {
                return shapeBBoxInSvg(svg, sourceEl);
            }
            const tag = String(sourceEl.tagName || "").toLowerCase().replace(/^.*:/, "");
            if (tag !== "path" || typeof sourceEl.getAttribute !== "function") {
                return shapeBBoxInSvg(svg, sourceEl);
            }
            const prevD = sourceEl.getAttribute("d");
            try {
                sourceEl.setAttribute("d", d);
                return shapeBBoxInSvg(svg, sourceEl);
            } finally {
                if (prevD == null) {
                    sourceEl.removeAttribute("d");
                } else {
                    sourceEl.setAttribute("d", prevD);
                }
            }
        }

        function extractShapeMarkup(svg, el, overrideD, overrideFillRule, paint) {
            const clone = el.cloneNode(true);
            if (overrideD != null && String(overrideD).trim() !== "") {
                clone.setAttribute("d", overrideD);
            }
            if (overrideFillRule) {
                clone.setAttribute("fill-rule", overrideFillRule);
            }
            if (paint) {
                bakeBreakApartPaint(clone, paint, overrideFillRule);
            }
            const markup = new XMLSerializer().serializeToString(clone);
            const transforms = ancestorTransformList(el, svg);
            if (!transforms.length) {
                return markup;
            }
            return `<g transform="${transforms.join(" ")}">${markup}</g>`;
        }

        // Scale از Geometry Model؛ نه از measure دوبارهٔ DOM (جلوگیری از drift زیرپیکسلی).
        function getSvgRenderMapping(box) {
            const vb = box && box.viewBox;
            if (!vb || !(vb.width > 0) || !(vb.height > 0)) {
                return null;
            }
            const width = Number(box.width);
            const height = Number(box.height);
            if (!(width > 0) || !(height > 0)) {
                return null;
            }
            const preserve =
                box.preserveAspectRatio ||
                (box.convertedFromText || box.shapeKind ? "none" : "xMidYMid meet");
            const sx = width / vb.width;
            const sy = height / vb.height;
            if (String(preserve).indexOf("none") >= 0) {
                return {
                    scaleX: sx,
                    scaleY: sy,
                    offsetX: 0,
                    offsetY: 0,
                    vb: { x: Number(vb.x) || 0, y: Number(vb.y) || 0, width: vb.width, height: vb.height },
                };
            }
            // e2: full preserveAspectRatio like the browser (9 alignments, meet/slice); the old
            // xMidYMid meet arithmetic is kept bit-identical. Same rule as the export bake.
            const tokens = String(preserve).trim().split(/\s+/).filter(function (t) {
                return t && t.toLowerCase() !== "defer";
            });
            const align = (tokens[0] || "xMidYMid").toLowerCase();
            const slice = (tokens[1] || "meet").toLowerCase() === "slice";
            const scale = slice ? Math.max(sx, sy) : Math.min(sx, sy);
            const fx = align.indexOf("xmin") === 0 ? 0 : align.indexOf("xmax") === 0 ? 1 : 0.5;
            const fy = /ymin$/.test(align) ? 0 : /ymax$/.test(align) ? 1 : 0.5;
            return {
                scaleX: scale,
                scaleY: scale,
                offsetX: fx === 0.5 ? (width - vb.width * scale) / 2 : (width - vb.width * scale) * fx,
                offsetY: fy === 0.5 ? (height - vb.height * scale) / 2 : (height - vb.height * scale) * fy,
                vb: { x: Number(vb.x) || 0, y: Number(vb.y) || 0, width: vb.width, height: vb.height },
            };
        }

        function resolveBreakApartShape(shapeOrEl) {
            // New imported-SVG descriptors: { sourceElement, d, fillRule }
            // Legacy / text-path still pass a live or cloned Element.
            if (shapeOrEl && shapeOrEl.sourceElement) {
                return {
                    sourceElement: shapeOrEl.sourceElement,
                    d: shapeOrEl.d != null ? shapeOrEl.d : null,
                    fillRule: shapeOrEl.fillRule || "",
                };
            }
            if (shapeOrEl && shapeOrEl.nodeType === 1) {
                const tag = String(shapeOrEl.tagName || "").toLowerCase().replace(/^.*:/, "");
                return {
                    sourceElement: shapeOrEl,
                    d: tag === "path" ? shapeOrEl.getAttribute("d") || null : null,
                    fillRule: "",
                };
            }
            return null;
        }

        // Effective (computed) paint of a live shape, so each Break Apart piece keeps the exact
        // look: class/CSS/inherited paint, ancestor opacity, element→viewBox scale.
        const BREAK_PAINT_PROPS = [
            "fill", "fill-opacity", "fill-rule", "stroke", "stroke-width", "stroke-opacity",
            "stroke-linejoin", "stroke-linecap", "stroke-miterlimit", "stroke-dasharray",
            "stroke-dashoffset", "paint-order", "vector-effect", "visibility",
            "clip-path", "mask", "filter", "marker-start", "marker-mid", "marker-end",
        ];

        function readBreakApartPaint(live, svg) {
            if (!live || !live.isConnected || typeof getComputedStyle !== "function") {
                return null;
            }
            let cs;
            try {
                cs = getComputedStyle(live);
            } catch (e) {
                return null;
            }
            const props = {};
            BREAK_PAINT_PROPS.forEach(function (name) {
                const v = cs.getPropertyValue(name);
                if (v != null && String(v).trim() !== "") {
                    props[name] = String(v).trim();
                }
            });
            let opacity = 1;
            let node = live;
            while (node && node.nodeType === 1 && node !== svg) {
                try {
                    const o = parseFloat(getComputedStyle(node).opacity);
                    if (Number.isFinite(o)) {
                        opacity *= o;
                    }
                } catch (e) {
                    // ignore
                }
                node = node.parentElement;
            }
            let ctmScale = 1;
            try {
                const a = svg.getScreenCTM();
                const b = live.getScreenCTM();
                if (a && b) {
                    const m = a.inverse().multiply(b);
                    const det = Math.abs(m.a * m.d - m.b * m.c);
                    if (det > 0 && Number.isFinite(det)) {
                        ctmScale = Math.sqrt(det);
                    }
                }
            } catch (e) {
                // ignore
            }
            return { props: props, opacity: opacity, ctmScale: ctmScale };
        }

        function isSolidOpaquePaint(value) {
            const v = String(value || "").trim();
            if (!v || isPaintNone(v) || /^url\(/i.test(v)) {
                return false;
            }
            const m = v.match(/^rgba\(\s*[\d.]+\s*,\s*[\d.]+\s*,\s*[\d.]+\s*,\s*([\d.]+)\s*\)$/i);
            return !(m && Number(m[1]) < 1);
        }

        /** Bake the effective paint inline on the piece clone (and drop class) so it no longer
         *  depends on selectors / ancestors that the mini SVG does not have. */
        function bakeBreakApartPaint(clone, paint, overrideFillRule) {
            if (!clone || !paint || !clone.style) {
                return;
            }
            Object.keys(paint.props).forEach(function (name) {
                clone.style.setProperty(name, paint.props[name]);
            });
            if (overrideFillRule) {
                clone.style.setProperty("fill-rule", overrideFillRule);
            }
            clone.style.setProperty("opacity", String(paint.opacity));
            clone.removeAttribute("class");
            Array.from(clone.querySelectorAll ? clone.querySelectorAll("[class]") : []).forEach(function (child) {
                child.removeAttribute("class");
            });
        }

        function collectBreakApartDefsMarkup(svg) {
            if (!svg) {
                return "";
            }
            const parts = [];
            Array.from(svg.childNodes).forEach(function (node) {
                if (node.nodeType !== 1 || String(node.localName || "").toLowerCase() !== "defs") {
                    return;
                }
                const copy = node.cloneNode(true);
                Array.from(copy.querySelectorAll("style")).forEach(function (st) {
                    st.parentNode.removeChild(st);
                });
                if (copy.childNodes.length) {
                    parts.push(new XMLSerializer().serializeToString(copy));
                }
            });
            return parts.join("");
        }

        function withHairlineBoostSuspended(boxId, fn) {
            const boost = typeof document !== "undefined" ? document.getElementById("dn-hairline-" + boxId) : null;
            const was = boost ? boost.disabled : false;
            if (boost) {
                boost.disabled = true;
            }
            try {
                return fn();
            } finally {
                if (boost) {
                    boost.disabled = was;
                }
            }
        }

        function createPartBoxFromShape(parentBox, svg, shapeOrEl, index, total) {
            const resolved = resolveBreakApartShape(shapeOrEl);
            if (!resolved || !resolved.sourceElement) {
                return null;
            }
            const el = resolved.sourceElement;
            const overrideD = resolved.d;
            const overrideFillRule = resolved.fillRule;

            const bbox = shapeBBoxForBreakApartPart(svg, el, overrideD);
            if (!bbox) {
                return null;
            }
            const mapping = getSvgRenderMapping(parentBox);
            if (!mapping) {
                return null;
            }

            // بدون pad هندسی — anti-alias با overflow=visible؛ origin جهان ثابت می‌ماند
            const frame = {
                x: bbox.x,
                y: bbox.y,
                width: Math.max(0.0001, bbox.width),
                height: Math.max(0.0001, bbox.height),
            };

            const scaleX = mapping.scaleX;
            const scaleY = mapping.scaleY;
            const contentW = frame.width * scaleX;
            const contentH = frame.height * scaleY;
            const partX =
                (Number(parentBox.x) || 0) +
                mapping.offsetX +
                (frame.x - mapping.vb.x) * scaleX;
            const partY =
                (Number(parentBox.y) || 0) +
                mapping.offsetY +
                (frame.y - mapping.vb.y) * scaleY;

            // Inject parent <defs>/<style> so class paints (.fil0/.str0) resolve in the mini SVG.
            // With baked inline paint the piece needs only <defs> (gradients, clipPath, markers).
            // Parent <style> is dropped: inline-SVG CSS is document-global, and once the piece's own
            // paint pass rewrites those (shared, per-file) class rules it would repaint sibling boxes.
            const live = el.isConnected ? el : el.__dnBreakSource || null;
            const paint = readBreakApartPaint(live, svg);
            const resources = paint ? collectBreakApartDefsMarkup(svg) : collectSvgResourceMarkup(svg);
            const shapeInner = extractShapeMarkup(svg, el, overrideD, overrideFillRule, paint);
            const inner = resources + shapeInner;
            const markup =
                `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${frame.x} ${frame.y} ${frame.width} ${frame.height}" overflow="visible" preserveAspectRatio="none">` +
                inner +
                `</svg>`;
            const fillAttr = el.getAttribute("fill") || (el.style && el.style.fill);
            const strokeAttr = el.getAttribute("stroke") || (el.style && el.style.stroke);
            const legacyFill = isPaintNone(fillAttr)
                ? normalizeFillHex(parentBox.fill || "#111827")
                : cssColorToHex(fillAttr);
            const legacyStroke = isPaintNone(strokeAttr)
                ? normalizeFillHex(parentBox.stroke || "#111827")
                : cssColorToHex(strokeAttr);
            const effFill = paint ? paint.props.fill : "";
            const effStroke = paint ? paint.props.stroke : "";
            const fill = isSolidOpaquePaint(effFill) ? cssColorToHex(effFill) : legacyFill;
            // Solid opaque effective fill -> explicit override with that exact color (same look).
            const fillOverride = !!parentBox.fillOverride || (paint ? isSolidOpaquePaint(effFill) : false);
            let stroke;
            let strokeW;
            let strokeOverride;
            let strokePosition = parentBox.strokePosition;
            if (parentBox.strokeOverride) {
                // Editor-owned stroke: same color, same canvas px (pieces share the parent scale).
                stroke = normalizeFillHex(parentBox.stroke || legacyStroke);
                strokeW = Math.max(0, Number(parentBox.strokeWidth) || 0);
                strokeOverride = true;
            } else if (paint) {
                // Source stroke stays in the (baked) markup; model mirrors it explicitly.
                const swUser = parseFloat(paint.props["stroke-width"]) || 0;
                const visible = !isPaintNone(effStroke) && swUser > 0;
                stroke = visible && !/^url\(/i.test(effStroke) ? cssColorToHex(effStroke) : legacyStroke;
                strokeW = visible ? swUser * paint.ctmScale * scaleX : 0;
                strokeOverride = false;
                if (visible) {
                    strokePosition = "outside"; // c3: position fixed (normalized to outside anyway)
                }
            } else {
                stroke = legacyStroke;
                strokeW = Math.max(0, Number(parentBox.strokeWidth) || 0);
                strokeOverride = !!parentBox.strokeOverride || strokeW > 0;
            }
            const baseName = (parentBox.name || "شکل").replace(/\s+\d+$/, "").replace(/\s+نقطه$/, "");
            const isDot = el.getAttribute("data-role") === "dot";
            return normalizeBoxStrokeModel({
                id: __S.nextId++,
                kind: "svg",
                convertedFromText: !!parentBox.convertedFromText,
                shapeKind: parentBox.shapeKind || null,
                preserveAspectRatio: "none",
                name: isDot ? baseName + " نقطه" : total > 1 ? baseName + " " + (index + 1) : baseName,
                x: partX,
                y: partY,
                width: contentW,
                height: contentH,
                viewBox: frame,
                svgMarkup: markup,
                svgInner: inner,
                svgMarkupOriginal: markup,
                svgInnerOriginal: inner,
                unitsPerCm: parentBox.unitsPerCm,
                fill: fill,
                stroke: stroke,
                strokeWidth: strokeW,
                originalFill: fill,
                originalStroke: stroke,
                fillOverride: fillOverride,
                strokeOverride: strokeOverride,
                rotation: boxRotation(parentBox),
                flipX: !!parentBox.flipX,
                flipY: !!parentBox.flipY,
                // Parts inherit the parent's stroke model (legacy parent -> round/round).
                strokeLineJoin: parentBox.strokeLineJoin,
                strokeLineJoinUser: !!parentBox.strokeLineJoinUser,
                strokeLineJoinSource: parentBox.strokeLineJoinSource || null,
                strokeMiterLimitUser: !!parentBox.strokeMiterLimitUser,
                strokeMiterLimitSource: parentBox.strokeMiterLimitSource == null ? null : parentBox.strokeMiterLimitSource,
                strokeLineCap: parentBox.strokeLineCap,
                strokeMiterLimit: parentBox.strokeMiterLimit,
                strokePosition: strokePosition,
                strokeScaleWithObject: parentBox.strokeScaleWithObject,
            }, parentBox.strokeLineJoin == null ? false : true);
        }

        function breakApartSelected() {
            const box = getSelected();
            if (!box || !isSvgItem(box)) {
                return;
            }
            if (!box.liveSvg) {
                refreshSvgPaint(box);
            }
            const svg = box.liveSvg;
            if (!svg || !box.inner) {
                setStatus("شکل قابل جداسازی نیست.");
                return;
            }
            // layout واقعی قبل از خواندن clientWidth/Height
            void box.inner.offsetWidth;
            const shapes = getBreakApartParts(box);
            if (shapes.length < 2) {
                setStatus("این شکل فقط یک جزء دارد.");
                return;
            }

            if (__S.els.breakApartBtn) {
                __S.els.breakApartBtn.disabled = true;
            }

            const created = [];
            // Display-only hairline boost must not leak into the pieces' computed stroke width.
            withHairlineBoostSuspended(box.id, function () {
                shapes.forEach(function (shape, index) {
                    const part = createPartBoxFromShape(box, svg, shape, index, shapes.length);
                    if (part) {
                        created.push(part);
                    }
                });
            });

            if (created.length < 2) {
                setStatus("اجزای قابل جداسازی پیدا نشد.");
                updateBreakApartButton(box);
                return;
            }

            pushHistory();
            const index = __S.boxes.findIndex(function (item) {
                return item.id === box.id;
            });
            if (box.el) {
                box.el.remove();
            }
            if (index >= 0) {
                __S.boxes.splice(index, 1);
            }
            removeHairlineStyle(box.id);

            created.forEach(function (part, i) {
                __S.boxes.splice(Math.max(0, index) + i, 0, part);
                createSvgElement(part);
            });

            selectBox(created[0].id, { silent: true });
            setStatus(created.length + " جزء جدا شد. هر کدام را انتخاب کنید و رنگ یا حاشیه‌اش را عوض کنید.");
        }

        return {
            pxToCorelUnits,
            getCorelStyleRegistry,
            transformTextPathsToVisualGeometry,
            textBoxToPaths,
            usableCurvePaths,
            buildCurvesSvgFromPaths,
            boundsFromPathData,
            unionPathBounds,
            fitCurvesToGlyphBounds,
            convertSelectedTextToCurves,
            svgShapeSelector,
            listSvgShapeElements,
            parseFillRuleToken,
            ownFillRule,
            effectiveFillRule,
            explodeShapeElements,
            getTextBreakApartParts,
            explodeImportedSvgElements,
            getSvgBreakApartParts,
            getBreakApartParts,
            countSvgShapes,
            updateBreakApartButton,
            ancestorTransformList,
            measureDetachedShapeBBox,
            elementBBoxInSvgUserSpace,
            shapeBBoxInSvg,
            shapeBBoxForBreakApartPart,
            extractShapeMarkup,
            getSvgRenderMapping,
            resolveBreakApartShape,
            createPartBoxFromShape,
            breakApartSelected,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignText = { create };
})();
