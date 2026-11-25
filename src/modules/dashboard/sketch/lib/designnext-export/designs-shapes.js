/**
 * DesignShapes — moved verbatim from designs.js (designs-shapes.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            createSvgElement,
            defaultStrokeWidthPx,
            ensureCanvasFits,
            normalizeBoxStrokeModel,
            normalizeFillHex,
            placementAtCanvasCenter,
            pushHistory,
            renderList,
            revealCanvasPoint,
            selectBox,
            setStatus,
        } = editor;

        function shapeNum(value) {
            return Math.round(Number(value) * 100) / 100;
        }

        /**
         * چندضلعی منتظم روی بیضی محاط. innerRatio > 0 یعنی ستاره
         * (رأس‌های یک‌درمیان روی شعاع کوچک‌تر).
         */
        function polygonPathD(cx, cy, rx, ry, count, startAngle, innerRatio) {
            const total = innerRatio ? count * 2 : count;
            const step = (Math.PI * 2) / total;
            const parts = [];
            for (let i = 0; i < total; i++) {
                const angle = startAngle + i * step;
                const k = innerRatio && i % 2 ? innerRatio : 1;
                const x = shapeNum(cx + rx * k * Math.cos(angle));
                const y = shapeNum(cy + ry * k * Math.sin(angle));
                parts.push((i ? "L" : "M") + x + "," + y);
            }
            return parts.join(" ") + " Z";
        }

        /** Regular polygon/star path remapped so its vertex AABB fills [0,0,w]×[0,0,h]. */
        function polygonPathDFitted(w, h, count, startAngle, innerRatio) {
            const total = innerRatio ? count * 2 : count;
            const step = (Math.PI * 2) / total;
            const pts = [];
            for (let i = 0; i < total; i++) {
                const angle = startAngle + i * step;
                const k = innerRatio && i % 2 ? innerRatio : 1;
                pts.push({ x: k * Math.cos(angle), y: k * Math.sin(angle) });
            }
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            pts.forEach(function (p) {
                if (p.x < minX) minX = p.x;
                if (p.y < minY) minY = p.y;
                if (p.x > maxX) maxX = p.x;
                if (p.y > maxY) maxY = p.y;
            });
            const bw = maxX - minX || 1;
            const bh = maxY - minY || 1;
            const parts = pts.map(function (p, i) {
                const x = shapeNum(((p.x - minX) / bw) * w);
                const y = shapeNum(((p.y - minY) / bh) * h);
                return (i ? "L" : "M") + x + "," + y;
            });
            return parts.join(" ") + " Z";
        }

        function ellipsePathD(w, h) {
            const rx = shapeNum(w / 2);
            const ry = shapeNum(h / 2);
            const right = shapeNum(w);
            return (
                "M0," + ry +
                " A" + rx + "," + ry + " 0 0,1 " + right + "," + ry +
                " A" + rx + "," + ry + " 0 0,1 0," + ry +
                " Z"
            );
        }

        // شکل‌ها به‌صورت path ساخته می‌شوند تا weld و جدا کردن اجزا رویشان کار کند.
        const SHAPE_DEFS = {
            rect: {
                label: "مستطیل",
                width: 240,
                height: 150,
                build: function (w, h) {
                    return (
                        "M0,0 L" + shapeNum(w) + ",0 L" + shapeNum(w) + "," + shapeNum(h) +
                        " L0," + shapeNum(h) + " Z"
                    );
                },
            },
            ellipse: {
                label: "بیضی",
                width: 240,
                height: 160,
                build: ellipsePathD,
            },
            circle: {
                label: "دایره",
                width: 180,
                height: 180,
                build: ellipsePathD,
            },
            pentagon: {
                label: "پنج‌ضلعی",
                width: 180,
                height: 180,
                build: function (w, h) {
                    return polygonPathDFitted(w, h, 5, -Math.PI / 2, 0);
                },
            },
            star: {
                label: "ستاره",
                width: 190,
                height: 190,
                build: function (w, h) {
                    return polygonPathDFitted(w, h, 5, -Math.PI / 2, 0.382);
                },
            },
            triangle: {
                label: "مثلث",
                width: 180,
                height: 180,
                build: function (w, h) {
                    return polygonPathDFitted(w, h, 3, -Math.PI / 2, 0);
                },
            },
        };

        function sizeAtCurrentZoom(px) {
            const z = __S.zoom > 0 ? __S.zoom : 1;
            const scaled = px / z;
            return Math.max(8, Math.round(scaled * 10) / 10);
        }

        function addShapeItem(kind) {
            const def = SHAPE_DEFS[kind];
            if (!def) {
                return null;
            }
            const width = sizeAtCurrentZoom(def.width);
            const height = sizeAtCurrentZoom(def.height);
            const stroke = normalizeFillHex((__S.els.stroke && __S.els.stroke.value) || "#111827");
            const strokeWidth = defaultStrokeWidthPx();
            const inner =
                '<path fill="none" fill-rule="nonzero" stroke="none" d="' + def.build(width, height) + '"/>';
            const markup =
                '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + width + " " + height +
                '" overflow="visible">' + inner + "</svg>";

            const pos = placementAtCanvasCenter(width, height);
            const x = pos.x;
            const y = pos.y;

            const box = {
                id: __S.nextId++,
                kind: "svg",
                shapeKind: kind,
                name: def.label,
                x: x,
                y: y,
                width: width,
                height: height,
                viewBox: { x: 0, y: 0, width: width, height: height },
                svgMarkup: markup,
                svgInner: inner,
                svgMarkupOriginal: markup,
                svgInnerOriginal: inner,
                unitsPerCm: null,
                fill: "none",
                stroke: stroke,
                strokeWidth: strokeWidth,
                originalFill: "none",
                originalStroke: stroke,
                fillOverride: false,
                strokeOverride: true,
                convertedFromText: false,
                rotation: 0,
                flipX: false,
                flipY: false,
                visible: true,
            };
            normalizeBoxStrokeModel(box, true);

            pushHistory();
            __S.boxes.push(box);
            createSvgElement(box);
            ensureCanvasFits(x + width + __S.CANVAS_GROW_PAD, y + height + __S.CANVAS_GROW_PAD);
            revealCanvasPoint(x + width / 2, y + height / 2);
            selectBox(box.id);
            renderList();
            setStatus("«" + def.label + "» اضافه شد. داخل خالی است؛ از رنگ پر برای پرکردن استفاده کنید.");
            return box;
        }


        function svgLogicalObjectTags() {
            return {
                path: 1,
                rect: 1,
                circle: 1,
                ellipse: 1,
                polygon: 1,
                polyline: 1,
                line: 1,
                g: 1,
                use: 1,
                text: 1,
                image: 1,
            };
        }

        return {
            shapeNum,
            polygonPathD,
            polygonPathDFitted,
            ellipsePathD,
            sizeAtCurrentZoom,
            addShapeItem,
            svgLogicalObjectTags,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignShapes = { create };
})();
