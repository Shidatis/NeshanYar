/**
 * DesignVectorBoolean — moved verbatim from designs.js (designs-vector-boolean.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            boundsFullyContain,
            pathReallyContainsPath,
            splitPathSubpaths,
        } = editor;

        function paperFmt(n) {
            const v = Number(n);
            if (!Number.isFinite(v)) {
                return "0";
            }
            return String(Math.round(v * 1000) / 1000);
        }

        function paperPt(p) {
            return paperFmt(p.x) + " " + paperFmt(p.y);
        }

        function paperItemToAbsoluteD(item, parentMatrix) {
            if (!item) {
                return "";
            }
            let matrix = parentMatrix ? parentMatrix.clone() : new paper.Matrix();
            if (item.matrix && !item.matrix.isIdentity()) {
                if (typeof matrix.concatenate === "function") {
                    matrix.concatenate(item.matrix);
                } else if (typeof matrix.append === "function") {
                    matrix.append(item.matrix);
                }
            }
            if (item.children && item.children.length) {
                return item.children
                    .map(function (child) {
                        return paperItemToAbsoluteD(child, matrix);
                    })
                    .filter(Boolean)
                    .join("");
            }
            const segs = item.segments;
            if (!segs || !segs.length) {
                return "";
            }
            function xf(point) {
                return matrix.transform(point);
            }
            let d = "";
            for (let i = 0; i < segs.length; i++) {
                const seg = segs[i];
                const p = xf(seg.point);
                if (i === 0) {
                    d += "M" + paperPt(p);
                    continue;
                }
                const prev = segs[i - 1];
                const out = prev.handleOut;
                const inn = seg.handleIn;
                if ((!out || out.isZero()) && (!inn || inn.isZero())) {
                    d += "L" + paperPt(p);
                } else {
                    const c1 = xf(prev.point.add(out));
                    const c2 = xf(seg.point.add(inn));
                    d += "C" + paperPt(c1) + " " + paperPt(c2) + " " + paperPt(p);
                }
            }
            if (item.closed && segs.length > 1) {
                const last = segs[segs.length - 1];
                const first = segs[0];
                const out = last.handleOut;
                const inn = first.handleIn;
                if ((out && !out.isZero()) || (inn && !inn.isZero())) {
                    const c1 = xf(last.point.add(out || new paper.Point(0, 0)));
                    const c2 = xf(first.point.add(inn || new paper.Point(0, 0)));
                    d += "C" + paperPt(c1) + " " + paperPt(c2) + " " + paperPt(xf(first.point));
                }
                d += "Z";
            } else if (item.closed) {
                d += "Z";
            }
            return d;
        }

        function approxPathWidth(d) {
            const nums = String(d).match(/-?\d+\.?\d*/g);
            if (!nums || nums.length < 2) {
                return 0;
            }
            let minX = Infinity;
            let maxX = -Infinity;
            for (let i = 0; i + 1 < nums.length; i += 2) {
                const x = Number(nums[i]);
                if (Number.isFinite(x)) {
                    minX = Math.min(minX, x);
                    maxX = Math.max(maxX, x);
                }
            }
            return Number.isFinite(minX) ? maxX - minX : 0;
        }

        function normalizeFillRuleName(rule) {
            const value = String(rule || "")
                .trim()
                .toLowerCase();
            if (value === "evenodd" || value === "even-odd") {
                return "evenodd";
            }
            return "nonzero";
        }

        function setItemFillRule(item, rule) {
            if (!item) {
                return;
            }
            try {
                item.fillRule = rule;
            } catch (e) {
                // ignore
            }
        }

        function buildPathItemFromSubpaths(d) {
            const paths = [];
            splitPathSubpaths(d).forEach(function (sd) {
                let path;
                try {
                    path = new paper.Path(sd);
                } catch (e) {
                    return;
                }
                if (!path.segments || path.segments.length < 2) {
                    path.remove();
                    return;
                }
                if (!path.closed) {
                    path.closePath();
                }
                const area = path.area;
                if (!Number.isFinite(area) || Math.abs(area) < 0.05) {
                    path.remove();
                    return;
                }
                paths.push(path);
            });
            if (!paths.length) {
                return null;
            }
            if (paths.length === 1) {
                return paths[0];
            }
            return new paper.CompoundPath({ children: paths });
        }

        /**
         * Path + Fill Rule واقعی → Filled Region.
         * nonzero: فقط کانتور تو‌در‌تو با winding مخالف = حفره؛
         * جزیره‌های تو‌در‌توی هم‌جهت (دو شکل جدا که روی هم افتاده‌اند) unite می‌شوند، نه subtract.
         * evenodd: رفتار استاندارد SVG با resolveCrossings/reorient.
         * خروجی همیشه روی nonzero نرمال است.
         */
        function materializeRegion(d, fillRule) {
            const rule = normalizeFillRuleName(fillRule);
            const item = buildPathItemFromSubpaths(d);
            if (!item) return null;
            let region = item;
            try {
                setItemFillRule(region, rule);
                if (typeof region.resolveCrossings === "function") {
                    const resolved = region.resolveCrossings();
                    if (resolved) region = resolved;
                }
                if (!region) { dropPaperItem(item); return null; }
                if (typeof region.reorient === "function") {
                    const reoriented = region.reorient(rule === "nonzero", true);
                    if (reoriented) region = reoriented;
                }
                if (!region) { dropPaperItem(item); return null; }
                setItemFillRule(region, "nonzero");
                if (region !== item) dropPaperItem(item);
                return region;
            } catch (e) {
                console.warn("Region materialize failed:", e);
                if (region && region !== item) dropPaperItem(region);
                dropPaperItem(item);
                return null;
            }
        }

        function pathItemFromSubpath(sd) {
            const path = new paper.Path(sd);
            if (!path.segments || path.segments.length < 2) {
                path.remove();
                return null;
            }
            if (!path.closed) {
                path.closePath();
            }
            const area = path.area;
            if (!Number.isFinite(area) || Math.abs(area) < 0.05) {
                path.remove();
                return null;
            }
            return {
                path: path,
                area: area,
                absArea: Math.abs(area),
                bounds: path.bounds.clone(),
                isHole: false,
                holeParent: null,
            };
        }

        function itemsFromPathData(d) {
            const items = [];
            splitPathSubpaths(d).forEach(function (sd) {
                const item = pathItemFromSubpath(sd);
                if (item) {
                    items.push(item);
                }
            });
            return items;
        }

        /**
         * Contourهای یک object: nested + opposite winding → hole همان solid والد.
         */
        function classifyObjectHoles(items) {
            if (!items || !items.length) {
                return;
            }
            items.sort(function (a, b) {
                return b.absArea - a.absArea;
            });
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                let bestParent = -1;
                let bestAbsArea = Infinity;
                item.parent = -1;
                item.depth = 0;
                for (let j = 0; j < i; j++) {
                    const candidate = items[j];
                    if (!candidate.path || !item.path) {
                        continue;
                    }
                    if (!(candidate.absArea > item.absArea)) {
                        continue;
                    }
                    if (!boundsFullyContain(candidate.bounds, item.bounds, 0.000001)) {
                        continue;
                    }
                    if (!pathReallyContainsPath(candidate.path, item.path)) {
                        continue;
                    }
                    if (candidate.absArea < bestAbsArea) {
                        bestAbsArea = candidate.absArea;
                        bestParent = j;
                    }
                }
                item.parent = bestParent;
            }
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                let depth = 0;
                let parentIndex = item.parent;
                let guard = 0;
                while (parentIndex >= 0 && guard < items.length) {
                    depth += 1;
                    parentIndex = items[parentIndex].parent;
                    guard += 1;
                }
                item.depth = depth;
            }
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                const sign = item.area > 0 ? 1 : item.area < 0 ? -1 : 0;
                item.windingSign = sign;
                item.outsideWinding = item.parent >= 0 ? items[item.parent].insideWinding : 0;
                item.insideWinding = item.outsideWinding + sign;
                const outsideFilled = item.outsideWinding !== 0;
                const insideFilled = item.insideWinding !== 0;
                if (!outsideFilled && insideFilled) {
                    item.role = "solid";
                } else if (outsideFilled && !insideFilled) {
                    item.role = "hole";
                } else {
                    item.role = "neutral";
                }
                item.isHole = item.role === "hole";
                item.holeParent = null;
            }
            for (let i = 0; i < items.length; i++) {
                const item = items[i];
                if (item.role !== "hole") {
                    continue;
                }
                let parentIndex = item.parent;
                let guard = 0;
                while (parentIndex >= 0 && guard < items.length) {
                    const ancestor = items[parentIndex];
                    if (ancestor.role === "solid") {
                        item.holeParent = ancestor;
                        break;
                    }
                    parentIndex = ancestor.parent;
                    guard += 1;
                }
            }
        }

        function subtractHoleFromRegion(region, holePath) {
            if (!region || !holePath) {
                return region;
            }
            const next = region.subtract(holePath);
            if (region.remove) {
                region.remove();
            }
            return next;
        }

        /**
         * Region = Outer − Holes(of Outer) برای هر solid، سپس unite داخل همان object.
         */
        function materializeObjectRegion(items) {
            if (!items || !items.length) {
                return null;
            }
            classifyObjectHoles(items);
            
            return buildRegionsThenUnite(items);
        }

        function buildRegionsThenUnite(items) {
            const solids = items.filter(function (item) {
                return item.role === "solid";
            });
            if (!solids.length) {
                return null;
            }
            const regions = [];
            solids.forEach(function (solid) {
                let region = solid.path.clone();
                items.forEach(function (hole) {
                    if (!(hole.role === "hole" && hole.holeParent === solid)) {
                        return;
                    }
                    region = subtractHoleFromRegion(region, hole.path);
                });
                if (region) {
                    regions.push(region);
                }
            });
            return uniteRegions(regions);
        }

        /**
         * Boolean Union بدون تعمیر جهت کانتور.
         * Holeهای Ring (area منفی) باید Hole بمانند؛ reverse به Solid ممنوع است.
         */
        function uniteRegions(regions) {
            if (!regions || !regions.length) {
                return null;
            }
            let result = regions[0];
            for (let i = 1; i < regions.length; i++) {
                result = uniteSafe(result, regions[i]);
                if (!result) {
                    return null;
                }
            }
            if (result) {
                setItemFillRule(result, "nonzero");
            }
            return result;
        }

        function dropPaperItem(item) {
            if (!item) {
                return;
            }
            try {
                if (item.remove) {
                    item.remove();
                }
            } catch (e) {
                // already removed
            }
        }

        function uniteSafe(a, b) {
            if (!a) {
                return b || null;
            }
            if (!b) {
                return a;
            }
            let next = null;
            try {
                next = a.unite(b);
            } catch (e) {
                next = null;
            }
            if (!next) {
                dropPaperItem(b);
                return a;
            }
            if (next !== a) {
                dropPaperItem(a);
            }
            if (next !== b) {
                dropPaperItem(b);
            }
            return next;
        }

        function uniteRequired(a, b, context) {
            if (!a) {
                return b || null;
            }
            if (!b) {
                return a;
            }
            let next = null;
            try {
                next = a.unite(b);
            } catch (e) {
                throw new Error((context || "Boolean union") + " failed: " + (e && e.message ? e.message : e));
            }
            if (!next) {
                throw new Error((context || "Boolean union") + " failed.");
            }
            if (next !== a) {
                dropPaperItem(a);
            }
            if (next !== b) {
                dropPaperItem(b);
            }
            return next;
        }

        return {
            paperFmt,
            paperPt,
            paperItemToAbsoluteD,
            approxPathWidth,
            normalizeFillRuleName,
            setItemFillRule,
            buildPathItemFromSubpaths,
            materializeRegion,
            pathItemFromSubpath,
            itemsFromPathData,
            classifyObjectHoles,
            subtractHoleFromRegion,
            materializeObjectRegion,
            buildRegionsThenUnite,
            uniteRegions,
            dropPaperItem,
            uniteSafe,
            uniteRequired,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignVectorBoolean = { create };
})();
