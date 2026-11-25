/**
 * DesignVectorWeld — moved verbatim from designs.js (designs-vector-weld.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            bakeItemToPathData,
            boundsFromPathD,
            boundsOverlap,
            ensurePaper,
            finalizeOutlineRegion,
            materializeRegion,
            normalizeFillRuleName,
            setItemFillRule,
            splitPathSubpaths,
            strokeOutlineRegion,
            uniteRegions,
            uniteRequired,
        } = editor;

        function pathDataLooksClosed(d) {
            return /[Zz]/.test(String(d || ""));
        }

        function splitWeldSubpaths(d) {
            const closedParts = [];
            const openParts = [];
            splitPathSubpaths(d).forEach(function (sd) {
                if (pathDataLooksClosed(sd)) {
                    closedParts.push(sd);
                } else {
                    openParts.push(sd);
                }
            });
            return {
                closedParts: closedParts,
                openParts: openParts,
                closedD: closedParts.join(""),
                openD: openParts.join(""),
                hasClosed: closedParts.length > 0,
                hasOpen: openParts.length > 0,
                allClosed: closedParts.length > 0 && openParts.length === 0,
            };
        }

        /**
         * Weld Region از هندسهٔ بستهٔ Path — نه از ظاهر fill/stroke.
         * Closed Path → سطح داخل Path (Holeهای خودِ همان object حفظ می‌شوند).
         * Open Path → فقط در صورت داشتن Stroke، Outline.
         */
        function regionFromWeldEntry(entry) {
            if (!entry || !entry.d) {
                return null;
            }
            let region = null;
            if (entry.hasClosed && entry.closedD) {
                const filled = materializeRegion(entry.closedD, entry.fillRule);
                if (filled) {
                    region = uniteRequired(region, filled, "Weld closed subpaths");
                }
            }
            const strokeWidth = Number(entry.strokeWidth) || 0;
            if (entry.hasOpen && entry.openD && strokeWidth > 0.05) {
                let strokeRegion = strokeOutlineRegion(entry.openD, strokeWidth);
                if (strokeRegion) {
                    strokeRegion = finalizeOutlineRegion(strokeRegion);
                }
                if (strokeRegion) {
                    region = uniteRequired(region, strokeRegion, "Weld open stroke");
                }
            }
            return region;
        }

        function weldEntryFrom(entry, defaultRule) {
            if (entry == null) {
                return null;
            }
            const isObject = typeof entry === "object" && !Array.isArray(entry);
            const d = String((isObject ? entry.d : entry) || "").trim();
            if (d.replace(/[\sMZLz]/gi, "").length <= 2) {
                return null;
            }
            const parts = splitWeldSubpaths(d);
            const strokeWidth =
                isObject && Number(entry.strokeWidth) > 0 ? Number(entry.strokeWidth) : 0;
            if (!parts.hasClosed && !(parts.hasOpen && strokeWidth > 0)) {
                return null;
            }
            return {
                d: d,
                fillRule: normalizeFillRuleName(
                    isObject && entry.fillRule != null ? entry.fillRule : defaultRule
                ),
                hasFill: parts.hasClosed,
                strokeWidth: strokeWidth,
                closed: parts.allClosed,
                hasClosed: parts.hasClosed,
                hasOpen: parts.hasOpen,
                closedD: parts.closedD,
                openD: parts.openD,
            };
        }

        function weldEntriesAreClearlyDisjoint(entries) {
            if (!entries || entries.length < 2) {
                return false;
            }

            const bounds = entries.map(function (entry) {
                return boundsFromPathD(entry.d);
            });

            if (
                bounds.some(function (b) {
                    return !b;
                })
            ) {
                return false;
            }

            for (let i = 0; i < bounds.length; i++) {
                for (let j = i + 1; j < bounds.length; j++) {
                    if (
                        boundsOverlap(
                            bounds[i],
                            bounds[j],
                            0.000001
                        )
                    ) {
                        return false;
                    }
                }
            }

            return true;
        }

        /**
         * Weld با Boolean صحیح:
         *   Region_i = تفسیر object_i با Fill Rule خودش   سپس   ∪ Region_i
         * نه unite(all solids) − subtract(all holes).
         *
         * ورودی: یک path (string یا {d, fillRule})، یا آرایه‌ای از همان‌ها
         * که هر عنصر یک object جداست. خروجی همیشه nonzero است.
         */
        function weldPathData(input, options) {
            if (input == null || input === "") {
                return input;
            }

            const opts = options || {};
            const strict = !!opts.strict;
            const asList = Array.isArray(input);
            const defaultRule = normalizeFillRuleName(opts.fillRule);
            const entries = [];

            const sourceEntries = asList ? input : [input];
            sourceEntries.forEach(function (entry, index) {
                const parsed = weldEntryFrom(entry, defaultRule);
                if (parsed) {
                    entries.push(parsed);
                } else if (strict) {
                    throw new Error(
                        "ورودی Weld شمارهٔ " + (index + 1) + " به Region قابل استفاده تبدیل نشد."
                    );
                }
            });

            if (strict && entries.length !== sourceEntries.length) {
                throw new Error("بخشی از ورودی‌های Weld حذف شده‌اند.");
            }

            if (!entries.length) {
                if (strict) {
                    throw new Error("هیچ مسیر معتبری برای Weld پیدا نشد.");
                }

                return typeof input === "string" ? input : "";
            }

            const fallback = entries
                .map(function (entry) {
                    return entry.d;
                })
                .join("");

            const canKeepExactDisjointGeometry =
                entries.length > 1 &&
                entries.every(function (entry) {
                    return (
                        entry.closed &&
                        normalizeFillRuleName(
                            entry.fillRule
                        ) === "nonzero"
                    );
                }) &&
                weldEntriesAreClearlyDisjoint(entries);

            if (canKeepExactDisjointGeometry) {
                return fallback;
            }

            function fail(message, cause) {
                if (!strict) {
                    return fallback;
                }

                const error = new Error(
                    message || "عملیات Boolean Weld ناموفق بود."
                );

                if (cause) {
                    error.cause = cause;
                }

                throw error;
            }

            try {
                ensurePaper();
                paper.project.clear();

                const regions = [];

                entries.forEach(function (entry, index) {
                    const region = regionFromWeldEntry(entry);

                    if (region) {
                        regions.push(region);
                    } else if (strict) {
                        throw new Error(
                            "ساخت Region برای مسیر Weld شمارهٔ " + (index + 1) + " ناموفق بود."
                        );
                    }
                });

                if (strict && regions.length !== entries.length) {
                    paper.project.clear();
                    return fail("تمام مسیرهای Weld به Region تبدیل نشدند.");
                }

                if (!regions.length) {
                    paper.project.clear();

                    return fail(
                        "هیچ ناحیهٔ معتبری برای Weld ساخته نشد."
                    );
                }

                let result = regions[0];
                if (regions.length > 1) {
                    if (strict) {
                        for (let i = 1; i < regions.length; i++) {
                            result = uniteRequired(result, regions[i], "Weld region union");
                        }
                        if (result) {
                            setItemFillRule(result, "nonzero");
                        }
                    } else {
                        result = uniteRegions(regions);
                    }
                }

                if (!result) {
                    paper.project.clear();

                    return fail(
                        "Boolean Union در Weld ناموفق بود."
                    );
                }

                const weldedD = bakeItemToPathData(result);

                paper.project.clear();

                if (
                    !weldedD ||
                    String(weldedD).replace(/[\sMZLz]/gi, "").length < 8
                ) {
                    return fail(
                        "خروجی هندسی Weld خالی یا نامعتبر بود."
                    );
                }

                return weldedD;
            } catch (e) {
                try {
                    paper.project.clear();
                } catch (clearError) {
                    // ignore
                }

                if (strict) {
                    throw e;
                }

                console.warn("Weld boolean skipped:", e);

                return fallback;
            }
        }

        return {
            pathDataLooksClosed,
            splitWeldSubpaths,
            regionFromWeldEntry,
            weldEntryFrom,
            weldEntriesAreClearlyDisjoint,
            weldPathData,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignVectorWeld = { create };
})();
