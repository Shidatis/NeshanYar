/**
 * SVG Export (Corel-like): page frame, per-box markup, text baking, Selected Export,
 * download. Moved verbatim from designs.js (20261014-2052-modular-export).
 * create() receives the editor's live state/callbacks; page variables (paperW/paperH,
 * pageOrientation, pageSizeMm) are read through getPageState() so they stay live, and
 * markDocumentClean() replaces the old `designDirty = false`.
 * No editor state is copied here.
 */
(function () {
    "use strict";

    function create(editor) {
        const {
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
            getPageState,
            markDocumentClean,
        } = editor;

        // Export root uses PAGE only (paper). Artwork-bounds helper kept for non-export uses.
        const EXPORT_MODE = {
            PAGE: "page",
            // Same page root/units/positions as PAGE; body = selected boxes only.
            SELECTION: "selection",
            // DRAWING: "drawing",     // stub — not used yet
        };

        function getExportPageFrame() {
            // Editor page stays CSS-px (paperW/paperH). Export root uses exact A4 mm
            // so SVG width/height/viewBox are not polluted by Math.round(mm->px) round-trip.
            const { paperW, paperH, pageOrientation, pageSizeMm } = getPageState();
            const landscape = pageOrientation === "landscape";
            return {
                x: 0,
                y: 0,
                width: paperW,
                height: paperH,
                widthMm: pageSizeMm ? pageSizeMm.w : landscape ? A4_MM_H : A4_MM_W,
                heightMm: pageSizeMm ? pageSizeMm.h : landscape ? A4_MM_W : A4_MM_H,
            };
        }

        /** Artwork AABB helper (content bounds). Not used for SVG export root. */
        function computeArtworkBounds() {
            let maxX = 400;
            let maxY = 300;
            boxes.forEach((box) => {
                const extra = 40 + (Number(box.strokeWidth) || 0);
                if (isSvgItem(box)) {
                    maxX = Math.max(maxX, box.x + (box.width || 0) + extra);
                    maxY = Math.max(maxY, box.y + (box.height || 0) + extra);
                    return;
                }
                const measured = measureTextBox(box.text || " ", box.fontFamily, box.fontSize, box.letterSpacing, box);
                const w = box.width || measured.width + extra;
                const h = box.height || measured.height + extra;
                maxX = Math.max(maxX, box.x + w + extra);
                maxY = Math.max(maxY, box.y + h + extra);
            });
            return {
                width: Math.ceil(maxX),
                height: Math.ceil(maxY),
            };
        }
        // Alias kept for any legacy call sites.
        const computeBounds = computeArtworkBounds;

        function pxToCorelScale() {
            return (2.54 / CSS_PPI) * 1000;
        }

        function tpBoxAttrString(box, vb) {
            const frame = vb || box.viewBox || { x: 0, y: 0, width: box.width, height: box.height };
            const round = function (n) {
                return Math.round((Number(n) || 0) * 1000) / 1000;
            };
            return (
                ` data-tp-x="${round(box.x)}"` +
                ` data-tp-y="${round(box.y)}"` +
                ` data-tp-w="${round(box.width)}"` +
                ` data-tp-h="${round(box.height)}"` +
                ` data-tp-r="${boxRotation(box)}"` +
                ` data-tp-vb="${round(frame.x)} ${round(frame.y)} ${round(frame.width)} ${round(frame.height)}"`
            );
        }

        function restoreTpBoxes(svg) {
            const groups = Array.from(svg.querySelectorAll("[data-tp-w]")).filter(function (el) {
                return !el.parentElement || !el.parentElement.closest("[data-tp-w]");
            });
            if (!groups.length) {
                return null;
            }
            if (groups.length > 1) {
                return { multi: true };
            }
            const g = groups[0];
            const x = parseFloat(g.getAttribute("data-tp-x"));
            const y = parseFloat(g.getAttribute("data-tp-y"));
            const w = parseFloat(g.getAttribute("data-tp-w"));
            const h = parseFloat(g.getAttribute("data-tp-h"));
            const vbParts = String(g.getAttribute("data-tp-vb") || "")
                .trim()
                .split(/[\s,]+/)
                .map(Number);
            const vb =
                vbParts.length === 4 && vbParts.every(function (n) {
                    return Number.isFinite(n);
                })
                    ? { x: vbParts[0], y: vbParts[1], width: vbParts[2], height: vbParts[3] }
                    : { x: 0, y: 0, width: w, height: h };
            if (!(w > 0 && h > 0 && vb.width > 0 && vb.height > 0)) {
                return null;
            }
            g.removeAttribute("transform");
            svg.setAttribute("viewBox", vb.x + " " + vb.y + " " + vb.width + " " + vb.height);
            svg.setAttribute("preserveAspectRatio", "none");
            svg.setAttribute("overflow", "visible");
            return { x: x, y: y, width: w, height: h, viewBox: vb, rotation: parseFloat(g.getAttribute("data-tp-r")) || 0 };
        }

        function svgRotatePrefix(box) {
            const r = boxRotation(box);
            const sx = box && box.flipX ? -1 : 1;
            const sy = box && box.flipY ? -1 : 1;
            if (!(Math.abs(r) >= 1e-9) && sx === 1 && sy === 1) {
                return "";
            }
            const round = function (n) {
                return Math.round(n * 1000) / 1000;
            };
            const cx = pxToCorelUnits((box.x || 0) + Math.max(0, box.width || 0) / 2);
            const cy = pxToCorelUnits((box.y || 0) + Math.max(0, box.height || 0) / 2);
            // Match CSS rotate(R) scale(sx,sy) with origin center (SVG applies right-to-left).
            let t = "translate(" + round(cx) + " " + round(cy) + ")";
            if (r && Math.abs(r) >= 1e-9) {
                // e3: full precision (was rounded to 0.001°).
                t += " rotate(" + r + ")";
            }
            if (sx !== 1 || sy !== 1) {
                t += " scale(" + sx + " " + sy + ")";
            }
            t += " translate(" + round(-cx) + " " + round(-cy) + ")";
            return t + " ";
        }

        /**
         * e2: full preserveAspectRatio (9 alignments x meet/slice, or none), exactly what the browser
         * draws for the box svg (same default as mountOriginalSvgForExport / getSvgRenderMapping).
         * Returns null when the mapping is the independent sx/sy one (none, or box aspect == viewBox
         * aspect) so the legacy bake arithmetic stays bit-identical; else { s, ox, oy } with
         * box-local px = o + (p - vb.origin) * s. The screen draws the svg with overflow visible,
         * so slice content outside the box stays visible there too: no clip is applied.
         */
        function exportParMapping(box, frame) {
            const par = String(
                (box && box.preserveAspectRatio) ||
                    (box && (box.convertedFromText || box.shapeKind) ? "none" : "xMidYMid meet")
            ).trim();
            const tokens = par.split(/\s+/).filter(function (t) {
                return t && t.toLowerCase() !== "defer";
            });
            const align = (tokens[0] || "xMidYMid").toLowerCase();
            if (align === "none") {
                return null;
            }
            const w = Number(box.width);
            const h = Number(box.height);
            const vw = Number(frame.width);
            const vh = Number(frame.height);
            if (!(w > 0) || !(h > 0) || !(vw > 0) || !(vh > 0)) {
                return null;
            }
            const sx = w / vw;
            const sy = h / vh;
            if (Math.abs(sx / sy - 1) < 1e-9) {
                return null;
            }
            const slice = (tokens[1] || "meet").toLowerCase() === "slice";
            const s = slice ? Math.max(sx, sy) : Math.min(sx, sy);
            const ex = w - vw * s;
            const ey = h - vh * s;
            const fx = align.indexOf("xmin") === 0 ? 0 : align.indexOf("xmax") === 0 ? 1 : 0.5;
            const fy = /ymin$/.test(align) ? 0 : /ymax$/.test(align) ? 1 : 0.5;
            return { s: s, ox: ex * fx, oy: ey * fy };
        }

        /** e2: svg user stroke width -> canvas px using the real (preserveAspectRatio) scale. */
        function exportUserStrokeToPx(sw, box, vb) {
            const par = box && vb ? exportParMapping(box, vb) : null;
            if (!par) {
                return svgUserStrokeToCanvasPx(sw, box && box.width, vb && vb.width);
            }
            return Math.max(0, Number(sw) || 0) * par.s;
        }

        /** Root user units -> document units before rotation: { sx, sy, tx, ty } (flip included). */
        function exportBoxAffine(box, frame) {
            const unitScale = pxToCorelScale();
            const flipSx = box && box.flipX ? -1 : 1;
            const flipSy = box && box.flipY ? -1 : 1;
            const par = exportParMapping(box, frame);
            if (!par) {
                const sx =
                    (Number(box.width) / Math.max(0.0001, Number(frame.width) || 1)) * unitScale * flipSx;
                const sy =
                    (Number(box.height) / Math.max(0.0001, Number(frame.height) || 1)) * unitScale * flipSy;
                // Center-preserving translate so ±1 flip matches CSS transform-origin: center.
                return {
                    sx: sx,
                    sy: sy,
                    tx:
                        pxToCorelUnits((box.x || 0) + Math.max(0, Number(box.width) || 0) / 2) -
                        ((Number(frame.x) || 0) + (Number(frame.width) || 0) / 2) * sx,
                    ty:
                        pxToCorelUnits((box.y || 0) + Math.max(0, Number(box.height) || 0) / 2) -
                        ((Number(frame.y) || 0) + (Number(frame.height) || 0) / 2) * sy,
                };
            }
            const w = Number(box.width) || 0;
            const h = Number(box.height) || 0;
            // doc = C + flip * unit * (o + (p - vb) * s - size/2)
            return {
                sx: par.s * unitScale * flipSx,
                sy: par.s * unitScale * flipSy,
                tx:
                    pxToCorelUnits((box.x || 0) + Math.max(0, w) / 2) +
                    flipSx * unitScale * (par.ox - (Number(frame.x) || 0) * par.s - w / 2),
                ty:
                    pxToCorelUnits((box.y || 0) + Math.max(0, h) / 2) +
                    flipSy * unitScale * (par.oy - (Number(frame.y) || 0) * par.s - h / 2),
            };
        }

        /**
         * e4 topology assertions. Count of drawn subpaths: subpaths with at least one segment of
         * non-zero extent (zero-length "m.. l0 0 z" stubs draw nothing and Paper drops them).
         * The bake/rotation are affine maps, so this count must not change.
         */
        function exportDrawnSubpaths(d) {
            const toks = String(d || "").match(/[MmZzLlHhVvCcSsQqTtAa]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
            const ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };
            let i = 0;
            let cmd = "";
            let x = 0;
            let y = 0;
            let sx = 0;
            let sy = 0;
            let count = 0;
            let drawn = false;
            let open = false;
            const eps = 1e-9;
            const moved = function (px, py) {
                return Math.abs(px - x) > eps || Math.abs(py - y) > eps;
            };
            while (i < toks.length) {
                if (/^[A-Za-z]$/.test(toks[i])) {
                    cmd = toks[i++];
                    if (cmd === "Z" || cmd === "z") {
                        x = sx;
                        y = sy;
                        continue;
                    }
                } else if (!cmd || cmd === "Z" || cmd === "z") {
                    return -1; // malformed; caller skips the check
                }
                const lc = cmd.toLowerCase();
                const rel = cmd !== cmd.toUpperCase();
                const n = ARGS[lc];
                if (i + n > toks.length) {
                    break;
                }
                const a = toks.slice(i, i + n).map(Number);
                i += n;
                const ox = rel ? x : 0;
                const oy = rel ? y : 0;
                let ex = x;
                let ey = y;
                let hit = false;
                if (lc === "m") {
                    if (open && drawn) {
                        count++;
                    }
                    open = true;
                    drawn = false;
                    x = sx = ox + a[0];
                    y = sy = oy + a[1];
                    cmd = rel ? "l" : "L"; // implicit lineto
                    continue;
                } else if (lc === "h") {
                    ex = (rel ? x : 0) + a[0];
                } else if (lc === "v") {
                    ey = (rel ? y : 0) + a[0];
                } else if (lc === "a") {
                    ex = ox + a[5];
                    ey = oy + a[6];
                } else {
                    for (let k = 0; k < n; k += 2) {
                        if (moved(ox + a[k], oy + a[k + 1])) {
                            hit = true;
                        }
                    }
                    ex = ox + a[n - 2];
                    ey = oy + a[n - 1];
                }
                if (hit || moved(ex, ey)) {
                    drawn = true;
                }
                x = ex;
                y = ey;
            }
            if (open && drawn) {
                count++;
            }
            return count;
        }

        /** Record a topology assertion failure (console + export report); geometry is left as is. */
        function exportTopologyIssue(box, where, detail) {
            const msg = "export topology check failed (" + where + "): " + detail;
            console.warn(msg);
            try {
                lastExportReport.push({ box: box && box.id, kind: "topology", where: where, detail: detail });
            } catch (e) {
                // report not initialised yet (called outside an export)
            }
        }

        // e6: element matrices from the transform-attribute chain when exact (no getCTM layout).
        const EXPORT_MATRIX_OPTS = Object.freeze({ preferChain: true });
        // Intermediate (root user unit) geometry is never rounded to output precision.
        const EXPORT_INTERMEDIATE_OPTS = Object.freeze({ numeric: true, decimals: 12 });

        /**
         * e6 Single Matrix Export: element user-space path data -> Corel document units in ONE
         * numeric pass, M_final = M_box x M_element (M_box = exportBoxMatrix: viewBox /
         * preserveAspectRatio mapping, unit scale, translation, mirror, then rotation around the
         * box centre, in canvas order). elMatrix null = data already in root user units.
         */
        function exportBakeUserD(userD, elMatrix, box, vb) {
            if (!userD || !window.DesignGeometry || typeof DesignGeometry.multiplyMatrices !== "function") {
                return "";
            }
            const boxM = exportBoxMatrix(box, vb);
            const m = elMatrix ? DesignGeometry.multiplyMatrices(boxM, elMatrix) : boxM;
            const worldD = DesignGeometry.applySvgMatrixToPathData(userD, m, { numeric: true });
            if (!worldD || String(worldD).replace(/[\sMZLz]/gi, "").length < 3) {
                return "";
            }
            // e4: affine bake must keep every subpath (holes, separate islands) in its compound path.
            const before = exportDrawnSubpaths(userD);
            const after = exportDrawnSubpaths(worldD);
            if (before >= 0 && after >= 0 && before !== after) {
                exportTopologyIssue(box, "bake", "subpaths " + before + " -> " + after);
            }
            return worldD;
        }

        /**
         * Bake box-local (root user unit) path data into Corel document user units.
         * Backward-compatible wrapper (e6): same affine as before (scale + vb origin, translate box,
         * mirror, rotate around centre), now one matrix applied once via exportBakeUserD.
         */
        function bakeLocalPathToCorelDocument(localD, box, vb) {
            return exportBakeUserD(localD, null, box, vb);
        }

        /** Mount ORIGINAL svg markup (no live outside-stroke paint) for export bake. */
        function mountOriginalSvgForExport(box) {
            const sourceMarkup = box.svgMarkupOriginal || box.svgMarkup;
            if (!sourceMarkup) {
                return null;
            }
            const host = document.createElement("div");
            const hostW = Math.max(200, Math.round(Number(box.width) || 800));
            const hostH = Math.max(200, Math.round(Number(box.height) || 800));
            host.style.cssText =
                "position:absolute;left:-99999px;top:0;width:" +
                hostW +
                "px;height:" +
                hostH +
                "px;overflow:visible;opacity:0;pointer-events:none;";
            document.body.appendChild(host);
            try {
                const preserve =
                    box.preserveAspectRatio ||
                    (box.convertedFromText || box.shapeKind ? "none" : "xMidYMid meet");
                const svg = mountSvgInto(host, sourceMarkup, {
                    preserveAspectRatio: preserve,
                });
                if (!svg) {
                    host.remove();
                    return null;
                }
                uniquifyBoxSvgIds(svg, box.id);
                stripInvisibleFrameRects(svg);
                // Ensure no live outside-stroke clones leak into export geometry.
                clearOutsideStrokeLayer(svg);
                return { svg: svg, host: host };
            } catch (e) {
                try {
                    host.remove();
                } catch (e2) {
                    // ignore
                }
                return null;
            }
        }

        // ---- e1 (20261017-e1-export-use-text): <use> / <text> inside imported SVG boxes ----
        const EXPORT_SVG_NS = "http://www.w3.org/2000/svg";
        const EXPORT_XLINK_NS = "http://www.w3.org/1999/xlink";
        // Containers whose content is never painted directly (only through a reference).
        const EXPORT_NON_RENDERED = {
            defs: 1, symbol: 1, clippath: 1, mask: 1, pattern: 1, marker: 1,
            lineargradient: 1, radialgradient: 1, filter: 1, metadata: 1,
            foreignobject: 1, title: 1, desc: 1, style: 1, script: 1,
        };

        function exportLocalName(el) {
            return String((el && (el.localName || el.tagName)) || "")
                .toLowerCase()
                .replace(/^.*:/, "");
        }

        /** True when el sits inside defs/symbol/clipPath/mask/... (not painted by itself). */
        function isExportNonRendered(el, svg) {
            let node = el;
            while (node && node !== svg && node.nodeType === 1) {
                if (EXPORT_NON_RENDERED[exportLocalName(node)]) {
                    return true;
                }
                node = node.parentNode;
            }
            return false;
        }

        function exportUserLength(value, ref) {
            const s = String(value == null ? "" : value).trim();
            if (!s) {
                return null;
            }
            if (/%$/.test(s)) {
                const p = parseFloat(s);
                return Number.isFinite(p) && Number.isFinite(ref) ? (p / 100) * ref : null;
            }
            const n = parseFloat(s);
            return Number.isFinite(n) ? n : null;
        }

        function exportFindById(svg, id) {
            if (!id) {
                return null;
            }
            const all = svg.querySelectorAll("[id]");
            for (let i = 0; i < all.length; i += 1) {
                if (all[i].getAttribute("id") === id) {
                    return all[i];
                }
            }
            return null;
        }

        function exportUseHref(use) {
            return (
                use.getAttribute("href") ||
                use.getAttributeNS(EXPORT_XLINK_NS, "href") ||
                use.getAttribute("xlink:href") ||
                ""
            ).trim();
        }

        function exportMatrixScale(el) {
            try {
                const list = el.transform && el.transform.baseVal;
                const t = list && list.numberOfItems ? list.consolidate() : null;
                if (!t) {
                    return 1;
                }
                const m = t.matrix;
                return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1;
            } catch (e) {
                return 1;
            }
        }

        /** Viewport -> symbol/svg viewBox transform (preserveAspectRatio, default xMidYMid meet). */
        function exportViewBoxTransform(target, w, h) {
            const parts = String(target.getAttribute("viewBox") || "")
                .trim()
                .split(/[\s,]+/)
                .map(Number);
            if (parts.length !== 4 || !parts.every(Number.isFinite) || !(parts[2] > 0) || !(parts[3] > 0)) {
                return null;
            }
            if (!(w > 0) || !(h > 0)) {
                return null;
            }
            const par = String(target.getAttribute("preserveAspectRatio") || "xMidYMid meet").trim();
            let sx = w / parts[2];
            let sy = h / parts[3];
            let tx = 0;
            let ty = 0;
            const align = (par.split(/\s+/)[0] || "xMidYMid").toLowerCase();
            if (align !== "none") {
                const slice = /slice/i.test(par);
                const s = slice ? Math.max(sx, sy) : Math.min(sx, sy);
                sx = s;
                sy = s;
                const ex = w - parts[2] * s;
                const ey = h - parts[3] * s;
                tx = align.indexOf("xmid") >= 0 ? ex / 2 : align.indexOf("xmax") >= 0 ? ex : 0;
                ty = align.indexOf("ymid") >= 0 ? ey / 2 : align.indexOf("ymax") >= 0 ? ey : 0;
            }
            return {
                transform: `translate(${tx} ${ty}) scale(${sx} ${sy}) translate(${-parts[0]} ${-parts[1]})`,
                k: Math.sqrt(Math.abs(sx * sy)) || 1,
            };
        }

        function exportStripIds(root) {
            if (root.removeAttribute) {
                root.removeAttribute("id");
            }
            Array.from(root.querySelectorAll ? root.querySelectorAll("[id]") : []).forEach(function (n) {
                n.removeAttribute("id");
            });
        }

        /**
         * Replace every painted <use> in the (temporary, export-only) mounted svg by a <g> holding a
         * clone of the referenced content, so the normal per-element bake sees real shapes:
         * g.transform = use.transform + translate(x y); symbol/svg viewBox -> inner g; the use's own
         * attributes (fill/stroke/style/class/fill-rule/...) go on the g, so referenced content
         * inherits them only where it does not set its own (same cascade walk as other shapes).
         * Nested use: repeated passes (max 8). Missing/external/cyclic refs are dropped (the screen
         * shows nothing for them either).
         */
        function expandUsesForExport(svg) {
            if (!svg || svg.__dnUsesExpanded) {
                return 0;
            }
            svg.__dnUsesExpanded = true;
            const rootVb = svg.viewBox && svg.viewBox.baseVal;
            const refW = rootVb && rootVb.width > 0 ? rootVb.width : 100;
            const refH = rootVb && rootVb.height > 0 ? rootVb.height : 100;
            let expanded = 0;
            for (let pass = 0; pass < 8; pass += 1) {
                const uses = Array.from(svg.querySelectorAll("use")).filter(function (u) {
                    return !isExportNonRendered(u, svg) && !(u.closest && u.closest("[data-outside-stroke]"));
                });
                if (!uses.length) {
                    break;
                }
                uses.forEach(function (use) {
                    const href = exportUseHref(use);
                    const target = href.charAt(0) === "#" ? exportFindById(svg, href.slice(1)) : null;
                    if (!target || target === use || target.contains(use) || pass === 7) {
                        use.parentNode.removeChild(use);
                        return;
                    }
                    const g = document.createElementNS(EXPORT_SVG_NS, "g");
                    Array.from(use.attributes).forEach(function (attr) {
                        const n = attr.name;
                        if (/^(id|href|xlink:href|x|y|width|height|transform)$/i.test(n) || /:href$/.test(n)) {
                            return;
                        }
                        g.setAttribute(n, attr.value);
                    });
                    const x = exportUserLength(use.getAttribute("x"), refW) || 0;
                    const y = exportUserLength(use.getAttribute("y"), refH) || 0;
                    const own = (use.getAttribute("transform") || "").trim();
                    const tr = (own ? own + " " : "") + (x || y ? `translate(${x} ${y})` : "");
                    if (tr.trim()) {
                        g.setAttribute("transform", tr.trim());
                    }
                    g.setAttribute("data-dn-use", "1");
                    const tag = exportLocalName(target);
                    let k = 1;
                    if (tag === "symbol" || tag === "svg") {
                        const inner = document.createElementNS(EXPORT_SVG_NS, "g");
                        Array.from(target.attributes).forEach(function (attr) {
                            if (/^(id|viewbox|preserveaspectratio|width|height|x|y|refx|refy|xmlns(:.*)?|overflow)$/i.test(attr.name)) {
                                return;
                            }
                            inner.setAttribute(attr.name, attr.value);
                        });
                        const w =
                            exportUserLength(use.getAttribute("width"), refW) ??
                            exportUserLength(target.getAttribute("width"), refW) ??
                            refW;
                        const h =
                            exportUserLength(use.getAttribute("height"), refH) ??
                            exportUserLength(target.getAttribute("height"), refH) ??
                            refH;
                        let tr2 = "";
                        if (tag === "svg") {
                            const sx0 = exportUserLength(target.getAttribute("x"), refW) || 0;
                            const sy0 = exportUserLength(target.getAttribute("y"), refH) || 0;
                            tr2 = sx0 || sy0 ? `translate(${sx0} ${sy0})` : "";
                        }
                        const vbT = exportViewBoxTransform(target, w, h);
                        if (vbT) {
                            tr2 = (tr2 ? tr2 + " " : "") + vbT.transform;
                            k = vbT.k;
                        }
                        if (tr2) {
                            inner.setAttribute("transform", tr2);
                        }
                        Array.from(target.childNodes).forEach(function (child) {
                            inner.appendChild(child.cloneNode(true));
                        });
                        exportStripIds(inner);
                        g.appendChild(inner);
                    } else {
                        const clone = target.cloneNode(true);
                        exportStripIds(clone);
                        g.appendChild(clone);
                    }
                    use.parentNode.replaceChild(g, use);
                    // Stroke widths inside the instance scale with the use transform and viewBox.
                    g.setAttribute("data-dn-use-k", String(exportMatrixScale(g) * k));
                    expanded += 1;
                });
            }
            return expanded;
        }

        /** Product of instance scale factors (data-dn-use-k) on el's ancestors. */
        function exportUseStrokeFactor(el, svg) {
            let k = 1;
            let node = el && el.parentNode;
            while (node && node !== svg && node.nodeType === 1) {
                const v = parseFloat(node.getAttribute("data-dn-use-k"));
                if (Number.isFinite(v) && v > 0) {
                    k *= v;
                }
                node = node.parentNode;
            }
            return k;
        }

        function listExportTextElements(svg) {
            return Array.from(svg.querySelectorAll("text")).filter(function (t) {
                return !isExportNonRendered(t, svg) && !(t.closest && t.closest("[data-outside-stroke]"));
            });
        }

        /** Mixed content (text node next to <tspan>) -> wrap loose text nodes in a plain <tspan>
         * (no attributes = no layout change), so every run is one leaf element. */
        function exportTextLeaves(textEl) {
            Array.from(textEl.querySelectorAll("*"))
                .concat([textEl])
                .forEach(function (el) {
                    const kids = Array.from(el.childNodes);
                    const hasEl = kids.some(function (n) {
                        return n.nodeType === 1;
                    });
                    if (!hasEl) {
                        return;
                    }
                    kids.forEach(function (n) {
                        if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim()) {
                            const ts = document.createElementNS(EXPORT_SVG_NS, "tspan");
                            el.replaceChild(ts, n);
                            ts.appendChild(n);
                        }
                    });
                });
            return [textEl].concat(Array.from(textEl.querySelectorAll("tspan"))).filter(function (el) {
                return (
                    !Array.from(el.childNodes).some(function (n) {
                        return n.nodeType === 1;
                    }) && (el.textContent || "").trim()
                );
            });
        }

        function exportMultiValue(el, name) {
            const v = String(el.getAttribute(name) || "").trim();
            return v ? v.split(/[\s,]+/).length > 1 : false;
        }

        function exportFontCandidates(family) {
            return String(family || "")
                .split(",")
                .map(function (s) {
                    return s.trim().replace(/^['"]|['"]$/g, "");
                })
                .filter(Boolean);
        }

        /**
         * One leaf run -> glyph outlines (text element user space) with the editor's font
         * machinery (opentype + HarfBuzz via DesignVector.layoutLogicalLine), placed on the
         * browser's own layout of that run (start baseline + union of char extents).
         * Resolves { d } or { reason } (-> <text> fallback).
         */
        function leafRunToCurves(leaf, textEl) {
            const V = window.DesignVector;
            if (!V || typeof V.loadFont !== "function" || typeof V.layoutLogicalLine !== "function") {
                return Promise.resolve({ reason: "no-font-engine" });
            }
            for (let node = leaf; node; node = node.parentNode) {
                if (node.nodeType !== 1) {
                    break;
                }
                const tag = exportLocalName(node);
                if (tag === "textpath") {
                    return Promise.resolve({ reason: "textPath" });
                }
                if (
                    node.hasAttribute("rotate") ||
                    node.hasAttribute("textLength") ||
                    exportMultiValue(node, "x") ||
                    exportMultiValue(node, "y") ||
                    exportMultiValue(node, "dx") ||
                    exportMultiValue(node, "dy")
                ) {
                    return Promise.resolve({ reason: "per-glyph-positioning" });
                }
                if (node === textEl) {
                    break;
                }
            }
            const cs = getComputedStyle(leaf);
            const weight = parseInt(cs.fontWeight, 10) || 400;
            if (weight >= 600 || /italic|oblique/i.test(cs.fontStyle || "")) {
                return Promise.resolve({ reason: "bold/italic (no matching font file)" });
            }
            if (/^(vertical|tb)/i.test(cs.writingMode || "")) {
                return Promise.resolve({ reason: "vertical-text" });
            }
            const fontSize = parseFloat(cs.fontSize) || 16;
            const ls = parseFloat(cs.letterSpacing);
            const letterSpacing = Number.isFinite(ls) ? ls : 0;
            const fams = exportFontCandidates(cs.fontFamily);
            const tryFont = function (i) {
                if (i >= fams.length) {
                    return Promise.resolve(null);
                }
                return V.loadFont(fams[i]).then(
                    function (font) {
                        return { font: font, family: fams[i] };
                    },
                    function () {
                        return tryFont(i + 1);
                    }
                );
            };
            return tryFont(0).then(function (hit) {
                if (!hit) {
                    return { reason: "font not resolvable: " + (cs.fontFamily || "(default)") };
                }
                const raw = String(leaf.textContent || "");
                const preserve = (leaf.closest("[xml\\:space]") || textEl).getAttribute("xml:space") === "preserve";
                let text = raw.replace(/[\r\n]/g, preserve ? " " : "").replace(/\t/g, " ");
                if (!preserve) {
                    text = text.replace(/ {2,}/g, " ");
                }
                const fontsReady =
                    document.fonts && typeof document.fonts.load === "function"
                        ? document.fonts.load(fontSize + 'px "' + hit.family + '"', text).catch(function () {
                              return null;
                          })
                        : Promise.resolve(null);
                return fontsReady.then(function () {
                    let n = 0;
                    try {
                        n = leaf.getNumberOfChars();
                    } catch (e) {
                        n = 0;
                    }
                    if (!(n > 0)) {
                        return { reason: "no laid-out chars" };
                    }
                    if (text.length !== n) {
                        const t2 = text.trim();
                        if (t2.length === n) {
                            text = t2;
                        } else if (text.replace(/^ /, "").length === n) {
                            text = text.replace(/^ /, "");
                        } else if (text.replace(/ $/, "").length === n) {
                            text = text.replace(/ $/, "");
                        } else {
                            return { reason: "whitespace/char mapping" };
                        }
                    }
                    // Browser layout per logical char (handles text-anchor, direction, bidi order).
                    const ext = [];
                    let baseY = null;
                    for (let i = 0; i < n; i += 1) {
                        const r = leaf.getExtentOfChar(i);
                        const p = leaf.getStartPositionOfChar(i);
                        if (Math.abs(leaf.getRotationOfChar(i) || 0) > 1e-6) {
                            return { reason: "rotated glyphs" };
                        }
                        if (baseY == null) {
                            baseY = p.y;
                        } else if (Math.abs(p.y - baseY) > 1e-3 * Math.max(1, fontSize)) {
                            return { reason: "multiple baselines" };
                        }
                        ext.push(r);
                    }
                    // Tokens: runs of Arabic-script letters, runs of other letters, runs of digits;
                    // every other char (punctuation/symbol) alone; spaces have no outline. Each token
                    // is shaped by the editor engine and placed on the browser's own extent of those
                    // chars, so visual (bidi) order always follows the screen.
                    const kindOf = function (ch) {
                        if (/\s/.test(ch)) {
                            return "space";
                        }
                        if (/[0-9\u0660-\u0669\u06F0-\u06F9]/.test(ch)) {
                            return "digit";
                        }
                        if (/[\u060C\u061B\u061F\u066A-\u066D\u06D4]/.test(ch)) {
                            return "punct";
                        }
                        if (/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\u200C\u200D]/.test(ch)) {
                            return "arab";
                        }
                        if (/[\p{L}\p{M}]/u.test(ch)) {
                            return "latin";
                        }
                        return "punct";
                    };
                    const tokens = [];
                    for (let i = 0; i < n; i += 1) {
                        const kind = kindOf(text.charAt(i));
                        const last = tokens[tokens.length - 1];
                        if (last && last.kind === kind && kind !== "punct" && last.end === i) {
                            last.end = i + 1;
                        } else {
                            tokens.push({ kind: kind, start: i, end: i + 1 });
                        }
                    }
                    const chunks = [];
                    for (let t = 0; t < tokens.length; t += 1) {
                        const tok = tokens[t];
                        if (tok.kind === "space") {
                            continue;
                        }
                        let minX = Infinity;
                        let maxX = -Infinity;
                        for (let i = tok.start; i < tok.end; i += 1) {
                            if (ext[i] && (ext[i].width > 0 || ext[i].height > 0)) {
                                minX = Math.min(minX, ext[i].x);
                                maxX = Math.max(maxX, ext[i].x + ext[i].width);
                            }
                        }
                        if (!Number.isFinite(minX)) {
                            continue;
                        }
                        const tokText = text.slice(tok.start, tok.end);
                        const layout = V.layoutLogicalLine(hit.font, tokText, fontSize, letterSpacing);
                        const browserW = maxX - minX;
                        const tol = Math.max(0.03 * fontSize, 0.015 * browserW) + Math.abs(letterSpacing);
                        if (!layout || Math.abs(layout.width - browserW) > tol) {
                            return {
                                reason:
                                    "layout width mismatch (font on screen differs?) '" +
                                    tokText +
                                    "' " +
                                    (layout ? layout.width.toFixed(3) : "?") +
                                    " vs " +
                                    browserW.toFixed(3),
                            };
                        }
                        if (layout.missingChars && layout.missingChars.length) {
                            return { reason: "missing glyphs: " + layout.missingChars.join("") };
                        }
                        // Per cluster: its glyphs keep their shaped offsets, the cluster is moved to
                        // the browser's left edge for those chars (letter-spacing, kerning, bidi).
                        const originX = minX + (browserW - layout.width) / 2;
                        const clusterIds = Array.from(
                            new Set(
                                layout.glyphs.map(function (g) {
                                    return Number(g.cluster) || 0;
                                })
                            )
                        ).sort(function (a, b) {
                            return a - b;
                        });
                        const clusterShift = {};
                        let clusterMismatch = 0;
                        clusterIds.forEach(function (c, ci) {
                            const end = ci + 1 < clusterIds.length ? clusterIds[ci + 1] : tok.end - tok.start;
                            let cx0 = Infinity;
                            let cx1 = -Infinity;
                            for (let i = tok.start + c; i < tok.start + end; i += 1) {
                                if (ext[i] && (ext[i].width > 0 || ext[i].height > 0)) {
                                    cx0 = Math.min(cx0, ext[i].x);
                                    cx1 = Math.max(cx1, ext[i].x + ext[i].width);
                                }
                            }
                            let gx0 = Infinity;
                            let adv = ci + 1 < clusterIds.length ? 0 : letterSpacing;
                            layout.glyphs.forEach(function (g) {
                                if ((Number(g.cluster) || 0) === c) {
                                    gx0 = Math.min(gx0, Number(g.x) || 0);
                                    adv += Number(g.xAdvance) || 0;
                                }
                            });
                            // Same font on screen => same advance per cluster (font check per glyph).
                            if (Number.isFinite(cx0)) {
                                clusterMismatch = Math.max(clusterMismatch, Math.abs(cx1 - cx0 - adv));
                            }
                            const shift = Number.isFinite(cx0) && Number.isFinite(gx0) ? cx0 - gx0 : originX;
                            // Guard: a cluster far from where the shaped run puts it = different layout.
                            clusterShift[c] = Math.abs(shift - originX) <= 0.6 * fontSize + Math.abs(letterSpacing) * (tok.end - tok.start) ? shift : originX;
                        });
                        if (clusterMismatch > 0.06 * fontSize) {
                            return {
                                reason:
                                    "glyph advance mismatch (font on screen differs?) '" +
                                    tokText +
                                    "' " +
                                    clusterMismatch.toFixed(3),
                            };
                        }
                        layout.glyphs.forEach(function (item) {
                            const glyph = hit.font.glyphs.get(item.glyphId > 0 ? item.glyphId : 0);
                            if (!glyph || typeof glyph.getPath !== "function") {
                                return;
                            }
                            const gx = clusterShift[Number(item.cluster) || 0];
                            const d = glyph
                                .getPath(
                                    (Number.isFinite(gx) ? gx : originX) + (Number(item.x) || 0) + (Number(item.xOffset) || 0),
                                    baseY + (Number(item.y) || 0) + (Number(item.yOffset) || 0),
                                    fontSize
                                )
                                .toPathData(6);
                            if (d && d.length > 4) {
                                chunks.push(d);
                            }
                        });
                    }
                    if (!chunks.length) {
                        return { reason: "no outlines" };
                    }
                    return { d: chunks.join(" "), family: hit.family };
                });
            });
        }

        /**
         * Async pre-pass for svg boxes that contain <text>: mount once (export-only copy), expand
         * <use>, convert each leaf run. Result is handed to buildImportedSvgMarkup (same mount).
         */
        function prepareImportedSvgText(box) {
            const mounted = mountOriginalSvgForExport(box);
            if (!mounted || !mounted.svg) {
                return Promise.resolve(null);
            }
            expandUsesForExport(mounted.svg);
            const texts = listExportTextElements(mounted.svg);
            const results = new Map();
            const jobs = texts.map(function (textEl) {
                const leaves = exportTextLeaves(textEl);
                return Promise.all(
                    leaves.map(function (leaf) {
                        return leafRunToCurves(leaf, textEl).catch(function (err) {
                            return { reason: "error: " + (err && err.message ? err.message : err) };
                        });
                    })
                ).then(function (runs) {
                    const failed = runs.filter(function (r) {
                        return !r || !r.d;
                    });
                    // All-or-nothing per <text>: never mix curves and live text inside one object.
                    results.set(
                        textEl,
                        failed.length
                            ? { mode: "text", reason: failed[0] && failed[0].reason }
                            : {
                                  mode: "curves",
                                  runs: leaves.map(function (leaf, i) {
                                      return { leaf: leaf, d: runs[i].d, family: runs[i].family };
                                  }),
                              }
                    );
                });
            });
            return Promise.all(jobs).then(
                function () {
                    return { mounted: mounted, texts: results };
                },
                function () {
                    return { mounted: mounted, texts: results };
                }
            );
        }

        /** Same affine as bakeLocalPathToCorelDocument (root user units -> document), as a matrix. */
        function exportBoxMatrix(box, vb) {
            const frame = vb || box.viewBox || { x: 0, y: 0, width: box.width, height: box.height };
            const aff = exportBoxAffine(box, frame);
            let m = { a: aff.sx, b: 0, c: 0, d: aff.sy, e: aff.tx, f: aff.ty };
            const rot = boxRotation(box);
            // e3: no 0.05° threshold; only an exact / float-noise zero (<1e-9°) skips the rotation.
            if (rot && Math.abs(rot) >= 1e-9) {
                const cx = pxToCorelUnits((box.x || 0) + Math.max(0, box.width || 0) / 2);
                const cy = pxToCorelUnits((box.y || 0) + Math.max(0, box.height || 0) / 2);
                const r = (rot * Math.PI) / 180;
                const cos = Math.cos(r);
                const sin = Math.sin(r);
                m = {
                    a: cos * m.a - sin * m.b,
                    b: sin * m.a + cos * m.b,
                    c: cos * m.c - sin * m.d,
                    d: sin * m.c + cos * m.d,
                    e: cos * (m.e - cx) - sin * (m.f - cy) + cx,
                    f: sin * (m.e - cx) + cos * (m.f - cy) + cy,
                };
            }
            return m;
        }

        function exportMulMatrix(p, q) {
            return {
                a: p.a * q.a + p.c * q.b,
                b: p.b * q.a + p.d * q.b,
                c: p.a * q.c + p.c * q.d,
                d: p.b * q.c + p.d * q.d,
                e: p.a * q.e + p.c * q.f + p.e,
                f: p.b * q.e + p.d * q.f + p.f,
            };
        }

        function exportComputedPaint(el, prop) {
            try {
                const v = getComputedStyle(el)[prop === "stroke-width" ? "strokeWidth" : prop];
                return v ? String(v).trim() : "";
            } catch (e) {
                return "";
            }
        }

        /** Paint for a text run: file cascade like shapes; unset -> the browser's computed value
         * (text with no fill paints black on screen). */
        function resolveExportTextPaint(leaf, box, maps) {
            const paint = resolveExportShapePaint(leaf, box, maps);
            if (!(box && box.fillOverride) && !cascadeExportPaintToken(leaf, "fill", (maps && maps.classFillMap) || {})) {
                const cf = exportComputedPaint(leaf, "fill");
                paint.fill = cf && !isPaintNone(cf) && !/^url\(/i.test(cf) ? cssColorToHex(cf) : "none";
            }
            if (!(box && box.strokeOverride) && !cascadeExportPaintToken(leaf, "stroke", (maps && maps.classStrokeMap) || {})) {
                const cst = exportComputedPaint(leaf, "stroke");
                const csw = parseFloat(exportComputedPaint(leaf, "stroke-width")) || 0;
                if (cst && !isPaintNone(cst) && !/^url\(/i.test(cst) && csw > 0) {
                    const vb = box && box.viewBox;
                    paint.stroke = cssColorToHex(cst);
                    paint.strokeWidthCanvasPx = exportUserStrokeToPx(csw, box, vb);
                }
            }
            return paint;
        }

        function exportNum(n) {
            return String(Math.round(n * 1e6) / 1e6);
        }

        /**
         * Fallback: keep the run as real <text> (standard SVG). transform = document matrix x the
         * text element's CTM (rotation/flip/size baked once), layout attributes kept, fill as class,
         * stroke inline in the text's own user units, font props from the computed style.
         */
        let sceneLastFallbackText = null; // e7b: node tree of the last fallback <text> clone

        function buildFallbackTextMarkup(textEl, svg, box, vb, maps, styles) {
            const elM = DesignGeometry.getElementMatrixRelativeToRoot(textEl, svg, EXPORT_MATRIX_OPTS);
            const m = exportMulMatrix(exportBoxMatrix(box, vb), elM ? { a: elM.a, b: elM.b, c: elM.c, d: elM.d, e: elM.e, f: elM.f } : { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
            const clone = textEl.cloneNode(true);
            const k = exportUserStrokeToPx(1, box, vb) || 1;
            const nodes = [clone].concat(Array.from(clone.querySelectorAll("*")));
            const originals = [textEl].concat(Array.from(textEl.querySelectorAll("*")));
            nodes.forEach(function (n, i) {
                const src = originals[i];
                n.removeAttribute("class");
                n.removeAttribute("style");
                n.removeAttribute("id");
                n.removeAttribute("transform");
                ["fill", "stroke", "stroke-width", "fill-opacity", "stroke-opacity", "opacity"].forEach(function (a) {
                    n.removeAttribute(a);
                });
                if (!src || src.nodeType !== 1) {
                    return;
                }
                const paint = resolveExportTextPaint(src, box, maps);
                const cs = getComputedStyle(src);
                const style = [];
                const ps = n === clone ? null : getComputedStyle(src.parentNode);
                const fontProps = [
                    ["font-family", "fontFamily", ""],
                    ["font-size", "fontSize", ""],
                    ["font-weight", "fontWeight", "400"],
                    ["font-style", "fontStyle", "normal"],
                    ["letter-spacing", "letterSpacing", "normal"],
                    ["text-anchor", "textAnchor", "start"],
                    ["direction", "direction", "ltr"],
                ];
                fontProps.forEach(function (fp) {
                    const v = cs[fp[1]];
                    if (!v) {
                        return;
                    }
                    if (ps ? v !== ps[fp[1]] : v !== fp[2]) {
                        style.push(fp[0] + ":" + v);
                    }
                });
                if (style.length) {
                    n.setAttribute("style", style.join(";"));
                }
                if (n === clone) {
                    if (paint.fill && paint.fill !== "none") {
                        n.setAttribute("class", styles.fillClass(normalizeFillHex(paint.fill)));
                    } else {
                        n.setAttribute("fill", "none");
                    }
                } else {
                    const parentPaint = resolveExportTextPaint(src.parentNode, box, maps);
                    if (paint.fill !== parentPaint.fill) {
                        n.setAttribute("fill", paint.fill === "none" ? "none" : normalizeFillHex(paint.fill));
                    }
                }
                if (paint.stroke && paint.stroke !== "none" && paint.strokeWidthCanvasPx > 0) {
                    n.setAttribute("stroke", normalizeFillHex(paint.stroke));
                    n.setAttribute(
                        "stroke-width",
                        exportNum(paint.strokeWidthCanvasPx / k / (box && box.strokeOverride ? exportUseStrokeFactor(textEl, svg) : 1))
                    );
                }
            });
            clone.setAttribute(
                "transform",
                "matrix(" + [m.a, m.b, m.c, m.d, m.e, m.f].map(exportNum).join(" ") + ")"
            );
            if (sceneCollect) {
                // e7b: the exact node tree the scene serializer writes back (export-only clone).
                sceneLastFallbackText = sceneSafe(function () {
                    return { tree: sceneXmlTree(clone), matrix: [m.a, m.b, m.c, m.d, m.e, m.f] };
                });
            }
            return "  " + new XMLSerializer().serializeToString(clone).replace(/ xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, "");
        }

        function buildExportClassPaintMaps(svg) {
            const classFillMap = {};
            const classStrokeMap = {};
            const classStrokeWidthMap = {};
            if (!svg || !svg.querySelectorAll) {
                return { classFillMap: classFillMap, classStrokeMap: classStrokeMap, classStrokeWidthMap: classStrokeWidthMap };
            }
            Array.from(svg.querySelectorAll("style")).forEach(function (styleEl) {
                const css = styleEl.textContent || "";
                const ruleRe = /\.([A-Za-z_][\w-]*)\s*\{([^}]*)\}/g;
                let ruleMatch;
                while ((ruleMatch = ruleRe.exec(css))) {
                    const cls = ruleMatch[1];
                    const body = ruleMatch[2];
                    const fill = extractCssColor(body, "fill");
                    if (fill && !isPaintNone(fill) && !/^url\(/i.test(fill)) {
                        classFillMap[cls] = fill;
                    }
                    const stroke = extractCssColor(body, "stroke");
                    if (stroke && !isPaintNone(stroke) && !/^url\(/i.test(stroke)) {
                        classStrokeMap[cls] = stroke;
                    }
                    const swRaw = extractCssColor(body, "stroke-width");
                    const swNum = parseFloat(swRaw);
                    if (Number.isFinite(swNum) && swNum > 0) {
                        classStrokeWidthMap[cls] = swNum;
                    }
                }
            });
            return { classFillMap: classFillMap, classStrokeMap: classStrokeMap, classStrokeWidthMap: classStrokeWidthMap };
        }

        function ownExportPaintToken(el, prop) {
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

        /**
         * CSS-cascade order per element, like the screen: inline style > class rule > presentation
         * attribute; if the element has none of them, inherit from the parent (same order there).
         * Before: every ancestor attribute was tried before the element's own class, so a <g fill>
         * beat `.fil0` on the path, unlike the browser.
         */
        function cascadeExportPaintToken(el, prop, classMap, acceptToken) {
            const accept =
                typeof acceptToken === "function"
                    ? acceptToken
                    : function (t) {
                          return !!t;
                      };
            let node = el;
            while (node && node.getAttribute) {
                const inline =
                    extractCssColor(node.getAttribute("style"), prop) ||
                    (node.style && node.style[prop === "stroke-width" ? "strokeWidth" : prop]
                        ? String(node.style[prop === "stroke-width" ? "strokeWidth" : prop])
                        : "");
                if (inline && accept(String(inline).trim())) {
                    return String(inline).trim();
                }
                const classes = String(node.getAttribute("class") || "").split(/\s+/);
                for (let i = 0; i < classes.length; i += 1) {
                    const cls = classes[i];
                    if (cls && classMap && classMap[cls] != null && accept(String(classMap[cls]))) {
                        return String(classMap[cls]);
                    }
                }
                const attr = node.getAttribute(prop);
                if (attr != null && String(attr).trim() !== "" && accept(String(attr).trim())) {
                    return String(attr).trim();
                }
                node = node.parentElement;
            }
            return "";
        }

        /**
         * Resolve fill/stroke for Corel export from ORIGINAL geometry + box overrides.
         * Stroke width returned in canvas CSS px (native panel thickness; no outside x2).
         */
        function resolveExportShapePaint(el, box, maps) {
            const classFillMap = (maps && maps.classFillMap) || {};
            const classStrokeMap = (maps && maps.classStrokeMap) || {};
            const classStrokeWidthMap = (maps && maps.classStrokeWidthMap) || {};

            let fill = "";
            let stroke = "";
            let swUu = 0;

            if (box && box.fillOverride) {
                fill = normalizeFillHex(box.fill || "#000000");
            } else {
                fill = cascadeExportPaintToken(el, "fill", classFillMap);
                if (!fill || isPaintNone(fill)) {
                    fill = "none";
                } else if (!/^url\(/i.test(fill)) {
                    fill = cssColorToHex(fill);
                }
            }

            if (box && box.strokeOverride) {
                const w = Math.max(0, Number(box.strokeWidth) || 0);
                if (w > 0 && !isPaintNone(box.stroke)) {
                    stroke = normalizeFillHex(box.stroke || "#000000");
                    swUu = 0; // canvas px stored separately
                    return {
                        fill: fill,
                        stroke: stroke,
                        strokeWidthCanvasPx: w,
                    };
                }
                return { fill: fill, stroke: "none", strokeWidthCanvasPx: 0 };
            }

            stroke = cascadeExportPaintToken(el, "stroke", classStrokeMap);
            const swRaw = cascadeExportPaintToken(el, "stroke-width", classStrokeWidthMap, function (t) {
                const n = parseFloat(t);
                return Number.isFinite(n) && n > 0;
            });
            swUu = parseFloat(swRaw) || 0;
            if (!stroke || isPaintNone(stroke) || /^url\(/i.test(stroke) || !(swUu > 0)) {
                return { fill: fill, stroke: "none", strokeWidthCanvasPx: 0 };
            }
            const vb = box && box.viewBox;
            const canvasPx = exportUserStrokeToPx(swUu, box, vb);
            return {
                fill: fill,
                stroke: cssColorToHex(stroke),
                strokeWidthCanvasPx: canvasPx,
            };
        }

        // ---- e7a/e7b/e7c1 Export Scene Model (export-only) ----
        // e7c1: records carry paintGroupId/paintIndex (owning drawable + op order inside it) and
        // the scene has diagnostics.paintOrder (cross-element paint-order violations per box).
        // Editor State -> Scene Builder -> Export Scene Model -> SVG Serializer.
        // e7b: every draw operation creates its record where it is built (buildPathOp, ring, clip
        // band, text) with the source attribution of that moment; records travel next to the old
        // markup strings in parallel lists (scenePush), so the emitted order is known without any
        // string matching. The model alone rebuilds the document (DesignExportSvg.serializeScene,
        // io/designs-export-svg.js). The old string path stays the active output; the scene
        // serializer runs in comparison mode (byte compare; mismatch -> console + export report).
        // Debug: window.DESIGN_EXPORT_SERIALIZER = "scene" (or localStorage designExportSerializer
        // = "scene") returns the scene serializer's output instead.
        let sceneCollect = null; // { error, seq, styles } while an export is being built
        let sceneSrc = null; // current emission source (box, element, role)
        let sceneChunk = null; // records of the last built body chunk, in emitted order
        let lastExportScene = null;
        const sceneArrRecs = new WeakMap(); // markup array -> parallel record list

        /** Run fn with extra emission-source fields (no-op wrapper when not collecting). */
        function sceneAs(extra, fn) {
            if (!sceneCollect) {
                return fn();
            }
            const prev = sceneSrc;
            sceneSrc = Object.assign({}, prev, extra);
            try {
                return fn();
            } finally {
                sceneSrc = prev;
            }
        }

        /** Scene bookkeeping never breaks the old output: the first error is kept and reported. */
        function sceneSafe(fn) {
            if (!sceneCollect || sceneCollect.error) {
                return null;
            }
            try {
                return fn();
            } catch (e) {
                sceneCollect.error = String((e && e.message) || e);
                return null;
            }
        }

        function sceneHex(c) {
            // Also called outside sceneSafe (style log, ring metadata): never throw into the old path.
            try {
                return window.DesignVector && typeof DesignVector.normalizeHexColor === "function" ? DesignVector.normalizeHexColor(c) : c;
            } catch (e) {
                if (sceneCollect && !sceneCollect.error) {
                    sceneCollect.error = String((e && e.message) || e);
                }
                return c;
            }
        }

        function sceneSubpathCount(d) {
            const m = String(d || "").match(/[Mm]/g);
            return m ? m.length : 0;
        }

        /** Document stroke width exactly as the str* class writes it (canvas px x PX_TO_COREL, 0.01). */
        function sceneDocStrokeWidth(px) {
            return px > 0 ? Math.round(Math.max(0.01, px * pxToCorelScale()) * 100) / 100 : 0;
        }

        function sceneRecsOf(arr) {
            let r = sceneArrRecs.get(arr);
            if (!r) {
                r = [];
                sceneArrRecs.set(arr, r);
            }
            return r;
        }

        /** Push one draw op: its markup to the old array, its record to the parallel list. */
        function scenePush(arr, op) {
            if (!op || !op.markup) {
                return false;
            }
            arr.push(op.markup);
            if (sceneCollect) {
                // A missing record is kept as a hole so the serializer comparison reports it.
                sceneRecsOf(arr).push(op.rec || { type: "missing", markupKind: "missing" });
            }
            return true;
        }

        /** e7c2: append an element-local op array (markup + parallel scene records) to a box array. */
        function sceneFlushOps(dst, src) {
            if (!src.length) {
                return;
            }
            dst.push.apply(dst, src);
            const r = sceneArrRecs.get(src);
            if (r && r.length) {
                const d = sceneRecsOf(dst);
                d.push.apply(d, r);
            }
        }

        function sceneRecsConcat(arrays) {
            const out = [];
            arrays.forEach(function (a) {
                const r = sceneArrRecs.get(a);
                if (r) {
                    out.push.apply(out, r);
                }
            });
            return out;
        }

        function sceneBaseRecord(type, part) {
            const src = sceneSrc || {};
            const box = src.box || null;
            return {
                id: null,
                seq: sceneCollect.seq++,
                boxId: box ? box.id : null,
                type: type,
                order: null,
                part: part,
                // e7c1: owning drawable (box + element) and the op's place among its ops.
                paintGroupId: src.paintGroupId || null,
                paintGroupOrder: src.paintGroupOrder == null ? null : src.paintGroupOrder,
                paintIndex: null,
                source: {
                    tag: src.tag || null,
                    index: src.index == null ? null : src.index,
                    elementId: src.elementId || null,
                    boxKind: src.boxKind || null,
                    useInstance: src.useInstance == null ? null : src.useInstance,
                    textRun: src.textRun == null ? null : src.textRun,
                },
                effects: {
                    clip: src.clip || null,
                    mask: src.mask || null,
                },
            };
        }

        /** Record of one <path> draw op (built in buildPathOp, i.e. where the markup is built). */
        function scenePathRecord(d, rule, fillValue, stroke, sw, hasStroke, classes) {
            const src = sceneSrc || {};
            const subpaths = sceneSubpathCount(d);
            let type;
            if (src.role === "ring") {
                type = "ring";
            } else if (src.role === "clipped") {
                type = "clipped";
            } else if (src.textCurves) {
                type = "text-curves";
            } else {
                type = subpaths > 1 ? "compoundPath" : "path";
            }
            const fill = fillValue === "none" ? "none" : sceneHex(fillValue);
            const strokeHex = hasStroke ? sceneHex(stroke) : "none";
            let strokePosition = null;
            if (src.role === "ring") {
                strokePosition = src.ringPosition || null;
            } else if (src.part === "stroke-band") {
                strokePosition = src.positionMode || "center";
            } else if (src.part === "stroke-fallback") {
                strokePosition = src.positionMode || null;
            } else if (hasStroke) {
                strokePosition = "center";
            }
            const rec = sceneBaseRecord(
                type,
                src.part || (hasStroke && fill !== "none" ? "fill+stroke" : hasStroke ? "stroke" : "fill")
            );
            rec.markupKind = "path";
            rec.geometry = { d: d, coordinateSpace: "document", fillRule: rule, subpathCount: subpaths };
            rec.paint = {
                fill: fill,
                stroke: strokeHex,
                strokeWidth: hasStroke ? sceneDocStrokeWidth(sw) : 0,
                strokeWidthPx: hasStroke ? sw : 0,
                strokePosition: strokePosition,
                classes: classes.slice(),
            };
            // Rings / clipped stroke bands: final filled geometry; the original stroke as metadata.
            rec.strokeSource = src.strokeSource || null;
            return rec;
        }

        /** Live text record: imported fallback (<text> DOM tree) or text-box fallback (line model). */
        function sceneTextRecord(markupKind, text, fill) {
            const rec = sceneBaseRecord("text-live", "text");
            rec.markupKind = markupKind;
            rec.geometry = { d: null, coordinateSpace: "document", fillRule: null, subpathCount: 0 };
            rec.paint = { fill: fill || null, stroke: null, strokeWidth: 0, strokeWidthPx: 0, strokePosition: null, classes: [] };
            rec.text = text;
            return rec;
        }

        /** Exact node tree of an export-only <text> clone (what XMLSerializer writes). */
        function sceneXmlTree(node) {
            if (node.nodeType === 3) {
                return { t: "text", v: node.nodeValue };
            }
            if (node.nodeType === 4) {
                return { t: "cdata", v: node.nodeValue };
            }
            if (node.nodeType === 8) {
                return { t: "comment", v: node.nodeValue };
            }
            if (node.nodeType !== 1) {
                return null;
            }
            const attrs = [];
            for (let i = 0; i < node.attributes.length; i++) {
                const a = node.attributes[i];
                if (a.name === "xmlns" && a.value === "http://www.w3.org/2000/svg") {
                    continue; // the old path strips every default SVG xmlns from the serialized clone
                }
                attrs.push([a.name, a.value]);
            }
            const children = [];
            node.childNodes.forEach(function (c) {
                const t = sceneXmlTree(c);
                if (t) {
                    children.push(t);
                }
            });
            return { t: "el", name: node.nodeName, attrs: attrs, children: children };
        }

        function sceneNumList(v) {
            if (v == null || v === "") {
                return null;
            }
            return String(v)
                .trim()
                .split(/[\s,]+/)
                .filter(Boolean)
                .map(Number);
        }

        /** Readable summary of an imported live <text> (content, runs, font, matrix, paint). */
        function sceneTextSummary(tree, matrix, paint) {
            const attr = function (n, k) {
                for (let i = 0; i < n.attrs.length; i++) {
                    if (n.attrs[i][0] === k) {
                        return n.attrs[i][1];
                    }
                }
                return null;
            };
            const styleOf = function (n) {
                const o = {};
                String(attr(n, "style") || "")
                    .split(";")
                    .forEach(function (kv) {
                        const i = kv.indexOf(":");
                        if (i > 0) {
                            o[kv.slice(0, i).trim()] = kv.slice(i + 1).trim();
                        }
                    });
                return o;
            };
            const textOf = function (n) {
                return n.t === "text" || n.t === "cdata" ? n.v : n.t === "el" ? n.children.map(textOf).join("") : "";
            };
            const runs = [];
            const walk = function (n, depth) {
                if (n.t !== "el") {
                    return;
                }
                const own = n.children
                    .filter(function (c) {
                        return c.t === "text" || c.t === "cdata";
                    })
                    .map(function (c) {
                        return c.v;
                    })
                    .join("");
                runs.push({
                    tag: n.name,
                    depth: depth,
                    text: own,
                    x: sceneNumList(attr(n, "x")),
                    y: sceneNumList(attr(n, "y")),
                    dx: sceneNumList(attr(n, "dx")),
                    dy: sceneNumList(attr(n, "dy")),
                    rotate: sceneNumList(attr(n, "rotate")),
                    style: styleOf(n),
                    fill: attr(n, "fill"),
                    stroke: attr(n, "stroke"),
                    strokeWidth: attr(n, "stroke-width"),
                    className: attr(n, "class"),
                });
                n.children.forEach(function (c) {
                    walk(c, depth + 1);
                });
            };
            walk(tree, 0);
            const st = styleOf(tree);
            return {
                content: textOf(tree),
                runs: runs,
                font: {
                    family: st["font-family"] || null,
                    size: st["font-size"] || null,
                    weight: st["font-weight"] || "400",
                    style: st["font-style"] || "normal",
                },
                anchor: st["text-anchor"] || "start",
                direction: st["direction"] || "ltr",
                letterSpacing: st["letter-spacing"] || "normal",
                xmlSpace: attr(tree, "xml:space"),
                matrix: matrix,
                paint: paint,
            };
        }

        /** Styles registry wrapper: same classes/CSS, plus the allocation log the model needs. */
        function sceneWrapStyles(styles) {
            const seen = new Set();
            const log = [];
            return {
                log: log,
                fillClass: function (color) {
                    const name = styles.fillClass(color);
                    if (!seen.has(name)) {
                        seen.add(name);
                        log.push({ kind: "fill", className: name, hex: sceneHex(color) });
                    }
                    return name;
                },
                strokeClass: function (color, widthPx) {
                    const name = styles.strokeClass(color, widthPx);
                    if (!seen.has(name)) {
                        seen.add(name);
                        const w = Math.max(0, Number(widthPx) || 0);
                        log.push({ kind: "stroke", className: name, hex: sceneHex(color), widthPx: w, width: Math.round(Math.max(0.01, w * pxToCorelScale()) * 100) / 100 });
                    }
                    return name;
                },
                buildCss: function () {
                    return styles.buildCss();
                },
            };
        }

        /**
         * Root/page attributes of the document. Same arithmetic as DesignVector.buildCorelSvgDocument
         * (the old serializer); the scene serializer only writes these values.
         */
        function scenePageModel(pagePx, unitCfg) {
            const frame = pagePx && typeof pagePx === "object" ? pagePx : { width: 1, height: 1 };
            const widthMm = Number(frame.widthMm);
            const heightMm = Number(frame.heightMm);
            const hasExactMm = Number.isFinite(widthMm) && widthMm > 0 && Number.isFinite(heightMm) && heightMm > 0;
            const MM_TO_COREL = 1000 / 10;
            const vbW = hasExactMm ? Math.max(1, Math.round(widthMm * MM_TO_COREL)) : Math.max(1, pxToCorelUnits(frame.width));
            const vbH = hasExactMm ? Math.max(1, Math.round(heightMm * MM_TO_COREL)) : Math.max(1, pxToCorelUnits(frame.height));
            const cfg = unitCfg && typeof unitCfg === "object" ? unitCfg : null;
            const unitId = (cfg && (cfg.id || cfg.label)) || "cm";
            const unitLabel = (cfg && (cfg.label || cfg.id)) || "cm";
            const decimals = cfg && Number.isFinite(Number(cfg.decimals)) ? Math.max(0, Number(cfg.decimals)) : 3;
            const pxPerUnitOf = function () {
                return cfg && Number(cfg.pxPerUnit) > 0 ? Number(cfg.pxPerUnit) : 1 / (2.54 / CSS_PPI);
            };
            const mmToPresentation = function (mm) {
                let raw;
                switch (unitId) {
                    case "mm":
                        raw = mm;
                        break;
                    case "cm":
                        raw = mm / 10;
                        break;
                    case "m":
                        raw = mm / 1000;
                        break;
                    case "in":
                        raw = mm / 25.4;
                        break;
                    case "px":
                        raw = (mm / 25.4) * CSS_PPI;
                        break;
                    default:
                        raw = ((mm / 25.4) * CSS_PPI) / pxPerUnitOf();
                        break;
                }
                const rounded = Number(Number(raw).toFixed(decimals));
                return rounded > 0 ? rounded : Number(raw);
            };
            const pxToPresentation = function (px) {
                const raw = Number(px) / pxPerUnitOf();
                const rounded = Number(raw.toFixed(decimals));
                return rounded > 0 ? rounded : Number(raw);
            };
            const widthU = hasExactMm ? mmToPresentation(widthMm) : pxToPresentation(frame.width);
            const heightU = hasExactMm ? mmToPresentation(heightMm) : pxToPresentation(frame.height);
            return {
                page: { widthMm: Number(frame.widthMm) || null, heightMm: Number(frame.heightMm) || null },
                root: {
                    width: String(widthU) + unitLabel,
                    height: String(heightU) + unitLabel,
                    unit: unitLabel,
                    viewBox: "0 0 " + vbW + " " + vbH,
                    version: "1.1",
                    xmlSpace: "preserve",
                    style: "shape-rendering:geometricPrecision; text-rendering:geometricPrecision; image-rendering:optimizeQuality; fill-rule:evenodd; clip-rule:evenodd",
                    fillRule: "evenodd",
                    creator: "DesignNext",
                    layerId: "Layer_x0020_1",
                    layerMetadataId: "CorelCorpID_0Corel-Layer",
                },
            };
        }

        /**
         * e7c1 diagnostic (measurement for e7c2; the output is not changed): painter's order per
         * box. Correct = all ops of element i are emitted before any op of a later element j.
         * Today rings go to ringsBefore/ringsAfter of the whole box, so with outside/inside strokes
         * ops of different elements interleave. Per box (O(n log n), safe for large files):
         * inversions = emitted op pairs (op of a later element, then op of an earlier element);
         * violatingElements = elements with an op emitted after an op of a later element;
         * misplacedOps = ops not in their element's contiguous painter slot.
         */
        function scenePaintOrderDiagnostic(records) {
            const byBox = new Map();
            records.forEach(function (r) {
                if (r.boxId == null || r.paintGroupOrder == null) {
                    return;
                }
                if (!byBox.has(r.boxId)) {
                    byBox.set(r.boxId, []);
                }
                byBox.get(r.boxId).push(r);
            });
            const perBox = [];
            let total = 0;
            byBox.forEach(function (list, boxId) {
                const orders = list.map(function (r) {
                    return r.paintGroupOrder;
                });
                const sorted = orders.slice().sort(function (a, b) {
                    return a - b;
                });
                const rank = new Map();
                sorted.forEach(function (o) {
                    if (!rank.has(o)) {
                        rank.set(o, rank.size + 1);
                    }
                });
                const bit = new Array(rank.size + 2).fill(0);
                const add = function (i) {
                    for (; i < bit.length; i += i & -i) {
                        bit[i]++;
                    }
                };
                const sum = function (i) {
                    let t = 0;
                    for (; i > 0; i -= i & -i) {
                        t += bit[i];
                    }
                    return t;
                };
                let inversions = 0;
                let maxSeen = -Infinity;
                let maxSeenGroup = null;
                const violating = new Set();
                const groups = new Set();
                const examples = [];
                list.forEach(function (r, k) {
                    groups.add(r.paintGroupId);
                    const rk = rank.get(r.paintGroupOrder);
                    inversions += k - sum(rk); // earlier ops with a higher element order
                    add(rk);
                    if (maxSeen > r.paintGroupOrder) {
                        violating.add(r.paintGroupId);
                        if (examples.length < 3) {
                            examples.push({ op: r.id, part: r.part, element: r.paintGroupId, emittedAfterOpOf: maxSeenGroup });
                        }
                    } else if (r.paintGroupOrder > maxSeen) {
                        maxSeen = r.paintGroupOrder;
                        maxSeenGroup = r.paintGroupId;
                    }
                });
                let misplaced = 0;
                orders.forEach(function (o, i) {
                    if (o !== sorted[i]) {
                        misplaced++;
                    }
                });
                total += inversions;
                perBox.push({ boxId: boxId, groups: groups.size, ops: list.length, inversions: inversions, violatingElements: violating.size, misplacedOps: misplaced, examples: examples });
            });
            const bad = perBox.filter(function (b) {
                return b.inversions > 0;
            });
            return {
                boxesChecked: perBox.length,
                boxesWithViolations: bad.length,
                totalInversions: total,
                totalViolatingElements: bad.reduce(function (a, b) {
                    return a + b.violatingElements;
                }, 0),
                perBox: perBox,
            };
        }

        /** Model of the whole export: page/root, colour classes (allocation order), defs, objects. */
        function sceneFinalize(records, pagePx, unitCfg, styleLog) {
            const pm = scenePageModel(pagePx, unitCfg);
            const groupCount = new Map();
            records.forEach(function (r, i) {
                r.order = i;
                r.id = "o" + (i + 1);
                // e7c1: paintIndex = emitted order of the op within its paint group.
                if (r.paintGroupId) {
                    const k = groupCount.get(r.paintGroupId) || 0;
                    r.paintIndex = k;
                    groupCount.set(r.paintGroupId, k + 1);
                }
            });
            return {
                version: "e7b",
                page: pm.page,
                root: pm.root,
                styles: { classes: styleLog.map(function (c) { return Object.assign({}, c); }) },
                // Clip-paths are exported as intersected geometry and masks are reported, so the
                // document needs no <clipPath>/<mask> definitions; <defs> holds the class block only.
                defs: [],
                objects: records,
                diagnostics: { paintOrder: scenePaintOrderDiagnostic(records) },
                unknown: records.filter(function (r) { return r.type === "missing"; }).map(function (r) { return r.seq; }),
            };
        }

        /**
         * e7d2s3b1: primitive metadata. Each exported box is decided once by the native-prototype logic
         * (DesignExportSvg.attachPrimitiveCandidates -> nativeDecideBox / nativeForBox, geometryKind in canvas
         * px converted once to document units); eligible single plain path records get
         * rec.primitiveCandidate, every decision goes to scene.diagnostics.primitives. serializeScene and
         * the old string path never read either: the output is unchanged. Never throws into the export.
         */
        function scenePrimitiveCandidates(scene, parts) {
            const ser = window.DesignExportSvg;
            // e7d2s3b1-fix: unavailable / failed -> no record keeps a primitiveCandidate
            const clear = function () {
                scene.objects.forEach(function (r) {
                    if (r && typeof r === "object") {
                        delete r.primitiveCandidate;
                    }
                });
            };
            if (!ser || typeof ser.attachPrimitiveCandidates !== "function") {
                clear();
                scene.diagnostics.primitives = { status: "unavailable" };
                return;
            }
            try {
                const exportBoxes = parts
                    .map(function (p) {
                        return p && p.box;
                    })
                    .filter(Boolean);
                scene.diagnostics.primitives = ser.attachPrimitiveCandidates(scene, { boxes: exportBoxes, geometryKind: geometryKind });
            } catch (e) {
                clear();
                scene.diagnostics.primitives = { status: "error", error: String((e && e.message) || e) };
                console.warn("export: primitive candidates failed (output unchanged): " + scene.diagnostics.primitives.error);
            }
        }

        function sceneSerializerMode() {
            try {
                if (window.DESIGN_EXPORT_SERIALIZER === "scene") {
                    return "scene";
                }
                if (window.localStorage && window.localStorage.getItem("designExportSerializer") === "scene") {
                    return "scene";
                }
            } catch (e) {
                // ignore (storage blocked)
            }
            return "old";
        }

        /** Comparison mode: old output stays active unless the debug flag asks for the scene output. */
        function sceneCompareAndPick(oldSvg) {
            const scene = lastExportScene;
            if (!scene || scene.error) {
                return oldSvg;
            }
            const ser = window.DesignExportSvg;
            if (!ser || typeof ser.serializeScene !== "function") {
                scene.serializer = { status: "unavailable" };
                console.warn("export: scene serializer (designs-export-svg.js) not loaded; old output only");
                return oldSvg;
            }
            let newSvg = null;
            const t0 = typeof performance !== "undefined" ? performance.now() : 0;
            try {
                newSvg = ser.serializeScene(scene);
            } catch (e) {
                const msg = String((e && e.message) || e);
                scene.serializer = { status: "error", error: msg };
                console.error("export: scene serializer failed: " + msg);
                lastExportReport.push({ kind: "serializer-error", error: msg });
                return oldSvg;
            }
            const ms = typeof performance !== "undefined" ? performance.now() - t0 : 0;
            if (newSvg === oldSvg) {
                scene.serializer = { status: "identical", ms: ms, length: oldSvg.length };
            } else {
                let at = 0;
                const n = Math.min(newSvg.length, oldSvg.length);
                while (at < n && newSvg.charCodeAt(at) === oldSvg.charCodeAt(at)) {
                    at++;
                }
                const info = {
                    status: "mismatch",
                    ms: ms,
                    offset: at,
                    oldLength: oldSvg.length,
                    newLength: newSvg.length,
                    old: oldSvg.slice(Math.max(0, at - 40), at + 80),
                    new: newSvg.slice(Math.max(0, at - 40), at + 80),
                };
                scene.serializer = info;
                console.error("export: scene serializer differs from the old output at offset " + at, info);
                lastExportReport.push({ kind: "serializer-mismatch", offset: at, oldLength: info.oldLength, newLength: info.newLength, old: info.old, new: info.new });
            }
            if (sceneSerializerMode() === "scene") {
                console.info("export: debug flag -> scene serializer output (" + scene.serializer.status + ")");
                return newSvg;
            }
            return oldSvg;
        }

        /**
         * e7d2s3b3: controlled native export. Runs AFTER sceneCompareAndPick (unchanged) and only when
         * window.DESIGN_EXPORT_NATIVE === true (strict; no localStorage, no UI). Flag off -> `picked` is returned
         * as is, no report entry, getLastNativeExport() null: the export is byte-identical to before.
         * Flag on -> native only if the Old/Scene comparison is "identical" AND scene.diagnostics.primitives.status
         * is "ok"; DesignExportSvg.serializeNativeExport (Geometry Guard + temporary scene, the scene is never
         * mutated) builds the SVG; any throw -> `picked` (the current SVG). Diagnostics: getLastNativeExport() and
         * one { kind: "native-export", ... } entry in the export report.
         */
        function sceneNativeExport(picked) {
            lastNativeExport = null;
            if (window.DESIGN_EXPORT_NATIVE !== true) {
                return picked;
            }
            const scene = lastExportScene;
            const diag = { enabled: true, version: "e7d2s3b3", status: "off", used: false, totalRecords: 0, native: 0, fallback: 0, candidates: 0, guardAccepted: 0, guardRejected: 0, reasons: {}, guardReasons: {}, records: [] };
            const finish = function (status, extra) {
                diag.status = status;
                Object.assign(diag, extra || {});
                lastNativeExport = diag;
                const entry = Object.assign({ kind: "native-export" }, diag);
                delete entry.records; // per-record detail: getLastNativeExport()
                lastExportReport.push(entry);
            };
            const ser = window.DesignExportSvg;
            if (!scene || scene.error || !Array.isArray(scene.objects)) {
                finish("disabled", { cause: "scene-unavailable" });
                return picked;
            }
            diag.totalRecords = scene.objects.length;
            diag.fallback = scene.objects.length;
            const cmp = scene.serializer && scene.serializer.status;
            if (cmp !== "identical") {
                finish("disabled", { cause: "old-scene-" + (cmp || "none"), reasons: { ["old-scene-" + (cmp || "none")]: scene.objects.length } });
                return picked;
            }
            const prim = scene.diagnostics && scene.diagnostics.primitives && scene.diagnostics.primitives.status;
            if (prim !== "ok") {
                finish("disabled", { cause: "primitives-" + (prim || "none"), reasons: { ["primitives-" + (prim || "none")]: scene.objects.length } });
                return picked;
            }
            if (!ser || typeof ser.serializeNativeExport !== "function") {
                finish("disabled", { cause: "serializer-unavailable", reasons: { "serializer-unavailable": scene.objects.length } });
                return picked;
            }
            try {
                const res = ser.serializeNativeExport(scene, { guard: ser.nativeGeometryGuard });
                if (!res || typeof res.svg !== "string" || !res.diagnostics) {
                    throw new Error("native serializer returned no SVG");
                }
                Object.assign(diag, res.diagnostics);
                diag.used = true;
                finish("ok");
                return res.svg;
            } catch (e) {
                const msg = String((e && e.message) || e);
                console.error("export: native serializer failed (current SVG kept): " + msg);
                finish("error", { error: msg, used: false, native: 0, fallback: scene.objects.length, reasons: { "native-serializer-error": scene.objects.length }, records: [] });
                return picked;
            }
        }

        /**
         * e7d2s3c1: shared path-production point. Eligible compound paths (>= 2 closed subpaths) get Corel's
         * M ... z m ... z form (formatCorelCompoundPath, pure, document-unit output strings); everything else and any
         * formatter problem keeps d unchanged. Never throws into the export. Per-export diagnostics:
         * DesignExport.getLastCompoundPathFormat().
         */
        function exportCompoundPathD(d) {
            let r;
            try {
                r = formatCorelCompoundPath(d);
            } catch (e) {
                r = { d: d, changed: false, reason: "formatter-error", subpaths: 0 };
            }
            const st = lastCompoundPathFormat || (lastCompoundPathFormat = { paths: 0, formatted: 0, unchanged: 0, reasons: {}, fallbacks: [] });
            st.paths++;
            st.reasons[r.reason] = (st.reasons[r.reason] || 0) + 1;
            if (r.changed && typeof r.d === "string" && r.d) {
                st.formatted++;
                return r.d;
            }
            st.unchanged++;
            if (r.reason !== "single-subpath" && r.reason !== "already-corel" && r.reason !== "empty" && st.fallbacks.length < 50) {
                st.fallbacks.push({ reason: r.reason, subpaths: r.subpaths || 0, d: String(d).slice(0, 120) });
            }
            return d;
        }

        /**
         * e7d2s3c2b: degenerate subpath cleanup at the ONLY <path> emission point (buildPathOp; every path route -
         * shapes, imported paths, text curves, rings, clip bands, weld output, native candidates - goes through it).
         * Report: DesignExport.getLastDegeneratePathReport() -> { pathsChecked, pathsChanged, removedSubpaths,
         * emptyPaths, removals[], fallbacks[], warnings[], errors[] }, reset at the start of every export.
         * removals: one entry per removed subpath { path, boxId, part, subpath, start, reason } (start = absolute
         * document coordinates). fallbacks: paths written UNCHANGED because the sanitizer could not analyse them.
         * errors: EMPTY_CUT_GEOMETRY for a path left without any subpath (not written, never sent to cutting).
         * Never throws into the export; any sanitizer problem keeps the original d.
         */
        function exportSanitizeCutPathD(d) {
            let r;
            try {
                r = sanitizeDegenerateSubpaths(d);
            } catch (e) {
                r = { d: d, changed: false, reason: "sanitizer-error", removedSubpaths: 0, removed: [], kept: [], warnings: [] };
            }
            const st = lastDegeneratePathReport || (lastDegeneratePathReport = { pathsChecked: 0, pathsChanged: 0, removedSubpaths: 0, emptyPaths: 0, removals: [], fallbacks: [], warnings: [], errors: [], writtenBoxIds: {} });
            st.pathsChecked++;
            const src = sceneSrc || {};
            const where = { path: st.pathsChecked - 1, boxId: src.box ? src.box.id : null, boxName: src.box ? src.box.name || null : null, part: src.part || src.role || null };
            const cap = function (list, item) {
                if (list.length < 500) list.push(item);
            };
            (r.warnings || []).forEach(function (w) {
                // e7d2s3c2c: stable code for the kept degenerate subpaths shown in the status bar (reason unchanged)
                const code = GEOMETRY_WARNING_CODES[w.reason];
                cap(st.warnings, Object.assign({}, where, w, code ? { code: code } : null));
            });
            if (r.reason !== "no-empty-subpath" && r.reason !== "removed-empty-subpaths" && r.reason !== "all-subpaths-empty" && r.reason !== "empty") {
                cap(st.fallbacks, Object.assign({}, where, { reason: r.reason, action: "original d written unchanged", d: String(d).slice(0, 120) }));
            }
            if (!r.changed || typeof r.d !== "string") return d;
            st.pathsChanged++;
            st.removedSubpaths += r.removedSubpaths;
            (r.removed || []).forEach(function (x) {
                cap(st.removals, Object.assign({}, where, x));
            });
            if (!r.d) {
                st.emptyPaths++;
                const e = Object.assign({}, where, { code: "EMPTY_CUT_GEOMETRY", reason: "every subpath is moveto+close without a drawing command; path not written, not sent to cutting", removedSubpaths: r.removedSubpaths });
                cap(st.errors, e);
                try {
                    console.error("export: EMPTY_CUT_GEOMETRY", e);
                } catch (x) {
                    /* console unavailable */
                }
            }
            return r.d;
        }

        /**
         * e7d2s3c2b: classify the fully empty paths of this export. independentPiece = the object wrote no other
         * geometry (no path, no scene record) -> stays in errors (EMPTY_CUT_GEOMETRY) and the export is stopped;
         * otherwise -> warning EMPTY_PATH_PART_NOT_WRITTEN, export continues. Returns an Error (Persian message
         * naming the piece) or null.
         */
        /**
         * e7d2s3c2c: sanitizer reason -> warning code of the kept degenerate subpaths (geometry warnings shown to the
         * user after a successful export; they never block the download).
         */
        const GEOMETRY_WARNING_CODES = {
            "zero-area-non-zero-length-kept": "zero-area-subpath-kept",
            "zero-length-with-drawing-commands-kept": "zero-length-subpath-kept",
        };

        /**
         * e7d2s3c2c: status text for a successful export that has geometry warnings in this export's
         * lastDegeneratePathReport (reset at the start of every export). Returns "" when there is none.
         * Name / id only when present in the warning record.
         */
        function geometryWarningStatus() {
            const st = lastDegeneratePathReport;
            const list = st ? st.warnings.filter((w) => w.code === "zero-area-subpath-kept" || w.code === "zero-length-subpath-kept") : [];
            if (!list.length) return "";
            let msg = "خروجی SVG با موفقیت انجام شد، اما " + list.length + " هشدار هندسی شناسایی شد.";
            if (list.length === 1) {
                const w = list[0];
                const kind = w.code === "zero-area-subpath-kept" ? "مساحت صفر" : "طول صفر";
                const hasName = typeof w.boxName === "string" && w.boxName.trim() !== "";
                const hasId = w.boxId != null && w.boxId !== "";
                let who = "";
                if (hasName) who = "«" + w.boxName + "»" + (hasId ? " (شناسه " + w.boxId + ")" : "") + " ";
                else if (hasId) who = "با شناسه " + w.boxId + " ";
                msg += " شیء " + who + "دارای زیرمسیری با " + kind + " است. [" + w.code + "]";
            }
            return msg;
        }

        function degenerateEmptyCutError() {
            const st = lastDegeneratePathReport;
            if (!st || !st.errors.length) return null;
            const objs = (lastExportScene && lastExportScene.objects) || [];
            const errs = [];
            st.errors.forEach(function (e) {
                const hasOther = !!st.writtenBoxIds[e.boxId] || objs.some((o) => o.boxId != null && o.boxId === e.boxId);
                e.independentPiece = !hasOther;
                if (hasOther) {
                    st.warnings.push(Object.assign({}, e, { code: "EMPTY_PATH_PART_NOT_WRITTEN" }));
                } else {
                    errs.push(e);
                }
            });
            st.errors = errs;
            if (!errs.length) return null;
            const seen = {};
            const names = [];
            errs.forEach(function (e) {
                const key = String(e.boxId);
                if (seen[key]) return;
                seen[key] = true;
                names.push("«" + (e.boxName || "شکل") + "»" + (e.boxId != null ? " (شیء " + e.boxId + ")" : ""));
            });
            const err = new Error(
                "خروجی SVG متوقف شد: قطعهٔ برشی " + names.join("، ") + " هیچ هندسهٔ قابل‌برشی ندارد (EMPTY_CUT_GEOMETRY). " +
                    "این شیء را بررسی یا حذف کنید و دوباره خروجی بگیرید. هیچ فایلی دانلود نشد."
            );
            err.code = "EMPTY_CUT_GEOMETRY";
            err.details = errs.map(function (e) {
                return { boxId: e.boxId, boxName: e.boxName, path: e.path, part: e.part, removedSubpaths: e.removedSubpaths };
            });
            return err;
        }

        /** One <path> draw op: { markup, rec }. The markup is exactly the old buildCorelPathMarkup line. */
        function buildPathOp(d, fill, stroke, strokeWidthCanvasPx, styles, fillRule) {
            if (!d) {
                return { markup: "", rec: null };
            }
            const rule = fillRule === "evenodd" ? "evenodd" : "nonzero";
            const classes = [];
            // 1. real fill, normalized (empty / none / url() -> "none", never #000000)
            let fillValue = fill;
            if (!fillValue || isPaintNone(fillValue) || /^url\(/i.test(String(fillValue))) {
                fillValue = "none";
            } else {
                fillValue = normalizeFillHex(fillValue);
            }
            // 2. valid stroke
            const sw = Math.max(0, Number(strokeWidthCanvasPx) || 0);
            const hasStroke = sw > 0 && stroke && !isPaintNone(stroke) && !/^url\(/i.test(String(stroke));
            // 3. invisible path (no fill, no stroke) stays excluded
            if (fillValue === "none" && !hasStroke) {
                return { markup: "", rec: null };
            }
            // e7d2s3c2b: drop moveto+close no-op subpaths BEFORE the M -> m formatter; a path left without any
            // subpath is not written (no markup, no class, no scene record)
            d = exportSanitizeCutPathD(d);
            if (!d) {
                return { markup: "", rec: null };
            }
            d = exportCompoundPathD(d); // e7d2s3c1: Corel M/m compound-path convention; Legacy and Scene get the same d
            // 4./5. e7d2s3c2a: every exported path gets filN (Corel `.filN {fill:none}` for no fill), then strN
            classes.push(styles.fillClass(fillValue));
            if (hasStroke) {
                classes.push(styles.strokeClass(stroke, sw));
            }
            // Class-only paint: no redundant inline fill/stroke when class assigned.
            const classAttr = classes.length ? ` class="${classes.join(" ")}"` : "";
            const fillNoneAttr = fillValue === "none" ? ' fill="none"' : "";
            const markup = `  <path${classAttr}${fillNoneAttr} fill-rule="${rule}" d="${d}"/>`;
            if (lastDegeneratePathReport && sceneSrc && sceneSrc.box) {
                lastDegeneratePathReport.writtenBoxIds[sceneSrc.box.id] = true; // e7d2s3c2b: object has written geometry
            }
            const rec = sceneSafe(function () {
                return scenePathRecord(d, rule, fillValue, stroke, sw, hasStroke, classes);
            });
            return { markup: markup, rec: rec };
        }

        function buildCorelPathMarkup(d, fill, stroke, strokeWidthCanvasPx, styles, fillRule) {
            return buildPathOp(d, fill, stroke, strokeWidthCanvasPx, styles, fillRule).markup;
        }

        /** Native centred stroke: one path carrying fill and stroke (stroke over fill). */
        function pushCenterStrokeLines(lines, worldD, paint, styles, rule) {
            scenePush(lines, buildPathOp(worldD, paint.fill, paint.stroke, paint.strokeWidthCanvasPx, styles, rule));
        }

        /** Positions exported as real ring geometry (stroke-engine steps 4-5). */
        const EXPORT_RING_POSITIONS = { outside: 1, inside: 1 };

        function exportStrokePosition(box) {
            if (!box || !box.strokeOverride) {
                return null;
            }
            // c3: Outline Position removed - an editor-owned stroke is always exported outside.
            return EXPORT_RING_POSITIONS.outside ? "outside" : null;
        }

        /**
         * Ring = DesignVector.outlinePathForPosition in the element's own user space (the screen
         * paints stroke-width there too), then element matrix -> root -> document. Returns a
         * fill-only path line in the stroke colour, or "" (caller falls back).
         */
        function buildPositionRingOp(el, svg, box, vb, paint, rule, position, rootD, styles) {
            const worldRing = positionRingWorldD(el, svg, box, vb, paint, rule, position, rootD);
            if (!worldRing) {
                return { markup: "", rec: null };
            }
            // e7b: ring record = final filled geometry + the original stroke as metadata.
            const strokeSource = {
                color: sceneHex(paint.stroke),
                strokeWidthPx: paint.strokeWidthCanvasPx,
                strokeWidth: sceneDocStrokeWidth(paint.strokeWidthCanvasPx),
                position: position,
            };
            return sceneAs({ role: "ring", part: "ring", ringPosition: position, strokeSource: strokeSource }, function () {
                return buildPathOp(worldRing, paint.stroke, "none", 0, styles, "nonzero");
            });
        }

        function buildPositionRingMarkup(el, svg, box, vb, paint, rule, position, rootD, styles) {
            return buildPositionRingOp(el, svg, box, vb, paint, rule, position, rootD, styles).markup;
        }

        /** Ring geometry of buildPositionRingMarkup in document units ("" on failure). */
        function positionRingWorldD(el, svg, box, vb, paint, rule, position, rootSrc) {
            if (!window.DesignVector || typeof DesignVector.outlinePathForPosition !== "function") {
                return "";
            }
            const k = exportUserStrokeToPx(1, box, vb);
            const widthUu = k > 1e-9 ? paint.strokeWidthCanvasPx / k : paint.strokeWidthCanvasPx;
            let userD = "";
            let matrix = null;
            try {
                if (el && typeof DesignGeometry.elementUserPathData === "function") {
                    userD = DesignGeometry.elementUserPathData(el, { numeric: true }) || "";
                    const em = DesignGeometry.getElementMatrixRelativeToRoot(el, svg, EXPORT_MATRIX_OPTS);
                    matrix = em ? exportPlainMatrix(em) : null;
                }
            } catch (e) {
                userD = "";
                matrix = null;
            }
            if (!userD || !matrix) {
                // rootSrc: root-user-unit path data, or a function producing it on demand.
                userD = typeof rootSrc === "function" ? rootSrc() : rootSrc;
                matrix = null;
            }
            const join = box.strokeLineJoin === "round" || box.strokeLineJoin === "bevel" ? box.strokeLineJoin : "miter";
            const cap = box.strokeLineCap === "round" || box.strokeLineCap === "square" ? box.strokeLineCap : "butt";
            const ml = Number(box.strokeMiterLimit);
            const ring = DesignVector.outlinePathForPosition(userD, widthUu, rule, {
                lineJoin: join,
                lineCap: cap,
                miterLimit: Number.isFinite(ml) && ml >= 1 ? ml : 4,
            }, position);
            if (!ring || !ring.d) {
                return "";
            }
            // e6: ring (element user units) -> document in one pass: M_box x M_element.
            return exportBakeUserD(ring.d, matrix, box, vb) || "";
        }

        // ---- e1 clip-path / mask (export only; definitions are never exported by themselves) ----
        const EXPORT_CLIP_SHAPES = { path: 1, polygon: 1, polyline: 1, rect: 1, circle: 1, ellipse: 1, line: 1 };

        function exportUrlRef(el, prop, useComputed) {
            let raw =
                (el.getAttribute && el.getAttribute(prop)) ||
                extractCssColor(el.getAttribute && el.getAttribute("style"), prop) ||
                "";
            if (!raw && useComputed) {
                // Class rules (<style>) also set clip-path/mask: use the browser's computed value.
                try {
                    const cs = getComputedStyle(el);
                    raw = String((prop === "mask" ? cs.mask || cs.maskImage : cs.clipPath) || "");
                } catch (e) {
                    raw = "";
                }
                if (/^\s*none\s*$/i.test(raw)) {
                    raw = "";
                }
            }
            const m = /url\(\s*['"]?#([^'")\s]+)['"]?\s*\)/i.exec(String(raw));
            if (m) {
                return { id: m[1], raw: raw };
            }
            return raw && !/^\s*none\s*$/i.test(raw) ? { id: "", raw: raw } : null;
        }

        function exportPlainMatrix(m) {
            return m ? { a: m.a, b: m.b, c: m.c, d: m.d, e: m.e, f: m.f } : { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
        }

        function exportOwnTransform(el) {
            try {
                const list = el.transform && el.transform.baseVal;
                const t = list && list.numberOfItems ? list.consolidate() : null;
                return exportPlainMatrix(t ? t.matrix : null);
            } catch (e) {
                return exportPlainMatrix(null);
            }
        }

        function exportClipRule(child, clipEl) {
            for (let n = child; n && n.nodeType === 1; n = n === clipEl ? null : n.parentNode) {
                const v = exportRuleToken(
                    n.getAttribute("clip-rule") || extractCssColor(n.getAttribute("style"), "clip-rule")
                );
                if (v) {
                    return v;
                }
            }
            return "nonzero";
        }

        function exportRuleToken(v) {
            const t = String(v || "").trim().toLowerCase();
            return t === "evenodd" ? "evenodd" : t === "nonzero" ? "nonzero" : "";
        }

        function exportEnsurePaper() {
            if (typeof paper === "undefined") {
                return false;
            }
            if (!paper.project) {
                const c = document.createElement("canvas");
                c.width = 8;
                c.height = 8;
                paper.setup(c);
            }
            return true;
        }

        function exportPaperItem(d, rule) {
            const item = new paper.CompoundPath({ pathData: d, insert: false });
            item.fillRule = rule === "evenodd" ? "evenodd" : "nonzero";
            return item;
        }

        function exportPaperD(item) {
            if (!item) {
                return "";
            }
            const d =
                window.DesignVector && typeof DesignVector.paperItemToAbsoluteD === "function"
                    ? DesignVector.paperItemToAbsoluteD(item)
                    : item.pathData;
            return d && String(d).replace(/[\sMZLz]/gi, "").length >= 3 ? d : "";
        }

        /** e4: sampled check that a Paper item fills the same area under nonzero and evenodd. */
        function exportRuleAgnostic(item) {
            try {
                const bb = item.bounds;
                if (!bb || !(bb.width > 0) || !(bb.height > 0)) {
                    return true;
                }
                const keep = item.fillRule;
                const n = 24;
                let ok = true;
                for (let i = 0; i < n && ok; i++) {
                    for (let j = 0; j < n && ok; j++) {
                        const pt = new paper.Point(bb.x + (bb.width * (i + 0.37)) / n, bb.y + (bb.height * (j + 0.61)) / n);
                        item.fillRule = "nonzero";
                        const a = item.contains(pt);
                        item.fillRule = "evenodd";
                        if (a !== item.contains(pt)) {
                            ok = false;
                        }
                    }
                }
                item.fillRule = keep;
                return ok;
            } catch (e) {
                return true;
            }
        }

        /** a ∩ b in document units (Paper.js boolean; each operand's own fill-rule is honoured). */
        /**
         * e7c3s4: shape ∩ clip with an explicit outcome:
         *   status "ok" (d = result), "empty" (valid empty intersection, d = ""),
         *   "no-input" (no shape or no clip, d = ""), "paper-missing" (Paper.js unavailable, d = ""),
         *   "failed" (boolean op threw, d = null, reason = error text).
         */
        function exportIntersectResult(d, rule, clipD) {
            if (!d || !clipD) {
                return { d: "", status: "no-input", reason: "" };
            }
            if (!exportEnsurePaper()) {
                return { d: "", status: "paper-missing", reason: "paper.js unavailable" };
            }
            let a = null;
            let b = null;
            let r = null;
            try {
                a = exportPaperItem(d, rule);
                b = exportPaperItem(clipD, "nonzero");
                r = a.intersect(b, { insert: false });
                const out = exportPaperD(r);
                // e4: the boolean result is rebuilt geometry that is emitted with the shape's own
                // fill-rule; assert that this rule cannot change its area (crossing-free result:
                // nonzero == evenodd), else report it.
                if (out && rule === "evenodd" && !exportRuleAgnostic(r)) {
                    exportTopologyIssue(null, "clip", "intersection fills differently under nonzero/evenodd");
                }
                return { d: out || "", status: out ? "ok" : "empty", reason: "" };
            } catch (e) {
                console.warn("export clip intersect failed:", e);
                return { d: null, status: "failed", reason: "boolean intersect failed: " + String((e && e.message) || e) };
            } finally {
                [a, b, r].forEach(function (x) {
                    try {
                        if (x) x.remove();
                    } catch (e2) {
                        // ignore
                    }
                });
            }
        }

        /** Legacy contract (unchanged): result d, "" = empty / no input / paper missing, null = failed. */
        function exportIntersectD(d, rule, clipD) {
            return exportIntersectResult(d, rule, clipD).d;
        }

        /** "<tag #id>" label used by the export report. */
        function exportElementLabel(el) {
            return el && el.getAttribute ? "<" + exportLocalName(el) + (el.getAttribute("id") ? " #" + el.getAttribute("id") : "") + ">" : "<?>";
        }

        /** e7c3s4: report a clip boolean that did not produce its geometry (failed / paper missing). */
        function reportClipBoolean(kind, box, el, extra, r, result) {
            const what = exportElementLabel(el);
            const cause = r.status === "paper-missing" ? "paper-missing" : "boolean-failed";
            console.warn("export: " + kind + " (" + r.reason + "): " + what + " -> " + result);
            lastExportReport.push(
                Object.assign({ box: box ? box.id : null, kind: kind, element: what }, extra || {}, {
                    cause: cause,
                    reason: r.reason,
                    result: result,
                })
            );
        }

        /**
         * One <clipPath> as a document-unit region, for the element that references it (refEl):
         * child local path x child transform x clipPath transform x (objectBoundingBox) x refEl CTM
         * (refEl's own transform included, per spec) -> box bake. Children united with their own
         * clip-rule. Returns { d } ("" = clips everything away) or { unsupported: reason }.
         */
        function exportClipRegion(clipEl, refEl, svg, box, vb) {
            if (exportUrlRef(clipEl, "clip-path")) {
                return { unsupported: "nested clip-path on <clipPath>" };
            }
            const refM = DesignGeometry.getElementMatrixRelativeToRoot(refEl, svg, EXPORT_MATRIX_OPTS);
            if (!refM) {
                return { unsupported: "no CTM for clipped element" };
            }
            let base = exportPlainMatrix(refM);
            if ((clipEl.getAttribute("clipPathUnits") || "").trim() === "objectBoundingBox") {
                let bb = null;
                try {
                    bb = refEl.getBBox();
                } catch (e) {
                    bb = null;
                }
                if (!bb || !(bb.width > 0) || !(bb.height > 0)) {
                    return { d: "" };
                }
                base = exportMulMatrix(base, { a: bb.width, b: 0, c: 0, d: bb.height, e: bb.x, f: bb.y });
            }
            base = exportMulMatrix(base, exportOwnTransform(clipEl));
            const parts = [];
            const notes = [];
            Array.from(clipEl.children).forEach(function (child) {
                const tag = exportLocalName(child);
                if (child.getAttribute("display") === "none" || /display\s*:\s*none/i.test(child.getAttribute("style") || "")) {
                    return;
                }
                let shapeEl = child;
                let m = exportMulMatrix(base, exportOwnTransform(child));
                if (tag === "use") {
                    const href = exportUseHref(child);
                    const target = href.charAt(0) === "#" ? exportFindById(svg, href.slice(1)) : null;
                    if (!target || !EXPORT_CLIP_SHAPES[exportLocalName(target)]) {
                        notes.push("<use> in clipPath to non-shape");
                        return;
                    }
                    const ux = parseFloat(child.getAttribute("x")) || 0;
                    const uy = parseFloat(child.getAttribute("y")) || 0;
                    m = exportMulMatrix(m, { a: 1, b: 0, c: 0, d: 1, e: ux, f: uy });
                    m = exportMulMatrix(m, exportOwnTransform(target));
                    shapeEl = target;
                } else if (!EXPORT_CLIP_SHAPES[tag]) {
                    if (tag !== "title" && tag !== "desc") {
                        notes.push("<" + tag + "> in clipPath");
                    }
                    return;
                }
                const local = DesignGeometry.elementUserPathData(shapeEl, { numeric: true });
                if (!local) {
                    return;
                }
                // e6: one pass, M_box x (refEl CTM x clip transforms x child transform).
                const worldD = exportBakeUserD(local, m, box, vb);
                if (worldD) {
                    parts.push({ d: worldD, rule: exportClipRule(child, clipEl) });
                }
            });
            if (notes.length) {
                return { unsupported: notes.join(", ") };
            }
            if (!parts.length) {
                return { d: "" };
            }
            if (!exportEnsurePaper()) {
                return { unsupported: "paper.js missing" };
            }
            let acc = null;
            try {
                parts.forEach(function (p) {
                    const it = exportPaperItem(p.d, p.rule);
                    if (!acc) {
                        // Normalise the operand's own clip-rule into a plain nonzero region.
                        acc = it.resolveCrossings();
                        acc = acc.reorient(p.rule !== "evenodd", true) || acc;
                        acc.fillRule = "nonzero";
                    } else {
                        const next = acc.unite(it, { insert: false });
                        acc.remove();
                        it.remove();
                        acc = next;
                    }
                });
                return { d: exportPaperD(acc) };
            } catch (e) {
                return { unsupported: "clip union failed" };
            } finally {
                try {
                    if (acc) acc.remove();
                } catch (e2) {
                    // ignore
                }
            }
        }

        /**
         * Clip/mask for one exported element: every clip-path on el and its ancestors (inside the box
         * svg) is intersected. Returns { clipD } (null = not clipped, "" = fully clipped away),
         * plus masks/unsupported notes for the export report.
         */
        function exportClipFor(el, svg, box, vb) {
            const out = { clipD: null, masks: [], unsupported: [], clipIds: [] };
            for (let n = el; n && n.nodeType === 1 && n !== svg; n = n.parentNode) {
                const mk = exportUrlRef(n, "mask", true);
                if (mk) {
                    out.masks.push(mk.id || mk.raw);
                }
                const cp = exportUrlRef(n, "clip-path", true);
                if (!cp) {
                    continue;
                }
                const clipEl = cp.id ? exportFindById(svg, cp.id) : null;
                if (!clipEl || exportLocalName(clipEl) !== "clippath") {
                    out.unsupported.push(cp.id ? "clip-path #" + cp.id + " not found" : "CSS clip-path shape " + cp.raw);
                    continue;
                }
                const region = exportClipRegion(clipEl, n, svg, box, vb);
                if (region.unsupported) {
                    out.unsupported.push("#" + cp.id + ": " + region.unsupported);
                    continue;
                }
                out.clipIds.push(cp.id);
                if (out.clipD === null) {
                    out.clipD = region.d;
                } else if (out.clipD && region.d) {
                    const bothR = exportIntersectResult(out.clipD, "nonzero", region.d);
                    const both = bothR.d;
                    if (bothR.status === "failed") {
                        reportClipBoolean("clip-intersect-failed", box, el, { clip: cp.id }, bothR, "kept inner clip only");
                    } else if (bothR.status === "paper-missing") {
                        reportClipBoolean("clip-intersect-failed", box, el, { clip: cp.id }, bothR, "fully clipped (omitted)");
                    }
                    out.clipD = both == null ? out.clipD : both;
                } else {
                    out.clipD = "";
                }
            }
            return out;
        }

        let lastExportReport = [];
        let lastCompoundPathFormat = null; // e7d2s3c1: compound path formatter statistics of the last export
        let lastDegeneratePathReport = null; // e7d2s3c2b: degenerate subpath report of the last export
        let lastNativeExport = null; // e7d2s3b3: diagnostics of the last flag-on export (null when the flag is off)

        function reportClipMask(box, el, clip) {
            const what = "<" + exportLocalName(el) + (el.getAttribute("id") ? " #" + el.getAttribute("id") : "") + ">";
            if (clip.masks.length) {
                const msg = "export: mask not reproduced (object exported unmasked): " + what + " mask=" + clip.masks.join(",");
                console.warn(msg);
                lastExportReport.push({ box: box.id, kind: "mask", element: what, mask: clip.masks.join(","), result: "exported without mask" });
            }
            if (clip.unsupported.length) {
                const msg = "export: clip-path not reproduced (object exported unclipped for that clip): " + what + " " + clip.unsupported.join("; ");
                console.warn(msg);
                lastExportReport.push({ box: box.id, kind: "clip-unsupported", element: what, reason: clip.unsupported.join("; ") });
            }
            if (clip.clipD !== null) {
                lastExportReport.push({ box: box.id, kind: "clip", element: what, result: clip.clipD ? "intersected" : "fully clipped (omitted)" });
            }
        }

        /**
         * Emit a clipped shape: fill = shape ∩ clip (shape's own fill-rule kept), stroke = stroke
         * outline (centre band, or outside/inside ring) ∩ clip as a filled path in the stroke colour,
         * same convention as the position rings. Order matches the unclipped emission.
         */
        function pushClippedShape(ctx, worldD, rule, paint, clipD, ringWorldFn, strokeStyle) {
            if (!clipD) {
                return; // fully clipped: nothing visible on screen either
            }
            const hasStroke = paint.stroke && paint.stroke !== "none" && paint.strokeWidthCanvasPx > 0;
            let strokeD = "";
            if (hasStroke) {
                let band = "";
                if (ctx.positionMode && ringWorldFn) {
                    band = ringWorldFn() || "";
                }
                if (!band && window.DesignVector && typeof DesignVector.outlinePathFromStroke === "function") {
                    const w = (ctx.positionMode === "outside" ? 2 : 1) * paint.strokeWidthCanvasPx * pxToCorelScale();
                    const o = DesignVector.outlinePathFromStroke(worldD, w, rule, strokeStyle);
                    band = o && o.d ? o.d : "";
                }
                if (band) {
                    const sr = exportIntersectResult(band, "nonzero", clipD);
                    strokeD = sr.d || "";
                    if (sr.status === "failed" || sr.status === "paper-missing") {
                        reportClipBoolean("stroke-clip-failed", ctx.box, ctx.el, { position: ctx.positionMode || "center" }, sr, "exported without stroke");
                    }
                }
                if (!band) {
                    // e7c3s3: no stroke geometry (ring and outline both failed) -> never drop silently.
                    const el = ctx.el;
                    const what = el ? "<" + exportLocalName(el) + (el.getAttribute("id") ? " #" + el.getAttribute("id") : "") + ">" : "<?>";
                    const position = ctx.positionMode || "center";
                    console.warn("export: clipped stroke not reproduced (stroke outline failed): " + what + " position=" + position);
                    lastExportReport.push({
                        box: ctx.box ? ctx.box.id : null,
                        kind: "stroke-dropped",
                        element: what,
                        position: position,
                        reason: "clipped stroke outline failed",
                        result: "exported without stroke",
                    });
                }
            }
            let fillD = "";
            if (paint.fill && paint.fill !== "none") {
                const fr = exportIntersectResult(worldD, rule, clipD);
                fillD = fr.d;
                if (fr.status === "failed" || fr.status === "paper-missing") {
                    reportClipBoolean("fill-clip-failed", ctx.box, ctx.el, null, fr, "exported without fill");
                }
            }
            const fillLine = fillD
                ? sceneAs({ role: "clipped", part: "fill" }, function () {
                      return buildPathOp(fillD, paint.fill, "none", 0, ctx.styles, rule);
                  })
                : null;
            const strokeLine = strokeD
                ? sceneAs(
                      {
                          role: "clipped",
                          part: "stroke-band",
                          positionMode: ctx.positionMode || null,
                          strokeSource: {
                              color: sceneHex(paint.stroke),
                              strokeWidthPx: paint.strokeWidthCanvasPx,
                              strokeWidth: sceneDocStrokeWidth(paint.strokeWidthCanvasPx),
                              position: ctx.positionMode || "center",
                          },
                      },
                      function () {
                          return buildPathOp(strokeD, paint.stroke, "none", 0, ctx.styles, "nonzero");
                      }
                  )
                : null;
            if (ctx.positionMode) {
                scenePush(ctx.positionMode === "inside" ? ctx.ringsAfter : ctx.ringsBefore, strokeLine);
                scenePush(ctx.lines, fillLine);
                return;
            }
            scenePush(ctx.lines, fillLine);
            scenePush(ctx.lines, strokeLine);
        }

        function exportStrokeStyle(el, box) {
            if (box && box.strokeOverride) {
                const ml = Number(box.strokeMiterLimit);
                return {
                    lineJoin: box.strokeLineJoin === "round" || box.strokeLineJoin === "bevel" ? box.strokeLineJoin : "miter",
                    lineCap: box.strokeLineCap === "round" || box.strokeLineCap === "square" ? box.strokeLineCap : "butt",
                    miterLimit: Number.isFinite(ml) && ml >= 1 ? ml : 4,
                };
            }
            let cs = null;
            try {
                cs = getComputedStyle(el);
            } catch (e) {
                cs = null;
            }
            const ml = cs ? parseFloat(cs.strokeMiterlimit) : 4;
            return {
                lineJoin: cs && /round|bevel/.test(cs.strokeLinejoin) ? cs.strokeLinejoin : "miter",
                lineCap: cs && /round|square/.test(cs.strokeLinecap) ? cs.strokeLinecap : "butt",
                miterLimit: Number.isFinite(ml) && ml >= 1 ? ml : 4,
            };
        }

        /** Last export: which path each imported <text> took ({ box, text, mode, reason }). */
        let lastExportTextReport = [];

        /**
         * One imported <text>: curves (one nonzero path per leaf run, glyph winding like text
         * boxes) when the pre-pass converted every run; else a standard <text> with baked matrix.
         */
        function pushImportedTextMarkup(textEl, svg, box, vb, maps, styles, prep, lines, rings) {
            const res = prep && prep.texts ? prep.texts.get(textEl) : null;
            const label = String(textEl.textContent || "").trim().slice(0, 40);
            if (res && res.mode === "curves") {
                const tm = DesignGeometry.getElementMatrixRelativeToRoot(textEl, svg, EXPORT_MATRIX_OPTS);
                const m = tm ? exportPlainMatrix(tm) : null;
                let n = 0;
                // e7c3s1: `paths` = every Path op this <text> emitted, over all element-local arrays
                // (main + before + after), so clipped-run stroke bands and rings are counted too.
                const opArrays = [lines];
                if (rings) {
                    [rings.before, rings.after].forEach(function (a) {
                        if (a && opArrays.indexOf(a) < 0) {
                            opArrays.push(a);
                        }
                    });
                }
                const opCount = function () {
                    return opArrays.reduce(function (sum, a) {
                        return sum + a.length;
                    }, 0);
                };
                // e7c3s2: every glyph run gets its own before/main/after; after the run they are flushed
                // into this <text>'s main array (before -> main -> after), so runs paint as units:
                // outside R0.ring R0.fill R1.ring R1.fill, inside R0.fill R0.ring R1.fill R1.ring.
                const emitRun = function (run, runIndex, runBefore, runMain, runAfter) {
                    // e6: glyph outlines -> document in one pass (M_box x M_text).
                    const worldD = exportBakeUserD(run.d, m, box, vb);
                    // Root-user-unit outlines, only computed when a position ring needs them.
                    const rootD = function () {
                        return m ? DesignGeometry.applySvgMatrixToPathData(run.d, m, EXPORT_INTERMEDIATE_OPTS) : run.d;
                    };
                    if (!worldD) {
                        return;
                    }
                    const paint = resolveExportTextPaint(run.leaf, box, maps);
                    if (!(box && box.strokeOverride) && paint.strokeWidthCanvasPx > 0) {
                        paint.strokeWidthCanvasPx *= exportUseStrokeFactor(textEl, svg);
                    }
                    const clip = exportClipFor(run.leaf, svg, box, vb);
                    if (clip.masks.length || clip.unsupported.length || clip.clipD !== null) {
                        reportClipMask(box, run.leaf, clip);
                    }
                    if (sceneCollect) {
                        sceneSrc = Object.assign({}, sceneSrc, {
                            textCurves: true,
                            textRun: runIndex,
                            clip: clip.clipD !== null ? { ids: clip.clipIds.slice(), applied: !!clip.clipD } : null,
                            mask: clip.masks.length ? { ids: clip.masks.slice(), reproduced: false } : null,
                        });
                    }
                    if (clip.clipD !== null) {
                        pushClippedShape(
                            {
                                lines: runMain,
                                ringsBefore: runBefore,
                                ringsAfter: runAfter,
                                positionMode: rings && rings.positionMode,
                                styles: styles,
                                box: box,
                                el: run.leaf,
                            },
                            worldD,
                            "nonzero",
                            paint,
                            clip.clipD,
                            function () {
                                return positionRingWorldD(null, svg, box, vb, paint, "nonzero", rings.positionMode, rootD);
                            },
                            exportStrokeStyle(run.leaf, box)
                        );
                        return;
                    }
                    if (rings && rings.positionMode && paint.stroke !== "none" && paint.strokeWidthCanvasPx > 0) {
                        // Outside/inside (box stroke): ring of the glyph outlines like other shapes.
                        const ring = buildPositionRingOp(null, svg, box, vb, paint, "nonzero", rings.positionMode, rootD, styles);
                        if (ring.markup) {
                            scenePush(rings.positionMode === "inside" ? runAfter : runBefore, ring);
                            scenePush(runMain, buildPathOp(worldD, paint.fill, "none", 0, styles, "nonzero"));
                            return;
                        }
                    }
                    pushCenterStrokeLines(runMain, worldD, paint, styles, "nonzero");
                };
                res.runs.forEach(function (run, runIndex) {
                    const before = opCount();
                    const runBefore = [];
                    const runMain = [];
                    const runAfter = [];
                    emitRun(run, runIndex, runBefore, runMain, runAfter);
                    sceneFlushOps(lines, runBefore);
                    sceneFlushOps(lines, runMain);
                    sceneFlushOps(lines, runAfter);
                    n += opCount() - before;
                });
                lastExportTextReport.push({ box: box.id, text: label, mode: "curves", paths: n, font: res.runs[0] && res.runs[0].family });
                return;
            }
            sceneLastFallbackText = null;
            const markup = buildFallbackTextMarkup(textEl, svg, box, vb, maps, styles);
            if (markup) {
                const fb = sceneLastFallbackText;
                scenePush(lines, {
                    markup: markup,
                    rec: sceneSafe(function () {
                        if (!fb) {
                            return null;
                        }
                        const tp = resolveExportTextPaint(textEl, box, maps);
                        const paint = {
                            fill: tp.fill && tp.fill !== "none" ? sceneHex(normalizeFillHex(tp.fill)) : "none",
                            stroke: tp.stroke && tp.stroke !== "none" ? sceneHex(tp.stroke) : "none",
                            strokeWidthPx: tp.strokeWidthCanvasPx || 0,
                        };
                        return sceneTextRecord("xml", { tree: fb.tree, summary: sceneTextSummary(fb.tree, fb.matrix, paint) }, paint.fill);
                    }),
                });
            }
            const tclip = exportClipFor(textEl, svg, box, vb);
            if (tclip.clipD !== null) {
                // Live <text> cannot be intersected geometrically: report, never hide silently.
                tclip.unsupported.push("clip on <text> kept as live text");
                tclip.clipD = null;
            }
            if (tclip.masks.length || tclip.unsupported.length) {
                reportClipMask(box, textEl, tclip);
            }
            const reason = res ? res.reason : "no async pre-pass";
            console.info("export: imported <text> kept as <text> (" + reason + "): " + label);
            // e7c3s1: live <text> fallback emits no Path op.
            lastExportTextReport.push({ box: box.id, text: label, mode: "text", reason: reason, paths: 0 });
        }

        /**
         * Corel-like export for imported/converted SVG boxes:
         * bake local->document, native stroke, class paint, no import_ wrappers / data-tp-* / outside-stroke.
         */
        function buildImportedSvgMarkup(box, styles, prep) {
            if (!box || !styles) {
                return "";
            }
            if (!window.DesignGeometry || typeof DesignGeometry.multiplyMatrices !== "function") {
                throw new Error("DesignGeometry برای پخت مسیر خروجی در دسترس نیست.");
            }
            // prep (async text pre-pass) already mounted + expanded this box; reuse that mount.
            const mounted = prep && prep.mounted ? prep.mounted : mountOriginalSvgForExport(box);
            if (!mounted || !mounted.svg) {
                // Last-resort: skip rather than emit live painted outside-stroke markup.
                return "";
            }
            const svg = mounted.svg;
            const vb = box.viewBox || { x: 0, y: 0, width: box.width, height: box.height };
            const maps = buildExportClassPaintMaps(svg);
            // e7c2s3: one box-wide output list; each element's ops are appended as a unit
            // (before -> main -> after), so paint order is A.ring A.fill B.ring B.fill.
            const output = [];
            const positionMode = exportStrokePosition(box);
            try {
                // e1: <use> -> real cloned shapes (export-only mount); defs/symbol/clipPath/... content
                // is not painted by itself, so it is not exported by itself either.
                expandUsesForExport(svg);
                const shapes = listSvgShapeElements(svg).filter(function (el) {
                    return !isExportNonRendered(el, svg);
                });
                const texts = listExportTextElements(svg);
                const ordered = texts.length
                    ? shapes.concat(texts).sort(function (p, q) {
                          return p === q ? 0 : p.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
                      })
                    : shapes;
                const sceneOuter = sceneSrc;
                const sceneUseIds = new Map(); // e7c1: <use> instance (expanded g[data-dn-use]) -> index
                // e7c2 step 1: every element gets its own local op arrays (before = ring/fallback that
                // paints under the fill, main = fill / fill+stroke / centred stroke, after = inside ring).
                // Step 2 (e7c2s2): pushClippedShape/pushImportedTextMarkup write only into these locals.
                // Step 3 (e7c2s3): each element is flushed as a unit into `output` (before, main, after),
                // so an element's ring/fill/inside ring never interleave with another element's ops.
                const emitElement = function (el, elIndex, before, main, after) {
                    if (el.closest && el.closest("[data-outside-stroke]")) {
                        return;
                    }
                    if (sceneCollect) {
                        const useG = el.closest ? el.closest("[data-dn-use]") : null;
                        if (useG && !sceneUseIds.has(useG)) {
                            sceneUseIds.set(useG, sceneUseIds.size);
                        }
                        sceneSrc = {
                            box: box,
                            boxKind: box.kind || "svg",
                            tag: exportLocalName(el),
                            index: elIndex,
                            elementId: el.getAttribute("id") || null,
                            positionMode: positionMode,
                            // e7c1: every op of this drawable (fill, stroke, ring, ring fallback, clip
                            // parts, glyph runs of a <text>) belongs to one paint group.
                            paintGroupId: "b" + box.id + ":e" + elIndex,
                            paintGroupOrder: elIndex,
                            useInstance: useG ? sceneUseIds.get(useG) : null,
                        };
                    }
                    if (exportLocalName(el) === "text") {
                        // e7c2 step 2: glyph runs, their rings/fallbacks and the live-text fallback go to
                        // this element's local arrays (run order unchanged).
                        pushImportedTextMarkup(el, svg, box, vb, maps, styles, prep, main, {
                            positionMode: positionMode,
                            before: before,
                            after: after,
                        });
                        return;
                    }
                    // e6 Single Matrix Export: element geometry in its own user space (numeric, no
                    // Paper.js) x (M_box x M_element) applied once.
                    const userD = DesignGeometry.elementUserPathData(el, { numeric: true });
                    if (!userD || String(userD).replace(/[\sMZLz]/gi, "").length < 3) {
                        return;
                    }
                    const elM = DesignGeometry.getElementMatrixRelativeToRoot(el, svg, EXPORT_MATRIX_OPTS);
                    const elPlain = elM ? exportPlainMatrix(elM) : null;
                    const worldD = exportBakeUserD(userD, elPlain, box, vb);
                    if (!worldD) {
                        return;
                    }
                    // Root-user-unit data, only computed when a position ring falls back to it.
                    const localD = function () {
                        return elPlain ? DesignGeometry.applySvgMatrixToPathData(userD, elPlain, EXPORT_INTERMEDIATE_OPTS) : userD;
                    };
                    const closed = /[zZ]/.test(String(userD));
                    const paint = resolveExportShapePaint(el, box, maps);
                    if (!(box && box.strokeOverride) && paint.strokeWidthCanvasPx > 0) {
                        // Inside a <use> instance the user stroke width scales with the instance.
                        const useK = exportUseStrokeFactor(el, svg);
                        if (useK !== 1) {
                            paint.strokeWidthCanvasPx *= useK;
                        }
                    }
                    const rule = effectiveFillRule(el) || "nonzero";
                    // e1: clip-path (self or ancestors) -> geometric intersection; mask -> reported.
                    const clip = exportClipFor(el, svg, box, vb);
                    if (clip.masks.length || clip.unsupported.length || clip.clipD !== null) {
                        reportClipMask(box, el, clip);
                    }
                    if (sceneCollect) {
                        sceneSrc.clip = clip.clipD !== null ? { ids: clip.clipIds.slice(), applied: !!clip.clipD } : null;
                        sceneSrc.mask = clip.masks.length ? { ids: clip.masks.slice(), reproduced: false } : null;
                    }
                    if (clip.clipD !== null) {
                        // e7c2 step 2: clipped fill + stroke band go to this element's local arrays.
                        pushClippedShape(
                            {
                                lines: main,
                                ringsBefore: before,
                                ringsAfter: after,
                                positionMode: positionMode && closed ? positionMode : null,
                                styles: styles,
                                box: box,
                                el: el,
                            },
                            worldD,
                            rule,
                            paint,
                            clip.clipD,
                            function () {
                                return positionRingWorldD(el, svg, box, vb, paint, rule, positionMode, localD);
                            },
                            exportStrokeStyle(el, box)
                        );
                        return;
                    }
                    if (
                        positionMode &&
                        paint.stroke !== "none" &&
                        paint.strokeWidthCanvasPx > 0 &&
                        closed
                    ) {
                        // Outside/inside stroke: real ring geometry (filled with the stroke colour);
                        // the shape itself is emitted fill-only. Fallback: native 2w stroke behind.
                        const ring = buildPositionRingOp(el, svg, box, vb, paint, rule, positionMode, localD, styles);
                        const target = positionMode === "inside" ? after : before;
                        if (ring.markup) {
                            scenePush(target, ring);
                        } else if (positionMode === "outside") {
                            // Geometry failed: native 2w stroke behind the fill (= the screen preview).
                            const fallback = sceneAs({ part: "stroke-fallback" }, function () {
                                return buildPathOp(worldD, "none", paint.stroke, paint.strokeWidthCanvasPx * 2, styles, rule);
                            });
                            scenePush(before, fallback);
                        } else {
                            // Geometry failed (inside): native centred stroke, never a clip/mask.
                            console.warn("inside stroke ring failed; exporting centred stroke");
                            pushCenterStrokeLines(main, worldD, paint, styles, rule);
                            return;
                        }
                        scenePush(main, buildPathOp(worldD, paint.fill, "none", 0, styles, rule));
                        return;
                    }
                    scenePush(main, buildPathOp(worldD, paint.fill, paint.stroke, paint.strokeWidthCanvasPx, styles, rule));
                };
                ordered.forEach(function (el, elIndex) {
                    const before = [];
                    const main = [];
                    const after = [];
                    emitElement(el, elIndex, before, main, after);
                    sceneFlushOps(output, before);
                    sceneFlushOps(output, main);
                    sceneFlushOps(output, after);
                });
                sceneSrc = sceneOuter;
            } finally {
                try {
                    mounted.host.remove();
                } catch (e) {
                    // ignore
                }
            }
            if (sceneCollect) {
                sceneChunk = sceneRecsConcat([output]);
            }
            return output.join("\n");
        }

        function textBoxContentInset() {
            if (window.DesignVector && typeof DesignVector.textBoxContentInset === "function") {
                return DesignVector.textBoxContentInset();
            }
            return { x: 11, y: 7 };
        }

        let sceneLastTextBox = null; // e7b: line model of the last text-box live fallback

        function buildTextMarkupCorel(box, styles) {
            const text = (box.text || " ").replace(/\r\n/g, "\n");
            const measured = measureTextBox(text, box.fontFamily, box.fontSize, box.letterSpacing, box);
            const boxWidth = box.width || measured.width + 18;
            const inset = textBoxContentInset();
            const localY0 = box.y + inset.y;
            const hasStroke = (box.strokeWidth || 0) > 0;
            const strokeCls = hasStroke ? styles.strokeClass(box.stroke, box.strokeWidth) : "";
            const fontSize = pxToCorelUnits(box.fontSize);
            const letterSpacing = pxToCorelUnits(box.letterSpacing);
            const defaultFill = normalizeFillHex(box.fill || "#000000");
            const charFills = Array.isArray(box.charFills) ? box.charFills : null;

            let offset = 0;
            const tbLines = []; // e7b: line model for the scene (same values as the markup)
            const tspans = measured.lines
                .map((line, index) => {
                    const content = line.length ? line : " ";
                    const y = pxToCorelUnits(localY0 + box.fontSize * 0.85 + index * measured.lineHeight);
                    const lineWidth = measured.lineWidths ? measured.lineWidths[index] : measured.width;
                    const x = pxToCorelUnits(box.x + boxWidth - inset.x - lineWidth);
                    const lineFills = charFills ? charFills.slice(offset, offset + line.length) : null;
                    offset += line.length + 1;

                    if (!lineFills || !hasMultiFill({ charFills: lineFills, fill: defaultFill, text: content })) {
                        const fillCls = styles.fillClass(defaultFill);
                        const className = hasStroke ? fillCls + " " + strokeCls : fillCls;
                        tbLines.push({ x: x, y: y, spans: [{ className: className, fill: defaultFill, text: content }] });
                        // Class-only paint (no redundant inline fill).
                        return `   <tspan class="${className}" x="${x}" y="${y}">${escapeXml(content)}</tspan>`;
                    }

                    let parts = "";
                    let i = 0;
                    let first = true;
                    const tbLine = { x: x, y: y, spans: [] };
                    tbLines.push(tbLine);
                    while (i < content.length) {
                        const fill = normalizeFillHex(lineFills[i] || defaultFill);
                        let j = i + 1;
                        while (j < content.length && normalizeFillHex(lineFills[j] || defaultFill) === fill) {
                            j++;
                        }
                        const fillCls = styles.fillClass(fill);
                        const className = hasStroke ? fillCls + " " + strokeCls : fillCls;
                        const chunk = content.slice(i, j);
                        tbLine.spans.push({ className: className, fill: fill, text: chunk });
                        if (first) {
                            parts += `   <tspan class="${className}" x="${x}" y="${y}">${escapeXml(chunk)}</tspan>`;
                            first = false;
                        } else {
                            parts += `   <tspan class="${className}">${escapeXml(chunk)}</tspan>`;
                        }
                        i = j;
                    }
                    return parts;
                })
                .join("\n");

            // Text fallback keeps rotate/scale wrapper when needed (glyphs are not path-baked here).
            // No data-tp-* attributes.
            const textXform = svgRotatePrefix(box).trim();
            if (sceneCollect) {
                sceneLastTextBox = {
                    content: text,
                    transform: textXform || null,
                    fontFamily: box.fontFamily || "Vazir",
                    fontSize: fontSize,
                    letterSpacing: letterSpacing,
                    anchor: "start",
                    direction: "rtl",
                    unicodeBidi: "bidi-override",
                    xmlSpace: "preserve",
                    stroke: hasStroke ? { className: strokeCls, color: sceneHex(box.stroke), strokeWidthPx: box.strokeWidth } : null,
                    lines: tbLines,
                };
            }
            return (
                (textXform
                    ? `  <g transform="${textXform}">\n`
                    : "") +
                `  <text style="font-family:'${escapeXml(box.fontFamily || "Vazir")}';font-size:${fontSize};letter-spacing:${letterSpacing}" ` +
                `text-anchor="start" direction="rtl" unicode-bidi="bidi-override" xml:space="preserve">\n` +
                `${tspans}\n` +
                `  </text>` +
                (textXform ? "\n  </g>" : "")
            );
        }

        function buildBakedTextPathsMarkup(box, items, styles) {
            const visualItems = transformTextPathsToVisualGeometry(box, items);
            const lines = [];
            const localVb = {
                x: 0,
                y: 0,
                width: Math.max(1, Number(box && box.width) || 1),
                height: Math.max(1, Number(box && box.height) || 1),
            };
            (visualItems || []).forEach(function (item, itemIndex) {
                if (!item || !item.d) {
                    return;
                }
                if (sceneCollect) {
                    // e7c1: a text box is one drawable; its glyph-run paths share one paint group.
                    sceneSrc = { box: box, boxKind: "text", tag: "text", index: itemIndex, elementId: null, textCurves: true, paintGroupId: "b" + box.id + ":t", paintGroupOrder: 0 };
                }
                const worldD = bakeLocalPathToCorelDocument(item.d, box, localVb);
                if (!worldD) {
                    return;
                }
                const fill = item.fill || box.fill || "#000000";
                const stroke = item.stroke || box.stroke || "#000000";
                const sw = Math.max(0, Number(item.strokeWidth != null ? item.strokeWidth : box.strokeWidth) || 0);
                scenePush(lines, buildPathOp(worldD, fill, stroke, sw, styles, "nonzero"));
            });
            if (sceneCollect) {
                sceneChunk = sceneRecsConcat([lines]);
            }
            return lines.join("\n");
        }

        /** Boxes Export writes: selection (if any) in document order, else all. Hidden boxes skipped as before. */
        function getExportBoxes(exportMode) {
            if (exportMode === EXPORT_MODE.SELECTION) {
                return boxes.filter(function (box) {
                    return isBoxSelected(box.id);
                });
            }
            return boxes.slice();
        }

        function buildExportSvg(options) {
            // Root size/viewBox from Page only (Corel-like). PAGE: ALL boxes; SELECTION: only selected
            // boxes, same page root/units/positions. Do not filter isInsidePage / content bounds.
            // Built from the box model (not the DOM), so selection chrome/handles never leak.
            const exportMode = options && options.mode === EXPORT_MODE.SELECTION
                ? EXPORT_MODE.SELECTION
                : EXPORT_MODE.PAGE;
            const pagePx = getExportPageFrame(); // identical page frame for PAGE and SELECTION
            // e7b: same registry, plus the class allocation log the scene model carries.
            const styles = sceneWrapStyles(getCorelStyleRegistry());

            lastExportTextReport = [];
            lastExportReport = [];
            lastNativeExport = null; // e7d2s3b3-fix: reset at the start of EVERY export (early failure never shows the previous result)
            lastCompoundPathFormat = null; // e7d2s3c1
            lastDegeneratePathReport = null; // e7d2s3c2b
            const tasks = getExportBoxes(exportMode).filter(isLayerVisible).map((box) => {
                if (isSvgItem(box)) {
                    // e1: boxes holding <text> get an async curves pre-pass (fonts load async).
                    if (/<text[\s>]/i.test(String(box.svgMarkupOriginal || box.svgMarkup || ""))) {
                        return prepareImportedSvgText(box).then(
                            function (prep) {
                                return { type: "svg", box: box, prep: prep };
                            },
                            function () {
                                return { type: "svg", box: box };
                            }
                        );
                    }
                    return Promise.resolve({ type: "svg", box: box });
                }
                if (!(box.text || "").trim()) {
                    return Promise.resolve({ type: "empty" });
                }
                return textBoxToPaths(box, { scaleToCorel: false, origin: "box" })
                    .then(function (result) {
                        const paths = (result && result.paths) || [];
                        const usable = paths.filter(function (p) {
                            return p && p.d && String(p.d).replace(/[\sMZLz]/gi, "").length > 0;
                        });
                        if (!usable.length) {
                            throw new Error("path خالی ساخته شد.");
                        }
                        return { type: "paths", paths: usable, box: box };
                    })
                    .catch(function (err) {
                        console.warn("path export failed, fallback to text:", err);
                        return { type: "text", box: box, error: err };
                    });
            });

            return Promise.all(tasks).then(function (parts) {
                lastExportScene = null;
                sceneCollect = { error: null, seq: 0 };
                sceneSrc = null;
                sceneChunk = null;
                const sceneBody = []; // records in emitted order (chunk by chunk, like body)
                try {
                    const body = [];
                    let pathError = null;

                    parts.forEach(function (part) {
                        if (part.type === "empty") {
                            return;
                        }
                        if (part.type === "svg") {
                            sceneChunk = null;
                            const markup = buildImportedSvgMarkup(part.box, styles, part.prep);
                            if (markup) {
                                body.push(markup);
                                if (sceneChunk) {
                                    sceneBody.push.apply(sceneBody, sceneChunk);
                                }
                            }
                            return;
                        }
                        if (part.type === "text") {
                            pathError = part.error || pathError;
                            sceneLastTextBox = null;
                            sceneSrc = { box: part.box, boxKind: "text", tag: "text", index: 0, elementId: null, paintGroupId: "b" + part.box.id + ":t", paintGroupOrder: 0 };
                            const liveText = buildTextMarkupCorel(part.box, styles);
                            body.push(liveText);
                            const tb = sceneLastTextBox;
                            const tbRec = sceneSafe(function () {
                                return tb ? sceneTextRecord("textbox", tb, sceneHex(normalizeFillHex(part.box.fill || "#000000"))) : null;
                            });
                            if (sceneCollect) {
                                sceneBody.push(tbRec || { type: "missing", markupKind: "missing" });
                            }
                            return;
                        }
                        const items = (part.paths || []).filter(function (item) {
                            return item && item.d;
                        });
                        sceneChunk = null;
                        const baked = buildBakedTextPathsMarkup(part.box, items, styles);
                        if (baked) {
                            body.push(baked);
                            if (sceneChunk) {
                                sceneBody.push.apply(sceneBody, sceneChunk);
                            }
                        }
                    });

                    if (!body.length) {
                        // e7d2s3c2b: nothing written because every piece was empty -> the specific error, not the generic one
                        throw degenerateEmptyCutError() || pathError || new Error("محتوایی برای خروجی SVG ساخته نشد.");
                    }

                    if (window.DesignVector && typeof DesignVector.buildCorelSvgDocument === "function") {
                        // Root width/height: exact page mm in the selected unit. The UI unit's display
                        // decimals (e.g. 0 for px, 1 for cm) must not round the page size: use 6 decimals
                        // (Number(...toFixed(6)) trims trailing zeros). px = mm*96/25.4, unrounded.
                        const exportUnitCfg = Object.assign({}, getUnitConfig(), { decimals: 6 });
                        const oldSvg = DesignVector.buildCorelSvgDocument(pagePx, body, styles, exportUnitCfg); // pagePx carries widthMm/heightMm (pageSizeMm or exact A4)
                        // e7b: scene model of this export (records were created at each draw op).
                        try {
                            if (sceneCollect.error) {
                                throw new Error(sceneCollect.error);
                            }
                            lastExportScene = sceneFinalize(sceneBody, pagePx, exportUnitCfg, styles.log);
                            scenePrimitiveCandidates(lastExportScene, parts); // e7d2s3b1: metadata only
                            const po = lastExportScene.diagnostics.paintOrder;
                            if (po.boxesWithViolations) {
                                // e7c1: measurement only (fixed in e7c2); never changes the output.
                                lastExportReport.push({
                                    kind: "paint-order",
                                    boxesWithViolations: po.boxesWithViolations,
                                    totalInversions: po.totalInversions,
                                    boxes: po.perBox
                                        .filter(function (b) {
                                            return b.inversions > 0;
                                        })
                                        .map(function (b) {
                                            return { box: b.boxId, inversions: b.inversions, violatingElements: b.violatingElements, misplacedOps: b.misplacedOps };
                                        }),
                                });
                            }
                        } catch (sceneErr) {
                            const msg = String((sceneErr && sceneErr.message) || sceneErr);
                            lastExportScene = { error: msg };
                            console.error("export: scene model failed: " + msg);
                            lastExportReport.push({ kind: "scene-error", error: msg });
                        }
                        // e7d2s3c2b: an independent cut piece without any geometry stops the export (Legacy, Scene,
                        // native on/off, page and selection alike): no SVG is returned, the existing failure path
                        // (exportSvg .catch -> setStatus) shows the message, nothing is downloaded.
                        const emptyCut = degenerateEmptyCutError();
                        if (emptyCut) {
                            lastExportReport.push({ kind: "empty-cut-geometry", errors: emptyCut.details });
                            throw emptyCut;
                        }
                        return sceneNativeExport(sceneCompareAndPick(oldSvg)); // e7d2s3b3: flag off -> unchanged
                    }

                    throw new Error("ماژول DesignVector بارگذاری نشده است.");
                } finally {
                    sceneCollect = null;
                    sceneSrc = null;
                    // Pre-pass mounts are removed by buildImportedSvgMarkup; drop any left on error.
                    parts.forEach(function (part) {
                        const host = part && part.prep && part.prep.mounted && part.prep.mounted.host;
                        if (host && host.parentNode) {
                            host.remove();
                        }
                    });
                }
            });
        }

        function downloadSvg(svgContent, fileName) {
            const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `${sanitizeFileName(fileName)}.svg`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        }

        function exportSvg() {
            lastNativeExport = null; // e7d2s3b3-fix: also when exportSvg returns early (nothing to export)
            lastCompoundPathFormat = null; // e7d2s3c1
            lastDegeneratePathReport = null; // e7d2s3c2b
            if (!boxes.length) {
                setStatus("ابتدا یک تکست باکس یا SVG اضافه کنید.");
                return;
            }
            // Something selected -> export only the selection (same page root); else everything.
            const selectedOnly = boxes.some(function (box) {
                return isBoxSelected(box.id);
            });
            const exportMode = selectedOnly ? EXPORT_MODE.SELECTION : EXPORT_MODE.PAGE;
            const exportBoxes = getExportBoxes(exportMode);
            const hasContent = exportBoxes.some(function (box) {
                return isSvgItem(box) || (box.text || "").trim();
            });
            if (!hasContent) {
                setStatus("حداقل یک متن یا SVG برای خروجی لازم است.");
                return;
            }

            els.exportBtn.disabled = true;
            setStatus(selectedOnly ? "در حال ساخت SVG (فقط انتخاب‌شده‌ها)…" : "در حال ساخت SVG…");
            buildExportSvg({ mode: exportMode })
                .then(function (svg) {
                    if (!svg || String(svg).length < 80) {
                        throw new Error("خروجی SVG خالی بود.");
                    }
                    downloadSvg(svg, els.fileName.value);
                    if (!selectedOnly) {
                        markDocumentClean(); // a partial (selection) export does not save the document
                    }
                    const done =
                        "فایل SVG دانلود شد" +
                        (selectedOnly ? " — فقط انتخاب‌شده‌ها" : "") +
                        " (" + Math.round(String(svg).length / 1024) + " KB).";
                    // e7d2s3c2c: Error (.catch) > Warning > Success; warnings only after the download happened
                    const warn = geometryWarningStatus();
                    setStatus(warn ? warn + " " + done : done);
                })
                .catch(function (error) {
                    console.error(error);
                    setStatus(error && error.message ? error.message : "خروجی SVG ناموفق بود.");
                })
                .finally(function () {
                    els.exportBtn.disabled = false;
                });
        }

        // Public entry points used by designs.js (and kept for debugging).
        // e7a/e7b: tests / later steps read the scene without a main.js bridge change.
        if (window.DesignExport) {
            window.DesignExport.getLastExportScene = function () {
                return lastExportScene;
            };
            // e7b: export report (text choices, clip/mask, scene-error, serializer-mismatch) for tests.
            // e7d2s3b3: native export diagnostics (null unless window.DESIGN_EXPORT_NATIVE === true)
            window.DesignExport.getLastNativeExport = function () {
                return lastNativeExport ? JSON.parse(JSON.stringify(lastNativeExport)) : null;
            };
            // e7d2s3c1: compound path formatter statistics of the last export (null before any path was written)
            window.DesignExport.getLastCompoundPathFormat = function () {
                return lastCompoundPathFormat ? JSON.parse(JSON.stringify(lastCompoundPathFormat)) : null;
            };
            // e7d2s3c2b: degenerate subpath report of the last export (null before any path was written)
            window.DesignExport.getLastDegeneratePathReport = function () {
                if (!lastDegeneratePathReport) return null;
                // errors / warnings are classified at the end of the export (degenerateEmptyCutError)
                const rep = JSON.parse(JSON.stringify(lastDegeneratePathReport));
                delete rep.writtenBoxIds;
                return rep;
            };
            window.DesignExport.getLastExportReport = function () {
                return lastExportTextReport
                    .map(function (t) {
                        return Object.assign({ kind: "text" }, t);
                    })
                    .concat(lastExportReport);
            };
        }

        return {
            EXPORT_MODE,
            getExportPageFrame,
            computeArtworkBounds,
            computeBounds,
            pxToCorelScale,
            tpBoxAttrString,
            restoreTpBoxes,
            svgRotatePrefix,
            bakeLocalPathToCorelDocument,
            mountOriginalSvgForExport,
            buildExportClassPaintMaps,
            ownExportPaintToken,
            resolveExportShapePaint,
            buildCorelPathMarkup,
            buildImportedSvgMarkup,
            expandUsesForExport,
            prepareImportedSvgText,
            // e7a: Export Scene Model of the last export ({ page, objects[] }, emitted order).
            getLastExportScene: function () {
                return lastExportScene;
            },
            getLastExportTextReport: function () {
                return lastExportTextReport.slice();
            },
            // Text path choices + clip/mask handling of the last export.
            getLastExportReport: function () {
                return lastExportTextReport
                    .map(function (t) {
                        return Object.assign({ kind: "text" }, t);
                    })
                    .concat(lastExportReport);
            },
            textBoxContentInset,
            buildTextMarkupCorel,
            buildBakedTextPathsMarkup,
            getExportBoxes,
            buildExportSvg,
            downloadSvg,
            exportSvg,
        };
    }

    // ---- e7d2s2 geometry-kind: pure, read-only primitive detection (NOT used by export yet) ----
    // e7d2s2-fix: effects (clip/mask/filter) and CSS rules are checked; non-finite numbers -> path.
    /**
     * geometryKind(box) -> { kind, reason, source, family?, params? }
     *   kind:   "circle" | "ellipse" | "rect" | "star" | "pentagon" | "triangle" | "polygon" | "path"
     *           ("path" = no primitive evidence: keep today's path export).
     *   reason: short machine-readable code explaining the decision (see report.fa.md decision table).
     *   source: "shape" (created via addShapeItem), "import" (imported svg element), or "none".
     *   params: real canvas-px geometry after viewBox mapping, mirror and rotation (centre pivot):
     *           circle { cx, cy, r }, ellipse { cx, cy, rx, ry, rotation },
     *           rect { cx, cy, width, height, rotation, isSquare },
     *           star/pentagon/triangle/polygon { points: [[x, y], ...] } (+ rotation, flipX, flipY).
     * Pure: reads the box only (numbers + svgMarkupOriginal string parsed by a detached DOMParser);
     * never writes to the box, its markup, geometry, transform, paint or the DOM.
     * Circle vs ellipse compares REAL radii (box w/h through the viewBox mapping), never shapeKind.
     */
    const GEOMETRY_KIND_REL_TOL = 1e-6; // relative |rx - ry| / max(rx, ry); see report.fa.md
    const GEOMETRY_KIND_ABS_TOL = 1e-9; // px floor so 0-size noise never divides by zero
    const GK_SHAPE_KINDS = { rect: 1, ellipse: 1, circle: 1, star: 1, pentagon: 1, triangle: 1 };
    const GK_GRAPHIC_TAGS = { path: 1, rect: 1, circle: 1, ellipse: 1, polygon: 1, polyline: 1, line: 1, text: 1, image: 1, use: 1, foreignObject: 1, svg: 1, switch: 1, a: 1 };
    const GK_NON_RENDERED = { defs: 1, clipPath: 1, mask: 1, symbol: 1, pattern: 1, marker: 1, linearGradient: 1, radialGradient: 1, filter: 1, style: 1, metadata: 1, title: 1, desc: 1, script: 1, link: 1 };
    const GK_NUM_RE = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?(?:px)?$/;

    function gkNum(v) {
        return Math.round(Number(v) * 100) / 100; // == DesignShapes shapeNum
    }
    function gkEllipseD(w, h) {
        const rx = gkNum(w / 2);
        const ry = gkNum(h / 2);
        const right = gkNum(w);
        return "M0," + ry + " A" + rx + "," + ry + " 0 0,1 " + right + "," + ry + " A" + rx + "," + ry + " 0 0,1 0," + ry + " Z";
    }
    function gkRectD(w, h) {
        return "M0,0 L" + gkNum(w) + ",0 L" + gkNum(w) + "," + gkNum(h) + " L0," + gkNum(h) + " Z";
    }
    function gkPolygonFittedD(w, h, count, startAngle, innerRatio) {
        const total = innerRatio ? count * 2 : count;
        const step = (Math.PI * 2) / total;
        const pts = [];
        for (let i = 0; i < total; i++) {
            const angle = startAngle + i * step;
            const k = innerRatio && i % 2 ? innerRatio : 1;
            pts.push({ x: k * Math.cos(angle), y: k * Math.sin(angle) });
        }
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        pts.forEach(function (p) {
            if (p.x < minX) minX = p.x;
            if (p.y < minY) minY = p.y;
            if (p.x > maxX) maxX = p.x;
            if (p.y > maxY) maxY = p.y;
        });
        const bw = maxX - minX || 1;
        const bh = maxY - minY || 1;
        return pts.map(function (p, i) {
            return (i ? "L" : "M") + gkNum(((p.x - minX) / bw) * w) + "," + gkNum(((p.y - minY) / bh) * h);
        }).join(" ") + " Z";
    }
    /** Builder replicas of designs-shapes.js SHAPE_DEFS[kind].build (parity is tested against addShapeItem). */
    const GK_BUILDERS = {
        rect: gkRectD,
        ellipse: gkEllipseD,
        circle: gkEllipseD,
        pentagon: function (w, h) { return gkPolygonFittedD(w, h, 5, -Math.PI / 2, 0); },
        star: function (w, h) { return gkPolygonFittedD(w, h, 5, -Math.PI / 2, 0.382); },
        triangle: function (w, h) { return gkPolygonFittedD(w, h, 3, -Math.PI / 2, 0); },
    };
    const GK_VERTEX_COUNT = { pentagon: 5, star: 10, triangle: 3 };

    function gkResult(kind, reason, source, extra) {
        return Object.assign({ kind: kind, reason: reason, source: source }, extra || {});
    }
    function gkFiniteNum(s) {
        if (s == null) return NaN;
        const t = String(s).trim();
        return GK_NUM_RE.test(t) ? parseFloat(t) : NaN;
    }
    function gkParseViewBox(s) {
        const v = String(s || "").trim().split(/[\s,]+/).map(Number);
        return v.length === 4 && v.every(Number.isFinite) && v[2] > 0 && v[3] > 0 ? { x: v[0], y: v[1], width: v[2], height: v[3] } : null;
    }
    /** Same mapping as exportParMapping / the browser: user (viewBox) units -> box-local px. */
    function gkViewMapping(box, vb) {
        const W = Number(box.width);
        const H = Number(box.height);
        // e7d2s2-fix: every input number must be finite (x/y/rotation: null/undefined = 0).
        if (!gkFinite(box.width) || !gkFinite(box.height) || !(W > 0) || !(H > 0)) return null;
        if ([box.x, box.y, box.rotation].some(function (v) { return v != null && !gkFinite(v); })) return null;
        if (![vb.x, vb.y, vb.width, vb.height].every(Number.isFinite) || !(vb.width > 0) || !(vb.height > 0)) return null;
        const par = String(box.preserveAspectRatio || (box.convertedFromText || box.shapeKind ? "none" : "xMidYMid meet")).trim();
        const tokens = par.split(/\s+/).filter(function (t) { return t && t.toLowerCase() !== "defer"; });
        const align = (tokens[0] || "xMidYMid").toLowerCase();
        let sx = W / vb.width, sy = H / vb.height, ox = 0, oy = 0;
        if (align !== "none" && Math.abs(sx / sy - 1) >= 1e-9) {
            const slice = (tokens[1] || "meet").toLowerCase() === "slice";
            const s = slice ? Math.max(sx, sy) : Math.min(sx, sy);
            const fx = align.indexOf("xmin") === 0 ? 0 : align.indexOf("xmax") === 0 ? 1 : 0.5;
            const fy = /ymin$/.test(align) ? 0 : /ymax$/.test(align) ? 1 : 0.5;
            ox = (W - vb.width * s) * fx;
            oy = (H - vb.height * s) * fy;
            sx = sy = s;
        }
        const X = Number(box.x) || 0, Y = Number(box.y) || 0;
        const rot = Number(box.rotation) || 0;
        const rad = (rot * Math.PI) / 180;
        const c = Math.cos(rad), sn = Math.sin(rad);
        const fxs = box.flipX ? -1 : 1, fys = box.flipY ? -1 : 1;
        return {
            sx: sx, sy: sy, W: W, H: H, rotation: rot, flipX: !!box.flipX, flipY: !!box.flipY,
            /** user point -> canvas px: viewBox map, then mirror, then rotation about the box centre. */
            toCanvas: function (ux, uy) {
                const qx = (ox + (ux - vb.x) * sx - W / 2) * fxs;
                const qy = (oy + (uy - vb.y) * sy - H / 2) * fys;
                return [X + W / 2 + qx * c - qy * sn, Y + H / 2 + qx * sn + qy * c];
            },
        };
    }
    function gkSameRadius(rx, ry) {
        return Math.abs(rx - ry) <= Math.max(GEOMETRY_KIND_ABS_TOL, GEOMETRY_KIND_REL_TOL * Math.max(Math.abs(rx), Math.abs(ry)));
    }
    function gkEllipseResult(m, ucx, ucy, urx, ury, reason, source, extra) {
        const rx = urx * m.sx, ry = ury * m.sy;
        const p = m.toCanvas(ucx, ucy);
        if (gkSameRadius(rx, ry)) {
            return gkResult("circle", reason, source, Object.assign({ family: "ellipse", params: { cx: p[0], cy: p[1], r: (rx + ry) / 2 } }, extra));
        }
        return gkResult("ellipse", reason, source, Object.assign({ family: "ellipse", params: { cx: p[0], cy: p[1], rx: rx, ry: ry, rotation: m.rotation } }, extra));
    }
    function gkPointsParams(m, pts) {
        return { points: pts.map(function (p) { return m.toCanvas(p[0], p[1]); }), rotation: m.rotation, flipX: m.flipX, flipY: m.flipY };
    }
    /** Detached parse of the box's original markup; null on parse error. */
    function gkParse(markup) {
        if (typeof markup !== "string" || !markup.trim() || typeof DOMParser === "undefined") return null;
        const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
        const root = doc && doc.documentElement;
        if (!root || root.localName !== "svg" || doc.getElementsByTagName("parsererror").length) return null;
        return root;
    }
    // e7d2s2-fix: style analysis. Attributes, inline style AND <style> CSS rules on the element chain
    // (root svg, every ancestor, the element). DOMParser documents have no reliable computed style, so
    // rules are parsed here; anything that could touch transform / clip / mask / filter / geometry, or
    // that cannot be decided (at-rules, pseudo selectors, !important, var(), unparseable CSS) -> path.
    const GK_GEOMETRY_PROPS = { d: 1, x: 1, y: 1, width: 1, height: 1, r: 1, rx: 1, ry: 1, cx: 1, cy: 1 };
    const GK_SAFE_AT_RULES = { charset: 1, "font-face": 1 };
    /** "transform" | "effect" | "geometry" | "uncertain" | null for one CSS property name. */
    function gkPropClass(name) {
        const p = String(name).toLowerCase().replace(/^-(webkit|moz|ms|o)-/, "");
        if (p.indexOf("--") === 0) return null; // custom property: inert unless used via var()
        if (p === "transform" || p.indexOf("transform-") === 0 || p === "translate" || p === "rotate" || p === "scale" || p.indexOf("offset") === 0 || p === "zoom") return "transform";
        // clip-rule only sets the fill rule of shapes inside a <clipPath> (CorelDRAW puts it on every root): inert here
        if (p === "clip-rule") return null;
        if (p === "clip" || p.indexOf("clip-") === 0 || p === "mask" || p.indexOf("mask-") === 0 || p === "filter" || p === "backdrop-filter") return "effect";
        if (GK_GEOMETRY_PROPS[p]) return "geometry";
        if (p === "all" || p === "animation" || p.indexOf("animation-") === 0 || p === "transition" || p.indexOf("transition-") === 0 || p === "display" || p === "contain") return "uncertain";
        return null;
    }
    /** Split on sep at nesting depth 0, outside quotes. */
    function gkSplitTop(text, sep) {
        const out = [];
        let depth = 0, q = "", cur = "";
        for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (q) {
                if (ch === "\\") { cur += ch + (text[i + 1] || ""); i++; continue; }
                if (ch === q) q = "";
            } else if (ch === '"' || ch === "'") q = ch;
            else if (ch === "(" || ch === "[") depth++;
            else if (ch === ")" || ch === "]") depth--;
            else if (ch === sep && depth === 0) { out.push(cur); cur = ""; continue; }
            cur += ch;
        }
        out.push(cur);
        return depth === 0 && !q ? out : null;
    }
    /** Declaration block -> worst issue class ("transform"|"effect"|"geometry"|"uncertain"|null) or "unparseable". */
    function gkDeclIssue(text) {
        const parts = gkSplitTop(String(text), ";");
        if (!parts) return "unparseable";
        const rank = { transform: 4, effect: 4, geometry: 4, uncertain: 2 };
        let worst = null;
        const bump = (c) => { if (c && (!worst || rank[c] > rank[worst])) worst = c; };
        for (const raw of parts) {
            const part = raw.trim();
            if (!part) continue;
            const i = part.indexOf(":");
            if (i <= 0) return "unparseable";
            const prop = part.slice(0, i).trim();
            const value = part.slice(i + 1).trim();
            if (!/^-{0,2}[A-Za-z_][\w-]*$/.test(prop) || /[{}]/.test(value)) return "unparseable";
            bump(gkPropClass(prop));
            if (/!\s*important/i.test(value) || /\bvar\s*\(/i.test(value) || /\b(attr|env)\s*\(/i.test(value)) bump("uncertain");
        }
        return worst;
    }
    /** Parse a stylesheet: { ok, rules: [{ selector, issue }], atRules: [name] }. */
    function gkParseCss(text) {
        let css = String(text).replace(/<!--|-->/g, " ");
        if (/\/\*/.test(css)) {
            const stripped = css.replace(/\/\*[\s\S]*?\*\//g, " ");
            if (/\/\*/.test(stripped)) return { ok: false };
            css = stripped;
        }
        const rules = [], atRules = [];
        let i = 0;
        const n = css.length;
        const block = (start) => { // index after the matching "}" of the "{" at start, or -1
            let depth = 0, q = "";
            for (let k = start; k < n; k++) {
                const ch = css[k];
                if (q) { if (ch === "\\") k++; else if (ch === q) q = ""; continue; }
                if (ch === '"' || ch === "'") q = ch;
                else if (ch === "{") depth++;
                else if (ch === "}") { depth--; if (depth === 0) return k + 1; if (depth < 0) return -1; }
            }
            return -1;
        };
        while (i < n) {
            while (i < n && /\s/.test(css[i])) i++;
            if (i >= n) break;
            if (css[i] === "@") {
                const m = /^@(-?[A-Za-z][\w-]*)/.exec(css.slice(i));
                if (!m) return { ok: false };
                const semi = css.indexOf(";", i), brace = css.indexOf("{", i);
                atRules.push(m[1].toLowerCase());
                if (brace >= 0 && (semi < 0 || brace < semi)) {
                    const end = block(brace);
                    if (end < 0) return { ok: false };
                    i = end;
                } else {
                    if (semi < 0) return { ok: false };
                    i = semi + 1;
                }
                continue;
            }
            const brace = css.indexOf("{", i);
            if (brace < 0) return { ok: false };
            const end = block(brace);
            if (end < 0) return { ok: false };
            const selector = css.slice(i, brace).trim();
            const body = css.slice(brace + 1, end - 1);
            if (!selector || /[{}]/.test(body)) return { ok: false }; // empty selector / nested CSS
            rules.push({ selector: selector, issue: gkDeclIssue(body) });
            i = end;
        }
        return { ok: true, rules: rules, atRules: atRules };
    }
    function gkAllByTag(root, tag) {
        return Array.from(root.getElementsByTagNameNS("*", tag)).concat(root.localName === tag ? [root] : []);
    }
    /**
     * First style problem on the element chain, or null. Returns { what, cls } with what in
     * attr | inline | css | css-at-rule | css-unparseable | css-external and cls in
     * transform | effect | geometry | uncertain.
     */
    function gkStyleProblem(root, chain) {
        for (const el of chain) {
            if (el.hasAttribute("transform")) return { what: "attr", cls: "transform" };
            if (["clip-path", "mask", "filter"].some(function (a) { return el.hasAttribute(a); })) return { what: "attr", cls: "effect" };
            if (el.hasAttribute("style")) {
                const iss = gkDeclIssue(el.getAttribute("style"));
                if (iss === "unparseable") return { what: "inline", cls: "uncertain" };
                if (iss) return { what: "inline", cls: iss };
            }
        }
        if (gkAllByTag(root, "link").length) return { what: "css-external", cls: "uncertain" };
        const doc = root.ownerDocument;
        if (doc && Array.from(doc.childNodes).some(function (nd) { return nd.nodeType === 7 && /stylesheet/i.test(nd.nodeName); })) {
            return { what: "css-external", cls: "uncertain" };
        }
        for (const st of gkAllByTag(root, "style")) {
            const sheet = gkParseCss(st.textContent || "");
            if (!sheet.ok) return { what: "css-unparseable", cls: "uncertain" };
            for (const at of sheet.atRules) if (!GK_SAFE_AT_RULES[at]) return { what: "css-at-rule", cls: "uncertain" };
            for (const rule of sheet.rules) {
                if (!rule.issue) continue; // only fill/stroke/... : cannot change geometry
                if (rule.issue === "unparseable") return { what: "css-unparseable", cls: "uncertain" };
                const sels = gkSplitTop(rule.selector, ",");
                if (!sels) return { what: "css-unparseable", cls: "uncertain" };
                for (const raw of sels) {
                    const sel = raw.trim();
                    // pseudo-classes/elements, namespaces, escapes: state- or parser-dependent -> could match
                    let hit = !sel || /[:|\\]/.test(sel);
                    if (!hit) {
                        try {
                            hit = chain.some(function (el) { return el.matches(sel); });
                        } catch (e) {
                            hit = true;
                        }
                    }
                    if (hit) return { what: "css", cls: rule.issue };
                }
            }
        }
        return null;
    }
    function gkStyleReason(prefix, pr) {
        if (pr.what === "attr" || pr.what === "inline") {
            if (pr.cls === "transform") return prefix + "-transform";
            if (pr.cls === "effect") return prefix + "-clip-mask-filter";
            return prefix + "-style-" + pr.cls;
        }
        if (pr.what === "css") return prefix + "-css-" + (pr.cls === "effect" ? "clip-mask-filter" : pr.cls);
        return prefix + "-" + pr.what;
    }
    function gkFinite(v) {
        return typeof v === "number" ? Number.isFinite(v) : v != null && v !== "" && typeof v !== "object" && typeof v !== "boolean" && Number.isFinite(Number(v));
    }
    /** Every number inside params (recursively) must be finite. */
    function gkParamsFinite(v) {
        if (typeof v === "number") return Number.isFinite(v);
        if (Array.isArray(v)) return v.every(gkParamsFinite);
        if (v && typeof v === "object") return Object.keys(v).every(function (k) { return gkParamsFinite(v[k]); });
        return true;
    }
    /** All rendered graphic elements of the svg root (outside defs/clipPath/...). */
    function gkGraphics(root) {
        const out = [];
        (function walk(el) {
            Array.from(el.children).forEach(function (ch) {
                const t = ch.localName;
                if (GK_NON_RENDERED[t]) return;
                if (t === "g") return walk(ch);
                out.push(ch);
                if (GK_GRAPHIC_TAGS[t] && t !== "svg" && t !== "switch" && t !== "a") return;
                walk(ch);
            });
        })(root);
        return out;
    }

    function gkCreatedShape(box, root) {
        const sk = String(box.shapeKind);
        if (!GK_SHAPE_KINDS[sk]) return gkResult("path", "shape-kind-unknown", "shape");
        // e7d2s2-fix: effects/transform/CSS anywhere in the shape markup (root, any g, the path) -> path.
        const sp = gkStyleProblem(root, [root].concat(Array.from(root.getElementsByTagNameNS("*", "*"))));
        if (sp) return gkResult("path", gkStyleReason("shape", sp), "shape");
        const kids = Array.from(root.children);
        if (kids.length !== 1 || kids[0].localName !== "path") return gkResult("path", "shape-not-single-path", "shape");
        const path = kids[0];
        const vb = gkParseViewBox(root.getAttribute("viewBox"));
        if (!vb || vb.x !== 0 || vb.y !== 0) return gkResult("path", "shape-viewbox", "shape");
        const bvb = box.viewBox;
        if (bvb && (Number(bvb.x) !== vb.x || Number(bvb.y) !== vb.y || Number(bvb.width) !== vb.width || Number(bvb.height) !== vb.height)) {
            return gkResult("path", "shape-viewbox-mismatch", "shape");
        }
        const par = String(box.preserveAspectRatio || "none").trim().toLowerCase();
        if (par !== "none") return gkResult("path", "shape-par-not-none", "shape");
        const d = path.getAttribute("d");
        if (d !== GK_BUILDERS[sk](vb.width, vb.height)) return gkResult("path", "shape-d-not-builder", "shape");
        const m = gkViewMapping(box, vb);
        if (!m) return gkResult("path", "shape-size", "shape");
        const extra = { shapeKind: sk };
        if (sk === "ellipse" || sk === "circle") {
            // builder d is "M0,ry Arx,ry 0 0,1 right,ry ...": centre (right/2, ry), radii (rx, ry) in viewBox units.
            const urx = gkNum(vb.width / 2), ury = gkNum(vb.height / 2);
            return gkEllipseResult(m, gkNum(vb.width) / 2, ury, urx, ury, "shape-ellipse-real-radii", "shape", extra);
        }
        if (sk === "rect") {
            const w = gkNum(vb.width) * m.sx, h = gkNum(vb.height) * m.sy;
            const p = m.toCanvas(gkNum(vb.width) / 2, gkNum(vb.height) / 2);
            return gkResult("rect", "shape-rect", "shape", Object.assign({ family: "rect", params: { cx: p[0], cy: p[1], width: w, height: h, rotation: m.rotation, isSquare: gkSameRadius(w, h) } }, extra));
        }
        const pts = d.replace(/ Z$/, "").split(" ").map(function (tok) {
            const xy = tok.slice(1).split(",");
            return [Number(xy[0]), Number(xy[1])];
        });
        if (pts.length !== GK_VERTEX_COUNT[sk]) return gkResult("path", "shape-vertex-count", "shape");
        return gkResult(sk, "shape-family", "shape", Object.assign({ family: "polygon", params: gkPointsParams(m, pts) }, extra));
    }

    function gkImported(box, root) {
        const vb = gkParseViewBox(root.getAttribute("viewBox"));
        if (!vb) return gkResult("path", "import-no-viewbox", "import");
        const bvb = box.viewBox;
        if (bvb && (Math.abs(Number(bvb.x) - vb.x) > 1e-9 || Math.abs(Number(bvb.y) - vb.y) > 1e-9 || Math.abs(Number(bvb.width) - vb.width) > 1e-9 || Math.abs(Number(bvb.height) - vb.height) > 1e-9)) {
            return gkResult("path", "import-viewbox-mismatch", "import");
        }
        const gs = gkGraphics(root);
        if (gs.length !== 1) return gkResult("path", gs.length ? "import-multiple-elements" : "import-no-element", "import");
        const el = gs[0];
        const tag = el.localName;
        if (tag === "path") return gkResult("path", "origin-path", "import"); // weld / outline / curves / imported path
        if (tag !== "rect" && tag !== "circle" && tag !== "ellipse" && tag !== "polygon") return gkResult("path", "import-tag-" + tag, "import");
        // e7d2s2-fix: attributes, inline style and <style> rules on root, every ancestor and the element.
        const chain = [];
        for (let a = el; a; a = a.parentElement) chain.unshift(a);
        if (chain[0] !== root) return gkResult("path", "import-structure", "import");
        const sp = gkStyleProblem(root, chain);
        if (sp) return gkResult("path", gkStyleReason("import", sp), "import", { sourceTag: tag });
        const m = gkViewMapping(box, vb);
        if (!m) return gkResult("path", "import-size", "import");
        const attr = function (n, dflt) {
            return el.hasAttribute(n) ? gkFiniteNum(el.getAttribute(n)) : dflt;
        };
        const extra = { sourceTag: tag };
        if (tag === "rect") {
            const x = attr("x", 0), y = attr("y", 0), w = attr("width", NaN), h = attr("height", NaN);
            if (![x, y, w, h].every(Number.isFinite) || !(w > 0) || !(h > 0)) return gkResult("path", "import-rect-attrs", "import", extra);
            const rx = attr("rx", 0), ry = attr("ry", 0);
            if (!Number.isFinite(rx) || !Number.isFinite(ry) || rx > 0 || ry > 0) return gkResult("path", "import-rect-rounded", "import", extra);
            const p = m.toCanvas(x + w / 2, y + h / 2);
            const W = w * m.sx, H = h * m.sy;
            return gkResult("rect", "import-rect", "import", Object.assign({ family: "rect", params: { cx: p[0], cy: p[1], width: W, height: H, rotation: m.rotation, isSquare: gkSameRadius(W, H) } }, extra));
        }
        if (tag === "circle" || tag === "ellipse") {
            const cx = attr("cx", 0), cy = attr("cy", 0);
            const rx = tag === "circle" ? attr("r", NaN) : attr("rx", NaN);
            const ry = tag === "circle" ? rx : attr("ry", NaN);
            if (![cx, cy, rx, ry].every(Number.isFinite) || !(rx > 0) || !(ry > 0)) return gkResult("path", "import-" + tag + "-attrs", "import", extra);
            return gkEllipseResult(m, cx, cy, rx, ry, "import-" + tag + "-real-radii", "import", extra);
        }
        const raw = String(el.getAttribute("points") || "").trim();
        const nums = raw ? raw.split(/[\s,]+/).map(gkFiniteNum) : [];
        if (nums.length < 6 || nums.length % 2 || !nums.every(Number.isFinite)) return gkResult("path", "import-polygon-points", "import", extra);
        const pts = [];
        for (let i = 0; i < nums.length; i += 2) pts.push([nums[i], nums[i + 1]]);
        return gkResult("polygon", "import-polygon", "import", Object.assign({ family: "polygon", params: gkPointsParams(m, pts) }, extra));
    }

    /** e7d2s2-fix: explicit reason for unusable box numbers, or null. */
    function gkBoxNumbersProblem(box) {
        if (!gkFinite(box.width) || !gkFinite(box.height)) return "non-finite-box";
        if (!(Number(box.width) > 0) || !(Number(box.height) > 0)) return "box-size-not-positive";
        if ([box.x, box.y, box.rotation].some(function (v) { return v != null && !gkFinite(v); })) return "non-finite-box";
        const vb = box.viewBox;
        if (vb != null) {
            if (typeof vb !== "object" || ![vb.x, vb.y, vb.width, vb.height].every(gkFinite)) return "non-finite-viewbox";
            if (!(Number(vb.width) > 0) || !(Number(vb.height) > 0)) return "viewbox-not-positive";
        }
        return null;
    }

    // e7d2s2-fix (anim-guard): SMIL can change geometry/transform/visibility over time, from inside the
    // element, from an ancestor, or from anywhere via href/xlink:href. Conservative: ANY SMIL element
    // anywhere in the box markup (namespace-insensitive local-name match) -> path.
    const GK_SMIL_TAGS = { animate: 1, animatetransform: 1, animatemotion: 1, set: 1, animatecolor: 1, discard: 1, mpath: 1 };
    function gkHasSmil(root) {
        if (GK_SMIL_TAGS[String(root.localName).toLowerCase()]) return true;
        return Array.from(root.getElementsByTagNameNS("*", "*")).some(function (el) {
            return GK_SMIL_TAGS[String(el.localName).toLowerCase()] === 1;
        });
    }

    function geometryKind(box) {
        if (!box || typeof box !== "object") return gkResult("path", "no-box", "none");
        if (box.kind !== "svg") return gkResult("path", "not-svg-box", "none");
        if (box.convertedFromText) return gkResult("path", "converted-from-text", "none");
        const nb = gkBoxNumbersProblem(box);
        if (nb) return gkResult("path", nb, "none");
        const root = gkParse(box.svgMarkupOriginal);
        if (!root) return gkResult("path", "no-valid-origin", "none");
        if (gkHasSmil(root)) return gkResult("path", "smil-animation", box.shapeKind ? "shape" : "import");
        const r = box.shapeKind ? gkCreatedShape(box, root) : gkImported(box, root);
        // e7d2s2-fix: never hand out NaN / Infinity geometry.
        if (r.params && !gkParamsFinite(r.params)) return gkResult("path", "non-finite-param", r.source);
        return r;
    }

    // ---- e7d2s3c1: Corel-compatible compound path serialization ----
    /**
     * formatCorelCompoundPath(d) -> { d, changed, reason, subpaths }
     * CorelDRAW writes a compound path as  M x,y ... z m dx,dy ... z m dx,dy ... z : the first subpath starts with an
     * absolute M, every following one with a relative m measured from the current point, which after z is the start
     * of the subpath just closed. This only rewrites the moveto tokens of subpaths 2..n (absolute M -> relative m);
     * every other byte of d is kept, the subpath order / direction / geometry are unchanged (pure serialization).
     * A SVG command tokenizer (not a regex replace) walks the whole path; the current point is tracked EXACTLY with
     * scaled integers built from the written decimal strings (= the final rounded output values), so there is no
     * float drift and no re-transform. Eligible: >= 2 subpaths, every subpath closed by z, commands M/L/H/V/C/S/Q/T/Z
     * (either case), plain decimal numbers. Anything else -> the input d unchanged with a reason. Idempotent: an
     * already relative m is kept. Pure; never throws (errors -> unchanged d, reason "formatter-error").
     */
    const CCP_ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, Z: 0 };
    const CCP_NUM_RE = /[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/y;
    function ccpTokenize(d) {
        const toks = [];
        let i = 0;
        const n = d.length;
        while (i < n) {
            const ch = d[i];
            if (ch === " " || ch === "," || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\f") {
                i++;
                continue;
            }
            if (/[A-Za-z]/.test(ch)) {
                toks.push({ t: "c", v: ch, s: i, e: i + 1 });
                i++;
                continue;
            }
            CCP_NUM_RE.lastIndex = i;
            const m = CCP_NUM_RE.exec(d);
            if (!m || !m[0]) return { error: "unparsable-char" };
            toks.push({ t: "n", v: m[0], s: i, e: i + m[0].length });
            i += m[0].length;
        }
        return { toks: toks };
    }
    function ccpFracDigits(s) {
        const k = s.indexOf(".");
        return k < 0 ? 0 : s.length - k - 1;
    }
    function ccpToInt(s, D) {
        let neg = false;
        if (s[0] === "+" || s[0] === "-") {
            neg = s[0] === "-";
            s = s.slice(1);
        }
        const k = s.indexOf(".");
        let ip = k < 0 ? s : s.slice(0, k);
        let fp = k < 0 ? "" : s.slice(k + 1);
        fp = (fp + "0".repeat(D)).slice(0, D);
        const v = BigInt((ip || "0") + fp || "0");
        return neg ? -v : v;
    }
    function ccpFormat(v, D) {
        const neg = v < 0n;
        let s = (neg ? -v : v).toString();
        if (D > 0) {
            s = s.padStart(D + 1, "0");
            let ip = s.slice(0, s.length - D);
            let fp = s.slice(s.length - D).replace(/0+$/, "");
            s = fp ? ip + "." + fp : ip;
        }
        return neg && s !== "0" ? "-" + s : s; // -0 is written as 0
    }
    function formatCorelCompoundPath(d) {
        const keep = function (reason, subpaths) {
            return { d: d, changed: false, reason: reason, subpaths: subpaths || 0 };
        };
        try {
            if (typeof d !== "string" || !d) return keep("empty");
            // fast path: a single moveto can never be a compound path
            const mm = d.match(/[Mm]/g);
            if (!mm || mm.length < 2) return keep("single-subpath", mm ? 1 : 0);
            if (/[Aa]/.test(d)) return keep("unsupported-command-A");
            const tk = ccpTokenize(d);
            if (tk.error) return keep(tk.error);
            const toks = tk.toks;
            let D = 0;
            for (let i = 0; i < toks.length; i++) {
                if (toks[i].t !== "n") continue;
                if (/[eE]/.test(toks[i].v)) return keep("exponent-number");
                D = Math.max(D, ccpFracDigits(toks[i].v));
            }
            if (D > 20) return keep("precision-too-high");
            // walk the commands
            let k = 0;
            let cx = 0n, cy = 0n, sx = 0n, sy = 0n;
            let subpaths = 0;
            let open = false; // current subpath has an unclosed start
            let afterZ = false; // last command was z (current point = subpath start)
            let started = false;
            const edits = []; // { s, e, text } replacements of later absolute movetos
            const num = function () {
                const t = toks[k];
                if (!t || t.t !== "n") return null;
                k++;
                return t;
            };
            while (k < toks.length) {
                const t = toks[k];
                if (t.t !== "c") return keep("number-without-command");
                const C = t.v.toUpperCase();
                const rel = t.v !== C;
                if (!(C in CCP_ARGS)) return keep("unsupported-command-" + t.v);
                k++;
                if (!started && C !== "M") return keep("no-initial-moveto");
                if (C === "Z") {
                    if (!open) return keep("ambiguous-close");
                    cx = sx;
                    cy = sy;
                    open = false;
                    afterZ = true;
                    continue;
                }
                if (C === "M") {
                    if (started && open) return keep("open-subpath", subpaths);
                    const ax = num(), ay = num();
                    if (!ax || !ay) return keep("incomplete-moveto");
                    if (toks[k] && toks[k].t === "n") return keep("moveto-implicit-lineto");
                    const x = ccpToInt(ax.v, D), y = ccpToInt(ay.v, D);
                    const nx = rel ? cx + x : x, ny = rel ? cy + y : y;
                    if (started && !rel) {
                        edits.push({ s: t.s, e: ay.e, text: "m" + ccpFormat(nx - cx, D) + "," + ccpFormat(ny - cy, D) });
                    }
                    cx = sx = nx;
                    cy = sy = ny;
                    started = true;
                    open = true;
                    afterZ = false;
                    subpaths++;
                    continue;
                }
                if (afterZ || !open) return keep("draw-after-close");
                // one or more argument groups
                const n = CCP_ARGS[C];
                let groups = 0;
                while (toks[k] && toks[k].t === "n") {
                    const a = [];
                    for (let q = 0; q < n; q++) {
                        const v = num();
                        if (!v) return keep("incomplete-segment-" + t.v);
                        a.push(ccpToInt(v.v, D));
                    }
                    groups++;
                    if (C === "H") cx = rel ? cx + a[0] : a[0];
                    else if (C === "V") cy = rel ? cy + a[0] : a[0];
                    else {
                        const ex = a[n - 2], ey = a[n - 1];
                        const nx = rel ? cx + ex : ex, ny = rel ? cy + ey : ey;
                        cx = nx;
                        cy = ny;
                    }
                }
                if (!groups) return keep("missing-arguments-" + t.v);
            }
            if (open) return keep("open-subpath", subpaths);
            if (subpaths < 2) return keep("single-subpath", subpaths);
            if (!edits.length) return keep("already-corel", subpaths);
            let out = "";
            let at = 0;
            edits.forEach(function (e) {
                out += d.slice(at, e.s) + e.text;
                at = e.e;
            });
            out += d.slice(at);
            return { d: out, changed: true, reason: "formatted", subpaths: subpaths, movetos: edits.length };
        } catch (e) {
            return keep("formatter-error");
        }
    }


    // ---- e7d2s3c2b: degenerate subpath cleanup ----
    /**
     * sanitizeDegenerateSubpaths(d) -> { d, changed, reason, subpaths, removedSubpaths, removed[], kept[], warnings[] }
     * (alias: sanitizeCorelCutPath)
     * Removes ONLY subpaths that are provably without geometry: a moveto (M/m) immediately followed by close (z),
     * with no drawing command at all (no lineto/curve, no implicit lineto pair after the moveto). Such a subpath is a
     * single point: no segment to cut, no area, nothing visible. SVGProcessing (unchanged) splits d at every z and
     * fails on it (Get_Points IndexError).
     * Kept unchanged (never candidates, reported in kept/warnings): open subpaths, real-length lines, closed curves,
     * self-intersecting loops, zero-area or zero-length subpaths that still have drawing commands.
     * Ambiguous / invalid input (arc, unknown command, exponent, malformed, draw after z) -> d returned unchanged with
     * the reason (export logs it as a fallback); the original is never partially rewritten.
     * Coordinates: the c1 tokenizer and exact scaled-integer arithmetic (ccpTokenize/ccpToInt/ccpFormat) compute the
     * absolute start of every subpath and the current point after z (= start of the closed subpath). Kept subpaths
     * are copied byte for byte; only the moveto of a kept RELATIVE subpath whose reference point changed is rewritten
     * (same absolute start, delta from the new current point; a relative m that becomes the first subpath is written
     * as absolute M). No float arithmetic -> no cumulative drift. The result is re-analysed (self-check: same kept
     * starts, same drawing-command counts, no empty subpath left); any mismatch -> original d, reason
     * "self-check-failed". Pure, idempotent, never throws.
     */
    const SDS_ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, Z: 0 };
    function sdsAnalyze(d) {
        const tk = ccpTokenize(d);
        if (tk.error) return { error: tk.error };
        const toks = tk.toks;
        let D = 0;
        for (let i = 0; i < toks.length; i++) {
            if (toks[i].t !== "n") continue;
            if (/[eE]/.test(toks[i].v)) return { error: "exponent-number" };
            D = Math.max(D, ccpFracDigits(toks[i].v));
        }
        if (D > 20) return { error: "precision-too-high" };
        const subs = [];
        let cur = null;
        let cx = 0n, cy = 0n;
        let k = 0;
        const num = function () {
            const t = toks[k];
            if (!t || t.t !== "n") return null;
            k++;
            return t;
        };
        while (k < toks.length) {
            const t = toks[k];
            if (t.t !== "c") return { error: "number-without-command" };
            const C = t.v.toUpperCase();
            const rel = t.v !== C;
            if (!(C in SDS_ARGS)) return { error: "unsupported-command-" + t.v };
            k++;
            if (!cur && C !== "M") return { error: "no-initial-moveto" };
            if (C === "M") {
                const ax = num(), ay = num();
                if (!ax || !ay) return { error: "incomplete-moveto" };
                const x = ccpToInt(ax.v, D), y = ccpToInt(ay.v, D);
                cx = rel ? cx + x : x;
                cy = rel ? cy + y : y;
                cur = { s: t.s, mEnd: ay.e, rel: rel, implicit: false, x: cx, y: cy, draws: 0, closed: false, pts: [[cx, cy]] };
                subs.push(cur);
                while (toks[k] && toks[k].t === "n") {
                    const px = num(), py = num();
                    if (!px || !py) return { error: "incomplete-segment-" + t.v };
                    cx = rel ? cx + ccpToInt(px.v, D) : ccpToInt(px.v, D);
                    cy = rel ? cy + ccpToInt(py.v, D) : ccpToInt(py.v, D);
                    cur.implicit = true;
                    cur.draws++;
                    cur.pts.push([cx, cy]);
                }
                continue;
            }
            if (C === "Z") {
                if (cur.closed) return { error: "ambiguous-close" };
                cur.closed = true;
                cx = cur.x;
                cy = cur.y;
                continue;
            }
            if (cur.closed) return { error: "draw-after-close" };
            const n = SDS_ARGS[C];
            let groups = 0;
            while (toks[k] && toks[k].t === "n") {
                const a = [];
                for (let q = 0; q < n; q++) {
                    const v = num();
                    if (!v) return { error: "incomplete-segment-" + t.v };
                    a.push(ccpToInt(v.v, D));
                }
                groups++;
                if (C === "H") cx = rel ? cx + a[0] : a[0];
                else if (C === "V") cy = rel ? cy + a[0] : a[0];
                else {
                    const bx = cx, by = cy;
                    for (let q = 0; q < n - 2; q += 2) cur.pts.push([rel ? bx + a[q] : a[q], rel ? by + a[q + 1] : a[q + 1]]);
                    cx = rel ? bx + a[n - 2] : a[n - 2];
                    cy = rel ? by + a[n - 1] : a[n - 1];
                }
                cur.pts.push([cx, cy]);
            }
            if (!groups) return { error: "missing-arguments-" + t.v };
            cur.draws += groups;
        }
        subs.forEach(function (sp) { sp.endPt = sp.pts[sp.pts.length - 1]; });
        return { subs: subs, D: D };
    }
    function sdsIsEmpty(sp) {
        return sp.draws === 0 && sp.closed;
    }
    function sanitizeDegenerateSubpaths(d) {
        const keep = function (reason, extra) {
            return Object.assign({ d: d, changed: false, reason: reason, subpaths: 0, removedSubpaths: 0, removed: [], kept: [], warnings: [] }, extra || {});
        };
        try {
            if (typeof d !== "string" || !d) return keep("empty");
            const an = sdsAnalyze(d);
            if (an.error) return keep(an.error);
            const subs = an.subs, D = an.D;
            const pt = (x, y) => ccpFormat(x, D) + "," + ccpFormat(y, D);
            const kept = [], removed = [], warnings = [];
            subs.forEach(function (sp, i) {
                if (sdsIsEmpty(sp)) {
                    removed.push({ subpath: i, start: pt(sp.x, sp.y), reason: "moveto-close-without-drawing-command" });
                    return;
                }
                let why = null;
                if (sp.draws === 0) why = "moveto-only-open-subpath";
                else if (!sp.closed) why = "open-subpath";
                else {
                    const p0 = sp.pts[0];
                    if (sp.pts.every((p) => p[0] === p0[0] && p[1] === p0[1])) why = "zero-length-with-drawing-commands";
                    else {
                        const a = sp.pts.find((p) => p[0] !== p0[0] || p[1] !== p0[1]);
                        if (sp.pts.every((p) => (a[0] - p0[0]) * (p[1] - p0[1]) - (a[1] - p0[1]) * (p[0] - p0[0]) === 0n)) why = "zero-area-non-zero-length";
                    }
                }
                if (why) {
                    kept.push({ subpath: i, start: pt(sp.x, sp.y), reason: why });
                    warnings.push({ subpath: i, start: pt(sp.x, sp.y), reason: why + "-kept" });
                }
            });
            if (!removed.length) return keep("no-empty-subpath", { subpaths: subs.length, kept: kept, warnings: warnings });
            const live = subs.filter((sp) => !sdsIsEmpty(sp));
            if (!live.length) {
                return { d: "", changed: true, reason: "all-subpaths-empty", subpaths: subs.length, removedSubpaths: removed.length, removed: removed, kept: kept, warnings: warnings };
            }
            let out = "";
            let px = 0n, py = 0n; // current point before the subpath in the NEW sequence
            let prevOld = null;
            for (let i = 0; i < subs.length; i++) {
                const sp = subs[i];
                const end = i + 1 < subs.length ? subs[i + 1].s : d.length;
                const oldRef = prevOld ? (prevOld.closed ? [prevOld.x, prevOld.y] : prevOld.endPt) : [0n, 0n];
                prevOld = sp;
                if (sdsIsEmpty(sp)) continue;
                const first = !out;
                let text = d.slice(sp.s, end);
                if (first && sp.rel && i > 0) {
                    if (sp.implicit) return keep("moveto-implicit-lineto", { subpaths: subs.length, kept: kept, warnings: warnings });
                    text = "M" + pt(sp.x, sp.y) + d.slice(sp.mEnd, end);
                } else if (!first && sp.rel && (oldRef[0] !== px || oldRef[1] !== py)) {
                    text = "m" + pt(sp.x - px, sp.y - py) + d.slice(sp.mEnd, end);
                }
                out += text;
                px = sp.closed ? sp.x : sp.endPt[0];
                py = sp.closed ? sp.y : sp.endPt[1];
            }
            if (!/\s$/.test(d)) out = out.replace(/\s+$/, "");
            // self-check: same kept subpaths (absolute start, closed, drawing count, end point), nothing empty left
            const chk = sdsAnalyze(out);
            const bad = chk.error || chk.subs.length !== live.length || chk.subs.some(function (s, j) {
                const o = live[j];
                return sdsIsEmpty(s) || s.x !== o.x || s.y !== o.y || s.closed !== o.closed || s.draws !== o.draws || s.endPt[0] !== o.endPt[0] || s.endPt[1] !== o.endPt[1];
            });
            if (bad) return keep("self-check-failed", { subpaths: subs.length, kept: kept, warnings: warnings });
            return { d: out, changed: true, reason: "removed-empty-subpaths", subpaths: subs.length, removedSubpaths: removed.length, removed: removed, kept: kept, warnings: warnings };
        } catch (e) {
            return keep("sanitizer-error");
        }
    }
    const sanitizeCorelCutPath = sanitizeDegenerateSubpaths; // alias (earlier draft name)

    // e7d2s2: geometryKind is editor-independent (static); export output does not use it yet.
    window.DesignExport = { create, geometryKind, GEOMETRY_KIND_REL_TOL, formatCorelCompoundPath, sanitizeDegenerateSubpaths, sanitizeCorelCutPath }; // e7d2s3c1: + formatter; e7d2s3c2b: + degenerate subpath cleanup (+ alias)
})();
