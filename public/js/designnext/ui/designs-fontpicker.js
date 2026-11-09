/**
 * DesignFontPicker — moved verbatim from designs.js (designs-fontpicker.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            applyBoxStyles,
            applyPanelToSelected,
            getFontCssStack,
            getSelected,
            getSelectedBoxes,
            isSvgItem,
            setStatus,
            syncGroupChrome,
        } = editor;

        function addCustomFontOption(familyName, format) {
            let option = Array.from(__S.els.font.options).find((opt) => opt.value === familyName);
            if (!option) {
                option = document.createElement("option");
                option.value = familyName;
                option.textContent = familyName + " (سفارشی)";
                option.dataset.custom = "1";
                __S.els.font.appendChild(option);
            }
            if (format) {
                option.dataset.format = format;
            }
            __S.els.font.value = familyName;
            updateFontPickerButton();
        }

        // ---- Corel-style font picker -------------------------------------------------
        // The hidden <select id="designFontSelect"> stays the single value store (all panel
        // code reads els.font.value); this list is only the visible UI over its options.

        function findFontOption(familyName) {
            const name = String(familyName || "");
            const options = Array.from(__S.els.font.options);
            return (
                options.find((opt) => opt.value === name) ||
                options.find((opt) => opt.dataset.legacy && opt.dataset.legacy === name) ||
                null
            );
        }

        /** Show a box's family in the panel; old short keys (Titr…) map to the internal-name entry. */
        function setFontControlValue(familyName) {
            const name = String(familyName || "Vazir");
            const option = findFontOption(name);
            if (option) {
                __S.els.font.value = option.value;
            } else {
                addCustomFontOption(name);
                return;
            }
            updateFontPickerButton();
        }

        function fontOptionFormat(option) {
            return (option && option.dataset.format) || "TT";
        }

        function fontOptionCssFamily(option) {
            return getFontCssStack(option.value);
        }

        function updateFontPickerButton() {
            if (!__S.els.fontPickerBtnName) {
                return;
            }
            const option = findFontOption(__S.els.font.value) || __S.els.font.options[__S.els.font.selectedIndex] || null;
            const family = option ? option.value : __S.els.font.value || "Vazir";
            __S.els.fontPickerBtnName.textContent = family;
            __S.els.fontPickerBtnName.style.fontFamily = option ? fontOptionCssFamily(option) : "";
            if (__S.els.fontPickerBtnFormat) {
                __S.els.fontPickerBtnFormat.textContent = fontOptionFormat(option);
            }
            if (__S.els.fontPickerBtn) {
                __S.els.fontPickerBtn.title = option && option.dataset.fa ? family + " — " + option.dataset.fa : family;
            }
        }

        function isFontPickerOpen() {
            return !!(__S.els.fontPickerPanel && !__S.els.fontPickerPanel.hidden);
        }

        function renderFontPickerList() {
            const list = __S.els.fontPickerList;
            if (!list) {
                return;
            }
            const query = (__S.els.fontPickerSearch && __S.els.fontPickerSearch.value.trim().toLowerCase()) || "";
            list.textContent = "";
            Array.from(__S.els.font.options).forEach(function (option) {
                const fa = option.dataset.fa || "";
                const legacy = option.dataset.legacy || "";
                const haystack = (option.value + " " + fa + " " + legacy).toLowerCase();
                if (query && haystack.indexOf(query) === -1) {
                    return;
                }
                const row = document.createElement("li");
                row.className = "design-font-picker-row";
                row.setAttribute("role", "option");
                row.dataset.value = option.value;
                const selected = option.value === __S.els.font.value;
                row.setAttribute("aria-selected", selected ? "true" : "false");
                if (selected) {
                    row.classList.add("is-selected");
                }
                const badge = document.createElement("span");
                badge.className = "design-font-picker-format";
                badge.textContent = fontOptionFormat(option);
                badge.title = fontOptionFormat(option) === "OT" ? "OpenType" : "TrueType";
                const name = document.createElement("span");
                name.className = "design-font-picker-name";
                name.textContent = option.value;
                name.style.fontFamily = fontOptionCssFamily(option);
                row.appendChild(badge);
                row.appendChild(name);
                const sample = document.createElement("span");
                sample.className = "design-font-picker-sample";
                sample.textContent = fa || (option.dataset.custom ? "سفارشی" : "");
                sample.style.fontFamily = fontOptionCssFamily(option);
                row.appendChild(sample);
                list.appendChild(row);
            });
            if (!list.children.length) {
                const empty = document.createElement("li");
                empty.className = "design-font-picker-empty";
                empty.textContent = "فونتی پیدا نشد.";
                list.appendChild(empty);
            }
        }

        function fontPickerRows() {
            return __S.els.fontPickerList ? Array.from(__S.els.fontPickerList.querySelectorAll(".design-font-picker-row")) : [];
        }

        function setFontPickerActive(row) {
            fontPickerRows().forEach(function (r) {
                r.classList.toggle("is-active", r === row);
            });
            if (row) {
                row.scrollIntoView({ block: "nearest" });
            }
        }

        function openFontPicker() {
            if (!__S.els.fontPickerPanel || isFontPickerOpen()) {
                return;
            }
            if (__S.els.fontPickerSearch) {
                __S.els.fontPickerSearch.value = "";
            }
            __S.els.fontPickerPanel.hidden = false;
            __S.els.fontPickerBtn.setAttribute("aria-expanded", "true");
            renderFontPickerList();
            const current = __S.els.fontPickerList.querySelector(".is-selected");
            setFontPickerActive(current || fontPickerRows()[0] || null);
            if (__S.els.fontPickerSearch) {
                __S.els.fontPickerSearch.focus();
            }
        }

        // ---- Hover preview (visual only) ----
        // Hovering a row swaps fontFamily on selected text boxes (artistic + paragraph) and re-renders,
        // with no pushHistory and no els.font change. Leaving the list / closing restores the saved
        // fields; a click restores first, then commits via "change" → applyPanelToSelected (one step).
        const FONT_PREVIEW_FIELDS = [
            "fontFamily",
            "fontPostScriptName",
            "fontSubfamily",
            "width",
            "height",
            "textBaseWidth",
            "textBaseHeight",
        ];

        function saveFontPreviewFields(box) {
            const fields = {};
            FONT_PREVIEW_FIELDS.forEach(function (key) {
                fields[key] = Object.prototype.hasOwnProperty.call(box, key) ? { has: true, value: box[key] } : { has: false };
            });
            return fields;
        }

        function restoreFontPreviewFields(box, fields) {
            FONT_PREVIEW_FIELDS.forEach(function (key) {
                const f = fields[key];
                if (f && f.has) {
                    box[key] = f.value;
                } else {
                    delete box[key];
                }
            });
        }

        function applyFontHoverPreview(family) {
            if (!family || (__S.fontHoverPreview && __S.fontHoverPreview.family === family)) {
                return;
            }
            if (!__S.fontHoverPreview) {
                const items = getSelectedBoxes().filter(function (box) {
                    return box && !isSvgItem(box) && box.el && box.input;
                });
                if (!items.length) {
                    return;
                }
                __S.fontHoverPreview = {
                    family: "",
                    saved: items.map(function (box) {
                        return { box: box, fields: saveFontPreviewFields(box) };
                    }),
                };
            }
            __S.fontHoverPreview.family = family;
            __S.fontHoverPreview.saved.forEach(function (entry) {
                const box = entry.box;
                if (__S.boxes.indexOf(box) === -1) {
                    return;
                }
                // Start from committed geometry each time (paragraph keeps its frame, artistic re-hugs).
                restoreFontPreviewFields(box, entry.fields);
                box.fontFamily = family;
                delete box.fontPostScriptName;
                delete box.fontSubfamily;
                applyBoxStyles(box);
            });
            syncGroupChrome();
        }

        function clearFontHoverPreview() {
            if (__S.fontHoverTimer) {
                clearTimeout(__S.fontHoverTimer);
                __S.fontHoverTimer = 0;
            }
            __S.fontHoverFamily = "";
            const preview = __S.fontHoverPreview;
            __S.fontHoverPreview = null;
            if (!preview) {
                return;
            }
            preview.saved.forEach(function (entry) {
                const box = entry.box;
                if (__S.boxes.indexOf(box) === -1) {
                    return;
                }
                restoreFontPreviewFields(box, entry.fields);
                applyBoxStyles(box);
            });
            syncGroupChrome();
        }

        /** Short debounce so sweeping the list does not re-shape every row passed over. */
        function scheduleFontHoverPreview(family) {
            if (!family || family === __S.fontHoverFamily) {
                return;
            }
            __S.fontHoverFamily = family;
            if (__S.fontHoverTimer) {
                clearTimeout(__S.fontHoverTimer);
            }
            __S.fontHoverTimer = setTimeout(function () {
                __S.fontHoverTimer = 0;
                if (isFontPickerOpen() && __S.fontHoverFamily === family) {
                    applyFontHoverPreview(family);
                }
            }, 60);
        }

        function closeFontPicker(focusButton) {
            clearFontHoverPreview();
            if (!isFontPickerOpen()) {
                return;
            }
            __S.els.fontPickerPanel.hidden = true;
            __S.els.fontPickerBtn.setAttribute("aria-expanded", "false");
            if (focusButton) {
                __S.els.fontPickerBtn.focus();
            }
        }

        function chooseFontFromPicker(value) {
            closeFontPicker(true);
            if (!value || value === __S.els.font.value) {
                return;
            }
            __S.els.font.value = value;
            updateFontPickerButton();
            // Single "change" → applyPanelToSelected (one history step) for every selected text box.
            __S.els.font.dispatchEvent(new Event("change", { bubbles: true }));
        }

        function onFontPickerKeydown(event) {
            const rows = fontPickerRows();
            const active = __S.els.fontPickerList.querySelector(".is-active");
            const index = rows.indexOf(active);
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                if (!rows.length) {
                    return;
                }
                const step = event.key === "ArrowDown" ? 1 : -1;
                const next = index < 0 ? 0 : Math.min(rows.length - 1, Math.max(0, index + step));
                setFontPickerActive(rows[next]);
            } else if (event.key === "Enter") {
                event.preventDefault();
                if (active) {
                    chooseFontFromPicker(active.dataset.value);
                }
            } else if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                closeFontPicker(true);
            } else if (event.key === "Tab") {
                closeFontPicker(false);
            }
        }

        function initFontPicker() {
            if (!__S.els.fontPicker || !__S.els.fontPickerBtn || !__S.els.fontPickerPanel || !__S.els.fontPickerList) {
                return;
            }
            __S.els.fontPickerBtn.addEventListener("click", function () {
                if (isFontPickerOpen()) {
                    closeFontPicker(false);
                } else {
                    openFontPicker();
                }
            });
            __S.els.fontPickerBtn.addEventListener("keydown", function (event) {
                if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    openFontPicker();
                }
            });
            __S.els.fontPickerList.addEventListener("mousedown", function (event) {
                event.preventDefault(); // keep focus in the search box while clicking a row
            });
            __S.els.fontPickerList.addEventListener("click", function (event) {
                const row = event.target.closest(".design-font-picker-row");
                if (row) {
                    chooseFontFromPicker(row.dataset.value);
                }
            });
            __S.els.fontPickerList.addEventListener("mousemove", function (event) {
                const row = event.target.closest(".design-font-picker-row");
                if (row && !row.classList.contains("is-active")) {
                    fontPickerRows().forEach(function (r) {
                        r.classList.toggle("is-active", r === row);
                    });
                }
                if (row) {
                    scheduleFontHoverPreview(row.dataset.value);
                }
            });
            __S.els.fontPickerList.addEventListener("mouseleave", clearFontHoverPreview);
            document.addEventListener(
                "pointerdown",
                function (event) {
                    if ((__S.fontHoverPreview || __S.fontHoverTimer) && !__S.els.fontPicker.contains(event.target)) {
                        clearFontHoverPreview();
                    }
                },
                true
            );
            if (__S.els.fontPickerSearch) {
                __S.els.fontPickerSearch.addEventListener("input", function () {
                    renderFontPickerList();
                    setFontPickerActive(fontPickerRows()[0] || null);
                });
            }
            __S.els.fontPickerPanel.addEventListener("keydown", onFontPickerKeydown);
            document.addEventListener("pointerdown", function (event) {
                if (isFontPickerOpen() && !__S.els.fontPicker.contains(event.target)) {
                    closeFontPicker(false);
                }
            });
            __S.els.font.addEventListener("change", updateFontPickerButton);
            updateFontPickerButton();
        }

        /** Internal family name (typographic family first) + TT/OT hint from an uploaded font file. */
        function readFontFileInfo(buffer) {
            const info = { family: "", format: "" };
            try {
                const tag = String.fromCharCode.apply(null, Array.from(new Uint8Array(buffer, 0, 4)));
                if (tag === "OTTO") {
                    info.format = "OT";
                } else if (tag === "wOFF" || tag === "wOF2" || tag === "true" || tag === "\u0000\u0001\u0000\u0000") {
                    info.format = "TT";
                }
                if (typeof opentype !== "undefined" && tag !== "wOF2") {
                    const names = opentype.parse(buffer).names || {};
                    const pick = function (entry) {
                        if (!entry) {
                            return "";
                        }
                        return String(entry.en || entry[Object.keys(entry)[0]] || "").trim();
                    };
                    info.family = pick(names.typographicFamily) || pick(names.preferredFamily) || pick(names.fontFamily);
                }
            } catch (e) {
                // fall back to the file name
            }
            info.family = info.family.replace(/["\\]/g, "");
            return info;
        }

        function onFontFileChange(event) {
            const file = event.target.files && event.target.files[0];
            if (!file) {
                return;
            }

            const fallbackName = file.name.replace(/\.[^.]+$/, "").trim() || "CustomFont";
            let familyName = fallbackName;
            let fontFormat = /\.otf$/i.test(file.name) ? "OT" : "TT";
            let buffer = null;

            setStatus("در حال بارگذاری فونت…");
            file.arrayBuffer()
                .then(function (data) {
                    buffer = data;
                    const info = readFontFileInfo(buffer);
                    if (info.family) {
                        familyName = info.family;
                    }
                    if (info.format) {
                        fontFormat = info.format;
                    }
                    const objectUrl = URL.createObjectURL(file);
                    const previous = __S.customFonts.get(familyName);
                    if (previous) {
                        URL.revokeObjectURL(previous);
                    }
                    __S.customFonts.set(familyName, objectUrl);
                    return new FontFace(familyName, `url(${objectUrl})`).load();
                })
                .then(function (loaded) {
                    if (window.DesignVector && typeof DesignVector.registerCustomFont === "function") {
                        DesignVector.registerCustomFont(familyName, buffer);
                    }
                    document.fonts.add(loaded);
                    addCustomFontOption(familyName, fontFormat);
                    applyPanelToSelected();
                    if (window.DesignVector && typeof DesignVector.describeFont === "function") {
                        const fontId = DesignVector.describeFont(familyName);
                        const target = getSelected();
                        if (target && !isSvgItem(target) && fontId) {
                            target.fontPostScriptName = fontId.postScriptName || "";
                            target.fontSubfamily = fontId.subfamily || "";
                        }
                    }
                    setStatus("فونت «" + familyName + "» اضافه شد.");
                })
                .catch(function (error) {
                    console.error(error);
                    setStatus("بارگذاری فونت ناموفق بود. فایل TTF/OTF معتبر انتخاب کنید.");
                });
        }

        return {
            addCustomFontOption,
            findFontOption,
            setFontControlValue,
            fontOptionFormat,
            fontOptionCssFamily,
            updateFontPickerButton,
            isFontPickerOpen,
            renderFontPickerList,
            fontPickerRows,
            setFontPickerActive,
            openFontPicker,
            saveFontPreviewFields,
            restoreFontPreviewFields,
            applyFontHoverPreview,
            clearFontHoverPreview,
            scheduleFontHoverPreview,
            closeFontPicker,
            chooseFontFromPicker,
            onFontPickerKeydown,
            initFontPicker,
            readFontFileInfo,
            onFontFileChange,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignFontPicker = { create };
})();
