/**
 * DesignVectorStroke — moved verbatim from designs.js (designs-vector-stroke.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            dropPaperItem,
            materializeRegion,
            setItemFillRule,
            splitPathSubpaths,
            uniteRequired,
        } = editor;

        function pointDistance(a, b) {
            if (!a || !b) {
                return Infinity;
            }
            const dx = Number(a.x) - Number(b.x);
            const dy = Number(a.y) - Number(b.y);
            return Math.sqrt(dx * dx + dy * dy);
        }

        function unitPoint(point) {
            if (!point) {
                return null;
            }
            const x = Number(point.x), y = Number(point.y);
            if (!Number.isFinite(x) || !Number.isFinite(y)) {
                return null;
            }
            const len = Math.sqrt(x * x + y * y);
            if (!(len > 1e-9)) {
                return null;
            }
            return new paper.Point(x / len, y / len);
        }

        function curvePointAtTime(curve, t) {
            if (!curve) {
                return null;
            }
            const time = Math.max(0, Math.min(1, Number(t) || 0));
            try {
                if (typeof curve.getPointAtTime === "function") {
                    return curve.getPointAtTime(time);
                }
            } catch (e) {
            }
            try {
                if (typeof curve.getPointAt === "function") {
                    return curve.getPointAt((Number(curve.length) || 0) * time);
                }
            } catch (e2) {
            }
            if (time <= 0 && curve.point1) {
                return curve.point1.clone ? curve.point1.clone() : new paper.Point(curve.point1.x, curve.point1.y);
            }
            if (curve.point2) {
                return curve.point2.clone ? curve.point2.clone() : new paper.Point(curve.point2.x, curve.point2.y);
            }
            return null;
        }

        function curveUnitTangentAtTime(curve, t) {
            const time = Math.max(0, Math.min(1, Number(t) || 0));
            let tangent = null;
            try {
                if (curve && typeof curve.getTangentAtTime === "function") {
                    tangent = unitPoint(curve.getTangentAtTime(time));
                }
            } catch (e) {
                tangent = null;
            }
            if (tangent) {
                return tangent;
            }
            const eps = 1e-4;
            const a = Math.max(0, time - eps);
            const b = Math.min(1, time + eps);
            const pa = curvePointAtTime(curve, a);
            const pb = curvePointAtTime(curve, b);
            tangent = pa && pb ? unitPoint(pb.subtract(pa)) : null;
            if (tangent) {
                return tangent;
            }
            if (curve && curve.point1 && curve.point2) {
                tangent = unitPoint(curve.point2.subtract(curve.point1));
            }
            return tangent || new paper.Point(1, 0);
        }

        function curveUnitNormalAtTime(curve, t) {
            const tangent = curveUnitTangentAtTime(curve, t);
            return new paper.Point(-tangent.y, tangent.x);
        }

        function offsetPointAtTime(curve, t, distance) {
            const point = curvePointAtTime(curve, t);
            if (!point) {
                return null;
            }
            const normal = curveUnitNormalAtTime(curve, t);
            return point.add(normal.multiply(Number(distance) || 0));
        }

        function offsetDerivativeAtTime(curve, t, distance, span) {
            const width = Math.max(1e-5, Math.min(0.0025, Math.abs(Number(span) || 1) * 0.08));
            const a = Math.max(0, t - width);
            const b = Math.min(1, t + width);
            if (!(b > a + 1e-9)) {
                return curveUnitTangentAtTime(curve, t);
            }
            const pa = offsetPointAtTime(curve, a, distance);
            const pb = offsetPointAtTime(curve, b, distance);
            if (!pa || !pb) {
                return curveUnitTangentAtTime(curve, t);
            }
            return pb.subtract(pa).divide(b - a);
        }

        function cubicPoint(p0, c1, c2, p1, t) {
            const u = 1 - t, uu = u * u, tt = t * t;
            const a = uu * u, b = 3 * uu * t, c = 3 * u * tt, d = tt * t;
            return new paper.Point(p0.x * a + c1.x * b + c2.x * c + p1.x * d, p0.y * a + c1.y * b + c2.y * c + p1.y * d);
        }

        function approximateOffsetCurve(curve, distance, tolerance, out, t0, t1, depth) {
            t0 = t0 == null ? 0 : t0;
            t1 = t1 == null ? 1 : t1;
            depth = depth || 0;
            out = out || [];
            const p0 = offsetPointAtTime(curve, t0, distance);
            const p1 = offsetPointAtTime(curve, t1, distance);
            if (!p0 || !p1) {
                return out;
            }
            const span = t1 - t0;
            const d0 = offsetDerivativeAtTime(curve, t0, distance, span);
            const d1 = offsetDerivativeAtTime(curve, t1, distance, span);
            const third = span / 3;
            const c1 = p0.add(d0.multiply(third));
            const c2 = p1.subtract(d1.multiply(third));
            let error = 0;
            [0.25, 0.5, 0.75].forEach(function (u) {
                const real = offsetPointAtTime(curve, t0 + span * u, distance);
                const approx = cubicPoint(p0, c1, c2, p1, u);
                if (real && approx) {
                    error = Math.max(error, pointDistance(real, approx));
                }
            });
            const tan0 = curveUnitTangentAtTime(curve, t0);
            const tan1 = curveUnitTangentAtTime(curve, t1);
            const dot = Math.max(-1, Math.min(1, tan0.x * tan1.x + tan0.y * tan1.y));
            const turn = Math.acos(dot);
            const mustSplitTurn = turn > Math.PI * 0.45;
            if ((error > tolerance || mustSplitTurn) && depth < 13 && span > 1e-5) {
                const tm = (t0 + t1) / 2;
                approximateOffsetCurve(curve, distance, tolerance, out, t0, tm, depth + 1);
                approximateOffsetCurve(curve, distance, tolerance, out, tm, t1, depth + 1);
                return out;
            }
            out.push({ p0, c1, c2, p1 });
            return out;
        }

        function appendOffsetPieces(path, pieces, reverse) {
            if (!path || !pieces || !pieces.length) {
                return;
            }
            if (!reverse) {
                for (let i = 0; i < pieces.length; i++) {
                    const part = pieces[i];
                    path.cubicCurveTo(part.c1, part.c2, part.p1);
                }
                return;
            }
            for (let i = pieces.length - 1; i >= 0; i--) {
                const part = pieces[i];
                path.cubicCurveTo(part.c2, part.c1, part.p0);
            }
        }

        function roundCap(path, center, from, to, tangent, radius, forward) {
            if (!path || !center || !from || !to || !(radius > 0)) {
                return;
            }
            if (pointDistance(from, to) < 1e-7) {
                return;
            }
            const dir = unitPoint(tangent) || new paper.Point(1, 0);
            const through = forward ? center.add(dir.multiply(radius)) : center.subtract(dir.multiply(radius));
            try {
                path.arcTo(through, to);
            } catch (e) {
                path.lineTo(to);
            }
        }

        function normalizeStrokeStyle(style) {
            const src = style || {};
            let lineCap = String(src.lineCap == null ? "" : src.lineCap).trim().toLowerCase();
            if (lineCap !== "butt" && lineCap !== "round" && lineCap !== "square") {
                lineCap = "butt";
            }
            let lineJoin = String(src.lineJoin == null ? "" : src.lineJoin).trim().toLowerCase();
            if (lineJoin !== "round" && lineJoin !== "bevel" && lineJoin !== "miter") {
                lineJoin = "miter";
            }
            let miterLimit = Number(src.miterLimit);
            if (!Number.isFinite(miterLimit) || miterLimit < 1) {
                miterLimit = 4;
            }
            return {
                lineCap: lineCap,
                lineJoin: lineJoin,
                miterLimit: miterLimit,
            };
        }

        function joinSideIsOuter(sideSign, tanIn, tanOut) {
            if (!tanIn || !tanOut) {
                return false;
            }
            const cross = tanIn.x * tanOut.y - tanIn.y * tanOut.x;
            if (Math.abs(cross) < 1e-6) {
                return false;
            }
            return sideSign * cross < 0;
        }

        function miterJoinExceeds(dirFrom, dirTo, miterLimit) {
            const a = unitPoint(dirFrom);
            const b = unitPoint(dirTo);
            if (!a || !b) {
                return true;
            }
            const dot = Math.max(-1, Math.min(1, a.x * b.x + a.y * b.y));
            const sinHalf = Math.sqrt(Math.max(0, (1 + dot) / 2));
            if (!(sinHalf > 1e-8)) {
                return true;
            }
            return 1 / sinHalf > miterLimit + 1e-6;
        }

        function appendMiter(path, from, to, dirFrom, dirTo, radius, miterLimit) {
            const a = unitPoint(dirFrom);
            const b = unitPoint(dirTo);
            if (!path || !from || !to || !a || !b) {
                return false;
            }
            if (miterJoinExceeds(a, b, miterLimit)) {
                return false;
            }
            const cross = a.x * b.y - a.y * b.x;
            if (Math.abs(cross) < 1e-9) {
                return false;
            }
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const s = (dx * b.y - dy * b.x) / cross;
            const t = (dx * a.y - dy * a.x) / cross;
            if (s < -1e-4 || t > 1e-4) {
                return false;
            }
            const reach = Math.abs(radius) * (Number(miterLimit) + 2) * 2 + 1;
            if (s > reach) {
                return false;
            }
            const meet = from.add(a.multiply(s));
            if (pointDistance(from, meet) > 1e-6) {
                path.lineTo(meet);
            }
            if (pointDistance(meet, to) > 1e-6) {
                path.lineTo(to);
            }
            return true;
        }

        function appendRoundJoin(path, from, to, center, radius) {
            if (!path || !from || !to) {
                return;
            }
            if (!center || !(radius > 0) || pointDistance(from, to) < 1e-5) {
                path.lineTo(to);
                return;
            }
            const vf = from.subtract(center);
            const vt = to.subtract(center);
            const ang = Math.atan2(vf.x * vt.y - vf.y * vt.x, vf.x * vt.x + vf.y * vt.y);
            if (!(Math.abs(ang) > 1e-4)) {
                path.lineTo(to);
                return;
            }
            const cos = Math.cos(ang / 2);
            const sin = Math.sin(ang / 2);
            const hx = vf.x * cos - vf.y * sin;
            const hy = vf.x * sin + vf.y * cos;
            const hlen = Math.sqrt(hx * hx + hy * hy) || 1;
            const through = center.add(new paper.Point((hx / hlen) * radius, (hy / hlen) * radius));
            try {
                path.arcTo(through, to);
            } catch (e) {
                path.lineTo(to);
            }
        }

        function appendJoin(path, from, to, center, dirFrom, dirTo, radius, style, sideSign, tanIn, tanOut) {
            if (!path || !from || !to) {
                return;
            }
            const cur = path.lastSegment && path.lastSegment.point;
            if (cur && pointDistance(cur, from) > 1e-4) {
                path.lineTo(from);
            }
            if (pointDistance(from, to) < 1e-4) {
                return;
            }
            const outer = joinSideIsOuter(sideSign, tanIn || dirFrom, tanOut || dirTo);
            if (outer && style.lineJoin === "round") {
                appendRoundJoin(path, from, to, center, radius);
                return;
            }
            if (outer && style.lineJoin === "miter") {
                if (appendMiter(path, from, to, dirFrom, dirTo, radius, style.miterLimit)) {
                    return;
                }
            }
            path.lineTo(to);
        }

        function appendCap(path, center, from, to, tangent, radius, forward, lineCap) {
            if (!path || !to) {
                return;
            }
            const cur = path.lastSegment && path.lastSegment.point;
            if (cur && from && pointDistance(cur, from) > 1e-4) {
                path.lineTo(from);
            }
            if (lineCap === "round") {
                roundCap(path, center, from, to, tangent, radius, forward);
            } else if (lineCap === "square" && center && from && radius > 0) {
                const dir = unitPoint(tangent) || new paper.Point(1, 0);
                const ext = (forward ? dir : dir.multiply(-1)).multiply(radius);
                const a = from.add(ext);
                const b = to.add(ext);
                if (pointDistance(from, a) > 1e-6) {
                    path.lineTo(a);
                }
                if (pointDistance(a, b) > 1e-6) {
                    path.lineTo(b);
                }
            }
            const endCur = path.lastSegment && path.lastSegment.point;
            if (!endCur || pointDistance(endCur, to) > 1e-5) {
                path.lineTo(to);
            }
        }

        function pointCapItem(point, radius, style) {
            if (!point || !(radius > 0)) {
                return null;
            }
            if (style.lineCap === "round") {
                return new paper.Path.Circle(point, radius);
            }
            if (style.lineCap === "square") {
                const s = new paper.Path();
                s.add(new paper.Point(point.x - radius, point.y - radius));
                s.lineTo(new paper.Point(point.x + radius, point.y - radius));
                s.lineTo(new paper.Point(point.x + radius, point.y + radius));
                s.lineTo(new paper.Point(point.x - radius, point.y + radius));
                s.closed = true;
                return s;
            }
            return null;
        }

        function sidePieces(info, side) {
            return side === "left" ? info.left : info.right;
        }

        function sideEnd(info, side, atStart) {
            const pieces = sidePieces(info, side);
            return atStart ? pieces[0].p0 : pieces[pieces.length - 1].p1;
        }

        /**
         * One curve's bezier offset pair. No caps: the subpath joiner owns caps and joins.
         */
        function bezierStrokeRibbon(curve, radius) {
            if (!curve || !(radius > 0)) {
                return null;
            }
            const p0 = curvePointAtTime(curve, 0);
            const p1 = curvePointAtTime(curve, 1);
            if (!p0 || !p1) {
                return null;
            }
            if (!(Number(curve.length) > 1e-7) && pointDistance(p0, p1) < 1e-7) {
                return null;
            }
            const tolerance = Math.max(0.008, Math.min(0.12, radius * 0.015));
            const left = approximateOffsetCurve(curve, radius, tolerance, []);
            const right = approximateOffsetCurve(curve, -radius, tolerance, []);
            if (!left.length || !right.length) {
                return null;
            }
            return {
                left: left,
                right: right,
                p0: p0,
                p1: p1,
                tan0: curveUnitTangentAtTime(curve, 0),
                tan1: curveUnitTangentAtTime(curve, 1),
            };
        }

        function buildOffsetLoop(infos, side, sideSign, radius, style) {
            const n = infos.length;
            if (!n) {
                return null;
            }
            const path = new paper.Path();
            path.add(sideEnd(infos[0], side, true));
            for (let i = 0; i < n; i++) {
                const info = infos[i];
                const next = infos[(i + 1) % n];
                appendOffsetPieces(path, sidePieces(info, side), false);
                appendJoin(
                    path,
                    sideEnd(info, side, false),
                    sideEnd(next, side, true),
                    info.p1,
                    info.tan1,
                    next.tan0,
                    radius,
                    style,
                    sideSign,
                    info.tan1,
                    next.tan0
                );
            }
            path.closed = true;
            setItemFillRule(path, "nonzero");
            return path;
        }

        function buildClosedStroke(infos, radius, style) {
            // Single closed outline: left side forward, cross at a vertex, right side reverse.
            // Same solid topology as buildOpenStroke (no CompoundPath hole / no boolean
            // subtract). Fixes white triangular holes at miter vertices of sharp stars.
            const n = infos.length;
            if (!n) {
                return null;
            }
            const path = new paper.Path();
            path.add(sideEnd(infos[0], "left", true));
            for (let i = 0; i < n; i++) {
                const info = infos[i];
                const next = infos[(i + 1) % n];
                appendOffsetPieces(path, sidePieces(info, "left"), false);
                appendJoin(
                    path,
                    sideEnd(info, "left", false),
                    sideEnd(next, "left", true),
                    info.p1,
                    info.tan1,
                    next.tan0,
                    radius,
                    style,
                    1,
                    info.tan1,
                    next.tan0
                );
            }
            // Cross from left side back to right side at infos[0].p0 (butt across the stroke).
            appendCap(
                path,
                infos[0].p0,
                sideEnd(infos[0], "left", true),
                sideEnd(infos[0], "right", true),
                infos[0].tan0,
                radius,
                false,
                "butt"
            );
            // Right-side join at the seam vertex (first.p0), walking backwards.
            const lastInfo = infos[n - 1];
            appendJoin(
                path,
                sideEnd(infos[0], "right", true),
                sideEnd(lastInfo, "right", false),
                infos[0].p0,
                infos[0].tan0.multiply(-1),
                lastInfo.tan1.multiply(-1),
                radius,
                style,
                -1,
                lastInfo.tan1,
                infos[0].tan0
            );
            for (let i = n - 1; i >= 0; i--) {
                const info = infos[i];
                appendOffsetPieces(path, sidePieces(info, "right"), true);
                if (i > 0) {
                    const prev = infos[i - 1];
                    appendJoin(
                        path,
                        sideEnd(info, "right", true),
                        sideEnd(prev, "right", false),
                        info.p0,
                        info.tan0.multiply(-1),
                        prev.tan1.multiply(-1),
                        radius,
                        style,
                        -1,
                        prev.tan1,
                        info.tan0
                    );
                }
            }
            path.closed = true;
            setItemFillRule(path, "nonzero");
            return path;
        }

        function buildOpenStroke(infos, radius, style) {
            const n = infos.length;
            const path = new paper.Path();
            path.add(infos[0].left[0].p0);
            for (let i = 0; i < n; i++) {
                const info = infos[i];
                appendOffsetPieces(path, info.left, false);
                if (i + 1 < n) {
                    const next = infos[i + 1];
                    appendJoin(
                        path,
                        info.left[info.left.length - 1].p1,
                        next.left[0].p0,
                        info.p1,
                        info.tan1,
                        next.tan0,
                        radius,
                        style,
                        1,
                        info.tan1,
                        next.tan0
                    );
                }
            }
            const last = infos[n - 1];
            appendCap(
                path,
                last.p1,
                last.left[last.left.length - 1].p1,
                last.right[last.right.length - 1].p1,
                last.tan1,
                radius,
                true,
                style.lineCap
            );
            for (let i = n - 1; i >= 0; i--) {
                const info = infos[i];
                appendOffsetPieces(path, info.right, true);
                if (i > 0) {
                    const prev = infos[i - 1];
                    const tanIn = prev.tan1;
                    const tanOut = info.tan0;
                    appendJoin(
                        path,
                        info.right[0].p0,
                        prev.right[prev.right.length - 1].p1,
                        prev.p1 || info.p0,
                        tanOut.multiply(-1),
                        tanIn.multiply(-1),
                        radius,
                        style,
                        -1,
                        tanIn,
                        tanOut
                    );
                }
            }
            const first = infos[0];
            appendCap(
                path,
                first.p0,
                first.right[0].p0,
                first.left[0].p0,
                first.tan0,
                radius,
                false,
                style.lineCap
            );
            path.closed = true;
            setItemFillRule(path, "nonzero");
            return path;
        }

        function bezierStrokeBand(path, radius, strokeStyle) {
            if (!path || !path.curves || !(radius > 0)) {
                return null;
            }
            const style = normalizeStrokeStyle(strokeStyle);
            const infos = [];
            for (let i = 0; i < path.curves.length; i++) {
                const info = bezierStrokeRibbon(path.curves[i], radius);
                if (info) {
                    infos.push(info);
                }
            }
            if (!infos.length) {
                if (path.closed) {
                    return null;
                }
                const anchor = path.segments && path.segments.length ? path.segments[0].point : null;
                const dot = pointCapItem(anchor, radius, style);
                if (dot) {
                    setItemFillRule(dot, "nonzero");
                }
                return dot;
            }
            if (path.closed) {
                return buildClosedStroke(infos, radius, style);
            }
            return buildOpenStroke(infos, radius, style);
        }

        /**
         * Stroke outline only (no filled interior).
         * Joins consecutive curves; caps only the ends of an open subpath.
         * resolveCrossings/reorient happen once on the final united outline.
         */
        function resolveBandNonzero(band) {
            // Flatten a self-intersecting stroke band to its nonzero region.
            let item = band;
            try {
                setItemFillRule(item, "nonzero");
                if (typeof item.resolveCrossings === "function") {
                    const r = item.resolveCrossings();
                    if (r && r !== item) { dropPaperItem(item); item = r; }
                }
                if (item && typeof item.reorient === "function") {
                    const o = item.reorient(true, true);
                    if (o && o !== item) { dropPaperItem(item); item = o; }
                }
            } catch (e) {
                // keep raw band
            }
            if (item) {
                setItemFillRule(item, "nonzero");
            }
            return item;
        }

        function strokeOutlineRegion(
            d,
            width,
            fillRule,
            strokeStyle
        ) {
            const radius =
                Math.max(
                    0,
                    Number(width) || 0
                ) / 2;
        
            if (!(radius > 0.05)) {
                return null;
            }
        
            const style =
                normalizeStrokeStyle(
                    strokeStyle
                );
        
            const includeInterior =
                !!(
                    strokeStyle &&
                    strokeStyle.includeInterior
                );
        
            let acc = null;
            const closedParts = [];
        
            splitPathSubpaths(d).forEach(
                function (sd) {
                    let path = null;
        
                    try {
                        path =
                            new paper.Path(sd);
                    } catch (e) {
                        path = null;
                    }
        
                    if (
                        !path ||
                        !path.segments ||
                        path.segments.length < 2
                    ) {
                        dropPaperItem(path);
                        return;
                    }
        
                    if (path.closed) {
                        closedParts.push(sd);
                    }
        
                    const band =
                        bezierStrokeBand(
                            path,
                            radius,
                            style
                        );
        
                    dropPaperItem(path);
        
                    // convert-fix3: the single-contour band self-overlaps at joins
                    // (inner corners / miter wedges). Resolve it HERE under nonzero
                    // so later evenodd finalize cannot turn overlaps into holes.
                    const cleanBand = band ? resolveBandNonzero(band) : null;
        
                    if (cleanBand) {
                        acc =
                            uniteRequired(
                                acc,
                                cleanBand,
                                "Stroke subpath union"
                            );
                    }
                }
            );
        
            /*
             * Convert Outline mode:
             *
             * Stroke + original closed fill
             * => filled backing silhouette.
             *
             * تمام closed subpathها یکجا materialize
             * می‌شوند تا hole/fill-rule خراب نشود.
             */
            if (
                includeInterior &&
                closedParts.length
            ) {
                const interior =
                    materializeRegion(
                        closedParts.join(""),
                        fillRule != null
                            ? fillRule
                            : "nonzero"
                    );
        
                if (interior) {
                    acc =
                        uniteRequired(
                            interior,
                            acc,
                            "Outline interior union"
                        );
                }
            }
        
            if (acc) {
                setItemFillRule(
                    acc,
                    "nonzero"
                );
            }
        
            return acc;
        }

        function finalizeOutlineRegion(acc) {
            if (!acc) {
                return null;
            }
            try {
                setItemFillRule(acc, "evenodd");
                if (typeof acc.resolveCrossings === "function") {
                    const resolved = acc.resolveCrossings();
                    if (resolved && resolved !== acc) {
                        dropPaperItem(acc);
                        acc = resolved;
                    }
                }
                if (acc && typeof acc.reorient === "function") {
                    const oriented = acc.reorient(false, true);
                    if (oriented && oriented !== acc) {
                        dropPaperItem(acc);
                        acc = oriented;
                    }
                }
            } catch (e) {
                // keep the united outline if Paper cannot reorient
            }
            if (acc) {
                setItemFillRule(acc, "nonzero");
            }
            return acc;
        }

        return {
            pointDistance,
            unitPoint,
            curvePointAtTime,
            curveUnitTangentAtTime,
            curveUnitNormalAtTime,
            offsetPointAtTime,
            offsetDerivativeAtTime,
            cubicPoint,
            approximateOffsetCurve,
            appendOffsetPieces,
            roundCap,
            normalizeStrokeStyle,
            joinSideIsOuter,
            miterJoinExceeds,
            appendMiter,
            appendRoundJoin,
            appendJoin,
            appendCap,
            pointCapItem,
            sidePieces,
            sideEnd,
            bezierStrokeRibbon,
            buildOffsetLoop,
            buildClosedStroke,
            buildOpenStroke,
            bezierStrokeBand,
            resolveBandNonzero,
            strokeOutlineRegion,
            finalizeOutlineRegion,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignVectorStroke = { create };
})();
