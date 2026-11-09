/**
 * DesignVectorTextPath — moved verbatim from designs.js (designs-vector-textpath.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            collectGlyphWarnings,
            compactCorelPathD,
            cssLineBaseline,
            emitGlyphPathChunks,
            ensureOpentype,
            hasArabicScript,
            layoutLogicalLine,
            loadFont,
            normalizeHexColor,
            outlinesFromGlyphRun,
            scalePathDataToCorel,
            textBoxContentInset,
            weldPathData,
        } = editor;

        /**
         * Width of the unscaled text frame. Glyphs are built at fontSize inside
         * this box; callers bake textScaleX/Y afterwards. Do not pass stretched
         * box.width or a second width/base scale would double-apply.
         */
        function naturalTextFrameWidth(box, fallbackContentWidth) {
            const baseW = Number(box && box.textBaseWidth);
            if (baseW > 0) {
                return baseW;
            }
            const w = Number(box && box.width);
            const sx = Number(box && box.textScaleX) || 1;
            if (w > 0 && sx > 0 && Math.abs(sx - 1) > 1e-6) {
                return w / sx;
            }
            if (w > 0) {
                return w;
            }
            return fallbackContentWidth;
        }


        /**
         * Glyph/cluster records for selection and caret.
         * visualLeft/visualRight are advance edges in the same space as preview paths.
         * clusterStart/clusterEnd are UTF-16 indexes into the whole text box.
         * One ligature glyph spans every logical character it covers.
         */
        function glyphRunToLayoutRecords(glyphs, meta) {
            const list = glyphs || [];
            const lineLength = Math.max(0, Number(meta.lineLength) || 0);
            const lineOffset = Number(meta.lineOffset) || 0;
            const startX = Number(meta.startX) || 0;
            const lineText = String(meta.lineText || "");
            const groups = [];
            const byCluster = new Map();
            list.forEach(function (glyph) {
                const cluster = Number(glyph.cluster) || 0;
                let group = byCluster.get(cluster);
                if (!group) {
                    group = { cluster: cluster, glyphs: [] };
                    byCluster.set(cluster, group);
                    groups.push(group);
                }
                group.glyphs.push(glyph);
            });
            const starts = groups.map(function (group) {
                return group.cluster;
            }).sort(function (a, b) {
                return a - b;
            });
            const ordered = groups.map(function (group) {
                let end = lineLength;
                for (let i = 0; i < starts.length; i++) {
                    if (starts[i] > group.cluster) {
                        end = starts[i];
                        break;
                    }
                }
                if (end < group.cluster) {
                    end = group.cluster;
                }
                if (!lineLength) {
                    end = group.cluster;
                }
                const slice = lineLength ? lineText.slice(group.cluster, end) : "";
                const letters = slice.replace(/[0-9\u06f0-\u06f9\u0660-\u0669\s]/g, "");
                let rtl = null;
                if (letters) {
                    rtl = hasArabicScript(letters);
                }
                return {
                    cluster: group.cluster,
                    end: end,
                    glyphs: group.glyphs,
                    rtl: rtl,
                };
            }).sort(function (a, b) {
                return a.cluster - b.cluster;
            });
            let prev = null;
            for (let i = 0; i < ordered.length; i++) {
                if (ordered[i].rtl == null) {
                    ordered[i].rtl = prev;
                } else {
                    prev = ordered[i].rtl;
                }
            }
            let next = null;
            for (let i = ordered.length - 1; i >= 0; i--) {
                if (ordered[i].rtl == null) {
                    ordered[i].rtl = next;
                } else {
                    next = ordered[i].rtl;
                }
            }
            ordered.forEach(function (entry) {
                if (entry.rtl == null) {
                    entry.rtl = true;
                }
            });
            const out = [];
            ordered.forEach(function (entry) {
                entry.glyphs.forEach(function (glyph) {
                    const x = Number(glyph.x) || 0;
                    const adv = Number(glyph.xAdvance) || 0;
                    const left = startX + x;
                    const right = left + adv;
                    out.push({
                        lineIndex: meta.lineIndex,
                        glyphId: Number(glyph.glyphId) || 0,
                        clusterStart: lineOffset + entry.cluster,
                        clusterEnd: lineOffset + entry.end,
                        x: x,
                        y: Number(glyph.y) || 0,
                        xAdvance: adv,
                        yAdvance: Number(glyph.yAdvance) || 0,
                        xOffset: Number(glyph.xOffset) || 0,
                        yOffset: Number(glyph.yOffset) || 0,
                        visualLeft: Math.min(left, right),
                        visualRight: Math.max(left, right),
                        missing: !!glyph.missing,
                        lineTop: meta.lineTop,
                        lineHeight: meta.lineHeight,
                        rtl: !!entry.rtl,
                    });
                });
            });
            return out;
        }

        /**
         * Paragraph frame wrap (CSS pre-wrap + overflow-wrap:break-word):
         * break after whitespace runs; a word wider than the frame breaks at
         * code-point boundaries (marks / ZWJ / ZWNJ stay with their base).
         * Returns visual lines as { text, start } (start = UTF-16 offset in line).
         */
        function wrapParagraphLine(font, line, fontSize, letterSpacing, maxWidth) {
            const limit = Math.max(1, Number(maxWidth) || 1);
            if (!line.length) {
                return [{ text: "", start: 0 }];
            }
            const widthOf = function (str) {
                const trimmed = str.replace(/[ \t\u00a0]+$/, "");
                return trimmed.length ? layoutLogicalLine(font, trimmed, fontSize, letterSpacing).width : 0;
            };
            const tokens = line.match(/[^\s]*\s*/g).filter(function (tok) {
                return tok.length > 0;
            });
            const out = [];
            let cur = "";
            let curStart = 0;
            let pos = 0;
            const pushCur = function (nextStart) {
                out.push({ text: cur, start: curStart });
                cur = "";
                curStart = nextStart;
            };
            tokens.forEach(function (tok) {
                if (cur && widthOf(cur + tok) > limit) {
                    pushCur(pos);
                }
                if (!cur && widthOf(tok) > limit) {
                    // break-word: split the long word into units that fit
                    const units = [];
                    Array.from(tok).forEach(function (ch) {
                        if (units.length && /[\u0300-\u036f\u064b-\u065f\u0670\u06d6-\u06ed\u200c\u200d\s]/.test(ch)) {
                            units[units.length - 1] += ch;
                        } else {
                            units.push(ch);
                        }
                    });
                    let at = pos;
                    units.forEach(function (unit) {
                        if (cur && widthOf(cur + unit) > limit) {
                            pushCur(at);
                        }
                        cur += unit;
                        at += unit.length;
                    });
                } else {
                    cur += tok;
                }
                pos += tok.length;
            });
            if (cur || !out.length) {
                out.push({ text: cur, start: curStart });
            }
            return out;
        }

        function textBoxToWeldedPath(box, options) {
            ensureOpentype();
            options = options || {};
            const scaleToCorel = options.scaleToCorel !== false;
            const originBox = options.origin === "box";
            const family = box.fontFamily || "Vazir";
            return loadFont(family).then(function (font) {
                const raw = (box.text || "").replace(/\r\n/g, "\n");
                if (!raw.trim()) {
                    throw new Error("متن خالی است.");
                }

                const logicalLines = raw.split("\n");
                const inset = textBoxContentInset();
                const padX = inset.x;
                const padY = inset.y;
                const isParagraph = box.textMode === "paragraph";
                const defaultFill = normalizeHexColor(box.fill || "#000000");
                const charFills = Array.isArray(box.charFills) ? box.charFills : null;
                const originX = originBox ? 0 : Number(box.x) || 0;
                const originY = originBox ? 0 : Number(box.y) || 0;

                // رنگ‌های منطقی هر خط (شاخص UTF-16 هم‌تراز با textarea)
                // Paragraph: wrap each logical line to the fixed frame width (visual lines).
                // Artistic: one visual line per logical line (unchanged).
                const lines = [];
                const lineOffsets = [];
                let offset = 0;
                const wrapWidth = isParagraph
                    ? Math.max(1, naturalTextFrameWidth(box, 0) - padX * 2)
                    : 0;
                logicalLines.forEach(function (line) {
                    if (isParagraph && wrapWidth > 0) {
                        wrapParagraphLine(font, line, box.fontSize, box.letterSpacing || 0, wrapWidth).forEach(function (part) {
                            lines.push(part.text);
                            lineOffsets.push(offset + part.start);
                        });
                    } else {
                        lines.push(line);
                        lineOffsets.push(offset);
                    }
                    offset += line.length + 1; // +1 برای \n
                });
                const lineColorSlices = lines.map(function (line, index) {
                    const start = lineOffsets[index];
                    return charFills ? charFills.slice(start, start + line.length) : null;
                });

                const glyphWarningState = { missing: [], complex: false };
                const shapedLines = lines.map(function (line, index) {
                    const content = line.length ? line : " ";
                    const layout = layoutLogicalLine(font, content, box.fontSize, box.letterSpacing || 0);
                    const colors = [];
                    const slice = lineColorSlices[index];
                    for (let i = 0; i < content.length; i++) {
                        colors.push(normalizeHexColor((slice && slice[i]) || defaultFill));
                    }
                    layout.glyphs.forEach(function (item) {
                        const idx = Math.max(0, Math.min(Math.max(0, colors.length - 1), Number(item.cluster) || 0));
                        item.fill = colors.length ? colors[idx] : defaultFill;
                    });
                    if (layout.complexShapingMissing) {
                        glyphWarningState.complex = true;
                    }
                    layout.missingChars.forEach(function (ch) {
                        glyphWarningState.missing.push(ch);
                    });
                    return layout;
                });
                const measuredWidths = shapedLines.map(function (layout) {
                    return layout.width;
                });
                const maxLineWidth = Math.max.apply(null, measuredWidths.concat([0]));
                const contentWidth = maxLineWidth + padX * 2;
                // Natural frame (textBaseWidth), not the stretched outer box.
                // textScaleX/Y is baked later by transformTextPathsToVisualGeometry.
                const boxWidth = naturalTextFrameWidth(box, contentWidth);
                const rightEdge = originX + boxWidth - padX;
                // Paragraph overflow: lines starting below the fixed frame are hidden (no outline).
                const frameBottom = isParagraph
                    ? originY + (Number(box.textBaseHeight) > 0 ? Number(box.textBaseHeight) : (Number(box.height) || 0) / (Number(box.textScaleY) || 1))
                    : Infinity;

                const coloredChunks = [];
                const interactionLayout = [];
                lines.forEach(function (line, index) {
                    const layout = shapedLines[index];
                    const lineW = measuredWidths[index] || 0;
                    const startX = rightEdge - lineW;
                    const baselineY = originY + cssLineBaseline(font, box.fontSize, padY, index);
                    const mode = options.joiningClusters ? "joining" : options.separateGlyphs ? "glyphs" : "colored";
                    const lineHeight = (Number(box.fontSize) || 0) * 1.35;
                    if (!(isParagraph && originY + padY + index * lineHeight >= frameBottom)) {
                        const pieces = outlinesFromGlyphRun(font, layout.glyphs, box.fontSize, startX, baselineY);
                        const parts = emitGlyphPathChunks(pieces, mode);
                        parts.forEach(function (part) {
                            coloredChunks.push(part);
                        });
                    }
                    interactionLayout.push.apply(
                        interactionLayout,
                        glyphRunToLayoutRecords(layout.glyphs, {
                            lineIndex: index,
                            lineOffset: lineOffsets[index],
                            lineLength: line.length,
                            lineText: line,
                            startX: startX,
                            lineTop: originY + padY + index * lineHeight,
                            lineHeight: lineHeight,
                        })
                    );
                });

                if (!coloredChunks.length && isParagraph) {
                    // Every line overflows the fixed paragraph frame: nothing visible.
                    return {
                        paths: [],
                        warnings: collectGlyphWarnings(font, box, glyphWarningState.missing, glyphWarningState.complex),
                        layout: interactionLayout,
                    };
                }
                if (!coloredChunks.length) {
                    throw new Error("مسیری از فونت ساخته نشد.");
                }

                const paths = [];
                if (options.separateGlyphs || options.joiningClusters) {
                    coloredChunks.forEach(function (part) {
                        if (!part.d) {
                            return;
                        }
                        const outD = scaleToCorel ? compactCorelPathD(scalePathDataToCorel(part.d)) : part.d;
                        if (outD && String(outD).replace(/[\sMZ]/gi, "").length) {
                            paths.push({
                                d: outD,
                                fill: part.fill,
                                stroke: box.stroke,
                                strokeWidth: box.strokeWidth || 0,
                                role: part.role || "body",
                            });
                        }
                    });
                } else {
                const byFill = new Map();
                coloredChunks.forEach(function (part) {
                    if (!part.d) {
                        return;
                    }
                    if (!byFill.has(part.fill)) {
                        byFill.set(part.fill, []);
                    }
                    byFill.get(part.fill).push(part.d);
                });

                byFill.forEach(function (ds, fill) {
                    let d = box.weld ? weldPathData(ds) : ds.join("");
                    const outD = scaleToCorel ? compactCorelPathD(scalePathDataToCorel(d)) : d;
                    if (outD && String(outD).replace(/[\sMZ]/gi, "").length) {
                        paths.push({
                            d: outD,
                            fill: fill,
                            stroke: box.stroke,
                            strokeWidth: box.strokeWidth || 0,
                        });
                    }
                });
                }

                if (!paths.length) {
                    throw new Error(scaleToCorel ? "پس از مقیاس‌گذاری، path خالی شد." : "path خالی ساخته شد.");
                }

                return {
                    paths: paths,
                    warnings: collectGlyphWarnings(font, box, glyphWarningState.missing, glyphWarningState.complex),
                    layout: interactionLayout,
                };
            });
        }

        return {
            naturalTextFrameWidth,
            glyphRunToLayoutRecords,
            wrapParagraphLine,
            textBoxToWeldedPath,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {

            },
        };
    }

    window.DesignVectorTextPath = { create };
})();
