/**
 * DesignVectorShaping — moved verbatim from designs.js (designs-vector-shaping.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            ensureOpentype,
            getHarfBuzzApi,
            harfBuzzMissingWarning,
            hasArabicScript,
            needsComplexArabicShaping,
            splitGlyphContours,
            weldPathData,
        } = editor;

        const COMPLEX_SHAPING_WARNING = "شکل‌دهی پیچیدهٔ عربی/فارسی باید با HarfBuzz انجام شود؛ HarfBuzz در این پروژه بارگذاری نشده است.";
        const fontReadyListeners = [];

        function toFaDigits(value) {
            return String(value).replace(/\d/g, function (digit) {
                return "\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9"[Number(digit)];
            });
        }

        function fontFamilyOf(source) {
            if (source && typeof source === "object") {
                return source.fontFamily || "Vazir";
            }
            return source || "Vazir";
        }

        function fontPostScriptOf(source) {
            if (!source || typeof source !== "object") {
                return "";
            }
            return source.fontPostScriptName || source.postScriptName || "";
        }

        function fontSubfamilyOf(source) {
            if (!source || typeof source !== "object") {
                return "";
            }
            return source.fontSubfamily || source.subfamily || "";
        }

        function pickNameRecord(record) {
            if (!record || typeof record !== "object") {
                return "";
            }
            if (record.en) {
                return String(record.en);
            }
            const keys = Object.keys(record);
            for (let i = 0; i < keys.length; i++) {
                if (record[keys[i]]) {
                    return String(record[keys[i]]);
                }
            }
            return "";
        }

        function fontIdentity(font) {
            const names = (font && font.names) || {};
            return {
                family: pickNameRecord(names.preferredFamily) || pickNameRecord(names.fontFamily),
                subfamily: pickNameRecord(names.preferredSubfamily) || pickNameRecord(names.fontSubfamily),
                postScriptName: pickNameRecord(names.postScriptName),
            };
        }

        function fontWarningName(font, source) {
            if (source && source.fontFamily) {
                return String(source.fontFamily);
            }
            const id = (font && font.__identity) || fontIdentity(font);
            return (id && (id.family || id.postScriptName)) || "Font";
        }

        function attachFontSource(font, buffer, familyName) {
            if (buffer) {
                font.__sourceBuffer = buffer;
            }
            font.__identity = fontIdentity(font);
            font.__familyKey = familyName;
            __S.fontCache.set(familyName, font);
            const ps = font.__identity && font.__identity.postScriptName;
            if (ps) {
                __S.fontCache.set(familyName + "\0" + ps, font);
            }
            return font;
        }

        function forgetFontCache(familyName) {
            const prefix = familyName + "\0";
            Array.from(__S.fontCache.keys()).forEach(function (key) {
                if (key === familyName || String(key).indexOf(prefix) === 0) {
                    __S.fontCache.delete(key);
                }
            });
        }

        function peekFont(source) {
            const familyName = fontFamilyOf(source);
            const ps = fontPostScriptOf(source);
            if (ps && __S.fontCache.has(familyName + "\0" + ps)) {
                return __S.fontCache.get(familyName + "\0" + ps);
            }
            const cached = __S.fontCache.get(familyName) || null;
            if (!cached) {
                return null;
            }
            if (ps && cached.__identity && cached.__identity.postScriptName && cached.__identity.postScriptName !== ps) {
                return null;
            }
            const sub = fontSubfamilyOf(source);
            if (sub && cached.__identity && cached.__identity.subfamily && cached.__identity.subfamily !== sub && !ps) {
                return null;
            }
            return cached;
        }

        function describeFont(source) {
            const cached = peekFont(source) || __S.fontCache.get(fontFamilyOf(source));
            if (!cached) {
                return null;
            }
            return cached.__identity || fontIdentity(cached);
        }

        function onFontReady(listener) {
            if (typeof listener === "function") {
                fontReadyListeners.push(listener);
            }
        }

        function notifyFontReady(familyName) {
            fontReadyListeners.forEach(function (listener) {
                try {
                    listener(familyName);
                } catch (e) {
                    // listener errors must not break shaping
                }
            });
        }

        function formatMissingGlyphWarning(fontName, chars) {
            const unique = [];
            (chars || []).forEach(function (ch) {
                if (ch && unique.indexOf(ch) === -1) {
                    unique.push(ch);
                }
            });
            if (!unique.length) {
                return "";
            }
            return "\u26a0 \u0641\u0648\u0646\u062a \u00ab" + fontName + "\u00bb \u0627\u0632 " + toFaDigits(unique.length) + " \u0646\u0648\u06cc\u0633\u0647 \u067e\u0634\u062a\u06cc\u0628\u0627\u0646\u06cc \u0646\u0645\u06cc\u200c\u06a9\u0646\u062f: " + unique.join("\u060c ");
        }

        function isWhitespaceChar(ch) {
            return !ch || /\s/.test(ch);
        }

        /**
         * The only place HarfBuzz shaping belongs.
         * Returns null when no usable API is loaded. Throws only if an API is
         * called and shaping fails. Offsets/advances are font units at unitsPerEm.
         * GlyphRun consumers (preview + convert-to-curves) use the returned glyph ids.
         */
        function shapeWithHarfBuzz(font, text, script, direction, language) {
            const hb = getHarfBuzzApi();
            if (!hb || typeof hb.createBuffer !== "function" || typeof hb.shape !== "function" || typeof hb.createFont !== "function" || typeof hb.createBlob !== "function" || typeof hb.createFace !== "function") {
                return null;
            }
            const source = font && font.__sourceBuffer;
            if (!source) {
                throw new Error("HarfBuzz \u0641\u0631\u0627\u062e\u0648\u0627\u0646\u06cc \u0634\u062f \u0627\u0645\u0627 \u0628\u0627\u0641\u0631 \u0641\u0648\u0646\u062a \u062f\u0631 \u062f\u0633\u062a\u0631\u0633 \u0646\u06cc\u0633\u062a.");
            }
            let blob = null;
            let face = null;
            let hbFont = null;
            let buf = null;
            try {
                const bytes = source instanceof Uint8Array ? source : new Uint8Array(source);
                blob = hb.createBlob(bytes);
                face = hb.createFace(blob, 0);
                hbFont = hb.createFont(face);
                const upem = (font && font.unitsPerEm) || 1000;
                if (hbFont && typeof hbFont.setScale === "function") {
                    hbFont.setScale(upem, upem);
                }
                buf = hb.createBuffer();
                buf.addText(String(text || ""));
                if (typeof buf.setScript === "function" && script) {
                    buf.setScript(script);
                }
                if (typeof buf.setDirection === "function" && direction) {
                    buf.setDirection(direction);
                }
                if (typeof buf.setLanguage === "function" && language) {
                    buf.setLanguage(language);
                }
                hb.shape(hbFont, buf);
                if (typeof buf.json !== "function") {
                    throw new Error("json");
                }
                const json = buf.json();
                if (!Array.isArray(json)) {
                    throw new Error("result");
                }
                if (String(text || "").length && !json.length) {
                    throw new Error("empty");
                }
                return json.map(function (item) {
                    const glyphId = Number(item.g != null ? item.g : item.glyphId) || 0;
                    return {
                        glyphId: glyphId,
                        cluster: Number(item.cl != null ? item.cl : item.cluster) || 0,
                        xAdvance: Number(item.ax != null ? item.ax : item.xAdvance) || 0,
                        yAdvance: Number(item.ay != null ? item.ay : item.yAdvance) || 0,
                        xOffset: Number(item.dx != null ? item.dx : item.xOffset) || 0,
                        yOffset: Number(item.dy != null ? item.dy : item.yOffset) || 0,
                        missing: glyphId === 0,
                        _fontUnits: true,
                    };
                });
            } catch (err) {
                const detail = err && err.message ? err.message : "";
                throw new Error("HarfBuzz \u0646\u0627\u0645\u0648\u0641\u0642 \u0628\u0648\u062f." + (detail ? " " + detail : ""));
            } finally {
                try { if (buf && typeof buf.destroy === "function") buf.destroy(); } catch (e1) {}
                try { if (hbFont && typeof hbFont.destroy === "function") hbFont.destroy(); } catch (e2) {}
                try { if (face && typeof face.destroy === "function") face.destroy(); } catch (e3) {}
                try { if (blob && typeof blob.destroy === "function") blob.destroy(); } catch (e4) {}
            }
        }

        function scaleHarfBuzzGlyphs(raw, font, fontSize, clusterStart) {
            const scale = (Number(fontSize) || 0) / Math.max(1, (font && font.unitsPerEm) || 1000);
            return (raw || []).map(function (item) {
                const glyphId = Number(item.glyphId) || 0;
                return {
                    glyphId: glyphId,
                    cluster: clusterStart + (Number(item.cluster) || 0),
                    xAdvance: (Number(item.xAdvance) || 0) * scale,
                    yAdvance: -((Number(item.yAdvance) || 0) * scale),
                    xOffset: (Number(item.xOffset) || 0) * scale,
                    yOffset: -((Number(item.yOffset) || 0) * scale),
                    missing: glyphId === 0,
                };
            });
        }

        function scriptKindOfChar(ch) {
            if (/[0-9\u06f0-\u06f9\u0660-\u0669]/.test(ch)) {
                return "digit";
            }
            if (hasArabicScript(ch) || /[\u060c\u061b\u061f\u066a-\u066d]/.test(ch)) {
                return "arab";
            }
            if (/\s/.test(ch)) {
                return "common";
            }
            return "latn";
        }

        function splitScriptRuns(text) {
            const value = String(text || "");
            const parts = [];
            let index = 0;
            while (index < value.length) {
                const code = value.codePointAt(index);
                const ch = String.fromCodePoint(code);
                parts.push({ index: index, ch: ch, kind: scriptKindOfChar(ch) });
                index += ch.length;
            }
            for (let i = 0; i < parts.length; i++) {
                if (parts[i].kind !== "common") {
                    continue;
                }
                let prev = null;
                for (let q = i - 1; q >= 0; q--) {
                    if (parts[q].kind !== "common") {
                        prev = parts[q].kind;
                        break;
                    }
                }
                let next = null;
                for (let q = i + 1; q < parts.length; q++) {
                    if (parts[q].kind !== "common") {
                        next = parts[q].kind;
                        break;
                    }
                }
                parts[i].kind = prev || next || "latn";
            }
            const runs = [];
            parts.forEach(function (part) {
                const last = runs[runs.length - 1];
                if (last && last.kind === part.kind) {
                    last.text += part.ch;
                    return;
                }
                const arab = part.kind === "arab";
                runs.push({
                    kind: part.kind,
                    text: part.ch,
                    clusterStart: part.index,
                    script: arab ? "Arab" : "Latn",
                    direction: arab ? "rtl" : "ltr",
                    language: arab ? "fa" : "en",
                });
            });
            return runs;
        }

        function cmapGlyphId(font, ch) {
            try {
                if (font && typeof font.charToGlyphIndex === "function") {
                    const idx = font.charToGlyphIndex(ch);
                    return idx ? idx : 0;
                }
            } catch (e) {
                return 0;
            }
            return 0;
        }

        function shapeLogicalCmap(font, text, fontSize, clusterStart) {
            const scale = (Number(fontSize) || 0) / Math.max(1, (font && font.unitsPerEm) || 1000);
            const value = String(text || "");
            const items = [];
            let index = 0;
            while (index < value.length) {
                const code = value.codePointAt(index);
                const ch = String.fromCodePoint(code);
                const glyphId = cmapGlyphId(font, ch);
                const glyph = font && font.glyphs && font.glyphs.get(glyphId);
                const advance = glyph ? Number(glyph.advanceWidth) || 0 : 0;
                items.push({
                    glyphId: glyphId,
                    cluster: clusterStart + index,
                    xAdvance: advance * scale,
                    yAdvance: 0,
                    xOffset: 0,
                    yOffset: 0,
                    missing: glyphId === 0 && !isWhitespaceChar(ch),
                });
                index += ch.length;
            }
            return items;
        }

        /**
         * Temporary Latin/digit shaper. The ONLY place advanceWidth and kerning
         * may position glyphs, and only behind GlyphRun.
         */
        function shapeLatinWithAdvances(font, text, fontSize, clusterStart) {
            const scale = (Number(fontSize) || 0) / Math.max(1, (font && font.unitsPerEm) || 1000);
            const value = String(text || "");
            const chars = [];
            let index = 0;
            while (index < value.length) {
                const code = value.codePointAt(index);
                const ch = String.fromCodePoint(code);
                const glyphId = cmapGlyphId(font, ch);
                const glyph = font && font.glyphs && font.glyphs.get(glyphId);
                chars.push({
                    ch: ch,
                    cluster: clusterStart + index,
                    glyphId: glyphId,
                    glyph: glyph,
                    missing: glyphId === 0 && !isWhitespaceChar(ch),
                });
                index += ch.length;
            }
            return chars.map(function (entry, glyphIndex) {
                let adv = (Number(entry.glyph && entry.glyph.advanceWidth) || 0) * scale;
                if (glyphIndex < chars.length - 1) {
                    adv += safeKerning(font, entry.glyph, chars[glyphIndex + 1].glyph) * scale;
                }
                return {
                    glyphId: entry.glyphId,
                    cluster: entry.cluster,
                    xAdvance: adv,
                    yAdvance: 0,
                    xOffset: 0,
                    yOffset: 0,
                    missing: entry.missing,
                };
            });
        }

        function applyClusterLetterSpacing(items, letterSpacing) {
            const spacing = Number(letterSpacing) || 0;
            if (!spacing || !items || items.length < 2) {
                return items;
            }
            const clusters = [];
            items.forEach(function (item, index) {
                const cluster = Number(item.cluster) || 0;
                const last = clusters[clusters.length - 1];
                if (!last || last.cluster !== cluster) {
                    clusters.push({ cluster: cluster, lastIndex: index });
                } else {
                    last.lastIndex = index;
                }
            });
            for (let i = 0; i < clusters.length - 1; i++) {
                items[clusters[i].lastIndex].xAdvance += spacing;
            }
            return items;
        }

        function placeRunLTR(items, origin, out) {
            let penX = 0;
            let penY = 0;
            items.forEach(function (item) {
                out.push({
                    glyphId: Number(item.glyphId) || 0,
                    cluster: Number(item.cluster) || 0,
                    xAdvance: Number(item.xAdvance) || 0,
                    yAdvance: Number(item.yAdvance) || 0,
                    xOffset: Number(item.xOffset) || 0,
                    yOffset: Number(item.yOffset) || 0,
                    missing: !!item.missing,
                    x: origin + penX,
                    y: penY,
                });
                penX += Number(item.xAdvance) || 0;
                penY += Number(item.yAdvance) || 0;
            });
            return penX;
        }

        function charAtCluster(text, cluster) {
            const value = String(text || "");
            const index = Number(cluster) || 0;
            if (index < 0 || index >= value.length) {
                return "";
            }
            return String.fromCodePoint(value.codePointAt(index));
        }

        /**
         * One shaping path for a logical line. GlyphRun items are in px.
         */
        function layoutLogicalLine(font, text, fontSize, letterSpacing) {
            const runs = splitScriptRuns(text);
            const shapedRuns = [];
            const missingChars = [];
            let complexShapingMissing = false;
            runs.forEach(function (run) {
                let hbItems = null;
                if (run.text) {
                    hbItems = shapeWithHarfBuzz(font, run.text, run.script, run.direction, run.language);
                }
                let items;
                let fromHarfBuzz = false;
                if (hbItems) {
                    items = scaleHarfBuzzGlyphs(hbItems, font, fontSize, run.clusterStart);
                    fromHarfBuzz = true;
                } else if (run.kind === "arab") {
                    items = shapeLogicalCmap(font, run.text, fontSize, run.clusterStart);
                    if (needsComplexArabicShaping(run.text)) {
                        complexShapingMissing = true;
                    }
                } else {
                    items = shapeLatinWithAdvances(font, run.text, fontSize, run.clusterStart);
                }
                items.forEach(function (item) {
                    if (!item.missing) {
                        return;
                    }
                    const ch = charAtCluster(run.text, (Number(item.cluster) || 0) - run.clusterStart);
                    if (ch && !isWhitespaceChar(ch)) {
                        missingChars.push(ch);
                    }
                });
                if (run.direction === "rtl" && !fromHarfBuzz) {
                    items.reverse();
                }
                applyClusterLetterSpacing(items, letterSpacing);
                shapedRuns.push({ items: items, kind: run.kind });
            });
            const baseRtl = shapedRuns.some(function (run) {
                return run.kind === "arab";
            });
            const visualRuns = baseRtl ? shapedRuns.slice().reverse() : shapedRuns.slice();
            const glyphs = [];
            let width = 0;
            visualRuns.forEach(function (run) {
                width += placeRunLTR(run.items, width, glyphs);
            });
            return {
                glyphs: glyphs,
                width: width,
                missingChars: missingChars,
                complexShapingMissing: complexShapingMissing,
            };
        }

        function collectGlyphWarnings(font, source, missingChars, complex) {
            const warnings = [];
            const missing = formatMissingGlyphWarning(fontWarningName(font, source), missingChars);
            if (missing) {
                warnings.push(missing);
            }
            if (complex) {
                warnings.push(harfBuzzMissingWarning());
            }
            return warnings;
        }

        function measureTextSync(source) {
            const font = peekFont(source);
            if (!font) {
                return null;
            }
            const text = String(source && source.text != null ? source.text : " ").replace(/\r\n/g, "\n");
            const fontSize = Number(source && source.fontSize) || 0;
            const letterSpacing = Number(source && source.letterSpacing) || 0;
            const lines = (text.length ? text : " ").split("\n");
            const lineHeight = Math.ceil((fontSize || 0) * 1.35);
            let maxWidth = 0;
            const missing = [];
            let complex = false;
            const lineWidths = lines.map(function (line) {
                const content = line.length ? line : " ";
                const layout = layoutLogicalLine(font, content, fontSize, letterSpacing);
                if (layout.complexShapingMissing) {
                    complex = true;
                }
                layout.missingChars.forEach(function (ch) {
                    missing.push(ch);
                });
                maxWidth = Math.max(maxWidth, layout.width);
                return layout.width;
            });
            return {
                width: Math.ceil(maxWidth),
                height: Math.ceil(Math.max(1, lines.length) * lineHeight),
                lineHeight: lineHeight,
                lines: lines,
                lineWidths: lineWidths,
                warnings: collectGlyphWarnings(font, source, missing, complex),
            };
        }

        function prefetchFont(source) {
            if (peekFont(source)) {
                return Promise.resolve(peekFont(source));
            }
            return loadFont(source).then(function (font) {
                notifyFontReady(fontFamilyOf(source));
                return font;
            }, function () {
                return null;
            });
        }

        function glyphObjectForRun(font, item) {
            const glyphId = item && item.glyphId > 0 ? item.glyphId : 0;
            const glyph = font && font.glyphs && font.glyphs.get(glyphId);
            if (!glyph || typeof glyph.getPath !== "function") {
                throw new Error("\u062a\u0648\u0644\u06cc\u062f outline \u0627\u0632 \u06af\u0644\u06cc\u0641 \u0645\u0645\u06a9\u0646 \u0646\u0634\u062f.");
            }
            return glyph;
        }

        function outlinesFromGlyphRun(font, glyphs, fontSize, originX, baselineY) {
            const pieces = [];
            (glyphs || []).forEach(function (item) {
                const glyph = glyphObjectForRun(font, item);
                let d = "";
                try {
                    d = otPathToD(glyph.getPath(
                        originX + (Number(item.x) || 0) + (Number(item.xOffset) || 0),
                        baselineY + (Number(item.y) || 0) + (Number(item.yOffset) || 0),
                        fontSize
                    ));
                } catch (err) {
                    throw new Error("\u062a\u0648\u0644\u06cc\u062f outline \u0627\u0632 \u06af\u0644\u06cc\u0641 \u0645\u0645\u06a9\u0646 \u0646\u0634\u062f.");
                }
                if (!d || d.length <= 4) {
                    return;
                }
                pieces.push({ d: d, fill: item.fill || "#000000", glyphId: item.glyphId || 0, missing: !!item.missing });
            });
            return pieces;
        }

        function emitGlyphPathChunks(pieces, mode) {
            const list = pieces || [];
            if (mode === "colored") {
                const chunks = [];
                let i = 0;
                while (i < list.length) {
                    const fill = list[i].fill;
                    let d = "";
                    let j = i;
                    while (j < list.length && list[j].fill === fill) {
                        d += list[j].d;
                        j++;
                    }
                    if (d) {
                        chunks.push({ d: d, fill: fill });
                    }
                    i = j;
                }
                return chunks;
            }
            const glyphPieces = list.map(function (piece) {
                const bodies = [];
                const dots = [];
                splitGlyphContours(piece.d).forEach(function (part) {
                    if (!part || !part.d) {
                        return;
                    }
                    if (part.role === "dot") {
                        dots.push(part.d);
                    } else {
                        bodies.push(part.d);
                    }
                });
                return { fill: piece.fill, bodies: bodies, dots: dots };
            });
            if (mode !== "joining") {
                const chunks = [];
                glyphPieces.forEach(function (piece) {
                    piece.bodies.forEach(function (d) {
                        chunks.push({ d: d, fill: piece.fill, role: "body" });
                    });
                    piece.dots.forEach(function (d) {
                        chunks.push({ d: d, fill: piece.fill, role: "dot" });
                    });
                });
                return chunks;
            }
            const chunks = [];
            let gi = 0;
            while (gi < glyphPieces.length) {
                const fill = glyphPieces[gi].fill;
                const bodies = [];
                const dots = [];
                let gj = gi;
                while (gj < glyphPieces.length && glyphPieces[gj].fill === fill) {
                    bodies.push.apply(bodies, glyphPieces[gj].bodies);
                    dots.push.apply(dots, glyphPieces[gj].dots);
                    gj++;
                }
                if (bodies.length) {
                    chunks.push({
                        d: bodies.length === 1 ? bodies[0] : weldPathData(bodies, { strict: true }),
                        fill: fill,
                        role: "body",
                    });
                }
                dots.forEach(function (dotD) {
                    chunks.push({ d: dotD, fill: fill, role: "dot" });
                });
                gi = gj;
            }
            return chunks;
        }

        function registerCustomFont(familyName, arrayBuffer) {
            __S.customFontBuffers.set(familyName, arrayBuffer);
            forgetFontCache(familyName);
            try {
                ensureOpentype();
                const font = opentype.parse(arrayBuffer);
                attachFontSource(font, arrayBuffer, familyName);
            } catch (e) {
                // loadFont reports a real parse error if this buffer cannot be read
            }
        }

        function loadFont(source) {
            ensureOpentype();
            const familyName = fontFamilyOf(source);
            const cached = peekFont(source);
            if (cached) {
                return Promise.resolve(cached);
            }

            if (__S.customFontBuffers.has(familyName)) {
                try {
                    const buffer = __S.customFontBuffers.get(familyName);
                    const font = opentype.parse(buffer);
                    attachFontSource(font, buffer, familyName);
                    return Promise.resolve(font);
                } catch (err) {
                    return Promise.reject(new Error("پارس فونت سفارشی ناموفق بود."));
                }
            }

            const url = __S.FONT_URLS[familyName];
            if (!url) {
                return Promise.reject(
                    new Error(
                        "برای خروجی path، فونت «" +
                            familyName +
                            "» را به‌صورت TTF/OTF آپلود کنید یا یکی از فونت‌های وزیر/وزیرمتن/صمیم/ساحل/تنها را انتخاب کنید."
                    )
                );
            }

            return fetch(url)
                .then(function (response) {
                    if (!response.ok) {
                        throw new Error("دانلود فونت ناموفق بود (" + response.status + "): " + url);
                    }
                    return response.arrayBuffer();
                })
                .then(function (buffer) {
                    const font = opentype.parse(buffer);
                    if (!font || !font.glyphs) {
                        throw new Error("پارس فونت ناموفق بود: " + url);
                    }
                    attachFontSource(font, buffer, familyName);
                    return font;
                });
        }

        function safeKerning(font, leftGlyph, rightGlyph) {
            try {
                const value = font.getKerningValue(leftGlyph, rightGlyph);
                return Number.isFinite(value) ? value : 0;
            } catch (e) {
                return 0;
            }
        }

        function otPathToD(otPath) {
            if (!otPath) {
                return "";
            }
            if (typeof otPath.toPathData === "function") {
                try {
                    const d = otPath.toPathData(6);
                    if (d && String(d).replace(/[\sMZ]/gi, "").length) {
                        return d;
                    }
                } catch (e) {
                    // ادامه با commands
                }
            }
            const commands = otPath.commands || [];
            if (!commands.length) {
                return "";
            }
            const parts = [];
            for (let i = 0; i < commands.length; i++) {
                const c = commands[i];
                const t = c.type;
                if (t === "M" || t === "L") {
                    parts.push(t, c.x, c.y);
                } else if (t === "C") {
                    parts.push(t, c.x1, c.y1, c.x2, c.y2, c.x, c.y);
                } else if (t === "Q") {
                    parts.push(t, c.x1, c.y1, c.x, c.y);
                } else if (t === "Z") {
                    parts.push("Z");
                }
            }
            return parts.join(" ");
        }

        function forEachGlyph(font, text, fontSize, letterSpacing, startX, baselineY, onGlyph) {
            const layout = layoutLogicalLine(font, text, fontSize, letterSpacing);
            layout.glyphs.forEach(function (item) {
                const glyph = glyphObjectForRun(font, item);
                onGlyph(
                    glyph,
                    startX + (Number(item.x) || 0) + (Number(item.xOffset) || 0),
                    baselineY + (Number(item.y) || 0) + (Number(item.yOffset) || 0),
                    item
                );
            });
            return layout.width;
        }

        function measureGlyphRunWidth(font, text, fontSize, letterSpacing) {
            return forEachGlyph(font, text, fontSize, letterSpacing, 0, 0, function () {});
        }

        /**
         * ساخت path data مستقیم از opentype — بدون paper (موقعیت پایدار).
         */
        function glyphRunToPathData(font, visualText, fontSize, letterSpacing, startX, baselineY) {
            const chunks = [];
            forEachGlyph(font, visualText, fontSize, letterSpacing, startX, baselineY, function (glyph, x, y) {
                const d = otPathToD(glyph.getPath(x, y, fontSize));
                if (d && d.length > 4) {
                    chunks.push(d);
                }
            });
            return chunks.join("");
        }

        return {
            toFaDigits,
            fontFamilyOf,
            fontPostScriptOf,
            fontSubfamilyOf,
            pickNameRecord,
            fontIdentity,
            fontWarningName,
            attachFontSource,
            forgetFontCache,
            peekFont,
            describeFont,
            onFontReady,
            notifyFontReady,
            formatMissingGlyphWarning,
            isWhitespaceChar,
            shapeWithHarfBuzz,
            scaleHarfBuzzGlyphs,
            scriptKindOfChar,
            splitScriptRuns,
            cmapGlyphId,
            shapeLogicalCmap,
            shapeLatinWithAdvances,
            applyClusterLetterSpacing,
            placeRunLTR,
            charAtCluster,
            layoutLogicalLine,
            collectGlyphWarnings,
            measureTextSync,
            prefetchFont,
            glyphObjectForRun,
            outlinesFromGlyphRun,
            emitGlyphPathChunks,
            registerCustomFont,
            loadFont,
            safeKerning,
            otPathToD,
            forEachGlyph,
            measureGlyphRunWidth,
            glyphRunToPathData,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {
                get COMPLEX_SHAPING_WARNING() {
                    return COMPLEX_SHAPING_WARNING;
                },
            },
        };
    }

    window.DesignVectorShaping = { create };
})();
