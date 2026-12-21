/**
 * DesignVectorPath — moved verbatim from designs.js (designs-vector-path.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            dropPaperItem,
            ensurePaper,
            forEachGlyph,
            glyphRunToPathData,
            measureGlyphRunWidth,
            normalizeFillRuleName,
            normalizeHexColor,
            otPathToD,
            paperItemToAbsoluteD,
        } = editor;

        function boundsFromPathD(d) {
            const nums = String(d || "").match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi);
            if (!nums || nums.length < 2) {
                return null;
            }
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            let found = false;
            for (let i = 0; i + 1 < nums.length; i += 2) {
                const x = Number(nums[i]);
                const y = Number(nums[i + 1]);
                if (!Number.isFinite(x) || !Number.isFinite(y)) {
                    continue;
                }
                found = true;
                minX = Math.min(minX, x);
                minY = Math.min(minY, y);
                maxX = Math.max(maxX, x);
                maxY = Math.max(maxY, y);
            }
            if (!found || !(maxX > minX) || !(maxY > minY)) {
                return null;
            }
            return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
        }

        /**
         * Split compound path `d` into absolute subpaths.
         * Uses Paper.js CompoundPath so relative `m` keeps continuity with the
         * prior subpath end point (regex split on [Mm] breaks that and scatters parts).
         * Fallback: [d] unchanged when Paper is missing or parse fails.
         */
        function splitPathSubpaths(d) {
            const raw = String(d || "").replace(/,/g, " ").trim();
            if (!raw) {
                return [];
            }
            try {
                ensurePaper();
                const compound = new paper.CompoundPath(raw);
                try {
                    const children = compound.children;
                    if (children && children.length) {
                        const parts = [];
                        for (let i = 0; i < children.length; i++) {
                            const child = children[i];
                            const abs =
                                paperItemToAbsoluteD(child) ||
                                (child.pathData ? String(child.pathData) : "") ||
                                "";
                            const trimmed = String(abs).trim();
                            if (trimmed.length > 2 && /[MLHVCSQTAmlhvcsqta]/.test(trimmed)) {
                                parts.push(trimmed);
                            }
                        }
                        if (parts.length) {
                            return parts;
                        }
                    }
                } finally {
                    if (compound && typeof compound.remove === "function") {
                        compound.remove();
                    }
                }
            } catch (e) {
                // Paper unavailable or pathData rejected
            }
            return [raw];
        }

        function contourArea(b) {
            return b.width * b.height;
        }

        function isCompactMark(b) {
            const ar = b.width / Math.max(0.0001, b.height);
            return ar >= 0.38 && ar <= 2.6;
        }

        function subpathEndPoints(d) {
            const tokens = String(d || "").replace(/,/g, " ").trim().match(/[MmLlHhVvCcSsQqTtAaZz]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
            const pts = [];
            let i = 0;
            let x = 0;
            let y = 0;
            let cmd = "L";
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
                function take() {
                    return Number(tokens[i++]);
                }
                if (!(i < tokens.length) || !Number.isFinite(Number(tokens[i]))) {
                    break;
                }
                if (uc === "M" || uc === "L") {
                    let nx = take();
                    let ny = take();
                    if (rel) {
                        nx += x;
                        ny += y;
                    }
                    x = nx;
                    y = ny;
                    pts.push({ x: x, y: y });
                    if (uc === "M") {
                        cmd = rel ? "l" : "L";
                    }
                } else if (uc === "H") {
                    let nx = take();
                    if (rel) {
                        nx += x;
                    }
                    x = nx;
                    pts.push({ x: x, y: y });
                } else if (uc === "V") {
                    let ny = take();
                    if (rel) {
                        ny += y;
                    }
                    y = ny;
                    pts.push({ x: x, y: y });
                } else if (uc === "C") {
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
                    pts.push({ x: x, y: y });
                } else if (uc === "S" || uc === "Q") {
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
                    pts.push({ x: x, y: y });
                } else if (uc === "T") {
                    let nx = take();
                    let ny = take();
                    if (rel) {
                        nx += x;
                        ny += y;
                    }
                    x = nx;
                    y = ny;
                    pts.push({ x: x, y: y });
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
                    pts.push({ x: x, y: y });
                } else {
                    i++;
                }
            }
            return pts;
        }

        function subpathSignedArea(d) {
            const pts = subpathEndPoints(d);
            if (pts.length < 3) {
                return 0;
            }
            let area = 0;
            for (let i = 0; i < pts.length; i++) {
                const p = pts[i];
                const q = pts[(i + 1) % pts.length];
                area += p.x * q.y - q.x * p.y;
            }
            return area / 2;
        }

        function containsPoint(b, x, y, inset) {
            inset = Number(inset) || 0;
            return (
                x >= b.x + inset &&
                x <= b.x + b.width - inset &&
                y >= b.y + inset &&
                y <= b.y + b.height - inset
            );
        }

        function fullyInsideBounds(inner, outer, pad) {
            pad = Number(pad) || 0;
            return (
                inner.x >= outer.x - pad &&
                inner.y >= outer.y - pad &&
                inner.x + inner.width <= outer.x + outer.width + pad &&
                inner.y + inner.height <= outer.y + outer.height + pad
            );
        }

        function boundsOverlap(a, b, pad) {
            pad = Number(pad) || 0;
            return (
                a.x < b.x + b.width + pad &&
                a.x + a.width > b.x - pad &&
                a.y < b.y + b.height + pad &&
                a.y + a.height > b.y - pad
            );
        }



        function boundsFullyContain(outer, inner, epsilon) {
            const eps = Number(epsilon) || 0;
            return (
                inner.x >= outer.x - eps &&
                inner.y >= outer.y - eps &&
                inner.x + inner.width <= outer.x + outer.width + eps &&
                inner.y + inner.height <= outer.y + outer.height + eps
            );
        }

        function findPathInteriorPoint(path) {
            if (!path || !path.bounds) return null;
            const b = path.bounds;
            const center = new paper.Point(b.x + b.width / 2, b.y + b.height / 2);
            try { if (path.contains(center)) return center; } catch (e) {}
            const grid = [0.2, 0.35, 0.5, 0.65, 0.8];
            for (let yi = 0; yi < grid.length; yi++) {
                for (let xi = 0; xi < grid.length; xi++) {
                    const point = new paper.Point(b.x + b.width * grid[xi], b.y + b.height * grid[yi]);
                    try { if (path.contains(point)) return point; } catch (e) {}
                }
            }
            if (typeof path.getPointAt === "function" && Number(path.length) > 0) {
                const fractions = [0.11, 0.27, 0.43, 0.61, 0.79];
                for (let i = 0; i < fractions.length; i++) {
                    let edgePoint = null;
                    try { edgePoint = path.getPointAt(path.length * fractions[i]); } catch (e) { edgePoint = null; }
                    if (!edgePoint) continue;
                    const towardCenter = center.subtract(edgePoint);
                    const moves = [0.02, 0.05, 0.1, 0.2];
                    for (let j = 0; j < moves.length; j++) {
                        const candidate = edgePoint.add(towardCenter.multiply(moves[j]));
                        try { if (path.contains(candidate)) return candidate; } catch (e) {}
                    }
                }
            }
            return null;
        }

        function pathReallyContainsPath(parentPath, childPath) {
            if (!parentPath || !childPath || !parentPath.bounds || !childPath.bounds) return false;
            if (!boundsFullyContain(parentPath.bounds, childPath.bounds, 0.000001)) return false;
            try {
                if (typeof parentPath.getIntersections === "function") {
                    const intersections = parentPath.getIntersections(childPath);
                    if (intersections && intersections.length) return false;
                }
            } catch (e) { return false; }
            const probe = findPathInteriorPoint(childPath);
            if (!probe) return false;
            try { return parentPath.contains(probe); } catch (e) { return false; }
        }

        /**
         * سلسله‌مراتب ساب‌پث‌ها بر اساس bounds/containment.
         * بدون هیوریستیک body/dot — فقط parent و depth.
         */
        function buildSubpathHierarchy(d) {
            const subs = splitPathSubpaths(d);
            const items = [];
            subs.forEach(function (sd) {
                let path = null;
                try { path = new paper.Path(sd); } catch (e) { path = null; }
                if (!path || !path.segments || path.segments.length < 2) {
                    dropPaperItem(path);
                    return;
                }
                if (!path.closed) {
                    try { path.closePath(); } catch (e) {
                        dropPaperItem(path);
                        return;
                    }
                }
                const pb = path.bounds;
                if (!pb || !(pb.width > 0) || !(pb.height > 0)) {
                    dropPaperItem(path);
                    return;
                }
                const paperArea = Number(path.area);
                const signedArea = Number.isFinite(paperArea) ? paperArea : subpathSignedArea(sd);
                const absArea = Math.abs(signedArea);
                items.push({
                    d: sd,
                    bounds: { x: pb.x, y: pb.y, width: pb.width, height: pb.height },
                    signedArea: signedArea,
                    area: absArea > 1e-6 ? absArea : pb.width * pb.height,
                    parent: -1,
                    depth: 0,
                    _paperPath: path,
                });
            });
            if (!items.length) return [];
            items.sort(function (a, b) { return b.area - a.area; });
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                let best = -1;
                let bestArea = Infinity;
                for (let j = 0; j < i; j++) {
                    const candidate = items[j];
                    if (!(candidate.area > item.area)) continue;
                    if (!boundsFullyContain(candidate.bounds, item.bounds, 0.000001)) continue;
                    const inside = pathReallyContainsPath(candidate._paperPath, item._paperPath);
                    if (!inside) continue;
                    if (candidate.area < bestArea) {
                        bestArea = candidate.area;
                        best = j;
                    }
                }
                item.parent = best;
            }
            items.forEach(function (item) {
                let depth = 0;
                let p = item.parent;
                let guard = 0;
                while (p >= 0 && guard < items.length) {
                    depth++;
                    p = items[p].parent;
                    guard++;
                }
                item.depth = depth;
            });
            items.forEach(function (item) {
                if (item._paperPath) dropPaperItem(item._paperPath);
                delete item._paperPath;
            });
            return items;
        }


        /**
         * اجزای منطقی: حفره با outer می‌ماند.
         * evenodd: عمق زوج = پرشده (ریشهٔ جزء)، عمق فرد = حفرهٔ همان جزء؛
         * جزیره داخل حفره (عمق زوج تو در تو) جزء جدا می‌شود.
         * nonzero: هر ریشهٔ جدا + تمام نوادگانش یک جزء.
         */
        function buildLogicalComponents(items, fillRule) {
            const rule = normalizeFillRuleName(fillRule);
            if (!items || !items.length) {
                return [];
            }
            function rootIndexFor(i) {
                if (rule === "evenodd") {
                    let idx = i;
                    let guard = 0;
                    while (
                        items[idx].depth % 2 !== 0 &&
                        items[idx].parent >= 0 &&
                        guard < items.length
                    ) {
                        idx = items[idx].parent;
                        guard++;
                    }
                    return idx;
                }
                let idx = i;
                let guard = 0;
                while (items[idx].parent >= 0 && guard < items.length) {
                    idx = items[idx].parent;
                    guard++;
                }
                return idx;
            }
            const rootToComp = Object.create(null);
            const components = [];
            items.forEach(function (_item, i) {
                const root = rootIndexFor(i);
                let ci = rootToComp[root];
                if (ci === undefined) {
                    ci = components.length;
                    rootToComp[root] = ci;
                    components.push([]);
                }
                components[ci].push(i);
            });
            return components.map(function (members) {
                members.sort(function (a, b) {
                    if (items[a].depth !== items[b].depth) {
                        return items[a].depth - items[b].depth;
                    }
                    return items[b].area - items[a].area;
                });
                return {
                    d: members
                        .map(function (i) {
                            return items[i].d;
                        })
                        .join(""),
                    fillRule: rule,
                };
            });
        }

        /**
         * شکستن path مرکب به اجزای منطقی (حفره با outer).
         * هیوریستیک گلیف body/dot استفاده نمی‌شود.
         * @returns {{d: string, fillRule: string}[]}
         */
        function splitCompoundPath(d, fillRule) {
            const rule = normalizeFillRuleName(fillRule);
            const raw = String(d || "").trim();
            if (!raw) {
                return [];
            }
            const items = buildSubpathHierarchy(raw);
            
            if (!items.length) {
                return [{ d: raw, fillRule: rule }];
            }
            if (items.length === 1) {
                return [{ d: items[0].d, fillRule: rule }];
            }
            const parts = buildLogicalComponents(items, rule);
            return parts.length ? parts : [{ d: raw, fillRule: rule }];
        }

        /**
         * روی یک گلیف: حفره با بدنه می‌ماند.
         * کانتور کوچک بالا/پایین یا داخل حرف نقطه است؛ تکهٔ وصل کناری بدنه است.
         * اگر چند حرف در یک path باشند، موقعیت نسبت به نزدیک‌ترین حرف سنجیده می‌شود.
         */
        function splitGlyphContours(d) {
            // Some fonts include move-only contours (e.g. IranNastaliq M...Z).
            // They draw nothing, but strict Weld cannot materialize them as regions.
            // Keep every contour containing a drawing command, including tiny details.
            const subs = splitPathSubpaths(d).filter(function (sd) {
                return /[LlHhVvCcSsQqTtAa]/.test(sd);
            });
            if (!subs.length) {
                return [];
            }
            if (subs.length === 1) {
                return [{ d: subs[0], role: "body" }];
            }

            const items = subs
                .map(function (sd) {
                    return {
                        d: sd,
                        bounds: boundsFromPathD(sd),
                        winding: subpathSignedArea(sd),
                    };
                })
                .filter(function (item) {
                    return item.bounds && item.bounds.width > 0 && item.bounds.height > 0;
                });
            if (!items.length) {
                return [{ d: d, role: "body" }];
            }

            items.sort(function (a, b) {
                return contourArea(b.bounds) - contourArea(a.bounds);
            });
            const host = items[0];
            const maxArea = contourArea(host.bounds);
            const bodySign = host.winding >= 0 ? 1 : -1;

            items.forEach(function (item) {
                let path = null;
                try { path = new paper.Path(item.d); } catch (e) { path = null; }
                if (!path || !path.segments || path.segments.length < 2) {
                    dropPaperItem(path);
                    return;
                }
                if (!path.closed) {
                    try { path.closePath(); } catch (e) {
                        dropPaperItem(path);
                        return;
                    }
                }
                const pb = path.bounds;
                if (!pb || !(pb.width > 0) || !(pb.height > 0)) {
                    dropPaperItem(path);
                    return;
                }
                item._paperPath = path;
            });

            try {
                items.forEach(function (item, i) {
                    item.parent = -1;
                    for (let j = 0; j < i; j++) {
                        const parent = items[j];
                        if (pathReallyContainsPath(parent._paperPath, item._paperPath)) {
                            item.parent = j;
                            break;
                        }
                    }
                    item.oppositeWinding =
                        item.winding !== 0 && (item.winding >= 0 ? 1 : -1) !== bodySign;
                });
            } finally {
                items.forEach(function (item) {
                    if (item._paperPath) {
                        dropPaperItem(item._paperPath);
                    }
                    delete item._paperPath;
                });
            }

            const largeBodies = items.filter(function (item) {
                if (item.parent >= 0) {
                    const parent = items[item.parent];
                    if (contourArea(item.bounds) < contourArea(parent.bounds) * 0.55) {
                        return false;
                    }
                }
                return contourArea(item.bounds) >= maxArea * 0.1;
            });
            const multiLetter = largeBodies.length >= 2;

            function nearestLetter(item) {
                if (!multiLetter) {
                    return host;
                }
                const cx = item.bounds.x + item.bounds.width / 2;
                const cy = item.bounds.y + item.bounds.height / 2;
                let best = largeBodies[0] || host;
                let bestScore = Infinity;
                largeBodies.forEach(function (cand) {
                    if (cand === item) {
                        return;
                    }
                    if (
                        containsPoint(cand.bounds, cx, cy, 0) ||
                        fullyInsideBounds(item.bounds, cand.bounds, 0.6)
                    ) {
                        best = cand;
                        bestScore = -1;
                        return;
                    }
                    const dx = Math.max(
                        0,
                        Math.max(
                            item.bounds.x - (cand.bounds.x + cand.bounds.width),
                            cand.bounds.x - (item.bounds.x + item.bounds.width)
                        )
                    );
                    const dy = Math.max(
                        0,
                        Math.max(
                            item.bounds.y - (cand.bounds.y + cand.bounds.height),
                            cand.bounds.y - (item.bounds.y + item.bounds.height)
                        )
                    );
                    const score = dx + dy * 0.35;
                    if (score < bestScore) {
                        best = cand;
                        bestScore = score;
                    }
                });
                return best;
            }

            items.forEach(function (item) {
                const area = contourArea(item.bounds);
                const parent = item.parent >= 0 ? items[item.parent] : null;
                const parentArea = parent ? contourArea(parent.bounds) : 0;
                if (parent && area < parentArea * 0.55) {
                    const innerNuqta =
                        !item.oppositeWinding &&
                        isCompactMark(item.bounds) &&
                        area < parentArea * 0.085;
                    item.kind = innerNuqta ? "dot" : "hole";
                    return;
                }
                const ref = nearestLetter(item);
                const refArea = contourArea(ref.bounds);
                const small =
                    !item.oppositeWinding &&
                    area < refArea * 0.28 &&
                    (isCompactMark(item.bounds) || area < refArea * 0.12);
                if (!small) {
                    item.kind = "body";
                    return;
                }
                const cx = item.bounds.x + item.bounds.width / 2;
                const cy = item.bounds.y + item.bounds.height / 2;
                const top = ref.bounds.y + ref.bounds.height * 0.2;
                const bot = ref.bounds.y + ref.bounds.height * 0.8;
                const px = (cx - ref.bounds.x) / Math.max(0.0001, ref.bounds.width);
                const attachedToLetter =
                    boundsOverlap(item.bounds, ref.bounds, Math.max(0.8, ref.bounds.width * 0.04)) &&
                    item.bounds.y < ref.bounds.y + ref.bounds.height * 0.92 &&
                    item.bounds.y + item.bounds.height > ref.bounds.y + ref.bounds.height * 0.08;
                const besideJoin =
                    cy >= top &&
                    cy <= bot &&
                    (px < 0.18 || px > 0.82 || cx < ref.bounds.x || cx > ref.bounds.x + ref.bounds.width);
                if (attachedToLetter || besideJoin) {
                    item.kind = "body";
                    return;
                }
                if (cy <= top || cy >= bot) {
                    item.kind = "dot";
                    return;
                }
                item.kind = "body";
            });

            const bodyParts = [];
            const dots = [];
            items.forEach(function (item) {
                if (item.kind === "dot") {
                    dots.push({ d: item.d, role: "dot" });
                } else {
                    bodyParts.push(item.d);
                }
            });
            if (!bodyParts.length) {
                return dots.length ? dots : [{ d: d, role: "body" }];
            }
            return [{ d: bodyParts.join(""), role: "body" }].concat(dots);
        }
        function glyphRunToGlyphPaths(font, visualText, colors, fontSize, letterSpacing, startX, baselineY, defaultFill) {
            const chunks = [];
            const fallback = normalizeHexColor(defaultFill || "#000000");
            const fills = Array.isArray(colors) ? colors : [];
            let glyphIndex = 0;
            forEachGlyph(font, visualText, fontSize, letterSpacing, startX, baselineY, function (glyph, x, y) {
                const d = otPathToD(glyph.getPath(x, y, fontSize));
                if (d && d.length > 4) {
                    const fill = normalizeHexColor(
                        fills[Math.min(glyphIndex, Math.max(0, fills.length - 1))] || fallback
                    );
                    splitGlyphContours(d).forEach(function (part) {
                        chunks.push({ d: part.d, fill: fill, role: part.role });
                    });
                }
                glyphIndex++;
            });
            return chunks;
        }
        function glyphRunToColoredPathChunks(font, visualText, colors, fontSize, letterSpacing, startX, baselineY, defaultFill) {
            const text = String(visualText || "");
            if (!text.length) {
                return [];
            }
            const fills = Array.isArray(colors) ? colors : [];
            const fallback = normalizeHexColor(defaultFill || "#000000");
            const chunks = [];
            let i = 0;
            let x = startX;
            const spacing = Number(letterSpacing) || 0;

            while (i < text.length) {
                const fill = normalizeHexColor(fills[i] || fallback);
                let j = i + 1;
                while (j < text.length && normalizeHexColor(fills[j] || fallback) === fill) {
                    j++;
                }
                const run = text.slice(i, j);
                const d = glyphRunToPathData(font, run, fontSize, spacing, x, baselineY);
                if (d) {
                    chunks.push({ d: d, fill: fill });
                }
                x += measureGlyphRunWidth(font, run, fontSize, spacing);
                if (j < text.length) {
                    x += spacing;
                }
                i = j;
            }
            return chunks;
        }

        /**
         * رنگ‌های منطقی یک خط را با reshape/معکوس RTL به ترتیب بصری هم‌تراز می‌کند.
         */
        function toVisualRtlRunWithColors(text, logicalColors, defaultFill, font) {
            const content = text && text.length ? text : " ";
            const fallback = normalizeHexColor(defaultFill || "#000000");
            const colors = [];
            for (let i = 0; i < content.length; i++) {
                colors.push(normalizeHexColor((logicalColors && logicalColors[i]) || fallback));
            }
            return {
                text: content,
                colors: colors,
            };
        }

        function bakeItemToPathData(item) {
            if (!item) {
                return "";
            }
            function bakeMatrix(it) {
                try {
                    it.applyMatrix = true;
                } catch (e) {
                    // ignore
                }
                if (it.children && it.children.length) {
                    it.children.forEach(bakeMatrix);
                }
            }
            bakeMatrix(item);
            const d = paperItemToAbsoluteD(item);
            if (d && String(d).replace(/[\sMZ]/gi, "").length) {
                return d;
            }
            if (item.pathData) {
                return item.pathData;
            }
            const node = item.exportSVG({ asString: false, precision: 3 });
            if (!node) {
                return "";
            }
            if (node.getAttribute && node.tagName === "path") {
                return node.getAttribute("d") || "";
            }
            if (node.querySelectorAll) {
                return Array.from(node.querySelectorAll("path"))
                    .map(function (p) {
                        return p.getAttribute("d") || "";
                    })
                    .join("");
            }
            return "";
        }

        return {
            boundsFromPathD,
            splitPathSubpaths,
            contourArea,
            isCompactMark,
            subpathEndPoints,
            subpathSignedArea,
            containsPoint,
            fullyInsideBounds,
            boundsOverlap,
            boundsFullyContain,
            findPathInteriorPoint,
            pathReallyContainsPath,
            buildSubpathHierarchy,
            buildLogicalComponents,
            splitCompoundPath,
            splitGlyphContours,
            glyphRunToGlyphPaths,
            glyphRunToColoredPathChunks,
            toVisualRtlRunWithColors,
            bakeItemToPathData,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignVectorPath = { create };
})();
