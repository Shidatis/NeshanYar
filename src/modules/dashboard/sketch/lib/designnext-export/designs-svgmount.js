/**
 * DesignSvgMount — moved verbatim from designs.js (designs-svgmount.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            applySvgStyles,
            attachCommonBoxChrome,
            elementBBoxInSvgUserSpace,
            extractCssColor,
            isInvisibleFrameRect,
            normalizeBoxStrokeModel,
        } = editor;

        function parseSvgLength(value, fallback) {
            if (value == null || value === "") {
                return fallback;
            }
            const str = String(value).trim();
            const num = parseFloat(str);
            if (!Number.isFinite(num)) {
                return fallback;
            }
            // تبدیل به پیکسل صفحه (۹۶ppi) — همان مقیاس خط‌کش/بوم
            if (/mm\s*$/i.test(str)) {
                return num * (__S.CSS_PPI / 25.4);
            }
            if (/cm\s*$/i.test(str)) {
                return num * (__S.CSS_PPI / 2.54);
            }
            if (/m\s*$/i.test(str)) {
                return num * (__S.CSS_PPI / 0.0254);
            }
            if (/in\s*$/i.test(str)) {
                return num * __S.CSS_PPI;
            }
            if (/pt\s*$/i.test(str)) {
                return num * (__S.CSS_PPI / 72);
            }
            if (/pc\s*$/i.test(str)) {
                return num * (__S.CSS_PPI / 6);
            }
            // px یا بدون واحد
            return Math.abs(num) > 0 ? Math.abs(num) : fallback;
        }

        function inferUnitsPerCm(svg, declaredVb) {
            const wAttr = svg.getAttribute("width");
            if (!declaredVb || !(declaredVb.width > 0) || !wAttr) {
                return 1000; // پیش‌فرض Corel: ۱۰۰۰ واحد = ۱cm
            }
            const str = String(wAttr).trim();
            const num = parseFloat(str);
            if (!(num > 0)) {
                return 1000;
            }
            if (/cm\s*$/i.test(str)) {
                return declaredVb.width / num;
            }
            if (/mm\s*$/i.test(str)) {
                return declaredVb.width / (num / 10);
            }
            if (/in\s*$/i.test(str)) {
                return declaredVb.width / (num * 2.54);
            }
            if (/m\s*$/i.test(str)) {
                return declaredVb.width / (num * 100);
            }
            // width بر حسب px و viewBox هم‌اندازه → واحد viewBox = px
            if (/px\s*$/i.test(str) || !/[a-z%]/i.test(str.replace(/[\d.\s+-eE]/g, ""))) {
                return null;
            }
            return 1000;
        }

        function svgViewBoxToPagePx(viewBox, unitsPerCm) {
            if (!viewBox) {
                return { width: 100, height: 100 };
            }
            if (unitsPerCm == null) {
                return {
                    width: Math.max(1, viewBox.width),
                    height: Math.max(1, viewBox.height),
                };
            }
            const pxPerCm = __S.CSS_PPI / 2.54;
            return {
                width: Math.max(1, (viewBox.width / unitsPerCm) * pxPerCm),
                height: Math.max(1, (viewBox.height / unitsPerCm) * pxPerCm),
            };
        }

        function sanitizeSvgRoot(svg) {
            const forbidden = ["script", "foreignObject", "iframe", "embed", "object", "audio", "video", "metadata"];
            forbidden.forEach(function (tag) {
                Array.from(svg.getElementsByTagName(tag)).forEach(function (node) {
                    node.parentNode && node.parentNode.removeChild(node);
                });
            });
            const walk = function (node) {
                if (!node || node.nodeType !== 1) {
                    return;
                }
                Array.from(node.attributes || []).forEach(function (attr) {
                    const name = attr.name.toLowerCase();
                    const val = String(attr.value || "");
                    if (name.startsWith("on") || /javascript:/i.test(val) || /data:text\/html/i.test(val)) {
                        node.removeAttribute(attr.name);
                    }
                    if ((name === "href" || name === "xlink:href") && /^\s*https?:/i.test(val)) {
                        node.removeAttribute(attr.name);
                    }
                });
                Array.from(node.children || []).forEach(walk);
            };
            walk(svg);
            return svg;
        }

        function maxStrokeExtent(root) {
            let max = 0;
            const classStrokeWidthMap = {};
            const styleRoot = root && root.ownerSVGElement ? root.ownerSVGElement : root;
            if (styleRoot && styleRoot.querySelectorAll) {
                Array.from(styleRoot.querySelectorAll("style")).forEach(function (styleEl) {
                    const css = styleEl.textContent || "";
                    const ruleRe = /\.([A-Za-z_][\w-]*)\s*\{([^}]*)\}/g;
                    let ruleMatch;
                    while ((ruleMatch = ruleRe.exec(css))) {
                        const swRaw = extractCssColor(ruleMatch[2], "stroke-width");
                        const swNum = parseFloat(swRaw);
                        if (Number.isFinite(swNum) && swNum > 0) {
                            classStrokeWidthMap[ruleMatch[1]] = swNum;
                        }
                    }
                });
            }
            const readWidth = function (el) {
                if (!el || !el.getAttribute) {
                    return;
                }
                const attr = parseFloat(el.getAttribute("stroke-width"));
                if (Number.isFinite(attr) && attr > max) {
                    max = attr;
                }
                const style = el.getAttribute("style") || "";
                const m = style.match(/stroke-width\s*:\s*([\d.]+)/i);
                if (m) {
                    const n = parseFloat(m[1]);
                    if (Number.isFinite(n) && n > max) {
                        max = n;
                    }
                }
                const classes = String(el.getAttribute("class") || "").split(/\s+/);
                classes.forEach(function (cls) {
                    if (cls && classStrokeWidthMap[cls] > max) {
                        max = classStrokeWidthMap[cls];
                    }
                });
            };
            readWidth(root);
            Array.from(
                root.querySelectorAll("path, polygon, polyline, rect, circle, ellipse, line, text, g, use")
            ).forEach(readWidth);
            return max * 0.5;
        }


        function measureSvgContentBox(svg) {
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
            host.appendChild(clone);
            document.body.appendChild(host);

            try {
                let box = null;
                if (typeof clone.getBBox === "function") {
                    try {
                        const b = clone.getBBox();
                        if (b && b.width > 0.01 && b.height > 0.01) {
                            box = { x: b.x, y: b.y, width: b.width, height: b.height };
                        }
                    } catch (e) {
                        box = null;
                    }
                }

                if (!box) {
                    let minX = Infinity;
                    let minY = Infinity;
                    let maxX = -Infinity;
                    let maxY = -Infinity;
                    let found = false;
                    const shapes = clone.querySelectorAll(
                        "path, polygon, polyline, rect, circle, ellipse, line, text, use, image"
                    );
                    shapes.forEach(function (el) {
                        try {
                            if (isInvisibleFrameRect(el) || el.closest("[data-outside-stroke='1']")) {
                                return;
                            }
                            const b = elementBBoxInSvgUserSpace(el, clone);
                            if (!b) {
                                return;
                            }
                            found = true;
                            minX = Math.min(minX, b.x);
                            minY = Math.min(minY, b.y);
                            maxX = Math.max(maxX, b.x + b.width);
                            maxY = Math.max(maxY, b.y + b.height);
                        } catch (e) {
                            // نادیده
                        }
                    });
                    if (found && maxX > minX && maxY > minY) {
                        box = { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
                    }
                }

                if (!box) {
                    return null;
                }
                // Half stroke only — avoid inventing empty margin that explodes chrome.
                const pad = maxStrokeExtent(clone);
                return {
                    x: box.x - pad,
                    y: box.y - pad,
                    width: box.width + pad * 2,
                    height: box.height + pad * 2,
                };
            } catch (e) {
                return null;
            } finally {
                host.remove();
            }
        }

        function readDeclaredViewBox(svg) {
            const raw = (svg.getAttribute("viewBox") || svg.getAttribute("viewbox") || "").trim();
            const vb = raw.split(/[\s,]+/).map(Number);
            if (vb.length === 4 && vb.every(function (n) { return Number.isFinite(n); }) && vb[2] > 0 && vb[3] > 0) {
                return { x: vb[0], y: vb[1], width: vb[2], height: vb[3] };
            }
            return null;
        }

        /**
         * محتوا را به مبدأ منتقل می‌کند و viewBox را دقیقاً دور همان محتوا می‌بندد.
         * از ورق بزرگ Corel (مثلاً 320cm) به‌عنوان کادر استفاده نمی‌کنیم.
         */
        function normalizeSvgContentIntoFrame(svg) {
            const content = measureSvgContentBox(svg);

            if (!content || !(content.width > 0 && content.height > 0)) {
                const declared = readDeclaredViewBox(svg);
                if (declared) {
                    svg.setAttribute("viewBox", "0 0 " + declared.width + " " + declared.height);
                    return { x: 0, y: 0, width: declared.width, height: declared.height };
                }
                const width = parseSvgLength(svg.getAttribute("width"), 100);
                const height = parseSvgLength(svg.getAttribute("height"), 100);
                svg.setAttribute("viewBox", "0 0 " + width + " " + height);
                return { x: 0, y: 0, width: width, height: height };
            }

            // Tight frame around content (stroke pad already applied in measureSvgContentBox).
            // No extra geometric margin — selection chrome must sit on the true AABB.
            const pad = 0;
            const frame = {
                x: 0,
                y: 0,
                width: content.width,
                height: content.height,
            };

            const ns = "http://www.w3.org/2000/svg";
            const wrap = svg.ownerDocument.createElementNS(ns, "g");
            // فقط جابه‌جایی داده به داخل کادر (بدون مقیاس‌کردن به ورق عظیم)
            wrap.setAttribute(
                "transform",
                "translate(" + (pad - content.x) + " " + (pad - content.y) + ")"
            );
            wrap.setAttribute("data-normalized", "1");

            const keepOut = { defs: 1, style: 1, title: 1, desc: 1, metadata: 1 };
            const toMove = [];
            Array.from(svg.childNodes).forEach(function (node) {
                if (node.nodeType === 1) {
                    const tag = String(node.tagName || "")
                        .toLowerCase()
                        .replace(/^.*:/, "");
                    if (keepOut[tag]) {
                        return;
                    }
                    toMove.push(node);
                }
            });
            toMove.forEach(function (node) {
                wrap.appendChild(node);
            });
            svg.appendChild(wrap);

            svg.setAttribute("viewBox", "0 0 " + frame.width + " " + frame.height);
            svg.removeAttribute("width");
            svg.removeAttribute("height");
            return frame;
        }

        function extractSvgViewBox(svg) {
            // بعد از normalize معمولاً viewBox از ۰ شروع می‌شود
            const declared = readDeclaredViewBox(svg);
            if (declared) {
                return declared;
            }
            const contentBox = measureSvgContentBox(svg);
            if (contentBox) {
                return { x: 0, y: 0, width: contentBox.width, height: contentBox.height };
            }
            const width = parseSvgLength(svg.getAttribute("width"), 100);
            const height = parseSvgLength(svg.getAttribute("height"), 100);
            return { x: 0, y: 0, width: width, height: height };
        }

        function mountSvgInto(container, markup, options) {
            container.replaceChildren();
            const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
            if (doc.querySelector("parsererror")) {
                return null;
            }
            const parsed = doc.documentElement;
            if (!parsed || String(parsed.tagName).toLowerCase() !== "svg") {
                return null;
            }
            const liveSvg = document.importNode(parsed, true);
            liveSvg.removeAttribute("width");
            liveSvg.removeAttribute("height");
            liveSvg.setAttribute("width", "100%");
            liveSvg.setAttribute("height", "100%");
            liveSvg.setAttribute(
                "preserveAspectRatio",
                (options && options.preserveAspectRatio) || "xMidYMid meet"
            );
            liveSvg.style.width = "100%";
            liveSvg.style.height = "100%";
            liveSvg.style.display = "block";
            liveSvg.style.maxWidth = "100%";
            liveSvg.style.maxHeight = "100%";
            liveSvg.style.overflow = "visible";
            container.appendChild(liveSvg);
            return liveSvg;
        }

        /** Place box.el among canvas children so DOM order matches boxes[] stack (bottom→top). */
        function mountBoxElementOnCanvas(el, box) {
            if (!__S.els.canvas || !el) {
                return;
            }
            // insertBefore/appendChild detach the node first. Detaching the box
            // blurs its textarea, so the caret never sticks and typing is dropped.
            if (
                el.parentNode === __S.els.canvas &&
                box &&
                box.input &&
                (box.id === __S.editingId || document.activeElement === box.input)
            ) {
                return;
            }
            const idx = __S.boxes.indexOf(box);
            let anchor = null;
            if (idx >= 0) {
                for (let i = idx + 1; i < __S.boxes.length; i++) {
                    const sibling = __S.boxes[i] && __S.boxes[i].el;
                    if (sibling && sibling.parentNode === __S.els.canvas) {
                        anchor = sibling;
                        break;
                    }
                }
            }
            if (anchor) {
                __S.els.canvas.insertBefore(el, anchor);
            } else {
                __S.els.canvas.appendChild(el);
            }
        }

        /**
         * Paint order is boxes[] (bottom → top), not whichever object was selected.
         * .is-selected must not leave a different order: re-seat DOM siblings and
         * drop any inline z-index so deselect restores the document stack exactly.
         * Gesture classes still supply a temporary raise (CSS z-index 10).
         */
        function syncCanvasStackFromDocument() {
            if (!__S.els.canvas) {
                return;
            }
            __S.boxes.forEach(function (box) {
                if (!box.el) {
                    return;
                }
                mountBoxElementOnCanvas(box.el, box);
                var gesturing =
                    box.el.classList.contains('is-dragging') ||
                    box.el.classList.contains('is-resizing') ||
                    box.el.classList.contains('is-rotating');
                if (!gesturing) {
                    box.el.style.zIndex = '';
                }
            });
        }

        function createSvgElement(box) {
            // Boxes created outside designs.js (designs-weld.js weld / outline results) arrive
            // without stroke fields: treat as NEW. Restore paths normalize as legacy before this.
            normalizeBoxStrokeModel(box, true);
            const el = document.createElement("div");
            el.className = "design-svgbox" + (box.convertedFromText ? " is-curve" : "");
            el.dataset.boxId = String(box.id);

            const inner = document.createElement("div");
            inner.className = "design-svgbox-inner";

            el.appendChild(inner);

            box.el = el;
            box.input = null;
            box.inner = inner;
            box.liveSvg = null;
            mountBoxElementOnCanvas(el, box);

            attachCommonBoxChrome(box, el, box.convertedFromText ? "تغییر اندازه شکل" : "تغییر اندازه SVG");
            applySvgStyles(box);

            if (!box.liveSvg && box.inner && !box.inner.querySelector("svg")) {
                inner.textContent = "SVG قابل نمایش نیست";
                inner.style.color = "#b91c1c";
                inner.style.fontSize = "12px";
                inner.style.padding = "8px";
                inner.style.pointerEvents = "none";
            }
        }

        return {
            parseSvgLength,
            inferUnitsPerCm,
            svgViewBoxToPagePx,
            sanitizeSvgRoot,
            maxStrokeExtent,
            measureSvgContentBox,
            readDeclaredViewBox,
            normalizeSvgContentIntoFrame,
            extractSvgViewBox,
            mountSvgInto,
            mountBoxElementOnCanvas,
            syncCanvasStackFromDocument,
            createSvgElement,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignSvgMount = { create };
})();
