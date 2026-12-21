/**
 * Weld workflow: prepare SVG geometry, union paths, and update the editor.
 * DesignVector owns Boolean union; DesignGeometry owns generic path geometry.
 * This module owns only the Weld/editor workflow.
 * create() receives the editor's live boxes and callbacks so selection, IDs and
 * undo history remain owned by the editor. No editor state is copied here.
 */
(function () {
    "use strict";

    function create(editor) {
        const {
            boxes,
            geometry,
            allocateId,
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
            weldButton,
            convertOutlineButton,
            canvasGrowPad,
            defaultStrokeWidthPx,
            getSvgRenderMapping,
        } = editor;

        // Path union and body/dot grouping for Break Apart.
        // خروجی weld همیشه روی nonzero نرمال شده است.
        function clonePathWithD(el, d, role) {
            const clone = el.cloneNode(true);
            clone.setAttribute("d", d);
            clone.setAttribute("fill-rule", "nonzero");
            if (role) {
                clone.setAttribute("data-role", role);
            }
            return clone;
        }

        function weldPathD(d, options) {
            const opts = options || {};
            const strict = !!opts.strict;

            const entries = Array.isArray(d) ? d : [d];

            const fallback = entries
                .map(function (entry) {
                    return (
                        entry &&
                        typeof entry === "object"
                            ? entry.d
                            : entry
                    ) || "";
                })
                .join("");

            if (!fallback) {
                if (strict) {
                    throw new Error(
                        "مسیر معتبری برای Weld وجود ندارد."
                    );
                }

                return "";
            }

            if (
                !window.DesignVector ||
                typeof DesignVector.weldPathData !== "function"
            ) {
                if (strict) {
                    throw new Error(
                        "موتور Boolean Weld در دسترس نیست."
                    );
                }

                return fallback;
            }

            try {
                const result = DesignVector.weldPathData(
                    d,
                    {
                        strict: strict,
                    }
                );

                if (
                    !result ||
                    String(result).replace(/[\sMZLz]/gi, "").length < 8
                ) {
                    if (strict) {
                        throw new Error(
                            "خروجی Weld نامعتبر است."
                        );
                    }

                    return fallback;
                }

                return result;
            } catch (e) {
                if (strict) {
                    throw e;
                }

                console.warn("Weld fallback used:", e);

                return fallback;
            }
        }

        function shapeFillKey(el) {
            return String(
                (el && el.getAttribute && el.getAttribute("fill")) ||
                    (el && el.style && el.style.fill) ||
                    ""
            )
                .trim()
                .toLowerCase() || "#000000";
        }

        function boundsOverlapPad(a, b, pad) {
            pad = Number(pad) || 0.75;
            return !!(
                a &&
                b &&
                a.x < b.x + b.width + pad &&
                a.x + a.width > b.x - pad &&
                a.y < b.y + b.height + pad &&
                a.y + a.height > b.y - pad
            );
        }

        function shapesAlreadyRoleSplit(parts) {
            const paths = (parts || []).filter(function (el) {
                const tag = String((el && el.tagName) || "")
                    .toLowerCase()
                    .replace(/^.*:/, "");
                return tag === "path";
            });
            if (paths.length < 2) {
                return false;
            }
            return paths.every(function (el) {
                const role = String((el.getAttribute && el.getAttribute("data-role")) || "").toLowerCase();
                return role === "body" || role === "dot";
            });
        }

        function weldExplodedParts(parts) {
            // تبدیل به منحنی قبلاً body/dot را جدا کرده؛ دوباره weld هندسه و ابعاد را عوض می‌کند.
            if (shapesAlreadyRoleSplit(parts)) {
                return parts.slice();
            }
            const others = [];
            const bodies = [];
            (parts || []).forEach(function (el) {
                const tag = String((el && el.tagName) || "")
                    .toLowerCase()
                    .replace(/^.*:/, "");
                const role = String((el && el.getAttribute && el.getAttribute("data-role")) || "").toLowerCase();
                if (tag === "path" && role !== "dot") {
                    const welded = weldPathD({
                        d: el.getAttribute("d") || "",
                        fillRule: effectiveFillRule(el),
                    });
                    bodies.push(clonePathWithD(el, welded, role === "body" ? "body" : role || "body"));
                    return;
                }
                others.push(el);
            });
            if (bodies.length <= 1) {
                return others.concat(bodies);
            }

            const used = bodies.map(function () {
                return false;
            });
            const weldedBodies = [];
            for (let i = 0; i < bodies.length; i++) {
                if (used[i]) {
                    continue;
                }
                const group = [bodies[i]];
                used[i] = true;
                const fill = shapeFillKey(bodies[i]);
                let grown = true;
                while (grown) {
                    grown = false;
                    let gb = null;
                    group.forEach(function (el) {
                        const b = boundsFromPathData(el.getAttribute("d") || "");
                        if (!b) {
                            return;
                        }
                        if (!gb) {
                            gb = { x: b.x, y: b.y, width: b.width, height: b.height };
                            return;
                        }
                        const x2 = Math.max(gb.x + gb.width, b.x + b.width);
                        const y2 = Math.max(gb.y + gb.height, b.y + b.height);
                        gb.x = Math.min(gb.x, b.x);
                        gb.y = Math.min(gb.y, b.y);
                        gb.width = x2 - gb.x;
                        gb.height = y2 - gb.y;
                    });
                    for (let j = 0; j < bodies.length; j++) {
                        if (used[j] || shapeFillKey(bodies[j]) !== fill) {
                            continue;
                        }
                        if (boundsOverlapPad(gb, boundsFromPathData(bodies[j].getAttribute("d") || ""))) {
                            group.push(bodies[j]);
                            used[j] = true;
                            grown = true;
                        }
                    }
                }
                if (group.length === 1) {
                    weldedBodies.push(group[0]);
                } else {
                    const parts = group.map(function (el) {
                        return { d: el.getAttribute("d") || "", fillRule: effectiveFillRule(el) };
                    });
                    weldedBodies.push(clonePathWithD(group[0], weldPathD(parts), "body"));
                }
            }
            return others.concat(weldedBodies);
        }

        function updateWeldButton() {
            if (!weldButton) {
                return;
            }
            const items = getSelectedBoxes();
            weldButton.disabled = !(items.length && items.every(isSvgItem));
        }

        function requireGeometry() {
            if (
                !geometry ||
                typeof geometry.getPathBounds !== "function" ||
                typeof geometry.transformPath !== "function" ||
                typeof geometry.rotatePathAround !== "function" ||
                typeof geometry.elementToPathData !== "function"
            ) {
                throw new Error("DesignGeometry قبل از DesignWeld بارگذاری نشده است.");
            }
            return geometry;
        }

        const geometryApi = requireGeometry();

        // Place each local path entry on the canvas WITHOUT pre-unioning the box.
        // Final weld across selected objects keeps every entry's own fillRule.
        function boxPathEntriesOnCanvas(box, options) {
            const opts = options || {};
            const strict = !!opts.strict;
            const vb = box.viewBox || { x: 0, y: 0, width: box.width, height: box.height };
            const localEntries = localWeldEntries(box, { strict: strict });
            if (!localEntries.length) {
                return [];
            }
            const mapping =
                typeof getSvgRenderMapping === "function"
                    ? getSvgRenderMapping(box)
                    : null;

            const sx = mapping
                ? mapping.scaleX
                : (box.width || 1) / Math.max(0.0001, vb.width || 1);

            const sy = mapping
                ? mapping.scaleY
                : (box.height || 1) / Math.max(0.0001, vb.height || 1);

            const offsetX = mapping ? mapping.offsetX : 0;
            const offsetY = mapping ? mapping.offsetY : 0;

            const mapVb = mapping && mapping.vb ? mapping.vb : vb;

            const tx =
                (box.x || 0) +
                offsetX -
                (mapVb.x || 0) * sx;

            const ty =
                (box.y || 0) +
                offsetY -
                (mapVb.y || 0) * sy;
            const rot = boxRotation(box);
            const cx = (box.x || 0) + (box.width || 0) / 2;
            const cy = (box.y || 0) + (box.height || 0) / 2;
            const flipSx = box && box.flipX ? -1 : 1;
            const flipSy = box && box.flipY ? -1 : 1;
            // Open-path stroke outlines happen later in weldPathData; scale width with the box.
            const strokeScale = (Math.abs(sx) + Math.abs(sy)) / 2;
            const out = [];
            const name = (box && box.name) || "شکل";

            function failEntry(message, entryIndex) {
                if (strict) {
                    throw new Error(
                        "Weld متوقف شد: " +
                            message +
                            " در «" +
                            name +
                            "» (مسیر " +
                            (entryIndex + 1) +
                            ")."
                    );
                }
                return false;
            }

            localEntries.forEach(function (entry, entryIndex) {
                const localD = entry && entry.d;
                if (!localD || localD.replace(/[\sMZLz]/gi, "").length < 3) {
                    return;
                }
                let worldD = geometryApi.transformPath(localD, {
                    scaleX: sx,
                    scaleY: sy,
                    translateX: tx,
                    translateY: ty,
                });
                if (!worldD || worldD.replace(/[\sMZLz]/gi, "").length < 3) {
                    failEntry("تبدیل مختصات هندسه ناموفق بود", entryIndex);
                    return;
                }
                if (flipSx !== 1 || flipSy !== 1) {
                    worldD = geometryApi.transformPath(worldD, {
                        scaleX: flipSx,
                        scaleY: flipSy,
                        translateX: cx * (1 - flipSx),
                        translateY: cy * (1 - flipSy),
                    });
                }
                if (!worldD || worldD.replace(/[\sMZLz]/gi, "").length < 3) {
                    failEntry("اعمال Mirror روی هندسه ناموفق بود", entryIndex);
                    return;
                }
                if (rot && Math.abs(rot) > 0.05) {
                    worldD = geometryApi.rotatePathAround(worldD, {
                        degrees: rot,
                        centerX: cx,
                        centerY: cy,
                    });
                }
                if (!worldD || worldD.replace(/[\sMZLz]/gi, "").length < 3) {
                    failEntry("اعمال Rotation روی هندسه ناموفق بود", entryIndex);
                    return;
                }
                const localStroke = Number(entry.strokeWidth) || 0;
                out.push({
                    d: worldD,
                    fillRule: entry.fillRule || "nonzero",
                    hasFill: entry.hasFill !== false,
                    strokeWidth: localStroke > 0 ? localStroke * strokeScale : 0,
                });
            });
            if (strict && out.length !== localEntries.length) {
                throw new Error("بخشی از هندسهٔ «" + name + "» از دست رفت.");
            }
            return out;
        }

        function ownPaintToken(el, prop) {
            if (!el || typeof el.getAttribute !== "function") {
                return "";
            }
            const attr = el.getAttribute(prop);
            if (attr != null && String(attr).trim() !== "") {
                return String(attr).trim();
            }
            const fromStyle = extractCssColor(el.getAttribute("style"), prop);
            if (fromStyle) {
                return fromStyle;
            }
            const styleKey = prop === "stroke-width" ? "strokeWidth" : prop;
            if (el.style && el.style[styleKey]) {
                return String(el.style[styleKey]);
            }
            return "";
        }

        /** ضخامت Stroke واقعی (شامل لایهٔ بیرون‌نما) در واحد user-space شکل. */
        function elementStrokeWidthLocal(el, box) {
            if (box && box.strokeOverride && Number(box.strokeWidth) > 0) {
                // box.strokeWidth is canvas CSS px; convert to local SVG user units then *2.
                const scale = boxStrokeScaleToCanvas(box);
                const uu = scale > 1e-9 ? Number(box.strokeWidth) / scale : Number(box.strokeWidth) || 0;
                return outsideStrokeWidth(uu);
            }
            let node = el;
            let stroke = "";
            let width = null;
            while (node && node.getAttribute) {
                if (!stroke) {
                    stroke = ownPaintToken(node, "stroke");
                }
                if (width == null) {
                    const raw = ownPaintToken(node, "stroke-width");
                    if (raw) {
                        const n = parseFloat(raw);
                        if (Number.isFinite(n)) {
                            width = n;
                        }
                    }
                }
                if (stroke && width != null) {
                    break;
                }
                node = node.parentElement;
            }
            if (!stroke || width == null) {
                // Class CSS strokes (.str0 in <style>) aren't attributes: read the live computed style.
                try {
                    const cs = el.ownerDocument && el.ownerDocument.defaultView
                        ? el.ownerDocument.defaultView.getComputedStyle(el)
                        : null;
                    if (cs) {
                        if (!stroke && cs.stroke) {
                            stroke = String(cs.stroke).trim();
                        }
                        if (width == null) {
                            const n = parseFloat(cs.strokeWidth);
                            if (Number.isFinite(n)) {
                                width = n;
                            }
                        }
                    }
                } catch (eCs) {
                    // ignore
                }
            }
            if (!stroke || isPaintNone(stroke) || /^url\(/i.test(stroke)) {
                return 0;
            }
            return Math.max(0, width == null ? 1 : width);
        }

        function localWeldEntries(box, options) {
            const opts = options || {};
            const strict = !!opts.strict;
            const entries = [];
            const name = (box && box.name) || "شکل";

            if (!box.liveSvg) {
                refreshSvgPaint(box);
            }

            listSvgShapeElements(box.liveSvg).forEach(function (el, elementIndex) {
                if (el.closest && el.closest("[data-outside-stroke]")) {
                    return;
                }

                let localD = "";
                try {
                    localD = geometryApi.elementToPathData(el, box.liveSvg);
                    if (!localD || String(localD).replace(/[\sMZLz]/gi, "").length < 3) {
                        localD = "";
                    } else {
                        localD = String(localD);
                    }
                } catch (e) {
                    localD = "";
                }

                if (!localD) {
                    if (strict) {
                        const tag = String((el && el.tagName) || "عنصر")
                            .toLowerCase()
                            .replace(/^.*:/, "");
                        throw new Error(
                            "تبدیل «" +
                                tag +
                                "» شمارهٔ " +
                                (elementIndex + 1) +
                                " در «" +
                                name +
                                "» به مسیر Weld ناموفق بود."
                        );
                    }
                    return;
                }

                // Weld: هندسهٔ بسته = Region؛ fill/stroke ظاهرند نه Boolean.
                // برای مسیر باز، ضخامت Stroke لازم است تا Outline ساخته شود.
                const hasClosedSubpath = /[Zz]/.test(localD);
                const strokeWidth = elementStrokeWidthLocal(el, box);
                if (!hasClosedSubpath && !(strokeWidth > 0.05)) {
                    return;
                }
                entries.push({
                    d: localD,
                    fillRule: typeof effectiveFillRule === "function" ? effectiveFillRule(el) : "nonzero",
                    hasFill: hasClosedSubpath,
                    strokeWidth: strokeWidth,
                });
            });

            if (strict && entries.length === 0) {
                throw new Error("«" + name + "» هندسهٔ قابل جوش دادن ندارد.");
            }

            return entries;
        }

        /**
         * Weld یک آبجکت داخل همان مختصات Local.
         * x/y/width/height/viewBox/rotation دست نمی‌خورند.
         */

        /**
         * Weld result appearance from style owner (Corel-like Target).
         * - No visible stroke on owner -> none (do not invent default black).
         * - Owner strokeOverride true -> keep override; path stroke none; paint outside *2 layer.
         * - Owner CSS-only stroke (override false, width>0) -> bake centered stroke onto path
         *   at 1x width; leave strokeOverride false so outside *2 overlay is NOT applied.
         * canvasToPathUu: multiply canvas-px width into welded SVG user space for path attrs.
         *   single-box: vbW/boxW; multi-box canvas paths: 1.
         */
        function weldStrokeAppearanceFromOwner(owner, canvasToPathUu) {
            const fill = isPaintNone(owner.fill)
                ? "none"
                : normalizeFillHex(owner.fill || "#111827");
            const rawStroke = owner && owner.stroke;
            let strokeWidth = Math.max(0, Number(owner && owner.strokeWidth) || 0);
            const ownerOverride = !!(owner && owner.strokeOverride);
            const hasVisibleStroke = strokeWidth > 0 && !isPaintNone(rawStroke);

            if (!hasVisibleStroke) {
                return {
                    fill: fill,
                    stroke: "none",
                    strokeWidth: 0,
                    strokeOverride: false,
                    pathStrokeAttr: "none",
                    pathStrokeWidthAttr: null,
                };
            }

            // Stored thickness stays canvas px for the result box / panel.
            strokeWidth = Math.round(strokeWidth * 1000) / 1000;
            const stroke = normalizeFillHex(rawStroke);
            let pathUu = strokeWidth;
            const scale = Number(canvasToPathUu);
            if (Number.isFinite(scale) && scale > 0) {
                pathUu = Math.round(strokeWidth * scale * 1000) / 1000;
            }

            if (ownerOverride) {
                return {
                    fill: fill,
                    stroke: stroke,
                    strokeWidth: strokeWidth,
                    strokeOverride: true,
                    pathStrokeAttr: "none",
                    pathStrokeWidthAttr: null,
                };
            }

            return {
                fill: fill,
                stroke: stroke,
                strokeWidth: strokeWidth,
                strokeOverride: false,
                pathStrokeAttr: stroke,
                pathStrokeWidthAttr: pathUu,
            };
        }

        function weldedPathInner(appearance, weldedD) {
            let attrs =
                "fill=\"" +
                appearance.fill +
                "\" fill-rule=\"nonzero\" stroke=\"" +
                appearance.pathStrokeAttr +
                "\"";
            if (
                appearance.pathStrokeWidthAttr != null &&
                Number(appearance.pathStrokeWidthAttr) > 0 &&
                !isPaintNone(appearance.pathStrokeAttr)
            ) {
                attrs += " stroke-width=\"" + appearance.pathStrokeWidthAttr + "\"";
            }
            return "<path " + attrs + " d=\"" + weldedD + "\"/>";
        }

        function boxStrokeScaleToCanvas(box) {
            if (!box) {
                return 1;
            }
            const vb = box.viewBox;
            const vbW = vb && Number(vb.width) > 0 ? Number(vb.width) : Number(box.width) || 1;
            const vbH = vb && Number(vb.height) > 0 ? Number(vb.height) : Number(box.height) || 1;
            const sx = (Number(box.width) || 1) / Math.max(0.0001, vbW);
            const sy = (Number(box.height) || 1) / Math.max(0.0001, vbH);
            return (Math.abs(sx) + Math.abs(sy)) / 2;
        }

        function weldSingleBoxInPlace(box) {
            if (!box || !isSvgItem(box)) {
                return false;
            }
            if (!box.liveSvg) {
                refreshSvgPaint(box);
            }
            const entries = localWeldEntries(box, { strict: true });
            if (!entries.length) {
                setStatus("مسیر قابل جوش دادن پیدا نشد.");
                return false;
            }

            // Single closed path: boolean self-union rematerializes compound subpaths
            // and can destroy holes (wrong winding / evenodd→nonzero). Weld means
            // unite multiple shapes — not normalize one path. Open stroke still
            // needs outline conversion. Separating contours is Break Apart.
            if (entries.length === 1) {
                const only = entries[0];
                const parts = window.DesignVector && typeof DesignVector.inspectWeldPath === "function" ? DesignVector.inspectWeldPath(only.d) : null;
                const hasOpenStroke = parts && parts.hasOpen && Number(only.strokeWidth) > 0.05;
                if (!hasOpenStroke) {
                    setStatus("این شکل یک مسیر یکپارچه است؛ Weld تغییری نمی‌دهد. برای جدا کردن از Break Apart استفاده کنید.");
                    return false;
                }
            }

            const weldedD = weldPathD(
                entries.length === 1
                    ? entries[0]
                    : entries,
                {
                    strict: true,
                }
            );
            if (!weldedD || String(weldedD).replace(/[\sMZLz]/gi, "").length < 8) {
                setStatus("Weld ناموفق بود.");
                return false;
            }
            const check = geometryApi.getPathBounds(weldedD) || boundsFromPathData(weldedD);
            if (!check || !(check.width > 0.05) || !(check.height > 0.05)) {
                setStatus("پس از Weld محدودهٔ شکل خالی شد.");
                return false;
            }

            // ظاهر بعد از Weld: fill/stroke از خود باکس (style owner تک‌انتخابی).
            // CSS-only stroke را bake می‌کنیم؛ فقط وقتی override بود outside *2 می‌ماند.
            const canvasToPathUu = (function () {
                const s = boxStrokeScaleToCanvas(box);
                return s > 1e-9 ? 1 / s : 1;
            })();
            const appearance = weldStrokeAppearanceFromOwner(box, canvasToPathUu);
            const fill = appearance.fill;
            const stroke = appearance.stroke;
            const strokeWidth = appearance.strokeWidth;
            const inner = weldedPathInner(appearance, weldedD);
            const vb = box.viewBox || { x: 0, y: 0, width: box.width, height: box.height };
            const preserve = box.preserveAspectRatio || "none";
            const markup =
                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
                vb.x +
                " " +
                vb.y +
                " " +
                vb.width +
                " " +
                vb.height +
                '" overflow="visible" preserveAspectRatio="' +
                preserve +
                '">' +
                inner +
                "</svg>";

            pushHistory();
            box.svgInner = inner;
            box.svgInnerOriginal = inner;
            box.svgMarkup = markup;
            box.svgMarkupOriginal = markup;
            box.fill = fill;
            box.originalFill = fill;
            box.fillOverride = !isPaintNone(fill);
            box.stroke = stroke;
            box.originalStroke = stroke;
            box.strokeWidth = strokeWidth;
            box.strokeOverride = appearance.strokeOverride;
            refreshSvgPaint(box);
            applySvgStyles(box);
            renderList();
            setStatus("شکل Weld شد.");
            return true;
        }

        function weldSelected() {
            const items = getSelectedBoxes();
            if (!items.length || !items.every(isSvgItem)) {
                setStatus("برای Weld شکل‌های SVG را انتخاب کنید.");
                return;
            }
            if (weldButton) {
                weldButton.disabled = true;
            }
            try {
                if (items.length === 1) {
                    weldSingleBoxInPlace(items[0]);
                    return;
                }
                const entries = [];
                items.forEach(function (box) {
                    const boxEntries = boxPathEntriesOnCanvas(box, { strict: true });
                    if (!boxEntries.length) {
                        throw new Error(
                            "«" + ((box && box.name) || "شکل") + "» هندسهٔ قابل جوش دادن ندارد."
                        );
                    }
                    boxEntries.forEach(function (entry) {
                        entries.push(entry);
                    });
                });

                if (entries.length < 1) {
                    setStatus("مسیر قابل جوش دادن پیدا نشد.");
                    return;
                }

                const weldedD = weldPathD(
                    entries.length === 1
                        ? entries[0]
                        : entries,
                    {
                        strict: true,
                    }
                );
                if (!weldedD || String(weldedD).replace(/[\sMZLz]/gi, "").length < 8) {
                    setStatus("Weld ناموفق بود.");
                    return;
                }

                const bounds = geometryApi.getPathBounds(weldedD) || boundsFromPathData(weldedD);
                if (!bounds || !(bounds.width > 0.5) || !(bounds.height > 0.5)) {
                    setStatus("پس از Weld محدودهٔ شکل خالی شد.");
                    return;
                }

                // بدون pad: origin همان bounds واقعی است تا position drift نیاید
                const frame = {
                    x: bounds.x,
                    y: bounds.y,
                    width: bounds.width,
                    height: bounds.height,
                };
                // Target = Style Owner (یا آخرین انتخاب اگر owner در items نباشد).
                // هندسه = اجتماع همه؛ ظاهر فقط از Target (مثل Corel Weld Target).
                const styleOwner = typeof getSelectionStyleOwner === "function" ? getSelectionStyleOwner() : null;
                const target =
                    styleOwner && items.some(function (item) { return item.id === styleOwner.id; })
                        ? styleOwner
                        : items[items.length - 1];
                // Path data is in canvas space; box.strokeWidth already canvas px.
                const appearance = weldStrokeAppearanceFromOwner(target, 1);
                const fill = appearance.fill;
                const stroke = appearance.stroke;
                const strokeWidth = appearance.strokeWidth;
                const inner = weldedPathInner(appearance, weldedD);
                const markup =
                    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
                    frame.x +
                    " " +
                    frame.y +
                    " " +
                    frame.width +
                    " " +
                    frame.height +
                    '" overflow="visible">' +
                    inner +
                    "</svg>";

                pushHistory();

                const insertAt = Math.min.apply(
                    null,
                    items.map(function (box) {
                        const idx = boxes.indexOf(box);
                        return idx < 0 ? boxes.length : idx;
                    })
                );
                const idSet = {};
                items.forEach(function (box) {
                    idSet[box.id] = true;
                    if (box.el) {
                        box.el.remove();
                    }
                });
                for (let i = boxes.length - 1; i >= 0; i--) {
                    if (idSet[boxes[i].id]) {
                        boxes.splice(i, 1);
                    }
                }

                const names = items
                    .map(function (box) {
                        return box.name || "شکل";
                    })
                    .filter(function (name, i, arr) {
                        return arr.indexOf(name) === i;
                    });
                const welded = {
                    id: allocateId(),
                    kind: "svg",
                    name: names.length <= 2 ? names.join("+") : "Weld",
                    x: frame.x,
                    y: frame.y,
                    width: frame.width,
                    height: frame.height,
                    viewBox: frame,
                    svgMarkup: markup,
                    svgInner: inner,
                    svgMarkupOriginal: markup,
                    svgInnerOriginal: inner,
                    unitsPerCm: null,
                    fill: fill,
                    stroke: stroke,
                    strokeWidth: strokeWidth,
                    originalFill: fill,
                    originalStroke: stroke,
                    fillOverride: !isPaintNone(fill),
                    // Match Target: outside *2 only if Target.strokeOverride; else baked path stroke or none.
                    strokeOverride: appearance.strokeOverride,
                    // Outline position follows the Target (otherwise a NEW box defaults to center).
                    strokePosition: target.strokePosition,
                    convertedFromText: items.some(function (box) {
                        return !!box.convertedFromText;
                    }),
                    rotation: 0,
                    flipX: false,
                    flipY: false,
                };
                boxes.splice(Math.min(Math.max(0, insertAt), boxes.length), 0, welded);
                createSvgElement(welded);
                ensureCanvasFits(welded.x + welded.width + canvasGrowPad, welded.y + welded.height + canvasGrowPad);
                selectBox(welded.id);
                renderList();
                setStatus(
                    items.length > 1
                        ? toFaDigits(items.length) + " شکل جوش داده شد."
                        : "شکل Weld شد."
                );
            } catch (e) {
                console.error(e);
                setStatus(e && e.message ? e.message : "Weld ناموفق بود.");
            } finally {
                updateWeldButton();
            }
        }

        // --- Convert Outline to Object (Corel-like) ---

        function ownPresentationValue(el, prop) {
            if (!el || typeof el.getAttribute !== "function") {
                return "";
            }
            const attr = el.getAttribute(prop);
            if (attr != null && String(attr).trim() !== "") {
                return String(attr).trim();
            }
            const fromStyle = extractCssColor(el.getAttribute("style"), prop);
            if (fromStyle) {
                return fromStyle;
            }
            let styleKey = prop;
            if (prop === "stroke-width") {
                styleKey = "strokeWidth";
            } else if (prop === "stroke-linecap") {
                styleKey = "strokeLinecap";
            } else if (prop === "stroke-linejoin") {
                styleKey = "strokeLinejoin";
            } else if (prop === "stroke-miterlimit") {
                styleKey = "strokeMiterlimit";
            }
            if (el.style && el.style[styleKey]) {
                return String(el.style[styleKey]);
            }
            return "";
        }

        function normalizeJoinToken(v) {
            const t = String(v == null ? "" : v).trim().toLowerCase();
            return t === "round" || t === "bevel" || t === "miter" ? t : "";
        }

        function normalizeCapToken(v) {
            const t = String(v == null ? "" : v).trim().toLowerCase();
            return t === "round" || t === "square" || t === "butt" ? t : "";
        }

        function parseMiterToken(v) {
            const n = parseFloat(v);
            return Number.isFinite(n) && n >= 1 ? n : null;
        }

        /**
         * Effective stroke corner style for Convert Outline.
         * Priority: box value (user pick, or strokeOverride where the box owns the stroke)
         * -> computed style of the live element (classes, inline !important from
         * applyLiveStrokeJoin) -> presentation attrs up the tree -> SVG defaults.
         * Elements inside the data-outside-stroke clone layer are never read.
         */
        function readElementStrokeStyle(el, box) {
            let lineCap = "";
            let lineJoin = "";
            let miter = null;
            if (box) {
                if (box.strokeOverride || box.strokeLineJoinUser) {
                    lineJoin = normalizeJoinToken(box.strokeLineJoin);
                }
                if (box.strokeOverride || box.strokeMiterLimitUser) {
                    miter = parseMiterToken(box.strokeMiterLimit);
                }
                if (box.strokeOverride) {
                    lineCap = normalizeCapToken(box.strokeLineCap);
                }
            }
            if (!lineJoin || !lineCap || miter == null) {
                try {
                    const view = (el.ownerDocument && el.ownerDocument.defaultView) || window;
                    const cs = view.getComputedStyle(el);
                    if (!lineJoin) {
                        lineJoin = normalizeJoinToken(cs.getPropertyValue("stroke-linejoin") || cs.strokeLinejoin);
                    }
                    if (!lineCap) {
                        lineCap = normalizeCapToken(cs.getPropertyValue("stroke-linecap") || cs.strokeLinecap);
                    }
                    if (miter == null) {
                        miter = parseMiterToken(cs.getPropertyValue("stroke-miterlimit") || cs.strokeMiterlimit);
                    }
                } catch (e) {
                    // fall through to attribute walk
                }
            }
            let node = el;
            while (node && node.getAttribute && (!lineCap || !lineJoin || miter == null)) {
                if (!lineCap) {
                    lineCap = normalizeCapToken(ownPresentationValue(node, "stroke-linecap"));
                }
                if (!lineJoin) {
                    lineJoin = normalizeJoinToken(ownPresentationValue(node, "stroke-linejoin"));
                }
                if (miter == null) {
                    miter = parseMiterToken(ownPresentationValue(node, "stroke-miterlimit"));
                }
                node = node.parentElement;
            }
            if (!lineJoin && box) {
                // file join known only on the box model (e.g. detected source)
                lineJoin = normalizeJoinToken(box.strokeLineJoin);
            }
            return {
                lineCap: lineCap || "butt",
                lineJoin: lineJoin || "miter",
                miterLimit: miter == null ? 4 : miter,
            };
        }

        function copyOutlineMatrix(m) {
            if (!m) {
                return null;
            }
            const out = {
                a: Number(m.a),
                b: Number(m.b),
                c: Number(m.c),
                d: Number(m.d),
                e: Number(m.e),
                f: Number(m.f),
            };
            if (![out.a, out.b, out.c, out.d, out.e, out.f].every(Number.isFinite)) {
                return null;
            }
            const identity =
                Math.abs(out.a - 1) < 1e-9 &&
                Math.abs(out.b) < 1e-9 &&
                Math.abs(out.c) < 1e-9 &&
                Math.abs(out.d - 1) < 1e-9 &&
                Math.abs(out.e) < 1e-9 &&
                Math.abs(out.f) < 1e-9;
            return identity ? null : out;
        }

        /**
         * Convert Outline (stroke-engine step 7): the VISIBLE stroke width in element user units
         * and its position, exactly as the screen paints it.
         *   strokeOverride -> box.strokeWidth (canvas px) * viewBox.width / box.width (the same
         *   mapping as paint's canvasStrokeToSvgUserUnits) at box.strokePosition.
         *   No override (imported class/attr stroke) -> the element's own native width, center.
         * The old *2 (outsideStrokeWidth) is gone: the position decides where the band lies.
         */
        const CONVERT_POSITIONS = { center: 1, outside: 1, inside: 1 };

        function convertStrokeSpec(el, box) {
            if (box && box.strokeOverride && Number(box.strokeWidth) > 0) {
                if (isPaintNone(box.stroke)) {
                    return { width: 0, position: "center" };
                }
                const boxW = Math.max(0.0001, Number(box.width) || 1);
                const vb = box.viewBox;
                const vbW = vb && Number(vb.width) > 0 ? Number(vb.width) : boxW;
                return {
                    width: Number(box.strokeWidth) * (vbW / boxW),
                    position: CONVERT_POSITIONS[box.strokePosition] ? box.strokePosition : "center",
                };
            }
            return { width: elementStrokeWidthLocal(el, box), position: "center" };
        }

        /** Local path entries in element user space, with real SVG stroke style. */
        function localOutlineEntries(box) {
            const entries = [];
            if (!box.liveSvg) {
                refreshSvgPaint(box);
            }
            listSvgShapeElements(box.liveSvg).forEach(function (el) {
                if (el.closest && el.closest("[data-outside-stroke]")) {
                    return;
                }
                let localD = "";
                let matrix = null;
                try {
                    if (typeof geometryApi.elementUserPathData === "function") {
                        localD = geometryApi.elementUserPathData(el) || "";
                        matrix = geometryApi.getElementMatrixRelativeToRoot(el, box.liveSvg);
                    }
                } catch (e) {
                    localD = "";
                    matrix = null;
                }
                if (!localD || String(localD).replace(/[\sMZLz]/gi, "").length < 3 || !matrix) {
                    try {
                        localD = geometryApi.elementToPathData(el, box.liveSvg) || "";
                    } catch (e2) {
                        localD = "";
                    }
                    matrix = null;
                }
                if (!localD || String(localD).replace(/[\sMZLz]/gi, "").length < 3) {
                    return;
                }
                const strokeStyle = readElementStrokeStyle(el, box);
                const spec = convertStrokeSpec(el, box);
                entries.push({
                    d: String(localD),
                    fillRule: typeof effectiveFillRule === "function" ? effectiveFillRule(el) : "nonzero",
                    strokeWidth: spec.width,
                    strokePosition: spec.position,
                    strokeColor: elementStrokeColor(el),
                    lineCap: strokeStyle.lineCap,
                    lineJoin: strokeStyle.lineJoin,
                    miterLimit: strokeStyle.miterLimit,
                    matrix: copyOutlineMatrix(matrix),
                });
            });
            return entries;
        }

        /**
         * Stroke outline in element user space, then bake the finished polygon:
         * element matrix, box scaleX/scaleY, flip around the box center, rotation.
         */
        function boxOutlineEntriesOnCanvas(box) {
            const vb = box.viewBox || { x: 0, y: 0, width: box.width, height: box.height };
            const localEntries = localOutlineEntries(box);
            if (!localEntries.length) {
                return [];
            }
            const needsOutline = localEntries.some(function (entry) {
                return Number(entry.strokeWidth) > 0.05;
            });
            if (
                needsOutline &&
                (!window.DesignVector ||
                    typeof DesignVector.outlinePathForPosition !== "function" ||
                    typeof DesignVector.outlinePathFromStroke !== "function")
            ) {
                throw new Error("DesignVector.outlinePathForPosition در دسترس نیست.");
            }
            const mapping =
                typeof getSvgRenderMapping === "function"
                    ? getSvgRenderMapping(box)
                    : null;

            const sx = mapping
                ? mapping.scaleX
                : (box.width || 1) / Math.max(0.0001, vb.width || 1);

            const sy = mapping
                ? mapping.scaleY
                : (box.height || 1) / Math.max(0.0001, vb.height || 1);

            const offsetX = mapping ? mapping.offsetX : 0;
            const offsetY = mapping ? mapping.offsetY : 0;

            const mapVb = mapping && mapping.vb ? mapping.vb : vb;

            const tx =
                (box.x || 0) +
                offsetX -
                (mapVb.x || 0) * sx;

            const ty =
                (box.y || 0) +
                offsetY -
                (mapVb.y || 0) * sy;
            const rot = boxRotation(box);
            const cx = (box.x || 0) + (box.width || 0) / 2;
            const cy = (box.y || 0) + (box.height || 0) / 2;
            const flipSx = box && box.flipX ? -1 : 1;
            const flipSy = box && box.flipY ? -1 : 1;
            const out = [];
            localEntries.forEach(function (entry) {
                const localD = entry && entry.d;
                const localStroke = Number(entry && entry.strokeWidth) || 0;
                if (!localD || localD.replace(/[\sMZLz]/gi, "").length < 3 || !(localStroke > 0.05)) {
                    return;
                }
                // Step 7: filled silhouette = interior ∪ the real band at the stroke's position,
                // built by the robust (raster-validated) ring builder. Fallback: the shared
                // legacy band at the width that covers the same outer edge.
                const corner = {
                    lineCap: entry.lineCap,
                    lineJoin: entry.lineJoin,
                    miterLimit: entry.miterLimit,
                };
                let outlined = DesignVector.outlinePathForPosition(
                    localD,
                    localStroke,
                    entry.fillRule,
                    corner,
                    entry.strokePosition,
                    { includeInterior: true }
                );
                if (!outlined || !outlined.d) {
                    outlined = DesignVector.outlinePathFromStroke(
                        localD,
                        entry.strokePosition === "outside" ? 2 * localStroke : localStroke,
                        entry.fillRule,
                        {
                            lineCap: entry.lineCap,
                            lineJoin: entry.lineJoin,
                            miterLimit: entry.miterLimit,
                            includeInterior: true,
                            skipResolve: true,
                        }
                    );
                    if (outlined) {
                        outlined.method = "legacy-fallback";
                    }
                }
                // Diagnostics only (tests/maintainers): which builder produced each element.
                if (typeof window !== "undefined") {
                    window.__dnConvertMethods = (window.__dnConvertMethods || []).slice(-49);
                    window.__dnConvertMethods.push(outlined ? outlined.method || "" : "failed");
                }
                if (!outlined || !outlined.d) {
                    return;
                }
                let worldD = outlined.d;
                if (entry.matrix && typeof geometryApi.applySvgMatrixToPathData === "function") {
                    worldD = geometryApi.applySvgMatrixToPathData(worldD, entry.matrix);
                }
                if (!worldD || worldD.replace(/[\sMZLz]/gi, "").length < 3) {
                    return;
                }
                worldD = geometryApi.transformPath(worldD, {
                    scaleX: sx,
                    scaleY: sy,
                    translateX: tx,
                    translateY: ty,
                });
                if (!worldD || worldD.replace(/[\sMZLz]/gi, "").length < 3) {
                    return;
                }
                if (flipSx !== 1 || flipSy !== 1) {
                    worldD = geometryApi.transformPath(worldD, {
                        scaleX: flipSx,
                        scaleY: flipSy,
                        translateX: cx * (1 - flipSx),
                        translateY: cy * (1 - flipSy),
                    });
                }
                if (!worldD || worldD.replace(/[\sMZLz]/gi, "").length < 3) {
                    return;
                }
                if (rot && Math.abs(rot) > 0.05) {
                    worldD = geometryApi.rotatePathAround(worldD, {
                        degrees: rot,
                        centerX: cx,
                        centerY: cy,
                    });
                }
                if (!worldD || worldD.replace(/[\sMZLz]/gi, "").length < 3) {
                    return;
                }
                out.push({
                    d: worldD,
                    fillRule: entry.fillRule || "nonzero",
                    strokeWidth: localStroke,
                    strokeColor: entry.strokeColor || "",
                    lineCap: entry.lineCap,
                    lineJoin: entry.lineJoin,
                    miterLimit: entry.miterLimit,
                    outlined: true,
                });
            });
            return out;
        }

        function boxHasUsableStroke(box) {
            if (!box || !isSvgItem(box)) {
                return false;
            }
            if (Number(box.strokeWidth) > 0 && !isPaintNone(box.stroke)) {
                return true;
            }
            try {
                const entries = localOutlineEntries(box);
                return entries.some(function (e) {
                    return Number(e.strokeWidth) > 0.05;
                });
            } catch (e) {
                return false;
            }
        }

        /** "rgb(r,g,b)" / "#abc" / named -> "#rrggbb" when possible (fill panel needs hex). */
        function paintToHex(c) {
            const v = String(c == null ? "" : c).trim();
            const m = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/i);
            if (m) {
                if (m[4] != null && parseFloat(m[4]) === 0) {
                    return "";
                }
                return "#" + [m[1], m[2], m[3]].map(function (n) {
                    return Math.max(0, Math.min(255, Math.round(parseFloat(n)))).toString(16).padStart(2, "0");
                }).join("");
            }
            return normalizeFillHex(v);
        }

        function usablePaint(c) {
            return !!c && !isPaintNone(c) && !/^url\(/i.test(String(c)) &&
                String(c).trim().toLowerCase() !== "transparent";
        }

        /** Effective stroke colour of a live element: computed (classes like .str0) -> attr/style up the tree. */
        function elementStrokeColor(el) {
            try {
                const view = (el.ownerDocument && el.ownerDocument.defaultView) || window;
                const cs = view.getComputedStyle(el);
                const v = cs && (cs.getPropertyValue("stroke") || cs.stroke);
                if (usablePaint(v) && paintToHex(v)) {
                    return paintToHex(v);
                }
            } catch (e) {
                // fall back
            }
            let node = el;
            while (node && node.getAttribute) {
                const t = ownPaintToken(node, "stroke");
                if (t) {
                    return usablePaint(t) ? paintToHex(t) : "";
                }
                node = node.parentElement;
            }
            return "";
        }

        /**
         * Ring fill = the stroke colour the user saw. Read BEFORE clearBoxStroke.
         * strokeOverride -> box.stroke; else effective element stroke (entries)
         * -> box.originalStroke -> box.stroke -> fallback.
         */
        function outlineFillColor(box, entries) {
            if (box && box.strokeOverride && usablePaint(box.stroke)) {
                return paintToHex(box.stroke);
            }
            for (let i = 0; i < (entries || []).length; i++) {
                const c = entries[i].strokeColor;
                if (usablePaint(c) && paintToHex(c)) {
                    return paintToHex(c);
                }
            }
            if (box && usablePaint(box.originalStroke)) {
                return paintToHex(box.originalStroke);
            }
            if (box && usablePaint(box.stroke)) {
                return paintToHex(box.stroke);
            }
            return normalizeFillHex("#111827");
        }

        function updateConvertOutlineButton() {
            if (!convertOutlineButton) {
                return;
            }
            const items = getSelectedBoxes();
            if (!items.length) {
                convertOutlineButton.disabled = true;
                return;
            }
            const ok = items.some(function (box) {
                return isSvgItem(box) && boxHasUsableStroke(box);
            });
            convertOutlineButton.disabled = !ok;
        }

        /** Any visible fill? box fill override, else live computed fill of graphic elements. */
        function boxHasVisibleFill(box) {
            if (box.fillOverride) {
                return !isPaintNone(box.fill) && String(box.fill).toLowerCase() !== "transparent";
            }
            if (!box.liveSvg) {
                refreshSvgPaint(box);
            }
            const svg = box.liveSvg;
            if (!svg) {
                return true; // unknown -> keep previous behaviour (no hairline)
            }
            const view = (svg.ownerDocument && svg.ownerDocument.defaultView) || window;
            return listSvgShapeElements(svg).some(function (el) {
                if (el.closest && el.closest("[data-outside-stroke]")) {
                    return false;
                }
                let fill = "";
                let op = 1;
                try {
                    const cs = view.getComputedStyle(el);
                    fill = String(cs.fill || "").trim().toLowerCase();
                    op = parseFloat(cs.fillOpacity);
                } catch (e) {
                    fill = "";
                }
                if (!fill) {
                    // Engines without presentation-attr cascade: fall back to attr / inline style.
                    fill = String((el.style && el.style.fill) || el.getAttribute("fill") || "").trim().toLowerCase();
                    const fo = parseFloat((el.style && el.style.fillOpacity) || el.getAttribute("fill-opacity"));
                    op = Number.isFinite(fo) ? fo : 1;
                }
                if (!fill || fill === "none" || fill === "transparent" || /rgba\([^)]*,\s*0\)$/.test(fill)) {
                    return false;
                }
                return !(Number.isFinite(op) && op <= 0);
            });
        }

        /**
         * After Convert Outline (original + outline object): NO real stroke (stroke none, width 0,
         * strokeOverride true) and a DISPLAY-ONLY hairline flag. The editor draws a ~1 screen px
         * black outline for box.displayHairline (render/designs-paint.js
         * applyConvertDisplayHairline); it is never part of the model's stroke, export, bounds,
         * weld/boolean/convert geometry or the size panel. The previous join/cap/miter stay on
         * the model so the display line keeps round/bevel corners.
         */
        function setConvertHairline(box, corner) {
            if (corner && corner.lineJoin) {
                box.strokeLineJoin = corner.lineJoin;
            }
            if (corner && corner.lineCap) {
                box.strokeLineCap = corner.lineCap;
            }
            if (corner && Number(corner.miterLimit) >= 1) {
                box.strokeMiterLimit = Number(corner.miterLimit);
            }
            box.stroke = "none";
            box.strokeWidth = 0;
            box.strokeOverride = true;
            box.strokePosition = "center";
            box.displayHairline = true;
            refreshSvgPaint(box);
            applySvgStyles(box);
        }

        function clearBoxStroke(box) {
            box.stroke = "none";
            box.originalStroke = "none";
            box.strokeWidth = 0;
            // true: repaint strips element strokes AND class CSS strokes (.str0…) -> no stroke left.
            box.strokeOverride = true;
            refreshSvgPaint(box);
            applySvgStyles(box);
        }

        function removeBoxFromEditor(box) {
            if (!box) {
                return;
            }
            if (box.el) {
                box.el.remove();
            }
            const idx = boxes.indexOf(box);
            if (idx >= 0) {
                boxes.splice(idx, 1);
            }
        }

        function createOutlineResultBox(sourceBox, outlineD, fill) {
            const bounds = geometryApi.getPathBounds(outlineD) || boundsFromPathData(outlineD);
            if (!bounds || !(bounds.width > 0.05) || !(bounds.height > 0.05)) {
                return null;
            }
            // World outlineD -> local (origin at bounds top-left) so SVG viewBox is 0 0 w h.
            const localD = geometryApi.transformPath(outlineD, {
                scaleX: 1,
                scaleY: 1,
                translateX: -bounds.x,
                translateY: -bounds.y,
            });
            if (!localD || typeof localD !== "string" || !String(localD).trim()) {
                return null;
            }
            // Converted outline = filled silhouette (interior ∪ real band); FILL = previous stroke colour.
            const ringFill = normalizeFillHex(fill || "#111827");
            const inner =
                '<path fill="' +
                ringFill +
                '" fill-rule="nonzero" stroke="none" style="fill:' +
                ringFill +
                ';fill-rule:nonzero;stroke:none" d="' +
                localD +
                '"/>';
            const markup =
                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
                bounds.width +
                " " +
                bounds.height +
                '" overflow="visible">' +
                inner +
                "</svg>";
            // Outline BELOW body (Corel): the result is filled (interior ∪ band, step 7), so it
            // goes directly before the source in boxes/DOM/export; the body with its fill stays
            // on top and the result shows around it exactly where the stroke was.
            const srcIdx = boxes.indexOf(sourceBox);
            const insertAt = srcIdx >= 0 ? srcIdx : -1;
            const created = {
                id: allocateId(),
                kind: "svg",
                name: (sourceBox.name || "شکل") + " حاشیه",
                x: bounds.x,
                y: bounds.y,
                width: bounds.width,
                height: bounds.height,
                viewBox: { x: 0, y: 0, width: bounds.width, height: bounds.height },
                svgMarkup: markup,
                svgInner: inner,
                svgMarkupOriginal: markup,
                svgInnerOriginal: inner,
                unitsPerCm: null,
                fill: ringFill,
                stroke: "none",
                strokeWidth: 0,
                originalFill: ringFill,
                originalStroke: "none",
                fillOverride: true,
                strokeOverride: true,
                convertedFromText: !!sourceBox.convertedFromText,
                rotation: 0,
                preserveAspectRatio: "none",
            };
            const at = insertAt >= 0 ? insertAt : boxes.length;
            boxes.splice(Math.min(at, boxes.length), 0, created);
            createSvgElement(created);
            ensureCanvasFits(
                created.x + created.width + canvasGrowPad,
                created.y + created.height + canvasGrowPad
            );
            return created;
        }

        function convertOneBoxOutline(box) {
            if (!box || !isSvgItem(box)) {
                return null;
            }
            if (!box.liveSvg) {
                refreshSvgPaint(box);
            }
            const entries = boxOutlineEntriesOnCanvas(box);
            const stroked = entries.filter(function (e) {
                return Number(e.strokeWidth) > 0.05;
            });
            if (!stroked.length) {
                return null;
            }
            if (
                !window.DesignVector ||
                typeof DesignVector.outlinePathsUnited !== "function"
            ) {
                throw new Error("DesignVector.outlinePathsUnited در دسترس نیست.");
            }
            const result = DesignVector.outlinePathsUnited(stroked);
            if (!result || !result.d) {
                return null;
            }
            const fill = outlineFillColor(box, stroked);
            const first = stroked[0] || {};
            return {
                outlineD: result.d,
                fill: fill,
                box: box,
                corner: { lineJoin: first.lineJoin, lineCap: first.lineCap, miterLimit: first.miterLimit },
            };
        }

        function convertOutlineToObject() {
            const items = getSelectedBoxes();
            if (!items.length) {
                setStatus("شکلی انتخاب نشده است.");
                return;
            }
            const onlyText = items.every(function (box) {
                return !isSvgItem(box);
            });
            if (onlyText) {
                setStatus("برای تبدیل حاشیه، ابتدا متن را به منحنی تبدیل کنید.");
                return;
            }
            const svgItems = items.filter(isSvgItem);
            if (!svgItems.length) {
                setStatus("برای تبدیل حاشیه یک شکل SVG انتخاب کنید.");
                return;
            }

            if (convertOutlineButton) {
                convertOutlineButton.disabled = true;
            }

            try {
                const plans = [];
                svgItems.forEach(function (box) {
                    const plan = convertOneBoxOutline(box);
                    if (plan) {
                        plans.push(plan);
                    }
                });

                if (!plans.length) {
                    setStatus("حاشیهٔ قابل تبدیل پیدا نشد (ضخامت صفر یا بدون رنگ).");
                    return;
                }

                pushHistory();

                const createdIds = [];
                const keptOriginalIds = [];
                plans.forEach(function (plan) {
                    const created = createOutlineResultBox(plan.box, plan.outlineD, plan.fill);
                    if (!created) {
                        return;
                    }
                    createdIds.push(created.id);
                    // Original keeps fill + geometry; all its strokes (incl. CSS classes) removed,
                    // then the display-only hairline flag (no real stroke).
                    clearBoxStroke(plan.box);
                    setConvertHairline(plan.box, plan.corner);
                    // Outline object: fill = previous stroke colour (set at creation), no real
                    // stroke, the same display-only hairline (source stroke's join kept).
                    setConvertHairline(created, plan.corner);
                    keptOriginalIds.push(plan.box.id);
                });

                if (!createdIds.length) {
                    setStatus("تبدیل حاشیه ناموفق بود.");
                    return;
                }

                // Select body + outline (style owner = body). Outline is earlier in boxes/DOM
                // (behind the body, filled). Fallback: outline-only when body removed.
                const selectIds = keptOriginalIds.length
                    ? keptOriginalIds.concat(createdIds)
                    : createdIds;
                if (typeof setSelection === "function") {
                    setSelection(
                        selectIds,
                        keptOriginalIds.length
                            ? { styleOwnerId: keptOriginalIds[keptOriginalIds.length - 1] }
                            : undefined
                    );
                } else {
                    selectBox(
                        keptOriginalIds.length
                            ? keptOriginalIds[keptOriginalIds.length - 1]
                            : createdIds[createdIds.length - 1]
                    );
                }
                renderList();
                setStatus(
                    createdIds.length > 1
                        ? toFaDigits(createdIds.length) + " حاشیه به شکل تبدیل شد."
                        : "حاشیه به شکل تبدیل شد."
                );
            } catch (e) {
                console.error(e);
                setStatus(e && e.message ? e.message : "تبدیل حاشیه ناموفق بود.");
            } finally {
                updateConvertOutlineButton();
            }
        }

        // Public entry points: selection UI, Weld action, Break Apart prep, Convert Outline.
        return {
            updateWeldButton,
            weldSelected,
            weldExplodedParts,
            updateConvertOutlineButton,
            convertOutlineToObject,
        };
    }

    window.DesignWeld = { create };
})();

