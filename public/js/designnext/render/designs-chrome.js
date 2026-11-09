/**
 * DesignChrome — moved verbatim from designs.js (designs-chrome.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            applyBoxSize,
            applyBoxStyles,
            beginDrag,
            beginPan,
            beginResize,
            beginRotate,
            bindTextHitTesting,
            enterTextEdit,
            fitBoxToText,
            getActiveFillForPanel,
            getBoxChromeLocalAABB,
            getBoxWorldAABB,
            getCanvasPoint,
            getSelectedBoxes,
            isSvgItem,
            mountBoxElementOnCanvas,
            normalizeBoxStrokeModel,
            placeOnCanvas,
            pushHistory,
            remapCharFills,
            rememberTextSelection,
            renderList,
            renderTextColorPreview,
            renderTextInteraction,
            selectBox,
            selectTextClusterAtEvent,
            setFillPanelValue,
            setStatus,
            syncBoxSizePanelFromSelection,
            syncGroupChrome,
            syncSpectrumFromInput,
            toFaDigits,
        } = editor;

        function createResizeHandle(direction, title) {
            const handle = document.createElement("div");
            handle.className = "design-textbox-resize design-textbox-resize-" + direction;
            handle.dataset.resize = direction;
            handle.title = title;
            const cursors = {
                n: "ns-resize",
                s: "ns-resize",
                e: "ew-resize",
                w: "ew-resize",
                ne: "nesw-resize",
                sw: "nesw-resize",
                nw: "nwse-resize",
                se: "nwse-resize",
            };
            handle.style.cursor = cursors[direction] || "nwse-resize";
            return handle;
        }

        /** لنگر مقابل + فاکتور مقیاس برای هر جهت دستگیرهٔ تغییر اندازه. */
        function resizeDirMetrics(direction, startW, startH, dx, dy) {
            const dir = direction || "se";
            let sx = (startW + dx) / startW;
            let sy = (startH + dy) / startH;
            let anchorX = -0.5;
            let anchorY = -0.5;
            if (dir === "e") {
                sx = (startW + dx) / startW;
                sy = 1;
                anchorX = -0.5;
                anchorY = 0;
            } else if (dir === "w") {
                sx = (startW - dx) / startW;
                sy = 1;
                anchorX = 0.5;
                anchorY = 0;
            } else if (dir === "s") {
                sx = 1;
                sy = (startH + dy) / startH;
                anchorX = 0;
                anchorY = -0.5;
            } else if (dir === "n") {
                sx = 1;
                sy = (startH - dy) / startH;
                anchorX = 0;
                anchorY = 0.5;
            } else if (dir === "se") {
                sx = (startW + dx) / startW;
                sy = (startH + dy) / startH;
                anchorX = -0.5;
                anchorY = -0.5;
            } else if (dir === "sw") {
                sx = (startW - dx) / startW;
                sy = (startH + dy) / startH;
                anchorX = 0.5;
                anchorY = -0.5;
            } else if (dir === "ne") {
                sx = (startW + dx) / startW;
                sy = (startH - dy) / startH;
                anchorX = -0.5;
                anchorY = 0.5;
            } else if (dir === "nw") {
                sx = (startW - dx) / startW;
                sy = (startH - dy) / startH;
                anchorX = 0.5;
                anchorY = 0.5;
            }
            return { sx: sx, sy: sy, anchorX: anchorX, anchorY: anchorY };
        }

        function syncBoxChromeSize(box) {
            if (!box || !box.el) {
                return;
            }
            const w = Math.max(1, Number(box.width) || box.el.offsetWidth || 1);
            const h = Math.max(1, Number(box.height) || box.el.offsetHeight || 1);
            const visualMin = Math.min(w, h) * __S.zoom;
            const screen = Math.max(8, Math.min(12, visualMin * 0.06));
            const z = Math.max(0.01, __S.zoom);
            const size = screen / z;
            const border = Math.max(1, 1.5 / z);
            const bb = getBoxChromeLocalAABB(box);
            box.el.style.setProperty("--chrome-size", size + "px");
            // Edge handles are centered with CSS translate; keep nudge at 0 so nothing pushes off-edge.
            box.el.style.setProperty("--chrome-nudge", "0px");
            box.el.style.setProperty("--chrome-border", border + "px");
            // Handle frame = tight geometry AABB (not the possibly-larger layout/viewBox box).
            box.el.style.setProperty("--bb-l", bb.left + "px");
            box.el.style.setProperty("--bb-t", bb.top + "px");
            box.el.style.setProperty("--bb-w", bb.width + "px");
            box.el.style.setProperty("--bb-h", bb.height + "px");
        }

        function syncAllBoxChrome() {
            __S.boxes.forEach(syncBoxChromeSize);
            syncGroupChrome();
        }

        function boxRotation(box) {
            const n = Number(box && box.rotation) || 0;
            return Number.isFinite(n) ? n : 0;
        }

        function normalizeRotation(deg) {
            let n = Number(deg) || 0;
            n = n % 360;
            if (n <= -180) {
                n += 360;
            }
            if (n > 180) {
                n -= 360;
            }
            return Math.round(n * 10) / 10;
        }

        /** بردار صفحه را به مختصات محلی شکل (با چرخش) ببر. */
        function rotateVector(dx, dy, deg) {
            const rad = ((Number(deg) || 0) * Math.PI) / 180;
            const c = Math.cos(rad);
            const s = Math.sin(rad);
            return {
                x: dx * c - dy * s,
                y: dx * s + dy * c,
            };
        }

        /** نقطه را حول مرکز (cx,cy) به اندازه deg درجه بچرخان. */
        function rotatePointAround(x, y, cx, cy, deg) {
            const rad = ((Number(deg) || 0) * Math.PI) / 180;
            const c = Math.cos(rad);
            const s = Math.sin(rad);
            const dx = (Number(x) || 0) - (Number(cx) || 0);
            const dy = (Number(y) || 0) - (Number(cy) || 0);
            return {
                x: cx + dx * c - dy * s,
                y: cy + dx * s + dy * c,
            };
        }

        function pointerAngleFromPivot(event, pivot) {
            const point = getCanvasPoint(event);
            const px = pivot && pivot.x != null ? pivot.x : 0;
            const py = pivot && pivot.y != null ? pivot.y : 0;
            return (Math.atan2(point.y - py, point.x - px) * 180) / Math.PI;
        }

        function resizeCursorFor(direction, rotationDeg) {
            const base = { e: 0, w: 0, s: 90, n: 90, se: 45, nw: 45, ne: 135, sw: 135 };
            let a = ((base[direction] || 0) + (Number(rotationDeg) || 0)) % 180;
            if (a < 0) {
                a += 180;
            }
            if (a < 22.5 || a >= 157.5) {
                return "ew-resize";
            }
            if (a < 67.5) {
                return "nwse-resize";
            }
            if (a < 112.5) {
                return "ns-resize";
            }
            return "nesw-resize";
        }

        /**
         * بعد از تغییر عرض/ارتفاع، x/y را طوری تنظیم کن که نقطۀ لنگر محلی
         * (نسبت به مرکز باکس قبل از چرخش) در مختصات بوم ثابت بماند.
         */
        function keepLocalAnchorFixed(box, startX, startY, startW, startH, newW, newH, anchorLocalX, anchorLocalY) {
            const rot = boxRotation(box);
            const oldCx = startX + startW / 2;
            const oldCy = startY + startH / 2;
            const oldOff = rotateVector(anchorLocalX * startW, anchorLocalY * startH, rot);
            const world = { x: oldCx + oldOff.x, y: oldCy + oldOff.y };
            const newOff = rotateVector(anchorLocalX * newW, anchorLocalY * newH, rot);
            box.x = world.x - newOff.x - newW / 2;
            box.y = world.y - newOff.y - newH / 2;
            box.width = newW;
            box.height = newH;
        }

        function applyElementRotation(el, box) {
            if (!el) {
                return;
            }
            const r = boxRotation(box);
            const sx = box && box.flipX ? -1 : 1;
            const sy = box && box.flipY ? -1 : 1;
            el.style.transformOrigin = "center center";
            const parts = [];
            if (r) {
                parts.push("rotate(" + r + "deg)");
            }
            if (sx !== 1 || sy !== 1) {
                parts.push("scale(" + sx + ", " + sy + ")");
            }
            el.style.transform = parts.length ? parts.join(" ") : "none";
            ["n", "s", "e", "w", "ne", "nw", "se", "sw"].forEach(function (dir) {
                const handle = el.querySelector(".design-textbox-resize-" + dir);
                if (handle) {
                    handle.style.cursor = resizeCursorFor(dir, r);
                }
            });
        }


        /**
         * Corel-like Mirror. Pivot = centre of the whole selection's visual AABB (the same
         * rotation/flip-aware chrome bounds the handles use: getBoxWorldAABB), single or multi.
         * A box renders as  world = C + R(r)·F·(p − c)  (CSS "rotate(r) scale(fx,fy)" about the
         * centre; export bakes flip then rotation, the same order). Mirroring that geometry about
         * the fixed axis with M = diag(−1,1) (horizontal) or diag(1,−1) (vertical):
         *   M·(C + R(r)·F·q − P) + P = (P + M·(C − P)) + R(−r)·(M·F)·q
         * because M·R(r) = R(−r)·M, and M·F is F with that axis' flag toggled (diagonal matrices
         * commute, so this holds with flipX and flipY both set). Hence: centre C' = P + M(C − P),
         * rotation r → −r, flipX (H) / flipY (V) toggled; width/height unchanged.
         * Exactness: a repeat mirror on the same axis, same selection, with nothing changed since,
         * restores the stored pre-mirror x/y/rotation/flags bit-for-bit (no float drift).
         */
        let lastMirror = null;

        function mirrorRotation(r) {
            let n = -(Number(r) || 0);
            if (n === 0) {
                return 0; // no -0
            }
            while (n <= -180) {
                n += 360;
            }
            while (n > 180) {
                n -= 360;
            }
            return n;
        }

        function mirrorStateOf(box) {
            return {
                x: box.x,
                y: box.y,
                rotation: box.rotation,
                flipX: !!box.flipX,
                flipY: !!box.flipY,
                width: box.width,
                height: box.height,
            };
        }

        function sameMirrorState(a, b) {
            return !!a && !!b && a.x === b.x && a.y === b.y && a.rotation === b.rotation &&
                a.flipX === b.flipX && a.flipY === b.flipY && a.width === b.width && a.height === b.height;
        }

        function selectionMirrorPivot(items) {
            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;
            items.forEach(function (box) {
                const b = typeof getBoxWorldAABB === "function"
                    ? getBoxWorldAABB(box)
                    : { x: box.x || 0, y: box.y || 0, width: box.width || 0, height: box.height || 0 };
                minX = Math.min(minX, b.x);
                minY = Math.min(minY, b.y);
                maxX = Math.max(maxX, b.x + b.width);
                maxY = Math.max(maxY, b.y + b.height);
            });
            return { x: (minX + maxX) / 2, y: (minY + maxY) / 2 };
        }

        function flipSelected(axis) {
            const items = getSelectedBoxes();
            if (!items.length) {
                setStatus("برای آینه، یک شکل یا متن را انتخاب کنید.");
                return;
            }
            const horizontal = axis === "x" || axis === "horizontal" || axis === "h";
            const axisKey = horizontal ? "h" : "v";
            const ids = items.map(function (b) {
                return b.id;
            }).join(",");
            pushHistory();
            const memo = lastMirror;
            const exactUndo =
                memo && memo.axis === axisKey && memo.ids === ids &&
                items.every(function (box) {
                    return sameMirrorState(memo.post[box.id], mirrorStateOf(box));
                });
            const pre = {};
            const post = {};
            const pivot = exactUndo ? null : selectionMirrorPivot(items);
            items.forEach(function (box) {
                pre[box.id] = mirrorStateOf(box);
                if (exactUndo) {
                    const back = memo.pre[box.id];
                    box.x = back.x;
                    box.y = back.y;
                    box.rotation = back.rotation;
                    box.flipX = back.flipX;
                    box.flipY = back.flipY;
                } else {
                    const w = Number(box.width) || 0;
                    const h = Number(box.height) || 0;
                    const cx = (Number(box.x) || 0) + w / 2;
                    const cy = (Number(box.y) || 0) + h / 2;
                    if (horizontal) {
                        box.x = 2 * pivot.x - cx - w / 2;
                        box.flipX = !box.flipX;
                    } else {
                        box.y = 2 * pivot.y - cy - h / 2;
                        box.flipY = !box.flipY;
                    }
                    if (box.rotation != null || boxRotation(box)) {
                        box.rotation = mirrorRotation(boxRotation(box));
                    }
                }
                placeOnCanvas(box.el, box.x || 0, box.y || 0);
                applyElementRotation(box.el, box);
                post[box.id] = mirrorStateOf(box);
            });
            // A repeat after an exact restore starts a fresh pair.
            lastMirror = exactUndo ? null : { axis: axisKey, ids: ids, pre: pre, post: post };
            const label = horizontal ? "آینه افقی" : "آینه عمودی";
            setStatus(
                items.length > 1
                    ? label + " روی " + toFaDigits(items.length) + " مورد اعمال شد."
                    : label + " اعمال شد."
            );
            renderList();
            syncGroupChrome();
            if (typeof syncBoxSizePanelFromSelection === "function") {
                syncBoxSizePanelFromSelection();
            }
        }

        function boxCenterCanvas(box) {
            return {
                x: (box.x || 0) + Math.max(1, box.width || 0) / 2,
                y: (box.y || 0) + Math.max(1, box.height || 0) / 2,
            };
        }

        function pointerAngleFromBox(event, box) {
            const point = getCanvasPoint(event);
            const c = boxCenterCanvas(box);
            return (Math.atan2(point.y - c.y, point.x - c.x) * 180) / Math.PI;
        }

        function attachCommonBoxChrome(box, el, resizeTitle) {
            const moveHandle = document.createElement("div");
            moveHandle.className = "design-textbox-handle";
            moveHandle.title = "جابه‌جایی";

            const resizeSpecs = [
                { dir: "nw", title: "کشش گوشه شمال‌غرب" },
                { dir: "n", title: "کشش از بالا" },
                { dir: "ne", title: "کشش گوشه شمال‌شرق" },
                { dir: "e", title: "کشش عرضی" },
                { dir: "se", title: resizeTitle },
                { dir: "s", title: "کشش طولی" },
                { dir: "sw", title: "کشش گوشه جنوب‌غرب" },
                { dir: "w", title: "کشش از چپ" },
            ];
            const resizeHandles = resizeSpecs.map(function (spec) {
                return createResizeHandle(spec.dir, spec.title);
            });
            const rotateHandle = document.createElement("div");
            rotateHandle.className = "design-textbox-rotate";
            rotateHandle.title = "چرخش — Shift برای گام ۱۵ درجه. دکمه وسط ماوس هم می‌چرخاند.";
            rotateHandle.innerHTML = '<i class="bi bi-arrow-clockwise" aria-hidden="true"></i>';

            el.appendChild(moveHandle);
            resizeHandles.forEach(function (handle) {
                el.appendChild(handle);
            });
            el.appendChild(rotateHandle);

            box.handle = moveHandle;
            box.rotateHandle = rotateHandle;
            syncBoxChromeSize(box);

            moveHandle.addEventListener("mousedown", function (event) {
                if (event.button !== 0) {
                    return;
                }
                beginDrag(box, event, { fromHandle: true });
            });

            rotateHandle.addEventListener("mousedown", function (event) {
                if (event.button !== 0) {
                    return;
                }
                beginRotate(box, event);
            });

            resizeHandles.forEach(function (handle) {
                handle.addEventListener("mousedown", function (event) {
                    if (event.button !== 0) {
                        return;
                    }
                    beginResize(box, handle.dataset.resize, event);
                });
            });

            el.addEventListener("mousedown", function (event) {
                if (event.button === 1) {
                    if (!isSvgItem(box) && __S.editingId === box.id) {
                        beginDrag(box, event, { fromHandle: true });
                        __S.panState = null;
                        return;
                    }
                    beginPan(event);
                    event.stopPropagation();
                    return;
                }
                if (
                    event.target === moveHandle ||
                    event.target === rotateHandle ||
                    (event.target.classList &&
                        (event.target.classList.contains("design-textbox-resize") ||
                            event.target.classList.contains("design-textbox-rotate")))
                ) {
                    return;
                }
                if (event.button !== 0) {
                    return;
                }
                if (box.input && __S.editingId === box.id && event.target === box.input) {
                    return;
                }
                if (box.selectionLayer && box.selectionLayer.contains(event.target)) {
                    return;
                }
                beginDrag(box, event);
            });

            el.addEventListener("dblclick", function (event) {
                if (isSvgItem(box) || !box.input) {
                    return;
                }
                event.preventDefault();
                event.stopPropagation();
                enterTextEdit(box);
                if (box.selectionLayer && event.target && box.selectionLayer.contains(event.target)) {
                    return;
                }
                selectTextClusterAtEvent(box, event);
            });
        }

        function createBoxElement(box) {
            normalizeBoxStrokeModel(box, true);
            const el = document.createElement("div");
            el.className = "design-textbox";
            if (box.textMode === "paragraph") {
                el.classList.add("is-paragraph");
            }
            el.dataset.boxId = String(box.id);

            const preview = document.createElement("div");
            preview.className = "design-textbox-preview d-none";
            preview.setAttribute("aria-hidden", "true");

            const selectionLayer = document.createElement("div");
            selectionLayer.className = "design-text-selection-layer";
            selectionLayer.setAttribute("aria-hidden", "true");
            const selectionSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            selectionSvg.setAttribute("class", "design-text-selection-svg");
            selectionLayer.appendChild(selectionSvg);
            const caret = document.createElement("div");
            caret.className = "design-text-caret";
            selectionLayer.appendChild(caret);

            const input = document.createElement("textarea");
            input.className = "design-textbox-input";
            input.rows = 1;
            input.cols = 1;
            input.value = box.text;
            input.spellcheck = false;
            input.setAttribute("aria-label", "متن تکست باکس");

            const content = document.createElement("div");
            content.className = "design-textbox-content";
            content.appendChild(preview);
            content.appendChild(selectionLayer);
            content.appendChild(input);
            el.appendChild(content);

            box.el = el;
            box.input = input;
            box.preview = preview;
            box.selectionLayer = selectionLayer;
            box.content = content;
            bindTextHitTesting(box);
            mountBoxElementOnCanvas(el, box);

            attachCommonBoxChrome(box, el, "بزرگ/کوچک کردن فونت");

            input.addEventListener("focus", function () {
                if (__S.editingId !== box.id) {
                    enterTextEdit(box);
                    return;
                }
                selectBox(box.id);
            });

            input.addEventListener("input", function () {
                // One undo step for the whole typing session (coalesce). Do not wait for blur.
                pushHistory("text:" + box.id);
                const oldText = box.text || "";
                const newText = input.value;
                box.charFills = remapCharFills(oldText, box.charFills, newText, box.fill);
                box.text = newText;
                rememberTextSelection(box);
                renderTextInteraction(box);
                // phase 1: keep textScaleX/Y; refresh textBase and width/height = base * scale
                fitBoxToText(box);
                renderTextColorPreview(box);
                applyBoxSize(box);
                placeOnCanvas(box.el, box.x || 0, box.y || 0);
                syncBoxChromeSize(box);
                renderList();
                setStatus("متن به‌روز شد.");
            });

            function syncFillPickerFromSelection() {
                rememberTextSelection(box);
                renderTextInteraction(box);
                if (__S.suppressPanelSync || __S.selectedId !== box.id) {
                    return;
                }
                __S.suppressPanelSync = true;
                var selFillHex = getActiveFillForPanel(box);
                setFillPanelValue(selFillHex);
                syncSpectrumFromInput("fill", selFillHex);
                __S.suppressPanelSync = false;
            }

            input.addEventListener("select", syncFillPickerFromSelection);
            input.addEventListener("keyup", syncFillPickerFromSelection);
            input.addEventListener("mouseup", syncFillPickerFromSelection);
            input.addEventListener("blur", function () {
                rememberTextSelection(box);
                renderTextInteraction(box);
            });

            input.addEventListener("mousedown", function (event) {
                if (__S.editingId !== box.id) {
                    return;
                }
                event.stopPropagation();
                selectBox(box.id);
            });

            applyBoxStyles(box);
        }

        return {
            createResizeHandle,
            resizeDirMetrics,
            syncBoxChromeSize,
            syncAllBoxChrome,
            boxRotation,
            normalizeRotation,
            rotateVector,
            rotatePointAround,
            pointerAngleFromPivot,
            resizeCursorFor,
            keepLocalAnchorFixed,
            applyElementRotation,
            flipSelected,
            boxCenterCanvas,
            pointerAngleFromBox,
            attachCommonBoxChrome,
            createBoxElement,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignChrome = { create };
})();
