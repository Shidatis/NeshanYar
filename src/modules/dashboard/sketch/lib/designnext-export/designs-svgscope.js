/**
 * DesignSvgScope — moved verbatim from designs.js (designs-svgscope.js).
 * create(editor): function deps arrive by name; editor-owned non-function state is read
 * and written live through editor.state (__S.<name> getters/setters), so nothing is copied.
 */
(function () {
    "use strict";

    function create(editor) {
        const __S = editor.state;
        const {
            detectCorelSvg,
            svgGraphicKeepOut,
            svgLogicalObjectTags,
            svgNodeTag,
        } = editor;

        function isSvgNonVisualElement(node) {
            if (!node || node.nodeType !== 1) {
                return true;
            }
            const tag = svgNodeTag(node);
            const keepOut = svgGraphicKeepOut();
            return !!keepOut[tag];
        }

        function listMeaningfulSvgChildren(parent) {
            if (!parent || !parent.children) {
                return [];
            }
            return Array.from(parent.children).filter(function (node) {
                return !isSvgNonVisualElement(node);
            });
        }

        /**
         * Content root for Corel-like import: skip defs/style/metadata, then if the
         * only meaningful child is a single layer-like <g>, descend ONE level.
         * That layer is not treated as one object.
         */
        /**
         * A sole top-level <g> is unwrapped ONLY when it is confidently a structural layer:
         *  - Inkscape layer (inkscape:groupmode="layer"), or
         *  - Corel layer id (Layer_x0020_N / localized) AND independent Corel evidence
         *    (detectCorelSvg with ignoreLayerIds: comment/generator, or .filN/.strN + root
         *    geometricPrecision/optimizeQuality) — the id alone is not proof;
         * and the group has no transform / clip-path / mask / filter / opacity / style and
         * more than one meaningful child. Otherwise the group is preserved as ONE object.
         */
        function isStructuralLayerGroup(g, svgRoot, rawText) {
            if (!g || svgNodeTag(g) !== "g") {
                return false;
            }
            const visualAttrs = ["transform", "clip-path", "mask", "filter", "opacity", "style", "class"];
            for (let i = 0; i < visualAttrs.length; i++) {
                if (g.hasAttribute(visualAttrs[i])) {
                    return false;
                }
            }
            if (listMeaningfulSvgChildren(g).length < 2) {
                return false;
            }
            const INK_NS = "http://www.inkscape.org/namespaces/inkscape";
            const mode =
                g.getAttribute("inkscape:groupmode") ||
                (typeof g.getAttributeNS === "function" ? g.getAttributeNS(INK_NS, "groupmode") : "") ||
                "";
            if (mode === "layer") {
                return true;
            }
            const id = g.getAttribute("id") || "";
            if (/^(Layer|Слой|Calque|Ebene|Capa|Livello)_x0020_\d+$/i.test(id)) {
                // Our exported layer is structural even when every outline is baked
                // to a fill and the SVG consequently has no .str classes.
                const ownExport = /<!--\s*Creator:\s*DesignNext\s*-->/.test(String(rawText || ""));
                // sanitizeSvgRoot removes metadata before this function runs.
                const rootStyle = String(svgRoot.getAttribute("style") || "");
                const ownLayerStyle = /geometricPrecision/i.test(rootStyle) &&
                    /optimizeQuality/i.test(rootStyle);
                return (ownExport && ownLayerStyle) ||
                    detectCorelSvg(svgRoot, rawText, { ignoreLayerIds: true });
            }
            return false;
        }

        function detectContentRoot(svg, rawText) {
            if (!svg) {
                return null;
            }
            const kids = listMeaningfulSvgChildren(svg);
            if (kids.length === 1 && isStructuralLayerGroup(kids[0], svg, rawText)) {
                return kids[0];
            }
            // Default: preserve groups (a sole <g> stays one logical object).
            return svg;
        }

        const DN_IDX_ATTR = "data-dn-idx";

        function stripDnIdx(markup) {
            return String(markup || "").replace(/\sdata-dn-idx="[^"]*"/g, "");
        }

        /**
         * Level-2 logical objects: each direct graphical child of the content root.
         * A <g> child is ONE object — do not recurse into its geometry on import.
         */
        function detectSvgLogicalObjects(svg, rawText) {
            const root = detectContentRoot(svg, rawText);
            if (!root) {
                return [];
            }
            const allowed = svgLogicalObjectTags();
            return listMeaningfulSvgChildren(root).filter(function (node) {
                return !!allowed[svgNodeTag(node)];
            });
        }

        let svgScopeCounter = 0;
        function nextSvgScopePrefix() {
            svgScopeCounter += 1;
            return "dn" + Date.now().toString(36) + svgScopeCounter.toString(36) + "_";
        }

        function scopeCssSelectorList(sel, prefix, idMap, classSet, state) {
            const scopeCls = prefix + "s";
            return sel
                .split(",")
                .map(function (part) {
                    let p = part.trim();
                    if (!p) {
                        return p;
                    }
                    // Rules aimed at the ORIGINAL root (svg / :root) are retargeted to the root-scope
                    // class; buildMiniSvgForLogicalObject puts it (with root class/style) on each mini
                    // <svg>, so root CSS vars / inherited paint still apply after extraction.
                    if (/^(?::root|svg)(?=$|[\s>+~.#:\[])/i.test(p)) {
                        p = "." + prefix + "r" + p.replace(/^(?::root|svg)/i, "");
                        if (state) {
                            state.needRootClass = true;
                        }
                    }
                    p = p.replace(/([.#])(-?[A-Za-z_][\w-]*)/g, function (full, sigil, name) {
                        if (sigil === "." && name === prefix + "r") {
                            return full;
                        }
                        if (sigil === "." && classSet[name]) {
                            return "." + prefix + name;
                        }
                        if (sigil === "#" && idMap[name]) {
                            return "#" + idMap[name];
                        }
                        if (sigil === ".") {
                            // Class not used by any element of this file: still prefix so it can't hit other files.
                            return "." + prefix + name;
                        }
                        return full;
                    });
                    // Subject compound without a prefixed class/id (element / * / attr selectors):
                    // pin it to this file's elements with the scope class.
                    const m = p.match(/(^|[\s>+~])([^\s>+~]*)$/);
                    const subject = m ? m[2] : p;
                    if (subject.indexOf("." + prefix) < 0 && subject.indexOf("#" + prefix) < 0) {
                        const pseudoAt = subject.search(/::?[A-Za-z]/);
                        const head = pseudoAt >= 0 ? subject.slice(0, pseudoAt) : subject;
                        const tail = pseudoAt >= 0 ? subject.slice(pseudoAt) : "";
                        if (state) {
                            state.needScopeClass = true;
                        }
                        p = p.slice(0, p.length - subject.length) + (head === "*" ? "" : head) + "." + scopeCls + tail;
                    }
                    return p;
                })
                .join(", ");
        }

        function rewriteSvgUrlRefs(value, idMap) {
            return String(value).replace(/url\(\s*(['"]?)#([^'")\s]+)\1\s*\)/g, function (full, q, id) {
                return idMap[id] ? "url(" + q + "#" + idMap[id] + q + ")" : full;
            });
        }

        function scopeSvgCss(css, prefix, idMap, classSet, state) {
            return String(css).replace(/([^{}]+)\{([^{}]*)\}/g, function (full, sel, body) {
                const lead = sel.match(/^\s*/)[0];
                const s = sel.trim();
                let outSel = s;
                if (!/^@/.test(s) && !/^(from|to|[\d.]+%)(\s*,\s*(from|to|[\d.]+%))*$/i.test(s)) {
                    outSel = scopeCssSelectorList(s.replace(/\/\*[\s\S]*?\*\//g, "").trim(), prefix, idMap, classSet, state);
                }
                return lead + outSel + "{" + rewriteSvgUrlRefs(body, idMap) + "}";
            });
        }

        /**
         * Give one imported SVG file a unique namespace so files can't affect each other once their
         * boxes sit inline in the same HTML document (ids and <style> rules are document-global).
         * Rewrites ids, url(#)/href="#" refs (attrs, inline style, <style>), class names and <style>
         * selectors; element/global selectors are pinned to this file via the "<prefix>s" class.
         * Leaves data-dn-idx / data-tp-* untouched. Mutates svg in place; returns the prefix.
         */
        function scopeSvgIdsAndClasses(svg, prefix) {
            if (!svg) {
                return "";
            }
            prefix = prefix || nextSvgScopePrefix();
            const all = [svg].concat(Array.from(svg.querySelectorAll("*")));
            const idMap = {};
            const classSet = {};
            all.forEach(function (el) {
                const id = el.getAttribute("id");
                if (id) {
                    idMap[id] = prefix + id;
                }
                String(el.getAttribute("class") || "")
                    .split(/\s+/)
                    .forEach(function (c) {
                        if (c) {
                            classSet[c] = 1;
                        }
                    });
            });
            const scopeCls = prefix + "s";
            const state = { needScopeClass: false, needRootClass: false };
            all.forEach(function (el) {
                const tag = String(el.localName || el.tagName || "").toLowerCase();
                if (tag === "style") {
                    el.textContent = scopeSvgCss(el.textContent || "", prefix, idMap, classSet, state);
                }
            });
            all.forEach(function (el) {
                Array.from(el.attributes).forEach(function (attr) {
                    const name = attr.name;
                    const v = attr.value;
                    if (name === "id") {
                        el.setAttribute("id", idMap[v] || v);
                        return;
                    }
                    if (name === "class") {
                        return;
                    }
                    if (/^data-(dn|tp)-/.test(name)) {
                        return;
                    }
                    let next = v;
                    if ((name === "href" || name === "xlink:href" || /:href$/.test(name)) && v.charAt(0) === "#") {
                        const target = v.slice(1);
                        if (idMap[target]) {
                            next = "#" + idMap[target];
                        }
                    } else if (v.indexOf("url(") >= 0) {
                        next = rewriteSvgUrlRefs(v, idMap);
                    }
                    if (next !== v) {
                        if (attr.namespaceURI) {
                            el.setAttributeNS(attr.namespaceURI, name, next);
                        } else {
                            el.setAttribute(name, next);
                        }
                    }
                });
                const cls = String(el.getAttribute("class") || "")
                    .split(/\s+/)
                    .filter(Boolean)
                    .map(function (c) {
                        return prefix + c;
                    });
                if (state.needScopeClass) {
                    cls.push(scopeCls);
                }
                if (cls.length) {
                    el.setAttribute("class", cls.join(" "));
                }
            });
            if (state.needRootClass) {
                const rc = String(svg.getAttribute("class") || "").trim();
                svg.setAttribute("class", (rc ? rc + " " : "") + prefix + "r");
            }
            return prefix;
        }

        /**
         * Live-DOM only: make every id inside one box's mounted SVG unique per box ("__b<boxId>")
         * and rewrite its refs (url(#) in attrs / inline style / <style>, href, #id selectors).
         * Idempotent: an existing "__b<n>" suffix is replaced, never stacked (safe when the live DOM
         * is serialized back into box.svgMarkup and re-mounted, and for copies of other boxes).
         */
        const BOX_ID_SUFFIX_RE = /--dnb\d+(?:-\d+)?$/;

        /**
         * Live-DOM only: make every id inside one mounted box SVG unique per box with the
         * editor-owned suffix "--dnb<boxId>" (collisions get "-<n>"), and rewrite every ref in the
         * box (url(#) in attrs / inline style / <style>, href / xlink:href, #id selectors) via the map.
         * Strips only that exact suffix, so it is idempotent and never merges distinct source ids.
         */
        function uniquifyBoxSvgIds(liveSvg, boxId) {
            if (!liveSvg || boxId == null) {
                return;
            }
            const suffix = "--dnb" + boxId;
            const nodes = [liveSvg].concat(Array.from(liveSvg.querySelectorAll("*")));
            const idMap = {};
            const used = {};
            let any = false;
            nodes.forEach(function (el) {
                const id = el.getAttribute("id");
                if (!id || Object.prototype.hasOwnProperty.call(idMap, id)) {
                    return;
                }
                const base = id.replace(BOX_ID_SUFFIX_RE, "");
                let next = base + suffix;
                let n = 2;
                while (used[next]) {
                    next = base + suffix + "-" + n;
                    n += 1;
                }
                used[next] = 1;
                idMap[id] = next;
                if (next !== id) {
                    any = true;
                }
            });
            if (!any) {
                return;
            }
            nodes.forEach(function (el) {
                Array.from(el.attributes).forEach(function (attr) {
                    const name = attr.name;
                    const v = attr.value;
                    let next = v;
                    if (name === "id") {
                        next = idMap[v] || v;
                    } else if ((name === "href" || /:href$/.test(name)) && v.charAt(0) === "#") {
                        next = idMap[v.slice(1)] ? "#" + idMap[v.slice(1)] : v;
                    } else if (v.indexOf("url(") >= 0) {
                        next = rewriteSvgUrlRefs(v, idMap);
                    }
                    if (next !== v) {
                        if (attr.namespaceURI) {
                            el.setAttributeNS(attr.namespaceURI, name, next);
                        } else {
                            el.setAttribute(name, next);
                        }
                    }
                });
                if (String(el.localName || el.tagName).toLowerCase() === "style") {
                    el.textContent = String(el.textContent || "").replace(/([^{}]+)\{([^{}]*)\}/g, function (full, sel, body) {
                        const outSel = /^\s*@/.test(sel)
                            ? sel
                            : sel.replace(/#(-?[A-Za-z_][\w-]*)/g, function (f, id) {
                                  return idMap[id] ? "#" + idMap[id] : f;
                              });
                        return outSel + "{" + rewriteSvgUrlRefs(body, idMap) + "}";
                    });
                }
            });
        }

        function collectSvgResourceMarkup(svg) {
            if (!svg) {
                return "";
            }
            const parts = [];
            Array.from(svg.childNodes).forEach(function (node) {
                if (node.nodeType !== 1) {
                    return;
                }
                const tag = svgNodeTag(node);
                if (tag === "defs" || tag === "style") {
                    parts.push(new XMLSerializer().serializeToString(node));
                }
            });
            // Nested <style> inside defs is already covered by cloning defs.
            // Also copy a top-level style that some exporters place after defs.
            return parts.join("");
        }

        return {
            isSvgNonVisualElement,
            listMeaningfulSvgChildren,
            isStructuralLayerGroup,
            detectContentRoot,
            stripDnIdx,
            detectSvgLogicalObjects,
            nextSvgScopePrefix,
            scopeCssSelectorList,
            rewriteSvgUrlRefs,
            scopeSvgCss,
            scopeSvgIdsAndClasses,
            uniquifyBoxSvgIds,
            collectSvgResourceMarkup,
            // Module-owned values that designs.js still reads/writes (live).
            __state: {
                get DN_IDX_ATTR() {
                    return DN_IDX_ATTR;
                },
            },
        };
    }

    window.DesignSvgScope = { create };
})();
