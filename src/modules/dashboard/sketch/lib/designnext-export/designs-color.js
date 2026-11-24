/**
 * DesignColor — moved verbatim from designs.js (designs-color.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {

        } = editor;

        function clamp01(n) {
            return Math.max(0, Math.min(1, n));
        }

        function hexToRgb(hex) {
            const value = normalizeFillHex(hex || "#000000").replace("#", "");
            return {
                r: parseInt(value.slice(0, 2), 16),
                g: parseInt(value.slice(2, 4), 16),
                b: parseInt(value.slice(4, 6), 16),
            };
        }

        function rgbToHex(r, g, b) {
            function part(n) {
                return Math.max(0, Math.min(255, Math.round(n)))
                    .toString(16)
                    .padStart(2, "0");
            }
            return "#" + part(r) + part(g) + part(b);
        }

        function rgbToHsv(r, g, b) {
            r /= 255;
            g /= 255;
            b /= 255;
            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            const d = max - min;
            let h = 0;
            const s = max === 0 ? 0 : d / max;
            const v = max;
            if (d !== 0) {
                switch (max) {
                    case r:
                        h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
                        break;
                    case g:
                        h = ((b - r) / d + 2) / 6;
                        break;
                    default:
                        h = ((r - g) / d + 4) / 6;
                        break;
                }
            }
            return { h: h * 360, s: s, v: v };
        }

        function hsvToRgb(h, s, v) {
            h = ((h % 360) + 360) % 360;
            const c = v * s;
            const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
            const m = v - c;
            let r = 0;
            let g = 0;
            let b = 0;
            if (h < 60) {
                r = c;
                g = x;
            } else if (h < 120) {
                r = x;
                g = c;
            } else if (h < 180) {
                g = c;
                b = x;
            } else if (h < 240) {
                g = x;
                b = c;
            } else if (h < 300) {
                r = x;
                b = c;
            } else {
                r = c;
                b = x;
            }
            return {
                r: (r + m) * 255,
                g: (g + m) * 255,
                b: (b + m) * 255,
            };
        }

        function setFillPanelValue(hex) {
            if (!__S.els.fill) {
                return;
            }
            __S.els.fill.value = hex;
        }

        function setStrokePanelValue(hex) {
            if (!__S.els.stroke) {
                return;
            }
            __S.els.stroke.value = hex;
        }

        function getFillPanelValue(fallback) {
            return (__S.els.fill && __S.els.fill.value) || fallback || "#111827";
        }

        function getStrokePanelValue(fallback) {
            return (__S.els.stroke && __S.els.stroke.value) || fallback || "#111827";
        }

        function syncSpectrumFromInput(kind, color) {
            const ctrl = __S.spectrumControllers[kind];
            if (ctrl) {
                ctrl.setHex(color, true);
            }
            // React color pickers (@uiw/react-color) listen on the hidden color inputs.
            const input = kind === "fill" ? __S.els.fill : kind === "stroke" ? __S.els.stroke : null;
            if (input) {
                input.dispatchEvent(
                    new CustomEvent("design-color-sync", { detail: color })
                );
            }
        }

        function buildSpectrumPicker(root, kind, onChange) {
            if (!root) {
                return null;
            }
            root.innerHTML = "";
            root.classList.add("design-spectrum");

            const sv = document.createElement("div");
            sv.className = "design-spectrum-sv";
            sv.tabIndex = 0;
            const white = document.createElement("div");
            white.className = "design-spectrum-sv-white";
            const black = document.createElement("div");
            black.className = "design-spectrum-sv-black";
            const thumb = document.createElement("div");
            thumb.className = "design-spectrum-sv-thumb";
            sv.appendChild(white);
            sv.appendChild(black);
            sv.appendChild(thumb);

            const hue = document.createElement("input");
            hue.type = "range";
            hue.className = "design-spectrum-hue";
            hue.min = "0";
            hue.max = "360";
            hue.step = "1";
            hue.value = "210";
            hue.setAttribute("aria-label", "فام رنگ");

            const rgbWrap = document.createElement("div");
            rgbWrap.className = "design-spectrum-rgb";
            const channels = ["R", "G", "B"].map(function (name) {
                const label = document.createElement("label");
                label.textContent = name;
                const input = document.createElement("input");
                input.type = "number";
                input.min = "0";
                input.max = "255";
                input.step = "1";
                input.value = "0";
                input.setAttribute("aria-label", name);
                label.appendChild(input);
                rgbWrap.appendChild(label);
                return input;
            });

            const preview = document.createElement("div");
            preview.className = "design-spectrum-preview";

            root.appendChild(sv);
            root.appendChild(hue);
            root.appendChild(rgbWrap);
            root.appendChild(preview);

            const state = { h: 210, s: 0.67, v: 0.67, silent: false };

            function emit() {
                const rgb = hsvToRgb(state.h, state.s, state.v);
                const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
                if (!state.silent && typeof onChange === "function") {
                    onChange(hex);
                }
            }

            function paint(skipRgbInputs) {
                const rgb = hsvToRgb(state.h, state.s, state.v);
                const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
                const pure = hsvToRgb(state.h, 1, 1);
                sv.style.backgroundColor = rgbToHex(pure.r, pure.g, pure.b);
                thumb.style.left = state.s * 100 + "%";
                thumb.style.top = (1 - state.v) * 100 + "%";
                hue.value = String(Math.round(state.h));
                preview.style.backgroundColor = hex;
                if (!skipRgbInputs) {
                    channels[0].value = String(Math.round(rgb.r));
                    channels[1].value = String(Math.round(rgb.g));
                    channels[2].value = String(Math.round(rgb.b));
                }
                return hex;
            }

            function setHex(hex, silent) {
                const rgb = hexToRgb(hex);
                const hsv = rgbToHsv(rgb.r, rgb.g, rgb.b);
                state.h = hsv.h;
                state.s = hsv.s;
                state.v = hsv.v;
                state.silent = !!silent;
                paint(false);
                state.silent = false;
            }

            function setFromPointer(clientX, clientY) {
                const rect = sv.getBoundingClientRect();
                if (!(rect.width > 0) || !(rect.height > 0)) {
                    return;
                }
                const x = clamp01((clientX - rect.left) / rect.width);
                const y = clamp01((clientY - rect.top) / rect.height);
                state.s = x;
                state.v = clamp01(1 - y);
                paint(false);
                emit();
            }

            let dragging = false;
            function onPointerDown(event) {
                event.preventDefault();
                dragging = true;
                setFromPointer(event.clientX, event.clientY);
                if (sv.setPointerCapture && event.pointerId != null) {
                    try {
                        sv.setPointerCapture(event.pointerId);
                    } catch (e) {
                        // ignore
                    }
                }
            }
            function onPointerMove(event) {
                if (!dragging) {
                    return;
                }
                event.preventDefault();
                setFromPointer(event.clientX, event.clientY);
            }
            function onPointerUp() {
                dragging = false;
            }

            sv.addEventListener("pointerdown", onPointerDown);
            sv.addEventListener("pointermove", onPointerMove);
            sv.addEventListener("pointerup", onPointerUp);
            sv.addEventListener("pointercancel", onPointerUp);

            hue.addEventListener("input", function () {
                state.h = Number(hue.value) || 0;
                paint(false);
                emit();
            });

            channels.forEach(function (input) {
                input.addEventListener("change", function () {
                    const r = Number(channels[0].value) || 0;
                    const g = Number(channels[1].value) || 0;
                    const b = Number(channels[2].value) || 0;
                    const hsv = rgbToHsv(r, g, b);
                    state.h = hsv.h;
                    state.s = hsv.s;
                    state.v = hsv.v;
                    paint(true);
                    emit();
                });
            });

            // جلوگیری از از دست رفتن selection متن هنگام درگ روی طیف
            root.addEventListener("mousedown", function (event) {
                if (event.target && event.target.closest && event.target.closest("input")) {
                    return;
                }
                event.preventDefault();
            });

            paint(false);
            const api = { setHex: setHex, kind: kind };
            __S.spectrumControllers[kind] = api;
            return api;
        }

        function normalizeFillHex(color) {
            if (!color) {
                return "#111827";
            }
            const value = String(color).trim();
            if (/^#[0-9a-fA-F]{6}$/.test(value)) {
                return value.toLowerCase();
            }
            if (/^#[0-9a-fA-F]{3}$/.test(value)) {
                return ("#" + value[1] + value[1] + value[2] + value[2] + value[3] + value[3]).toLowerCase();
            }
            return value;
        }

        return {
            clamp01,
            hexToRgb,
            rgbToHex,
            rgbToHsv,
            hsvToRgb,
            setFillPanelValue,
            setStrokePanelValue,
            getFillPanelValue,
            getStrokePanelValue,
            syncSpectrumFromInput,
            buildSpectrumPicker,
            normalizeFillHex,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignColor = { create };
})();
