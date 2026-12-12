/**
 * Shared SVG/path geometry helpers backed by paper.js.
 *
 * This module is intentionally editor-agnostic:
 * - no selection/state/history/UI knowledge
 * - no Weld policy
 * - no mutation of editor boxes
 *
 * Consumers receive plain path data / bounds and decide what to do with them.
 */
(function (global) {
    "use strict";

    var MATRIX_EPS = 1e-9;

    function ensurePaper() {
        if (typeof paper === "undefined") {
            throw new Error("کتابخانه paper.js بارگذاری نشده است.");
        }

        paper.activate();
        if (!paper.project) {
            const canvas = document.createElement("canvas");
            canvas.width = 8;
            canvas.height = 8;
            paper.setup(canvas);
        }

        paper.settings.applyMatrix = true;
    }

    function dropItem(item) {
        if (!item || typeof item.remove !== "function") {
            return;
        }
        try {
            item.remove();
        } catch (e) {
            // Item may already be detached/removed.
        }
    }

    function itemToPathData(item) {
        if (!item) {
            return "";
        }

        try {
            item.applyMatrix = true;
        } catch (e) {
            // Some imported Paper items do not expose a writable applyMatrix.
        }

        if (item.pathData && String(item.pathData).replace(/[\sMZLz]/gi, "").length > 2) {
            return item.pathData;
        }

        if (item.children && item.children.length) {
            return item.children
                .map(itemToPathData)
                .filter(Boolean)
                .join("");
        }

        return "";
    }

    function createPathItem(d) {
        if (!d) {
            return null;
        }

        ensurePaper();

        let item = null;
        try {
            item = new paper.CompoundPath(d);
            if (!item.children || !item.children.length) {
                dropItem(item);
                item = new paper.Path(d);
            }
        } catch (compoundError) {
            dropItem(item);
            try {
                item = new paper.Path(d);
            } catch (pathError) {
                return null;
            }
        }

        const hasSegments = !!(item && item.segments && item.segments.length);
        const hasChildren = !!(item && item.children && item.children.length);
        if (!hasSegments && !hasChildren) {
            dropItem(item);
            return null;
        }

        return item;
    }

    /** Returns the actual Paper.js ink bounds for path data, or null if parsing fails. */
    function getPathBounds(d) {
        const item = createPathItem(d);
        if (!item) {
            return null;
        }

        try {
            const bounds = item.bounds;
            if (!bounds || !(bounds.width > 0.0001) || !(bounds.height > 0.0001)) {
                return null;
            }

            return {
                x: bounds.x,
                y: bounds.y,
                width: bounds.width,
                height: bounds.height,
            };
        } finally {
            dropItem(item);
        }
    }

    /** Scale around (0,0), then translate. Returns absolute path data. */
    function transformPath(d, options) {
        if (!d) {
            return "";
        }

        const opts = options || {};
        const scaleX = Number.isFinite(Number(opts.scaleX)) ? Number(opts.scaleX) : 1;
        const scaleY = Number.isFinite(Number(opts.scaleY)) ? Number(opts.scaleY) : 1;
        const translateX = Number.isFinite(Number(opts.translateX)) ? Number(opts.translateX) : 0;
        const translateY = Number.isFinite(Number(opts.translateY)) ? Number(opts.translateY) : 0;

        const item = createPathItem(d);
        if (!item) {
            return "";
        }

        try {
            item.scale(scaleX, scaleY, new paper.Point(0, 0));
            item.translate(new paper.Point(translateX, translateY));
            return itemToPathData(item);
        } finally {
            dropItem(item);
        }
    }

    /** Rotate path data around an explicit canvas-space point. */
    function rotatePathAround(d, options) {
        if (!d) {
            return "";
        }

        const opts = options || {};
        const degrees = Number(opts.degrees) || 0;
        if (!degrees) {
            return d;
        }

        const centerX = Number(opts.centerX) || 0;
        const centerY = Number(opts.centerY) || 0;
        const item = createPathItem(d);
        if (!item) {
            return d;
        }

        try {
            item.rotate(degrees, new paper.Point(centerX, centerY));
            return itemToPathData(item) || d;
        } finally {
            dropItem(item);
        }
    }

    /**
     * Matrix mapping element local user units into rootSvg user units
     * (ancestor <g transform>, element transform, normalize wrap, nested groups).
     * Excludes outer box/viewport chrome shared by rootCTM.
     */
    function getElementMatrixRelativeToRoot(el, rootSvg, options) {
        if (!el || !rootSvg) {
            return null;
        }
        if (options && options.preferChain) {
            // e6: exact transform-attribute chain when possible (no forced layout); else CTM below.
            var chain = simpleChainMatrix(el, rootSvg);
            if (chain) {
                return chain;
            }
        }
        if (typeof el.getCTM !== "function" || typeof rootSvg.getCTM !== "function") {
            return null;
        }

        let elementCTM = null;
        let rootCTM = null;
        try {
            elementCTM = el.getCTM();
            rootCTM = rootSvg.getCTM();
        } catch (e) {
            return null;
        }

        if (!elementCTM || !rootCTM) {
            // e6 (opt-in): not rendered (no CTM) -> transform attributes of the ancestor chain.
            return options && options.chainFallback ? ancestorChainMatrix(el, rootSvg) : null;
        }

        try {
            return rootCTM.inverse().multiply(elementCTM);
        } catch (e) {
            return options && options.chainFallback ? ancestorChainMatrix(el, rootSvg) : null;
        }
    }

    function isIdentitySvgMatrix(m) {
        if (!m) {
            return true;
        }
        return (
            Math.abs((m.a || 0) - 1) < MATRIX_EPS &&
            Math.abs(m.b || 0) < MATRIX_EPS &&
            Math.abs(m.c || 0) < MATRIX_EPS &&
            Math.abs((m.d || 0) - 1) < MATRIX_EPS &&
            Math.abs(m.e || 0) < MATRIX_EPS &&
            Math.abs(m.f || 0) < MATRIX_EPS
        );
    }

    /**
     * Bake an SVGMatrix into path data via Paper.js.
     * Paper parses M/L/H/V/C/S/Q/T/A/Z (arcs → cubic curves), then transforms
     * all segments so nested scale/rotate/skew stay correct.
     */
    function applySvgMatrixToPathData(d, svgMatrix, options) {
        if (options && options.numeric) {
            // e6: one pure numeric pass (no Paper.js); Weld keeps the legacy Paper path below.
            return d ? transformPathData(d, svgMatrix || null, options) : "";
        }
        if (!d || !svgMatrix) {
            return d || "";
        }
        if (isIdentitySvgMatrix(svgMatrix)) {
            return d;
        }

        const item = createPathItem(d);
        if (!item) {
            return "";
        }

        try {
            try {
                item.applyMatrix = true;
            } catch (e) {
                // ignore
            }
            // Paper.Matrix(a, b, c, d, tx, ty) matches SVGMatrix a..f.
            item.transform(
                new paper.Matrix(
                    svgMatrix.a,
                    svgMatrix.b,
                    svgMatrix.c,
                    svgMatrix.d,
                    svgMatrix.e,
                    svgMatrix.f
                )
            );
            return itemToPathData(item) || "";
        } finally {
            dropItem(item);
        }
    }

    function elementTagName(el) {
        return String(el && el.tagName ? el.tagName : "")
            .toLowerCase()
            .replace(/^.*:/, "");
    }

    /**
     * Convert an SVG graphics element into local path data (element user space).
     * When rootSvg is provided, strips the element's own transform before import
     * so the relative CTM bake below does not double-apply it.
     */
    function localElementPathData(el, stripTransform) {
        if (!el) {
            return "";
        }

        const tag = elementTagName(el);

        if (tag === "path") {
            return el.getAttribute("d") || "";
        }

        ensurePaper();
        let imported = null;
        try {
            let source = el;
            if (stripTransform) {
                source = el.cloneNode(true);
                source.removeAttribute("transform");
                try {
                    if (source.style && typeof source.style.removeProperty === "function") {
                        source.style.removeProperty("transform");
                    }
                } catch (styleErr) {
                    // ignore
                }
            }
            imported = paper.project.importSVG(source, {
                expandShapes: true,
                insert: false,
            });
            return itemToPathData(imported);
        } catch (e) {
            return "";
        } finally {
            dropItem(imported);
        }
    }

    /**
     * Convert an SVG graphics element (rect/circle/path/...) into path data.
     * Optional rootSvg: bake el's matrix relative to rootSvg into the path
     * (ancestor groups, normalize translate wrap, element transform).
     * When omitted, keeps backward-compatible local path data (no relative CTM bake).
     */
    function elementUserPathData(el, options) {
        if (options && options.numeric) {
            // e6: numeric primitives -> path (no Paper.js importSVG).
            return elementUserPathDataNumeric(el);
        }
        return localElementPathData(el, true);
    }

    function elementToPathData(el, rootSvg) {
        if (!el) {
            return "";
        }

        const d = localElementPathData(el, !!rootSvg);
        if (!d || !rootSvg) {
            return d;
        }

        const matrix = getElementMatrixRelativeToRoot(el, rootSvg);
        if (!matrix || isIdentitySvgMatrix(matrix)) {
            return d;
        }

        return applySvgMatrixToPathData(d, matrix);
    }

    // ---- e6 Single Matrix Export: pure numeric matrix/path helpers (no Paper.js) ----

    var IDENTITY = Object.freeze({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });

    function plainMatrix(m) {
        if (!m) {
            return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
        }
        return {
            a: Number(m.a),
            b: Number(m.b),
            c: Number(m.c),
            d: Number(m.d),
            e: Number(m.e),
            f: Number(m.f),
        };
    }

    /**
     * SVG matrix product p x q (a..f): the result applies q first, then p
     * (same convention as SVGMatrix.multiply / transform="p q").
     * Any number of matrices: multiplyMatrices(m1, m2, m3) = m1 x m2 x m3.
     */
    function multiplyMatrices() {
        var out = plainMatrix(null);
        for (var i = 0; i < arguments.length; i++) {
            var q = arguments[i] ? plainMatrix(arguments[i]) : IDENTITY;
            var p = out;
            out = {
                a: p.a * q.a + p.c * q.b,
                b: p.b * q.a + p.d * q.b,
                c: p.a * q.c + p.c * q.d,
                d: p.b * q.c + p.d * q.d,
                e: p.a * q.e + p.c * q.f + p.e,
                f: p.b * q.e + p.d * q.f + p.f,
            };
        }
        return out;
    }

    /** Own transform attribute of one element as a plain matrix (identity when none). */
    function ownTransformMatrix(el) {
        try {
            var list = el.transform && el.transform.baseVal;
            var t = list && list.numberOfItems ? list.consolidate() : null;
            return plainMatrix(t ? t.matrix : null);
        } catch (e) {
            return plainMatrix(null);
        }
    }

    /**
     * Fallback when the browser has no CTM (element not rendered, e.g. display:none ancestor):
     * product of transform attributes from rootSvg (exclusive) down to el (inclusive).
     * Nested <svg> viewports are not modelled here (the CTM path handles them).
     */
    function ancestorChainMatrix(el, rootSvg) {
        var chain = [];
        for (var n = el; n && n.nodeType === 1 && n !== rootSvg; n = n.parentNode) {
            chain.unshift(ownTransformMatrix(n));
        }
        return multiplyMatrices.apply(null, chain);
    }

    /** Product of a transform list's items (does NOT consolidate, so the attribute is untouched). */
    function transformListMatrix(el) {
        var list = null;
        try {
            list = el.transform && el.transform.baseVal;
        } catch (e) {
            list = null;
        }
        if (!list || !list.numberOfItems) {
            return null;
        }
        var ms = [];
        for (var i = 0; i < list.numberOfItems; i++) {
            ms.push(list.getItem(i).matrix);
        }
        return multiplyMatrices.apply(null, ms);
    }

    var cssTransformRootCache = typeof WeakMap === "function" ? new WeakMap() : null;

    /** True when a <style> inside rootSvg may set a CSS transform (then only the CTM is exact). */
    function rootHasCssTransform(rootSvg) {
        if (cssTransformRootCache && cssTransformRootCache.has(rootSvg)) {
            return cssTransformRootCache.get(rootSvg);
        }
        var hit = false;
        try {
            var styles = rootSvg.querySelectorAll("style");
            for (var i = 0; i < styles.length && !hit; i++) {
                hit = /transform|rotate|scale|translate/i.test(styles[i].textContent || "");
            }
        } catch (e) {
            hit = true;
        }
        if (cssTransformRootCache) {
            cssTransformRootCache.set(rootSvg, hit);
        }
        return hit;
    }

    /**
     * e6: el -> rootSvg user units from the transform attributes alone (no getCTM, so no forced
     * style/layout), or null when that would not be exact: nested <svg>/<symbol>/<foreignObject>
     * viewports, CSS transform / transform-origin (style attribute, presentation attribute or a
     * <style> rule), or el not inside rootSvg. Callers then use the CTM.
     */
    function simpleChainMatrix(el, rootSvg) {
        if (rootHasCssTransform(rootSvg)) {
            return null;
        }
        var ms = [];
        var n = el;
        for (; n && n.nodeType === 1 && n !== rootSvg; n = n.parentNode) {
            var tag = elementTagName(n);
            if (tag === "svg" || tag === "symbol" || tag === "foreignobject") {
                return null;
            }
            if (
                n.hasAttribute("transform-origin") ||
                n.hasAttribute("transform-box") ||
                /transform|rotate|scale|translate/i.test(n.getAttribute("style") || "")
            ) {
                return null;
            }
            var t = transformListMatrix(n);
            if (t) {
                ms.unshift(t);
            }
        }
        if (n !== rootSvg) {
            return null;
        }
        return multiplyMatrices.apply(null, ms);
    }

    var PATH_ARGS = { m: 2, l: 2, h: 1, v: 1, c: 6, s: 4, q: 4, t: 2, a: 7, z: 0 };

    /** Tokenise SVG path data: [{ cmd, args[] }] exactly as written (arc flags may be packed). */
    function tokenizePathData(d) {
        var s = String(d || "");
        var n = s.length;
        var i = 0;
        var out = [];
        var cur = null;
        var isSep = function (ch) {
            return ch === " " || ch === "," || ch === "\t" || ch === "\n" || ch === "\r" || ch === "\f";
        };
        var numRe = /[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/y;
        while (i < n) {
            var ch = s.charAt(i);
            if (isSep(ch)) {
                i++;
                continue;
            }
            if (/[MmZzLlHhVvCcSsQqTtAa]/.test(ch)) {
                cur = { cmd: ch, args: [] };
                out.push(cur);
                i++;
                continue;
            }
            if (!cur) {
                return null; // data before the first command: invalid
            }
            var lc = cur.cmd.toLowerCase();
            var k = cur.args.length % 7;
            if (lc === "a" && (k === 3 || k === 4)) {
                // Arc flags: a single 0/1 character, separators optional.
                if (ch !== "0" && ch !== "1") {
                    return out.length ? out : null;
                }
                cur.args.push(ch === "1" ? 1 : 0);
                i++;
                continue;
            }
            numRe.lastIndex = i;
            var m = numRe.exec(s);
            if (!m) {
                break; // invalid character: render up to here (SVG error handling)
            }
            cur.args.push(parseFloat(m[0]));
            i = numRe.lastIndex;
        }
        return out;
    }

    /** Elliptical arc (endpoint form) -> cubic Bezier segments [[c1x,c1y,c2x,c2y,x,y], ...]. */
    function arcToCubics(x1, y1, rx, ry, phiDeg, large, sweep, x2, y2) {
        if (x1 === x2 && y1 === y2) {
            return [];
        }
        rx = Math.abs(rx);
        ry = Math.abs(ry);
        if (!(rx > 0) || !(ry > 0)) {
            return null; // straight line
        }
        var phi = ((phiDeg % 360) * Math.PI) / 180;
        var cos = Math.cos(phi);
        var sin = Math.sin(phi);
        var dx2 = (x1 - x2) / 2;
        var dy2 = (y1 - y2) / 2;
        var x1p = cos * dx2 + sin * dy2;
        var y1p = -sin * dx2 + cos * dy2;
        var lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
        if (lambda > 1) {
            var sl = Math.sqrt(lambda);
            rx *= sl;
            ry *= sl;
        }
        var rx2 = rx * rx;
        var ry2 = ry * ry;
        var num = rx2 * ry2 - rx2 * y1p * y1p - ry2 * x1p * x1p;
        var den = rx2 * y1p * y1p + ry2 * x1p * x1p;
        var coef = den > 0 ? Math.sqrt(Math.max(0, num / den)) : 0;
        if (!!large === !!sweep) {
            coef = -coef;
        }
        var cxp = (coef * rx * y1p) / ry;
        var cyp = (-coef * ry * x1p) / rx;
        var cx = cos * cxp - sin * cyp + (x1 + x2) / 2;
        var cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
        var ang = function (ux, uy, vx, vy) {
            var a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
            return a;
        };
        var ux = (x1p - cxp) / rx;
        var uy = (y1p - cyp) / ry;
        var vx = (-x1p - cxp) / rx;
        var vy = (-y1p - cyp) / ry;
        var theta = ang(1, 0, ux, uy);
        var delta = ang(ux, uy, vx, vy);
        if (!sweep && delta > 0) {
            delta -= 2 * Math.PI;
        } else if (sweep && delta < 0) {
            delta += 2 * Math.PI;
        }
        var segs = Math.max(1, Math.ceil(Math.abs(delta) / (Math.PI / 2) - 1e-9));
        var inc = delta / segs;
        var kappa = (4 / 3) * Math.tan(inc / 4);
        var out = [];
        var pt = function (t) {
            var ct = Math.cos(t);
            var st = Math.sin(t);
            return {
                x: cx + rx * ct * cos - ry * st * sin,
                y: cy + rx * ct * sin + ry * st * cos,
                dx: -rx * st * cos - ry * ct * sin,
                dy: -rx * st * sin + ry * ct * cos,
            };
        };
        var p0 = pt(theta);
        for (var k = 0; k < segs; k++) {
            var t1 = theta + inc * (k + 1);
            var p1 = pt(t1);
            var ex = k === segs - 1 ? x2 : p1.x;
            var ey = k === segs - 1 ? y2 : p1.y;
            out.push([p0.x + kappa * p0.dx, p0.y + kappa * p0.dy, p1.x - kappa * p1.dx, p1.y - kappa * p1.dy, ex, ey]);
            p0 = p1;
        }
        return out;
    }

    /**
     * Normalise path data to absolute M / L / C / Z (H,V -> L; S,Q,T -> exact cubic; A -> cubic
     * arcs, like Paper.js). Returns [{ c, p[] }] or null when the data is unusable.
     */
    function normalizePathData(d) {
        var toks = tokenizePathData(d);
        if (!toks || !toks.length) {
            return null;
        }
        var out = [];
        var x = 0;
        var y = 0;
        var sx = 0;
        var sy = 0;
        var prevC2 = null; // last cubic 2nd control point (for S)
        var prevQ = null; // last quadratic control point (for T)
        var started = false;
        for (var ti = 0; ti < toks.length; ti++) {
            var cmd = toks[ti].cmd;
            var args = toks[ti].args;
            var lc = cmd.toLowerCase();
            var rel = cmd !== cmd.toUpperCase();
            var n = PATH_ARGS[lc];
            if (lc === "z") {
                if (started) {
                    out.push({ c: "Z", p: [] });
                }
                x = sx;
                y = sy;
                prevC2 = null;
                prevQ = null;
                continue;
            }
            if (!started && lc !== "m") {
                return out.length ? out : null; // must start with a moveto
            }
            var bad = args.length < n || args.length % n !== 0; // SVG error: render up to it
            for (var j = 0; j + n <= args.length; j += n) {
                var a = args.slice(j, j + n);
                var ox = rel ? x : 0;
                var oy = rel ? y : 0;
                var curLc = lc;
                if (lc === "m" && j > 0) {
                    curLc = "l"; // implicit lineto after moveto
                }
                if (curLc === "m") {
                    x = sx = ox + a[0];
                    y = sy = oy + a[1];
                    out.push({ c: "M", p: [x, y] });
                    started = true;
                    prevC2 = prevQ = null;
                } else if (curLc === "l") {
                    x = ox + a[0];
                    y = oy + a[1];
                    out.push({ c: "L", p: [x, y] });
                    prevC2 = prevQ = null;
                } else if (curLc === "h") {
                    x = (rel ? x : 0) + a[0];
                    out.push({ c: "L", p: [x, y] });
                    prevC2 = prevQ = null;
                } else if (curLc === "v") {
                    y = (rel ? y : 0) + a[0];
                    out.push({ c: "L", p: [x, y] });
                    prevC2 = prevQ = null;
                } else if (curLc === "c") {
                    out.push({ c: "C", p: [ox + a[0], oy + a[1], ox + a[2], oy + a[3], ox + a[4], oy + a[5]] });
                    prevC2 = [ox + a[2], oy + a[3]];
                    prevQ = null;
                    x = ox + a[4];
                    y = oy + a[5];
                } else if (curLc === "s") {
                    var c1x = prevC2 ? 2 * x - prevC2[0] : x;
                    var c1y = prevC2 ? 2 * y - prevC2[1] : y;
                    out.push({ c: "C", p: [c1x, c1y, ox + a[0], oy + a[1], ox + a[2], oy + a[3]] });
                    prevC2 = [ox + a[0], oy + a[1]];
                    prevQ = null;
                    x = ox + a[2];
                    y = oy + a[3];
                } else if (curLc === "q" || curLc === "t") {
                    var qx;
                    var qy;
                    var ex;
                    var ey;
                    if (curLc === "q") {
                        qx = ox + a[0];
                        qy = oy + a[1];
                        ex = ox + a[2];
                        ey = oy + a[3];
                    } else {
                        qx = prevQ ? 2 * x - prevQ[0] : x;
                        qy = prevQ ? 2 * y - prevQ[1] : y;
                        ex = ox + a[0];
                        ey = oy + a[1];
                    }
                    // Exact degree elevation.
                    out.push({
                        c: "C",
                        p: [x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), ex + (2 / 3) * (qx - ex), ey + (2 / 3) * (qy - ey), ex, ey],
                    });
                    prevQ = [qx, qy];
                    prevC2 = null;
                    x = ex;
                    y = ey;
                } else if (curLc === "a") {
                    var ax = ox + a[5];
                    var ay = oy + a[6];
                    var cubics = arcToCubics(x, y, a[0], a[1], a[2], a[3], a[4], ax, ay);
                    if (cubics === null) {
                        out.push({ c: "L", p: [ax, ay] });
                    } else {
                        for (var ci = 0; ci < cubics.length; ci++) {
                            out.push({ c: "C", p: cubics[ci] });
                        }
                    }
                    prevC2 = prevQ = null;
                    x = ax;
                    y = ay;
                }
            }
            if (bad) {
                break;
            }
        }
        return out;
    }

    function formatPathNumber(v, decimals) {
        var f = Math.pow(10, decimals);
        var r = Math.round(v * f) / f;
        if (r === 0 || Object.is(r, -0)) {
            return "0";
        }
        return String(r);
    }

    /**
     * Apply an SVG matrix (a..f) to path data ONCE, numerically: every command is normalised
     * (H/V -> L, S/Q/T -> exact cubic, A -> cubic arcs as Paper.js did) and each point is mapped
     * by the matrix (affine maps keep Bezier curves exact). No Paper.js parse/serialize.
     * Output style matches the former Paper.js serialisation: absolute M, then relative l/h/v/c
     * and z. Relative values are differences of the ROUNDED absolute points, so rounding never
     * accumulates along a subpath. options.decimals (default 3; Corel units 0.01 mm -> 1e-5 mm),
     * options.absolute (emit absolute M/L/C/Z instead). Returns "" for unusable data.
     */
    function transformPathData(d, matrix, options) {
        var segs = normalizePathData(d);
        if (!segs || !segs.length) {
            return "";
        }
        var m = plainMatrix(matrix);
        var dec = options && Number.isFinite(Number(options.decimals)) ? Number(options.decimals) : 3;
        var absolute = !!(options && options.absolute);
        var f = Math.pow(10, dec);
        var rnd = function (v) {
            var r = Math.round(v * f) / f;
            return r === 0 ? 0 : r;
        };
        var fmt = function (v) {
            return formatPathNumber(v, dec);
        };
        var parts = [];
        var cx = 0;
        var cy = 0;
        var sx = 0;
        var sy = 0;
        for (var i = 0; i < segs.length; i++) {
            var s = segs[i];
            if (s.c === "Z") {
                parts.push(absolute ? "Z" : "z");
                cx = sx;
                cy = sy;
                continue;
            }
            var pts = [];
            for (var k = 0; k < s.p.length; k += 2) {
                var px = s.p[k];
                var py = s.p[k + 1];
                pts.push(rnd(m.a * px + m.c * py + m.e), rnd(m.b * px + m.d * py + m.f));
            }
            var ex = pts[pts.length - 2];
            var ey = pts[pts.length - 1];
            if (absolute || s.c === "M") {
                var nums = [];
                for (var a = 0; a < pts.length; a += 2) {
                    nums.push(fmt(pts[a]) + "," + fmt(pts[a + 1]));
                }
                parts.push(s.c + nums.join(" "));
            } else if (s.c === "L") {
                var dx = rnd(ex - cx);
                var dy = rnd(ey - cy);
                parts.push(dy === 0 && dx !== 0 ? "h" + fmt(dx) : dx === 0 && dy !== 0 ? "v" + fmt(dy) : "l" + fmt(dx) + "," + fmt(dy));
            } else {
                var rel = [];
                for (var b = 0; b < pts.length; b += 2) {
                    rel.push(fmt(rnd(pts[b] - cx)) + "," + fmt(rnd(pts[b + 1] - cy)));
                }
                parts.push("c" + rel.join(" "));
            }
            if (s.c === "M") {
                sx = ex;
                sy = ey;
            }
            cx = ex;
            cy = ey;
        }
        return parts.join("");
    }

    function svgLength(el, name) {
        try {
            var an = el[name];
            if (an && an.baseVal && typeof an.baseVal.value === "number") {
                return an.baseVal.value;
            }
        } catch (e) {
            // fall through
        }
        var v = parseFloat(el.getAttribute(name));
        return Number.isFinite(v) ? v : 0;
    }

    var KAPPA = 0.5522847498307936;

    function ellipseD(cx, cy, rx, ry) {
        var kx = rx * KAPPA;
        var ky = ry * KAPPA;
        return (
            "M" + (cx + rx) + "," + cy +
            "C" + (cx + rx) + "," + (cy + ky) + " " + (cx + kx) + "," + (cy + ry) + " " + cx + "," + (cy + ry) +
            "C" + (cx - kx) + "," + (cy + ry) + " " + (cx - rx) + "," + (cy + ky) + " " + (cx - rx) + "," + cy +
            "C" + (cx - rx) + "," + (cy - ky) + " " + (cx - kx) + "," + (cy - ry) + " " + cx + "," + (cy - ry) +
            "C" + (cx + kx) + "," + (cy - ry) + " " + (cx + rx) + "," + (cy - ky) + " " + (cx + rx) + "," + cy +
            "Z"
        );
    }

    function pointsAttrList(el) {
        var pts = [];
        try {
            var list = el.points;
            if (list && typeof list.numberOfItems === "number") {
                for (var i = 0; i < list.numberOfItems; i++) {
                    var p = list.getItem(i);
                    pts.push([p.x, p.y]);
                }
                return pts;
            }
        } catch (e) {
            pts = [];
        }
        var nums = String(el.getAttribute("points") || "").match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g) || [];
        for (var j = 0; j + 1 < nums.length; j += 2) {
            pts.push([parseFloat(nums[j]), parseFloat(nums[j + 1])]);
        }
        return pts;
    }

    /**
     * Element geometry in its OWN user space (no transform of the element or its ancestors),
     * computed numerically (no Paper.js): rect (rx/ry per SVG, clamped), circle, ellipse, line,
     * polygon, polyline, path (its d as written). "" when the element renders nothing.
     */
    function elementUserPathDataNumeric(el) {
        if (!el) {
            return "";
        }
        var tag = elementTagName(el);
        if (tag === "path") {
            return el.getAttribute("d") || "";
        }
        if (tag === "rect") {
            var x = svgLength(el, "x");
            var y = svgLength(el, "y");
            var w = svgLength(el, "width");
            var h = svgLength(el, "height");
            if (!(w > 0) || !(h > 0)) {
                return "";
            }
            var hasRx = el.hasAttribute("rx");
            var hasRy = el.hasAttribute("ry");
            var rx = hasRx ? svgLength(el, "rx") : 0;
            var ry = hasRy ? svgLength(el, "ry") : 0;
            if (hasRx && !hasRy) {
                ry = rx;
            } else if (hasRy && !hasRx) {
                rx = ry;
            }
            rx = Math.min(Math.max(0, rx), w / 2);
            ry = Math.min(Math.max(0, ry), h / 2);
            if (!(rx > 0) || !(ry > 0)) {
                return "M" + x + "," + y + "L" + (x + w) + "," + y + "L" + (x + w) + "," + (y + h) + "L" + x + "," + (y + h) + "Z";
            }
            var kx = rx * (1 - KAPPA);
            var ky = ry * (1 - KAPPA);
            var r = x + w;
            var b = y + h;
            return (
                "M" + (x + rx) + "," + y +
                "L" + (r - rx) + "," + y +
                "C" + (r - kx) + "," + y + " " + r + "," + (y + ky) + " " + r + "," + (y + ry) +
                "L" + r + "," + (b - ry) +
                "C" + r + "," + (b - ky) + " " + (r - kx) + "," + b + " " + (r - rx) + "," + b +
                "L" + (x + rx) + "," + b +
                "C" + (x + kx) + "," + b + " " + x + "," + (b - ky) + " " + x + "," + (b - ry) +
                "L" + x + "," + (y + ry) +
                "C" + x + "," + (y + ky) + " " + (x + kx) + "," + y + " " + (x + rx) + "," + y +
                "Z"
            );
        }
        if (tag === "circle") {
            var cr = svgLength(el, "r");
            return cr > 0 ? ellipseD(svgLength(el, "cx"), svgLength(el, "cy"), cr, cr) : "";
        }
        if (tag === "ellipse") {
            var erx = svgLength(el, "rx");
            var ery = svgLength(el, "ry");
            // SVG 2 "auto": a missing radius takes the other one.
            if (!el.hasAttribute("rx") && el.hasAttribute("ry")) {
                erx = ery;
            } else if (!el.hasAttribute("ry") && el.hasAttribute("rx")) {
                ery = erx;
            }
            return erx > 0 && ery > 0 ? ellipseD(svgLength(el, "cx"), svgLength(el, "cy"), erx, ery) : "";
        }
        if (tag === "line") {
            return "M" + svgLength(el, "x1") + "," + svgLength(el, "y1") + "L" + svgLength(el, "x2") + "," + svgLength(el, "y2");
        }
        if (tag === "polygon" || tag === "polyline") {
            var pts = pointsAttrList(el);
            if (pts.length < 2) {
                return "";
            }
            var dd = "M" + pts[0][0] + "," + pts[0][1];
            for (var i = 1; i < pts.length; i++) {
                dd += "L" + pts[i][0] + "," + pts[i][1];
            }
            return tag === "polygon" ? dd + "Z" : dd;
        }
        return "";
    }

    global.DesignGeometry = Object.freeze({
        ensurePaper,
        getPathBounds,
        transformPath,
        rotatePathAround,
        elementToPathData,
        elementUserPathData,
        applySvgMatrixToPathData,
        getElementMatrixRelativeToRoot,
        // e6 Single Matrix Export (numeric, no Paper.js):
        multiplyMatrices,
        transformPathData,
        normalizePathData,
        elementUserPathDataNumeric,
    });
})(window);
