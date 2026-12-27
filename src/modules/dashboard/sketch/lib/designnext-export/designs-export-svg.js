/**
 * DesignNext — SVG Serializer (stage-2 step e7b).
 * Editor State -> Scene Builder (designs-export.js) -> Export Scene Model -> SVG Serializer (this file).
 *
 * Builds the export SVG document solely from the Export Scene Model (no DOM, no editor state,
 * no geometry engine). Pure functions; loaded before designs-export.js (DesignScripts.tsx).
 * e7b runs it in comparison mode: the old string path stays the active export output and this
 * output is byte-compared to it (designs-export.js sceneCompareAndPick).
 */
(function () {
  "use strict";

  /** Same escaping as escapeXml (core/designs-boxes.js), used by the text-box fallback markup. */
  function escapeXml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  /** XMLSerializer (XML mode) escaping: text nodes. */
  function escXmlText(v) {
    return String(v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /** XMLSerializer (XML mode) escaping: attribute values. */
  function escXmlAttr(v) {
    return String(v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/\t/g, "&#9;")
      .replace(/\n/g, "&#10;")
      .replace(/\r/g, "&#13;");
  }

  function serializeCss(styles) {
    const classes = (styles && styles.classes) || [];
    const lines = [];
    classes.forEach(function (c) {
      if (c.kind === "fill") {
        lines.push("    ." + c.className + " {fill:" + c.hex + "}");
      }
    });
    classes.forEach(function (c) {
      if (c.kind === "stroke") {
        lines.push(
          "    ." +
            c.className +
            " {stroke:" +
            c.hex +
            ";stroke-width:" +
            c.width +
            "}",
        );
      }
    });
    return lines.join("\n");
  }

  function serializePath(o) {
    const strokeStyle = o.paint && o.paint.strokeStyle;
    const strokeAttrs = strokeStyle
      ? ' stroke-linejoin="' + escapeXml(strokeStyle.lineJoin) +
        '" stroke-linecap="' + escapeXml(strokeStyle.lineCap) +
        '" stroke-miterlimit="' + escapeXml(strokeStyle.miterLimit) + '"'
      : "";
    const classes = (o.paint && o.paint.classes) || [];
    const classAttr = classes.length
      ? ' class="' + classes.join(" ") + '"'
      : "";
    const fillNoneAttr =
      o.paint && o.paint.fill === "none" ? ' fill="none"' : "";
    const clip = o.geometry.strokeClip;
    const prefix = clip ? '  <clipPath id="' + escapeXml(clip.id) + '"><path d="' + escapeXml(clip.d) + '"/></clipPath>\n' : "";
    return (
      prefix + "  <path" +
      (clip ? ' clip-path="url(#' + escapeXml(clip.id) + ')"': "") +
      classAttr +
      fillNoneAttr +
      strokeAttrs +
      (o.paint && o.paint.gradientStyle ? ' style="' + escapeXml(o.paint.gradientStyle) + '"' : "") +
      ' fill-rule="' +
      o.geometry.fillRule +
      '" d="' +
      o.geometry.d +
      '"/>'
    );
  }

  function serializeXmlNode(n) {
    if (n.t === "text") {
      return escXmlText(n.v);
    }
    if (n.t === "cdata") {
      return "<![CDATA[" + n.v + "]]>";
    }
    if (n.t === "comment") {
      return "<!--" + n.v + "-->";
    }
    let out = "<" + n.name;
    n.attrs.forEach(function (a) {
      out += " " + a[0] + '="' + escXmlAttr(a[1]) + '"';
    });
    if (!n.children.length) {
      return out + "/>";
    }
    return (
      out +
      ">" +
      n.children.map(serializeXmlNode).join("") +
      "</" +
      n.name +
      ">"
    );
  }

  /** Text-box live fallback (lines of tspans). */
  function serializeTextBox(t) {
    const tspans = t.lines
      .map(function (line) {
        return line.spans
          .map(function (sp, i) {
            return i === 0
              ? '   <tspan class="' +
                  sp.className +
                  '" x="' +
                  line.x +
                  '" y="' +
                  line.y +
                  '">' +
                  escapeXml(sp.text) +
                  "</tspan>"
              : '   <tspan class="' +
                  sp.className +
                  '">' +
                  escapeXml(sp.text) +
                  "</tspan>";
          })
          .join("");
      })
      .join("\n");
    return (
      (t.transform ? '  <g transform="' + t.transform + '">\n' : "") +
      "  <text style=\"font-family:'" +
      escapeXml(t.fontFamily) +
      "';font-size:" +
      t.fontSize +
      ";letter-spacing:" +
      t.letterSpacing +
      '" ' +
      'text-anchor="' +
      t.anchor +
      '" direction="' +
      t.direction +
      '" unicode-bidi="' +
      t.unicodeBidi +
      '" xml:space="' +
      t.xmlSpace +
      '">\n' +
      tspans +
      "\n" +
      "  </text>" +
      (t.transform ? "\n  </g>" : "")
    );
  }

  function serializeObject(o) {
    switch (o.markupKind) {
      case "path":
        return serializePath(o);
      case "xml":
        return "  " + serializeXmlNode(o.text.tree);
      case "textbox":
        return serializeTextBox(o.text);
      default:
        throw new Error(
          "scene object " +
            (o.id || o.seq) +
            ": no serializer for markupKind " +
            o.markupKind,
        );
    }
  }

  // Keep all paint operations of one converted text together on SVG re-import.
  // Do not merge paths: that can change holes, overlapping colours or stroke order.
  function serializeObjects(objects) {
    const lines = [];
    let textBox = null;
    objects.forEach(function (object) {
      const next = object.textObject ? object.boxId : null;
      if (next !== textBox) {
        if (textBox !== null) lines.push("</g>");
        if (next !== null) lines.push('<g data-sketch-text-object="true">');
        textBox = next;
      }
      lines.push(serializeObject(object));
    });
    if (textBox !== null) lines.push("</g>");
    return lines.join("\n");
  }

  function serializeScene(scene) {
    if (!scene || !scene.root || !Array.isArray(scene.objects)) {
      throw new Error("invalid export scene");
    }
    const root = scene.root;
    return (
      '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">\n' +
      "<!-- Creator: " +
      root.creator +
      " -->\n" +
      '<svg xmlns="http://www.w3.org/2000/svg" xml:space="' +
      root.xmlSpace +
      '" width="' +
      root.width +
      '" height="' +
      root.height +
      '" version="' +
      root.version +
      '" ' +
      'style="' +
      root.style +
      '" ' +
      'viewBox="' +
      root.viewBox +
      '"\n' +
      ' xmlns:xlink="http://www.w3.org/1999/xlink">\n' +
      " <defs>\n" +
      '  <style type="text/css">\n' +
      "   <![CDATA[\n" +
      serializeCss(scene.styles) +
      "\n" +
      "   ]]>\n" +
      "  </style>\n" +
      (scene.gradientDefs || "") +
      " </defs>\n" +
      ' <g id="' +
      root.layerId +
      '">\n' +
      '  <metadata id="' +
      root.layerMetadataId +
      '"/>\n' +
      serializeObjects(scene.objects) +
      "\n </g>\n" +
      "</svg>\n"
    );
  }

  // ---- e7d2s3a: Corel native-primitive PROTOTYPE (opt-in; NOT used by serializeScene) ----
  // serializeScene above is untouched: default Old and Scene output stay byte-identical.
  // Callers opt in explicitly through DesignExportSvg.serializeNativePrototype(scene, options).
  // Input per box: DesignExport.geometryKind(box) (params in canvas px). Each value is converted ONCE
  // to Corel document units with the export's own box mapping (exportBoxAffine, rotation 0):
  //   doc = pxToCorelUnits(C) + (p - C) * unitScale, C = box centre (x + w/2, y + h/2) in canvas px;
  //   lengths (width / height / r / rx / ry) = px * unitScale.
  // Numbers use the same rounding as path data (transformPathData: 3 decimals, -0 -> 0).
  // Corel contract (user-supplied ref3.svg + ref4.svg, newer CorelDRAW, 1 unit = 0.01 mm), unrotated only:
  //   <rect class=".." x y width height/>   <circle class=".." cx cy r/>   <ellipse class=".." cx cy rx ry/>
  //   <polygon class=".." points="x,y x,y ... "/>  (single spaces, trailing space, first point not repeated)
  //   numbers: max 2 decimals, trailing zeros trimmed (integers stay integers); no transform / id / rx.
  //   ref4 pentagon: Corel writes 10 points (each odd point = midpoint of its neighbours, +-0.005).
  //   The prototype emits vertices only by default; options.polygonMidpoints = true emits the
  //   midpoint form. The choice is left to the user.
  // Rotated shapes: no reference -> path. Self-intersecting polygons, and polygons invalid AFTER 2-decimal rounding
  // (validated on the written points) -> path (SVGProcessing rejects them). Stroke-only paint: today's mechanism kept (class strN +
  // fill="none" attribute); Corel uses a filN {fill:none} class instead (not adopted: no new colour system).
  const NATIVE_PROTOTYPE_ENABLED = false; // informational; nothing in the export reads this
  const NATIVE_DECIMALS = 2; // ref3/ref4: Corel primitive numbers, max 2 decimals, trailing zeros trimmed
  const NATIVE_ROT_TOL_DEG = 1e-9; // == exportBoxMatrix: below this the box rotation is skipped
  const NATIVE_KINDS = {
    rect: "rect",
    circle: "circle",
    ellipse: "ellipse",
    polygon: "polygon",
    star: "polygon",
    pentagon: "polygon",
    triangle: "polygon",
  };
  const NATIVE_REF = {
    rect: "ref3+ref4",
    circle: "ref4",
    ellipse: "ref4",
    polygon: "ref4",
  };
  const NATIVE_PATH_PARTS = { fill: 1, stroke: 1, "fill+stroke": 1 };

  function nativeNum(v, decimals) {
    const f = Math.pow(10, decimals == null ? NATIVE_DECIMALS : decimals);
    const r = Math.round(v * f) / f;
    return r === 0 || Object.is(r, -0) ? "0" : String(r);
  }

  /** Effective rotation (mod 360) within NATIVE_ROT_TOL_DEG of 0. */
  function nativeNoRotation(deg) {
    const r = (((Number(deg) || 0) % 360) + 360) % 360;
    return Math.min(r, 360 - r) < NATIVE_ROT_TOL_DEG;
  }

  /** Units of the existing export mapping (DesignVector: same constants as pxToCorelScale/pxToCorelUnits). */
  function nativeDefaultUnits() {
    const V = window.DesignVector;
    if (
      !V ||
      typeof V.pxToCorelUnits !== "function" ||
      !(Number(V.PX_TO_CM) > 0)
    ) {
      return null;
    }
    return { scale: V.PX_TO_CM * 1000, toUnits: V.pxToCorelUnits };
  }

  /** Box mapping canvas px -> document units (exportBoxAffine without rotation; flips are in the params). */
  function nativeDocMapping(box, units) {
    const k = Number(units.scale);
    const cx = (Number(box.x) || 0) + Math.max(0, Number(box.width) || 0) / 2;
    const cy = (Number(box.y) || 0) + Math.max(0, Number(box.height) || 0) / 2;
    const ux = units.toUnits(cx);
    const uy = units.toUnits(cy);
    return {
      k: k,
      x: function (px) {
        return ux + (px - cx) * k;
      },
      y: function (py) {
        return uy + (py - cy) * k;
      },
      len: function (l) {
        return l * k;
      },
    };
  }

  /**
   * Decision + native node for one box. rec = the box's single scene path record.
   * Returns { native: true, node, tag } or { native: false, reason }.
   */
  /** Points attribute (document units): "x,y x,y ... " (ref4). midpoints: insert each edge midpoint. */
  function nativePolygonPoints(doc, midpoints) {
    const out = [];
    doc.forEach(function (q, i) {
      out.push(nativeNum(q[0]) + "," + nativeNum(q[1]));
      if (midpoints) {
        const r = doc[(i + 1) % doc.length];
        out.push(
          nativeNum((q[0] + r[0]) / 2) + "," + nativeNum((q[1] + r[1]) / 2),
        );
      }
    });
    return out.join(" ") + " ";
  }

  /** No two non-adjacent edges intersect (proper or touching). */
  function nativeSimplePolygon(pts) {
    const n = pts.length;
    const o = function (a, b, c) {
      const v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      return v > 1e-9 ? 1 : v < -1e-9 ? -1 : 0;
    };
    const on = function (a, b, c) {
      return (
        Math.min(a[0], b[0]) - 1e-9 <= c[0] &&
        c[0] <= Math.max(a[0], b[0]) + 1e-9 &&
        Math.min(a[1], b[1]) - 1e-9 <= c[1] &&
        c[1] <= Math.max(a[1], b[1]) + 1e-9
      );
    };
    for (let i = 0; i < n; i++) {
      const a = pts[i],
        b = pts[(i + 1) % n];
      for (let j = i + 1; j < n; j++) {
        if (j === i || (j + 1) % n === i || (i + 1) % n === j) continue;
        const c = pts[j],
          d = pts[(j + 1) % n];
        const o1 = o(a, b, c),
          o2 = o(a, b, d),
          o3 = o(c, d, a),
          o4 = o(c, d, b);
        if (o1 !== o2 && o3 !== o4) return false;
        if (
          (o1 === 0 && on(a, b, c)) ||
          (o2 === 0 && on(a, b, d)) ||
          (o3 === 0 && on(c, d, a)) ||
          (o4 === 0 && on(c, d, b))
        )
          return false;
      }
    }
    return true;
  }

  // e7d2s3a round-validate: the polygon is validated on the WRITTEN numbers. The emitted points string
  // (nativeNum, 2 decimals) is parsed back to exact integer hundredths (BigInt) and checked with exact
  // orientation tests, so validated == written. Mirrors SVGProcessing validate_shape_polygon (shapely
  // Polygon(...).is_valid); stricter on consecutive duplicates (SVGProcessing removes them first).
  /** "x,y x,y ... " -> [[BigInt, BigInt], ...] in 0.01 units, or null if a token is not a nativeNum string. */
  function nativeParseWrittenPoints(str) {
    const toks = String(str).trim().split(" ");
    const out = [];
    for (let i = 0; i < toks.length; i++) {
      const xy = toks[i].split(",");
      if (xy.length !== 2) return null;
      const q = [];
      for (let j = 0; j < 2; j++) {
        const m = /^(-?)(\d+)(?:\.(\d{1,2}))?$/.exec(xy[j]);
        if (!m) return null;
        const v = BigInt(m[2] + ((m[3] || "") + "00").slice(0, 2));
        q.push(m[1] ? -v : v);
      }
      out.push(q);
    }
    return out;
  }
  /** null if the written polygon is valid; else the fallback reason. pts: exact BigInt grid points. */
  function nativeWrittenPolygonProblem(written) {
    const pts = nativeParseWrittenPoints(written);
    if (!pts) return "polygon-unparsable-after-rounding";
    const n = pts.length;
    const eq = function (a, b) {
      return a[0] === b[0] && a[1] === b[1];
    };
    for (let i = 0; i < n; i++) {
      if (eq(pts[i], pts[(i + 1) % n])) return "polygon-duplicate-vertex"; // includes last == first
    }
    const distinct = new Set(
      pts.map(function (q) {
        return q[0] + "," + q[1];
      }),
    );
    if (n < 3 || distinct.size < 3) return "polygon-too-few-vertices";
    let a2 = 0n;
    for (let i = 0; i < n; i++) {
      const q = pts[i],
        r = pts[(i + 1) % n];
      a2 += q[0] * r[1] - r[0] * q[1];
    }
    if (a2 === 0n) return "polygon-zero-area";
    const cross = function (a, b, c) {
      const v = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      return v > 0n ? 1 : v < 0n ? -1 : 0;
    };
    const minB = function (x, y) {
      return x < y ? x : y;
    };
    const maxB = function (x, y) {
      return x > y ? x : y;
    };
    const on = function (a, b, c) {
      // c on segment ab, given collinear
      return (
        minB(a[0], b[0]) <= c[0] &&
        c[0] <= maxB(a[0], b[0]) &&
        minB(a[1], b[1]) <= c[1] &&
        c[1] <= maxB(a[1], b[1])
      );
    };
    // adjacent edges: only a collinear backtrack (spike / overlapping edges) is invalid;
    // collinear forward points (e.g. the midpoint form on a straight edge) are allowed
    for (let i = 0; i < n; i++) {
      const a = pts[(i + n - 1) % n],
        b = pts[i],
        c = pts[(i + 1) % n];
      if (cross(a, b, c) === 0) {
        const dot =
          (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]);
        if (dot <= 0n) return "polygon-invalid-after-rounding";
      }
    }
    // non-adjacent edges: no crossing, no touching, no vertex on an edge, no overlap
    for (let i = 0; i < n; i++) {
      const a = pts[i],
        b = pts[(i + 1) % n];
      for (let j = i + 2; j < n; j++) {
        if ((j + 1) % n === i) continue;
        const c = pts[j],
          d = pts[(j + 1) % n];
        const o1 = cross(a, b, c),
          o2 = cross(a, b, d),
          o3 = cross(c, d, a),
          o4 = cross(c, d, b);
        if (o1 * o2 < 0 && o3 * o4 < 0) return "polygon-invalid-after-rounding";
        if (
          (o1 === 0 && on(a, b, c)) ||
          (o2 === 0 && on(a, b, d)) ||
          (o3 === 0 && on(c, d, a)) ||
          (o4 === 0 && on(c, d, b))
        )
          return "polygon-invalid-after-rounding";
      }
    }
    return null;
  }

  /** Written nativeNum string -> finite number, or NaN. Only plain decimals (max 2 places) are accepted:
   *  "NaN", "Infinity", "1e+21", "1e-7", "-0", "" and anything else -> NaN. */
  function nativeWrittenValue(str) {
    if (
      typeof str !== "string" ||
      str === "-0" ||
      !/^-?\d+(?:\.\d{1,2})?$/.test(str)
    )
      return NaN;
    const v = Number(str);
    return Number.isFinite(v) ? v : NaN;
  }
  function nativeWrittenFinite(str) {
    return Number.isFinite(nativeWrittenValue(str));
  }
  function nativeWrittenPositive(str) {
    return nativeWrittenValue(str) > 0;
  }

  /** c3: editor-owned, visible stroke (always outside -> ring geometry, never native). */
  function c3OwnedVisibleStroke(box) {
    if (
      !box ||
      !box.strokeOverride ||
      box.strokePosition === "center" ||
      !(Number(box.strokeWidth) > 0)
    ) {
      return false;
    }

    const s = String(box.stroke == null ? "" : box.stroke)
      .trim()
      .toLowerCase();

    return s !== "" && s !== "none" && s !== "transparent";
  }

  function nativeForBox(gk, box, rec, units, opts) {
    const tag = gk && NATIVE_KINDS[gk.kind];
    if (!tag)
      return {
        native: false,
        reason:
          "kind-" +
          ((gk && gk.kind) || "none") +
          (gk && gk.reason ? ":" + gk.reason : ""),
      };
    const p = gk.params;
    if (!p) return { native: false, reason: "no-params" };
    const rot = p.rotation != null ? p.rotation : box.rotation;
    if (!nativeNoRotation(rot) || !nativeNoRotation(box.rotation))
      return { native: false, reason: "rotated" };
    if (c3OwnedVisibleStroke(box) && !(opts && opts.c3bBaseOnly)) {
      // c3: editor-owned stroke is always outside; c3b handles it in nativeOutsideDecide (base shape first).
      return { native: false, reason: "stroke-position-outside" };
    }
    const m = nativeDocMapping(box, units);
    const attrs = []; // geometry attributes only; class / fill="none" are added by nativeNodeFromAttrs
    // e7d2s3a zero-dimension fix: every geometric number is first turned into its FINAL written string
    // (nativeNum); validity is then checked on the written values (parsed back), never on the
    // pre-rounding numbers: r = 0.004 would pass "> 0" but is written as r="0".
    if (tag === "rect") {
      const w = m.len(p.width),
        h = m.len(p.height);
      const sx = nativeNum(m.x(p.cx) - w / 2),
        sy = nativeNum(m.y(p.cy) - h / 2),
        sw = nativeNum(w),
        sh = nativeNum(h);
      if (!nativeWrittenFinite(sx) || !nativeWrittenFinite(sy))
        return {
          native: false,
          reason: "rect-position-invalid-after-rounding",
        };
      if (!nativeWrittenPositive(sw) || !nativeWrittenPositive(sh))
        return { native: false, reason: "rect-zero-after-rounding" };
      attrs.push(["x", sx], ["y", sy], ["width", sw], ["height", sh]);
    } else if (tag === "circle") {
      const scx = nativeNum(m.x(p.cx)),
        scy = nativeNum(m.y(p.cy)),
        sr = nativeNum(m.len(p.r));
      if (!nativeWrittenFinite(scx) || !nativeWrittenFinite(scy))
        return {
          native: false,
          reason: "circle-position-invalid-after-rounding",
        };
      if (!nativeWrittenPositive(sr))
        return { native: false, reason: "circle-zero-after-rounding" };
      attrs.push(["cx", scx], ["cy", scy], ["r", sr]);
    } else if (tag === "ellipse") {
      const scx = nativeNum(m.x(p.cx)),
        scy = nativeNum(m.y(p.cy)),
        srx = nativeNum(m.len(p.rx)),
        sry = nativeNum(m.len(p.ry));
      if (!nativeWrittenFinite(scx) || !nativeWrittenFinite(scy))
        return {
          native: false,
          reason: "ellipse-position-invalid-after-rounding",
        };
      if (!nativeWrittenPositive(srx) || !nativeWrittenPositive(sry))
        return { native: false, reason: "ellipse-zero-after-rounding" };
      attrs.push(["cx", scx], ["cy", scy], ["rx", srx], ["ry", sry]);
    } else {
      const pts = p.points || [];
      if (pts.length < 3) return { native: false, reason: "polygon-points" };
      const doc = pts.map(function (q) {
        return [m.x(q[0]), m.y(q[1])];
      });
      // e7d2s3a self-x fix: SVGProcessing validate_shape_polygon rejects self-intersecting <polygon>
      // (SELF_INTERSECTION) whatever the fill-rule, so ANY self-intersecting polygon keeps the existing
      // path output byte for byte. Simple polygons fill identically under both rules: no fill-rule
      // attribute (ref4 has none; root style is fill-rule:evenodd).
      // e7d2s3a round-validate: round FIRST (the exact string that would be written, vertex or
      // midpoint form), then validate those written values; any problem -> existing path output.
      const written = nativePolygonPoints(
        doc,
        !!(opts && opts.polygonMidpoints),
      );
      if (!nativeSimplePolygon(doc)) {
        return {
          native: false,
          reason: "self-intersecting-polygon",
          points: written,
        };
      }
      const bad = nativeWrittenPolygonProblem(written);
      if (bad) {
        return { native: false, reason: bad, points: written };
      }
      attrs.push(["points", written]);
    }
    const built = nativeNodeFromAttrs(tag, rec, attrs);
    const res = {
      native: true,
      tag: tag,
      verified: built.verified,
      node: built.node,
    };
    if (tag === "polygon")
      res.points = attrs.find(function (a) {
        return a[0] === "points";
      })[1];
    return res;
  }

  /**
   * e7d2s3b2: the ONE native element builder (serializeNativePrototype via nativeForBox and
   * serializeNativeScenePrototype). geomAttrs = final written geometry [[name, value], ...] in Corel order.
   * Attribute order: class (rec.paint.classes) first, then the geometry, then fill="none" only when the
   * record's paint has no fill. No style / id / transform. Returns { node, verified }.
   */
  function nativeNodeFromAttrs(tag, rec, geomAttrs) {
    const attrs = [];
    const classes = (rec.paint && rec.paint.classes) || [];
    if (classes.length) attrs.push(["class", classes.join(" ")]);
    geomAttrs.forEach(function (a) {
      attrs.push([a[0], a[1]]);
    });
    // fill:none is not a class in today's export (path carries fill="none"); kept after the geometry
    // attributes so the Corel-referenced rect prefix stays class,x,y,width,height. Unverified vs Corel.
    if (rec.paint && rec.paint.fill === "none") attrs.push(["fill", "none"]);
    return {
      verified: attrs.every(function (a) {
        return a[0] !== "fill";
      }),
      node: { t: "el", name: tag, attrs: attrs, children: [] },
    };
  }

  // ---- c3b: always-outside stroke kept NATIVE where exact ----------------------------------------------
  // The outside band of width w around shape S is written as ONE primitive grown by w/2 with a CENTRED
  // stroke of width w (class strN, stroke-width w): the stroke covers S..S+w, its inner half hides the fill
  // between S and S+w/2, so the visible fill is exactly S. Exact only where offset(S, w/2) is the same
  // primitive and the corners match the screen's outside stroke:
  //   circle: r + w/2 (any join);  ellipse: only when rx == ry (an offset ellipse is not an ellipse);
  //   rect miter (miter limit >= sqrt2): sharp rect grown by w/2;  rect round: rect grown by w/2 with
  //   rx = ry = w/2 (outer corner radius w, inner 0 == round outside join);  rect bevel: no primitive;
  //   polygon/star miter: every vertex offset along the miter; each vertex ratio 1/sin(a/2) must be
  //   <= min(box miter limit, 4 = SVG default of the emitted stroke), else bevelled -> path;
  //   polygon round / bevel join: rounded / cut corners are not a polygon -> path.
  // Box records allowed (scene builder output for an outside stroke):
  //   "fallback": one stroke-fallback path (fill none, centred 2w stroke on S)  -> anchor = it
  //   "ring":     one ring record (fill none: outer S+w, inner S)               -> anchor = ring
  //   "ring+fill": ring then fill path (S)                                     -> anchor = fill, ring merged
  // Guard (nativeGeometryGuard) is NOT changed: it is called on the BASE shape S against S's own path
  // (fill / fallback record, or the ring's inner subpath). The ring's outer subpath is checked separately
  // (c3bRingCheck: two-way sampled distance to the analytic S+w), because the ring writer emits collinear
  // pieces the Guard's exact vertex count would reject. w comes from the records (fallback: 2w stroke;
  // ring: median band width), never from the box.
  const C3B_SQRT2 = Math.SQRT2;
  const C3B_SVG_MITER = 4;

  function c3bRecordsInfo(idx, objects) {
    const recs = idx.map(function (i) {
      return objects[i];
    });
    if (
      recs.some(function (r) {
        return !r || (r.effects && (r.effects.clip || r.effects.mask));
      })
    )
      return { problem: "clip-mask" };
    const single = function (r) {
      return (
        r.geometry &&
        typeof r.geometry.d === "string" &&
        r.geometry.subpathCount === 1
      );
    };
    if (
      recs.length === 1 &&
      recs[0].markupKind === "path" &&
      recs[0].type === "path" &&
      recs[0].part === "stroke-fallback" &&
      single(recs[0]) &&
      recs[0].paint &&
      recs[0].paint.fill === "none"
    ) {
      return { mode: "fallback", anchor: idx[0], ring: null };
    }
    const fb = function (r) {
      return (
        r.markupKind === "path" &&
        r.type === "path" &&
        r.part === "stroke-fallback" &&
        single(r) &&
        r.paint &&
        r.paint.fill === "none"
      );
    };
    if (
      recs.length === 2 &&
      fb(recs[0]) &&
      recs[1].markupKind === "path" &&
      recs[1].type === "path" &&
      recs[1].part === "fill" &&
      single(recs[1]) &&
      recs[0].geometry.d === recs[1].geometry.d
    ) {
      return { mode: "fallback+fill", anchor: idx[1], ring: null };
    }
    if (
      recs.length === 1 &&
      recs[0].markupKind === "path" &&
      recs[0].part === "ring" &&
      recs[0].geometry &&
      recs[0].geometry.subpathCount === 2
    ) {
      return { mode: "ring", anchor: idx[0], ring: idx[0] };
    }
    if (
      recs.length === 2 &&
      recs[0].markupKind === "path" &&
      recs[0].part === "ring" &&
      recs[0].geometry &&
      recs[0].geometry.subpathCount === 2 &&
      recs[1].markupKind === "path" &&
      recs[1].type === "path" &&
      recs[1].part === "fill" &&
      single(recs[1])
    ) {
      return { mode: "ring+fill", anchor: idx[1], ring: idx[0] };
    }
    return {
      problem:
        "outside-stroke-records-" +
        recs
          .map(function (r) {
            return r.part;
          })
          .join("+"),
    };
  }

  /** Structure gate used again at serialization time (scene prototype / export). */
  function nativeOutsideRecordsProblem(idx, objects, outside) {
    const info = c3bRecordsInfo(idx, objects);
    if (info.problem) return info.problem;
    if (!outside || info.mode !== outside.mode)
      return "outside-stroke-records-changed";
    return null;
  }

  function c3bNum(attrs) {
    const o = {};
    attrs.forEach(function (a) {
      o[a[0]] = a[0] === "points" ? a[1] : Number(a[1]);
    });
    return o;
  }

  /** Polygon offset by dist along the miters; returns { pts, ratio } (ratio = max miter length / dist). */
  function c3bOffsetPolygon(pts, dist) {
    const n = pts.length;
    let a2 = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i],
        q = pts[(i + 1) % n];
      a2 += p[0] * q[1] - q[0] * p[1];
    }
    const sg = a2 >= 0 ? 1 : -1;
    const nrm = function (p, q) {
      const dx = q[0] - p[0],
        dy = q[1] - p[1],
        l = Math.hypot(dx, dy);
      return [(sg * dy) / l, (-sg * dx) / l];
    };
    let ratio = 0;
    const out = pts.map(function (v, i) {
      const n1 = nrm(pts[(i + n - 1) % n], v),
        n2 = nrm(v, pts[(i + 1) % n]);
      const k = 1 + n1[0] * n2[0] + n1[1] * n2[1];
      const ox = (n1[0] + n2[0]) / k,
        oy = (n1[1] + n2[1]) / k;
      ratio = Math.max(ratio, Math.hypot(ox, oy));
      return [v[0] + dist * ox, v[1] + dist * oy];
    });
    return { pts: out, ratio: ratio };
  }

  /** Grown geometry attrs (written strings) of the base shape by dist; or { reason }. */
  function c3bGrow(tag, base, dist, join, miterLimit, forOuter, midpoints) {
    if (tag === "circle")
      return {
        tag: "circle",
        attrs: [
          ["cx", nativeNum(base.cx)],
          ["cy", nativeNum(base.cy)],
          ["r", nativeNum(base.r + dist)],
        ],
      };
    if (tag === "ellipse") {
      if (Math.abs(base.rx - base.ry) > 1e-9)
        return { reason: "outside-stroke-ellipse-not-exact" };
      return {
        tag: "ellipse",
        attrs: [
          ["cx", nativeNum(base.cx)],
          ["cy", nativeNum(base.cy)],
          ["rx", nativeNum(base.rx + dist)],
          ["ry", nativeNum(base.ry + dist)],
        ],
      };
    }
    if (tag === "rect") {
      if (join === "bevel") return { reason: "outside-stroke-rect-bevel-join" };
      if (join === "miter" && !(miterLimit >= C3B_SQRT2))
        return { reason: "outside-stroke-rect-miter-limit" };
      const attrs = [
        ["x", nativeNum(base.x - dist)],
        ["y", nativeNum(base.y - dist)],
        ["width", nativeNum(base.width + 2 * dist)],
        ["height", nativeNum(base.height + 2 * dist)],
      ];
      if (join === "round" && !forOuter)
        attrs.push(["rx", nativeNum(dist)], ["ry", nativeNum(dist)]);
      return { tag: "rect", attrs: attrs, round: join === "round" };
    }
    if (tag === "polygon") {
      if (join === "round")
        return { reason: "outside-stroke-polygon-round-join" };
      if (join === "bevel")
        return { reason: "outside-stroke-polygon-bevel-join" };
      const pts = nativeParseWrittenPoints(base.points).map(function (q) {
        return [Number(q[0]) / 100, Number(q[1]) / 100];
      });
      const off = c3bOffsetPolygon(pts, dist);
      if (!(off.ratio <= Math.min(miterLimit, C3B_SVG_MITER) + 1e-9))
        return { reason: "outside-stroke-polygon-miter-limit" };
      const written = nativePolygonPoints(off.pts, !!midpoints);
      if (!nativeSimplePolygon(off.pts) || nativeWrittenPolygonProblem(written))
        return { reason: "outside-stroke-polygon-offset-invalid" };
      return { tag: "polygon", attrs: [["points", written]] };
    }
    return { reason: "outside-stroke-tag-" + tag };
  }

  /** c3b decision for a box with an editor-owned visible (always outside) stroke. */
  function nativeOutsideDecide(gk, box, idx, objects, units, opts) {
    const info = c3bRecordsInfo(idx, objects);
    const anchorRec = info.problem ? objects[idx[0]] : objects[info.anchor];
    const base = nativeForBox(gk, box, anchorRec, units, {
      polygonMidpoints: false,
      c3bBaseOnly: true,
    });
    if (!base.native) return base;
    if (info.problem) return { native: false, reason: info.problem };
    const tag = base.tag;
    const baseAttrs = base.node.attrs
      .filter(function (a) {
        return (NATIVE_GEOMETRY_ATTRS[tag] || []).indexOf(a[0]) >= 0;
      })
      .map(function (a) {
        return [a[0], String(a[1])];
      });
    const rec0 = objects[idx[0]];
    let join =
      box.strokeLineJoin === "round" || box.strokeLineJoin === "bevel"
        ? box.strokeLineJoin
        : "miter"; // screen join
    const ml =
      Number(box.strokeMiterLimit) >= 1 ? Number(box.strokeMiterLimit) : 4;
    const b = c3bNum(baseAttrs);
    // stroke width w (document units) is taken from what the path export writes, never re-derived:
    // fallback: centred stroke 2w on S; ring: band between S and the ring's outer subpath (checked below)
    if (tag === "ellipse" && Math.abs(b.rx - b.ry) > 1e-9) {
      const fallback =
        info.mode === "fallback" || info.mode === "fallback+fill";

      if (!fallback) {
        return {
          native: false,
          reason: "outside-stroke-ellipse-ring-not-exact",
        };
      }

      const strokeWidth = Number(rec0.paint.strokeWidth);

      if (!Number.isFinite(strokeWidth) || strokeWidth <= 0) {
        return {
          native: false,
          reason: "ellipse-stroke-invalid",
        };
      }

      const fillRec =
        info.mode === "fallback+fill" ? objects[info.anchor] : null;

      return {
        native: true,
        tag: "ellipse",
        anchor: info.anchor,
        baseAttrs,

        outside: {
          version: "c3b",
          mode: info.mode,
          tag: "ellipse",
          attrs: baseAttrs,
          round: false,

          strokeHex: rec0.paint.stroke,
          strokeWidth: nativeNum(strokeWidth),

          join,
          miterLimit: ml,

          fill: fillRec ? fillRec.paint.fill : "none",

          fillClasses: fillRec ? (fillRec.paint.classes || []).slice() : [],
        },

        verified: true,
        node: base.node,
        points: base.points,
      };
    }
    let strokeHex, w;
    if (info.mode === "fallback" || info.mode === "fallback+fill") {
      w = Number(rec0.paint.strokeWidth) / 2;
      strokeHex = rec0.paint.stroke;
    } else {
      strokeHex = rec0.paint && rec0.paint.fill; // ring record: filled in the stroke colour
      // the ring's own corners decide (the ring writer may take the join from the element's CSS, not the box)
      let rc = c3bRingCheck(
        rec0,
        tag,
        b,
        join === "bevel" ? "miter" : join,
        ml,
        null,
      );
      if (rc.reason && (tag === "rect" || tag === "polygon")) {
        const alt = c3bRingCheck(
          rec0,
          tag,
          b,
          join === "round" ? "miter" : "round",
          ml,
          null,
        );
        if (!alt.reason) {
          rc = alt;
          join = join === "round" ? "miter" : "round";
        }
      } else if (!rc.reason && join === "bevel") join = "miter";
      if (rc.reason)
        return {
          native: false,
          reason:
            join === "bevel" && (tag === "rect" || tag === "polygon")
              ? "outside-stroke-" + tag + "-bevel-join"
              : rc.reason,
        };
      w = rc.w;
    }
    const sw = nativeNum(w);
    if (!(w > 0) || !nativeWrittenPositive(sw))
      return {
        native: false,
        reason: "outside-stroke-width-zero-after-rounding",
      };
    if (!strokeHex || strokeHex === "none" || /^url\(/i.test(String(strokeHex)))
      return { native: false, reason: "outside-stroke-paint" };
    const grown = c3bGrow(
      tag,
      b,
      w / 2,
      join,
      ml,
      false,
      !!(opts && opts.polygonMidpoints),
    );
    if (grown.reason)
      return { native: false, reason: grown.reason, points: base.points };
    const fillRec =
      info.mode === "ring+fill" || info.mode === "fallback+fill"
        ? objects[info.anchor]
        : null;
    const outside = {
      version: "c3b",
      mode: info.mode,
      tag: grown.tag,
      attrs: grown.attrs,
      round: !!grown.round,
      strokeHex: strokeHex,
      strokeWidth: sw,
      join: join,
      miterLimit: ml,
      baseRect:
        tag === "rect"
          ? { x: b.x, y: b.y, width: b.width, height: b.height }
          : null,
      fill: fillRec ? fillRec.paint.fill : "none",
      fillClasses: fillRec ? (fillRec.paint.classes || []).slice() : [],
    };
    return {
      native: true,
      tag: tag,
      anchor: info.anchor,
      baseAttrs: baseAttrs,
      outside: outside,
      verified: !grown.round,
      node: base.node,
      points: base.points,
    };
  }

  /** Analytic Paper path of the base shape grown by dist (circle / rect sharp or round corners / miter polygon). */
  function c3bAnalytic(P, tag, b, dist, join) {
    if (tag === "circle")
      return new P.Path.Circle({
        center: [b.cx, b.cy],
        radius: b.r + dist,
        insert: false,
      });
    if (tag === "ellipse")
      return new P.Path.Ellipse({
        center: [b.cx, b.cy],
        radius: [b.rx + dist, b.ry + dist],
        insert: false,
      });
    if (tag === "rect") {
      const o = {
        point: [b.x - dist, b.y - dist],
        size: [b.width + 2 * dist, b.height + 2 * dist],
        insert: false,
      };
      if (join === "round" && dist > 0) o.radius = dist;
      return new P.Path.Rectangle(o);
    }
    if (tag === "polygon") {
      const pts = nativeParseWrittenPoints(b.points).map(function (q) {
        return [Number(q[0]) / 100, Number(q[1]) / 100];
      });
      const off = dist > 0 ? c3bOffsetPolygon(pts, dist).pts : pts;
      return new P.Path({ segments: off, closed: true, insert: false });
    }
    return null;
  }

  /** Dense polyline of a closed Paper path (flattened copy; the input is not touched). */
  function c3bPoly(path) {
    const c = path.clone({ insert: false });
    c.flatten(0.02);
    return c.segments.map(function (sg) {
      return { x: sg.point.x, y: sg.point.y };
    });
  }

  /** Uniform arc-length samples of a closed Paper path (+ its anchors). */
  function c3bUniform(path, n) {
    const out = [],
      L = path.length;
    for (let k = 0; k < n; k++) {
      const q = path.getPointAt((L * k) / n);
      if (q) out.push({ x: q.x, y: q.y });
    }
    path.segments.forEach(function (sg) {
      out.push({ x: sg.point.x, y: sg.point.y });
    });
    return out;
  }

  /** Distance from p to a closed polyline (exact point-segment distances; no Paper nearest-point search). */
  function c3bDist(poly, p) {
    let best = Infinity;
    for (let i = 0, n = poly.length; i < n; i++) {
      const a = poly[i],
        q = poly[(i + 1) % n];
      const dx = q.x - a.x,
        dy = q.y - a.y,
        l2 = dx * dx + dy * dy;
      const t = l2
        ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2))
        : 0;
      const d = Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
      if (d < best) best = d;
    }
    return best;
  }

  /**
   * Ring outer subpath == base S offset by w (w = median distance of the outer edge from S). Two-way sampled
   * distance within C3B_RING_TOL (+ the Guard's radial allowance for circles). Fails for bevelled corners,
   * miter-limit cuts and non-uniformly scaled strokes (band wider on some sides). -> { w, err } | { reason }.
   */
  const C3B_RING_TOL = 0.05;
  function c3bRingCheck(ringRec, tag, b, join, ml, wantW) {
    const ring = c3bSubpaths(ringRec.geometry.d);
    if (!ring) return { reason: "outside-stroke-ring-not-2-subpaths" };
    const P = guardEnsurePaper();
    const S0 = c3bAnalytic(P, tag, b, 0, join);
    if (!S0) return { reason: "outside-stroke-tag-" + tag };
    const outerPoly = c3bPoly(ring.outer),
      s0Poly = c3bPoly(S0);
    const outerU = c3bUniform(ring.outer, 400);
    const ds = outerU
      .slice(0, 400)
      .map(function (p) {
        return c3bDist(s0Poly, p);
      })
      .sort(function (x, y) {
        return x - y;
      });
    const w = ds[Math.floor(ds.length / 2)];
    if (wantW != null && Math.abs(w - wantW) > 0.01)
      return {
        reason: "outside-stroke-width-changed",
        detail: w + " != " + wantW,
      };
    const useW = wantW != null ? wantW : Math.round(w * 100) / 100;
    const A = c3bAnalytic(P, tag, b, useW, join);
    const aPoly = c3bPoly(A);
    const tol =
      C3B_RING_TOL + (tag === "circle" ? GUARD_RADIAL_REL * (b.r + useW) : 0);
    let err = 0;
    outerU.forEach(function (p) {
      err = Math.max(err, c3bDist(aPoly, p));
    });
    c3bUniform(A, 400).forEach(function (p) {
      err = Math.max(err, c3bDist(outerPoly, p));
    });
    if (!(err <= tol))
      return {
        reason: "outside-stroke-ring-not-offset",
        detail: "max distance " + err,
      };
    return { w: useW, err: err };
  }

  function c3bSubpaths(d) {
    const P = guardEnsurePaper();
    if (!P) return null;
    const item = new P.CompoundPath({ pathData: d, insert: false });
    const kids = (item.children || []).slice();
    if (kids.length !== 2) return null;
    kids.sort(function (a, b) {
      return Math.abs(b.area) - Math.abs(a.area);
    });
    return { outer: kids[0], inner: kids[1] };
  }

  /** Guard verdict for an outside-stroke candidate: Guard on the base shape (+ outer ring where a primitive). */
  function nativeOutsideVerdict(rec, objects, guard) {
    const c = rec.primitiveCandidate,
      o = c.outside;
    const idx = [];
    objects.forEach(function (r, i) {
      if (r && r.boxId === rec.boxId) idx.push(i);
    });
    const sp = nativeOutsideRecordsProblem(idx, objects, o);
    if (sp) return guardFail("geometry-invalid", "outside: " + sp);
    const baseCand = {
      tag: c.tag,
      source: c.source,
      kind: c.kind,
      coordinateSpace: "document",
      attrs: c.attrs,
    };
    let baseGeom = rec.geometry;
    let ring = null;
    if (o.mode === "ring" || o.mode === "ring+fill") {
      const ringRec = objects[idx[0]];
      ring = c3bSubpaths(ringRec.geometry.d);
      if (!ring)
        return guardFail(
          "geometry-mismatch",
          "outside: ring is not 2 subpaths",
        );
      if (o.mode === "ring")
        baseGeom = {
          d: ring.inner.pathData,
          coordinateSpace: "document",
          fillRule: "nonzero",
          subpathCount: 1,
        };
    }
    const vb = guard({ primitiveCandidate: baseCand, geometry: baseGeom });
    if (!vb || typeof vb !== "object")
      return guardFail("geometry-invalid", "guard returned no verdict");
    if (vb.valid !== true)
      return Object.assign({}, vb, {
        detail: "outside base: " + (vb.detail || ""),
      });
    if (!ring) return vb;
    // outer edge of the ring vs S grown by w (separate check; the Guard is not changed)
    const rc = c3bRingCheck(
      objects[idx[0]],
      c.tag,
      c3bNum(c.attrs),
      o.join,
      o.miterLimit,
      Number(o.strokeWidth),
    );
    if (rc.reason)
      return guardFail(
        "geometry-mismatch",
        "outside outer: " + rc.reason + (rc.detail ? " " + rc.detail : ""),
      );
    return {
      valid: true,
      reason: "geometry-ok",
      tag: c.tag,
      maxError: Math.max(vb.maxError || 0, rc.err),
    };
  }

  /** Builds the grown elements; returns the (copied) styles with any new fil/str class. Never mutates the scene. */
  function nativeOutsideApply(scene, jobs, replace, drop) {
    if (!jobs.length) return scene.styles;
    const classes = ((scene.styles && scene.styles.classes) || []).map(
      function (c) {
        return Object.assign({}, c);
      },
    );
    const nextIdx = function (prefix) {
      let mx = -1;
      classes.forEach(function (c) {
        const mm = new RegExp("^" + prefix + "(\\d+)$").exec(c.className);
        if (mm) mx = Math.max(mx, Number(mm[1]));
      });
      return mx + 1;
    };
    const strClass = function (hex, width) {
      const f = classes.find(function (c) {
        return (
          c.kind === "stroke" &&
          c.hex === hex &&
          String(c.width) === String(width)
        );
      });
      if (f) return f.className;
      const name = "str" + nextIdx("str");
      classes.push({
        kind: "stroke",
        className: name,
        hex: hex,
        width: Number(width),
      });
      return name;
    };
    const noneClass = function () {
      const f = classes.find(function (c) {
        return c.kind === "fill" && c.hex === "none";
      });
      if (f) return f.className;
      const name = "fil" + nextIdx("fil");
      classes.push({ kind: "fill", className: name, hex: "none" });
      return name;
    };
    jobs.forEach(function (j) {
      const o = j.outside;
      const rec = scene.objects[j.anchor];
      const fillCls =
        o.fill === "none"
          ? [noneClass()]
          : o.fillClasses.filter(function (k) {
              return /^fil\d+$/.test(k);
            });
      const cls = fillCls.concat([strClass(o.strokeHex, o.strokeWidth)]);
      const node = nativeNodeFromAttrs(
        o.tag,
        { paint: { classes: cls, fill: o.fill } },
        o.attrs,
      ).node;
      replace.set(j.anchor, node);
      scene.objects.forEach(function (r, i) {
        if (i !== j.anchor && r && r.boxId === rec.boxId) drop.add(i);
      });
    });
    return Object.assign({}, scene.styles, { classes: classes });
  }

  /**
   * PROTOTYPE entry (opt-in). Serializes the given export scene like serializeScene, except that a box
   * whose ONLY scene record is one plain path (no ring / clip / band / text, centred or no stroke) and
   * whose geometryKind is a simple, unrotated primitive is written as <rect>/<circle>/<ellipse>/<polygon>.
   * Everything else keeps the existing path record byte for byte. Never mutates the scene.
   * options: { boxes, geometryKind, units? { scale, toUnits }, polygonMidpoints? (default false) }
   * returns { svg, decisions: [{ boxId, kind, reason, native, tag }] }
   */
  /** boxId -> [record index, ...] in emitted order. */
  function nativeRecordsByBox(objects) {
    const byBox = new Map();
    objects.forEach(function (r, i) {
      if (r && r.boxId != null) {
        if (!byBox.has(r.boxId)) byBox.set(r.boxId, []);
        byBox.get(r.boxId).push(i);
      }
    });
    return byBox;
  }

  /**
   * e7d2s3b2: record-level gate shared by nativeDecideBox and serializeNativeScenePrototype.
   * idx = the box's record indexes in objects. null if the box has exactly one plain path record
   * (markupKind/type "path", part fill|stroke|fill+stroke: no ring, clipped band, compound path or text),
   * without clip / mask and with no or centred stroke; else the fallback reason.
   */
  function nativeRecordProblem(idx, objects) {
    const rec = objects[idx[0]];
    if (idx.length !== 1) return "records-" + idx.length;
    if (
      rec.markupKind !== "path" ||
      rec.type !== "path" ||
      !NATIVE_PATH_PARTS[rec.part]
    )
      return "record-" + rec.markupKind + "/" + rec.type + "/" + rec.part;
    if (rec.effects && (rec.effects.clip || rec.effects.mask))
      return "clip-mask";
    if (
      rec.paint &&
      rec.paint.strokePosition &&
      rec.paint.strokePosition !== "center"
    )
      return "stroke-position-" + rec.paint.strokePosition;
    return null;
  }

  /**
   * e7d2s3b1: the ONE per-box decision, shared by serializeNativePrototype and the scene builder's
   * primitive metadata (attachPrimitiveCandidates). idx = the box's record indexes in objects.
   * getGk() -> geometryKind(box); eager = evaluate it before the record checks (prototype decisions
   * always carry kind), otherwise only when the record checks pass (scene builder: no parse for
   * boxes that can never be native). Returns { dec, n, gk } (n = nativeForBox result or null).
   */
  function nativeDecideBox(box, idx, objects, getGk, units, opts, eager) {
    let gk = eager ? getGk() : undefined;
    const dec = {
      boxId: box.id,
      kind: gk && gk.kind,
      gkReason: gk && gk.reason,
      native: false,
      reason: null,
      tag: null,
    };
    const rec = objects[idx[0]];
    let n = null;
    let recProblem = null;
    if (c3OwnedVisibleStroke(box)) {
      // c3b: always-outside stroke -> native grown primitive + centred stroke where exact (nativeOutsideDecide)
      if (!eager) {
        gk = getGk();
        dec.kind = gk && gk.kind;
        dec.gkReason = gk && gk.reason;
      }
      n = nativeOutsideDecide(gk, box, idx, objects, units, opts);
      dec.native = n.native;
      dec.reason = n.native ? "native" : n.reason;
      dec.tag = n.native ? n.tag : null;
      if (n.native) {
        dec.corelReference = NATIVE_REF[n.tag] + "+outside-stroke";
      }
    } else if ((recProblem = nativeRecordProblem(idx, objects)) !== null) {
      dec.reason = recProblem;
    } else {
      if (!eager) {
        gk = getGk();
        dec.kind = gk && gk.kind;
        dec.gkReason = gk && gk.reason;
      }
      n = nativeForBox(gk, box, rec, units, opts);
      dec.native = n.native;
      dec.reason = n.native ? "native" : n.reason;
      dec.tag = n.native ? n.tag : null;
      if (n.points != null) dec.polygonPoints = n.points; // written (or would-be written) points string
      // ref3/ref4 cover the element form; a fill="none" attribute is not in the references
      dec.corelReference = n.native
        ? n.verified
          ? NATIVE_REF[n.tag]
          : NATIVE_REF[n.tag] + "+unverified-attr"
        : null;
    }
    return { dec: dec, n: n, gk: gk };
  }

  function nativeUnitsOrThrow(o) {
    const units = o.units || nativeDefaultUnits();
    if (
      !units ||
      typeof units.toUnits !== "function" ||
      !(Number(units.scale) > 0)
    ) {
      throw new Error("native prototype: export unit mapping unavailable");
    }
    return units;
  }

  /**
   * PROTOTYPE entry (opt-in). Serializes the given export scene like serializeScene, except that a box
   * whose ONLY scene record is one plain path (no ring / clip / band / text, centred or no stroke) and
   * whose geometryKind is a simple, unrotated primitive is written as <rect>/<circle>/<ellipse>/<polygon>.
   * Everything else keeps the existing path record byte for byte. Never mutates the scene.
   * options: { boxes, geometryKind, units? { scale, toUnits }, polygonMidpoints? (default false) }
   * returns { svg, decisions: [{ boxId, kind, reason, native, tag }] }
   */
  function serializeNativePrototype(scene, options) {
    if (!scene || !scene.root || !Array.isArray(scene.objects)) {
      throw new Error("invalid export scene");
    }
    const o = options || {};
    const units = nativeUnitsOrThrow(o);
    if (typeof o.geometryKind !== "function") {
      throw new Error("native prototype: geometryKind function required");
    }
    const boxes = Array.isArray(o.boxes) ? o.boxes : [];
    const byBox = nativeRecordsByBox(scene.objects);
    const replace = new Map();
    const drop = new Set();
    const outsideJobs = [];
    const decisions = [];
    boxes.forEach(function (box) {
      if (!box || !byBox.has(box.id)) return;
      const idx = byBox.get(box.id);
      const r = nativeDecideBox(
        box,
        idx,
        scene.objects,
        function () {
          return o.geometryKind(box);
        },
        units,
        o,
        true,
      );
      if (r.n && r.n.native && r.n.outside) {
        outsideJobs.push({
          anchor: r.n.anchor,
          outside: r.n.outside,
          tag: r.n.tag,
        });
      } else if (r.n && r.n.native) replace.set(idx[0], r.n.node);
      decisions.push(r.dec);
    });
    const styles = nativeOutsideApply(scene, outsideJobs, replace, drop);
    const objects = [];
    scene.objects.forEach(function (r, i) {
      if (drop.has(i)) return;
      objects.push(
        replace.has(i)
          ? {
              markupKind: "xml",
              id: r.id,
              seq: r.seq,
              text: { tree: replace.get(i) },
            }
          : r,
      );
    });
    const proto = Object.assign({}, scene, {
      objects: objects,
      styles: styles,
    });
    return { svg: serializeScene(proto), decisions: decisions };
  }

  // ---- e7d2s3b1: primitive metadata on Scene Records (computed by the scene builder; NOT serialized) ----
  // rec.primitiveCandidate = { tag, source, kind, coordinateSpace: "document", attrs: [[name, value], ...] }
  //   attrs: geometry only (rect x y width height | circle cx cy r | ellipse cx cy rx ry | polygon points),
  //   in Corel ref3/ref4 order; values are the FINAL validated nativeNum strings (2 decimals) of the
  //   same decision serializeNativePrototype makes (nativeDecideBox -> nativeForBox, vertex form).
  //   coordinateSpace "document": geometryKind's canvas px were converted ONCE to Corel document units
  //   with the export box mapping (pxToCorelUnits + unit scale, flips in the params, rotation 0 only).
  //   A serializer must write the values as they are: no pxToCorelUnits, scale, flip or transform again.
  //   Paint (classes, fill="none") stays in rec.paint. Plain strings only: no box, function or DOM refs.
  // Rejections never touch the record; their reasons are in scene.diagnostics.primitives (not in SVG).
  const NATIVE_GEOMETRY_ATTRS = {
    rect: ["x", "y", "width", "height"],
    circle: ["cx", "cy", "r"],
    ellipse: ["cx", "cy", "rx", "ry"],
    polygon: ["points"],
  };
  const NATIVE_DIM_ATTRS = { width: 1, height: 1, r: 1, rx: 1, ry: 1 };

  /** Candidate from a native nativeForBox result: geometry attributes only, copied as strings. */
  function nativeCandidate(n, gk) {
    if (n.outside) {
      // c3b: attrs = the BASE shape (what the Guard checks against the box's path); outside = the grown output
      return {
        tag: n.tag,
        source: (gk && gk.source) || null,
        kind: (gk && gk.kind) || null,
        coordinateSpace: "document",
        attrs: n.baseAttrs.map(function (a) {
          return [a[0], String(a[1])];
        }),
        outside: JSON.parse(JSON.stringify(n.outside)),
      };
    }
    const want = NATIVE_GEOMETRY_ATTRS[n.tag] || [];
    const attrs = n.node.attrs
      .filter(function (a) {
        return want.indexOf(a[0]) >= 0;
      })
      .map(function (a) {
        return [a[0], String(a[1])];
      });
    return {
      tag: n.tag,
      source: (gk && gk.source) || null,
      kind: (gk && gk.kind) || null,
      coordinateSpace: "document",
      attrs: attrs,
    };
  }

  /** null if the candidate is complete and every written value is valid; else the reason (defensive re-check). */
  function nativeCandidateProblem(c) {
    const want = c && NATIVE_GEOMETRY_ATTRS[c.tag];
    if (!want || c.coordinateSpace !== "document" || !Array.isArray(c.attrs))
      return "candidate-shape";
    if (
      c.attrs
        .map(function (a) {
          return a[0];
        })
        .join(",") !== want.join(",")
    )
      return "candidate-attrs";
    for (let i = 0; i < c.attrs.length; i++) {
      const k = c.attrs[i][0],
        v = c.attrs[i][1];
      if (k === "points") {
        if (nativeWrittenPolygonProblem(v)) return "candidate-points";
      } else if (
        NATIVE_DIM_ATTRS[k]
          ? !nativeWrittenPositive(v)
          : !nativeWrittenFinite(v)
      ) {
        return "candidate-value-" + k;
      }
    }
    return null;
  }

  /** Remove primitiveCandidate from every record (re-run / failure: never leave a stale candidate). */
  function nativeClearCandidates(objects) {
    (Array.isArray(objects) ? objects : []).forEach(function (r) {
      if (
        r &&
        typeof r === "object" &&
        Object.prototype.hasOwnProperty.call(r, "primitiveCandidate")
      ) {
        delete r.primitiveCandidate;
      }
    });
  }

  /** scene.diagnostics.primitives := value (replaced, never merged). */
  function nativeSetPrimitiveDiagnostics(scene, value) {
    if (!scene.diagnostics || typeof scene.diagnostics !== "object")
      scene.diagnostics = {};
    scene.diagnostics.primitives = value;
  }

  /**
   * Scene builder hook (designs-export.js buildExportSvg, after sceneFinalize). Decides every exported
   * box with nativeDecideBox (vertex polygon form) and sets primitiveCandidate on the box's single
   * record when native. Re-runnable on the same scene (e7d2s3b1-fix):
   *   1. all new decisions are computed first (the scene is not touched);
   *   2. then primitiveCandidate is removed from ALL records,
   *   3. the newly accepted candidates are attached,
   *   4. scene.diagnostics.primitives is REPLACED with the new result (returned as well).
   *   If the computation throws: every candidate is removed, diagnostics.primitives = { status: "error" },
   *   and the error is re-thrown, so no old candidate can be consumed as valid.
   * options: { boxes, geometryKind, units? } -> diagnostics { status, version, accepted, rejected, reasons, boxes[] }
   */
  function attachPrimitiveCandidates(scene, options) {
    if (!scene || !Array.isArray(scene.objects)) {
      throw new Error("invalid export scene");
    }
    let assign, out;
    try {
      const o = options || {};
      const units = nativeUnitsOrThrow(o);
      if (typeof o.geometryKind !== "function") {
        throw new Error("primitive candidates: geometryKind function required");
      }
      const byBox = nativeRecordsByBox(scene.objects);
      assign = [];
      out = {
        status: "ok",
        version: "e7d2s3b1",
        polygonForm: "vertices",
        accepted: 0,
        rejected: 0,
        reasons: {},
        boxes: [],
      };
      const seen = new Set();
      (Array.isArray(o.boxes) ? o.boxes : []).forEach(function (box) {
        if (!box || !byBox.has(box.id) || seen.has(box.id)) return;
        seen.add(box.id);
        const idx = byBox.get(box.id);
        let gkError = null;
        const getGk = function () {
          try {
            return o.geometryKind(box);
          } catch (e) {
            gkError = String((e && e.message) || e);
            return null;
          }
        };
        const r = nativeDecideBox(
          box,
          idx,
          scene.objects,
          getGk,
          units,
          { polygonMidpoints: false },
          false,
        );
        let reason = r.dec.reason;
        let cand = null;
        if (gkError) {
          reason = "geometry-kind-error";
        } else if (r.n && r.n.native) {
          cand = nativeCandidate(r.n, r.gk);
          const bad = nativeCandidateProblem(cand);
          if (bad) {
            reason = bad;
            cand = null;
          }
        }
        const entry = {
          boxId: box.id,
          recordIds: idx.map(function (i) {
            return scene.objects[i].id;
          }),
          kind: r.dec.kind == null ? null : r.dec.kind,
          accepted: !!cand,
          tag: cand ? cand.tag : null,
          reason: cand ? "native" : reason,
        };
        if (cand) {
          out.accepted++;
          assign.push([r.n && r.n.anchor != null ? r.n.anchor : idx[0], cand]);
        } else {
          out.rejected++;
          out.reasons[entry.reason] = (out.reasons[entry.reason] || 0) + 1;
        }
        out.boxes.push(entry);
      });
    } catch (e) {
      nativeClearCandidates(scene.objects);
      nativeSetPrimitiveDiagnostics(scene, {
        status: "error",
        version: "e7d2s3b1",
        error: String((e && e.message) || e),
        accepted: 0,
        rejected: 0,
        reasons: {},
        boxes: [],
      });
      throw e;
    }
    nativeClearCandidates(scene.objects);
    assign.forEach(function (a) {
      scene.objects[a[0]].primitiveCandidate = a[1];
    });
    nativeSetPrimitiveDiagnostics(scene, out);
    return out;
  }

  // ---- e7d2s3b2: native SCENE serialization PROTOTYPE (opt-in; the export never calls it) ----
  // Geometry comes ONLY from rec.primitiveCandidate (written, validated document-unit strings made by the
  // scene builder). No geometryKind, editor box, DOM, nativeForBox / nativeDocMapping and no unit / scale /
  // flip / transform conversion here. Per record (own try/catch: one bad candidate never stops the rest):
  //   1. structure + written values: nativeCandidateProblem (the e7d2s3b1 gate) and candidate.kind maps to tag;
  //   2. the box has exactly this one plain path record (nativeRecordProblem: no ring, clip, mask, compound
  //      path, clipped band, text, inside/outside stroke) with a single subpath;
  //   3. valid -> native element (nativeNodeFromAttrs: class, geometry, fill="none" only for a no-fill paint);
  //      otherwise the record is passed through untouched, so serializeScene writes its path byte for byte.
  // serializeScene is reused unchanged: an accepted record becomes a shallow copy with markupKind "xml"
  // and text.tree = the element node (the existing XML-node branch of serializeObject); every other field,
  // geometry.d included, is kept. The input scene and its records are never mutated.
  /** Single-subpath check on the scene record (geometry.subpathCount from the scene builder). */
  function nativeSingleSubpathProblem(rec) {
    const g = rec.geometry;
    if (!g || typeof g.d !== "string" || !g.d) return "record-no-path-data";
    if (g.subpathCount !== 1) return "record-subpaths-" + g.subpathCount;
    return null;
  }

  /**
   * serializeNativeScenePrototype(scene) -> { svg, decisions: [{ recordId, boxId, native, tag, reason[, error] }] }
   * One decision per scene record, in record order. reason: "native" | "no-candidate" | candidate-* |
   * records-N | record-* | clip-mask | stroke-position-* | candidate-error (error message in .error).
   */
  function serializeNativeScenePrototype(scene) {
    if (!scene || !scene.root || !Array.isArray(scene.objects)) {
      throw new Error("invalid export scene");
    }
    const objects = scene.objects;
    const byBox = nativeRecordsByBox(objects);
    const decisions = [];
    const outsideJobs = [];
    const out = objects.map(function (rec) {
      const dec = {
        recordId: rec && rec.id != null ? rec.id : null,
        boxId: rec && rec.boxId != null ? rec.boxId : null,
        native: false,
        tag: null,
        reason: null,
      };
      decisions.push(dec);
      try {
        if (
          !rec ||
          typeof rec !== "object" ||
          !Object.prototype.hasOwnProperty.call(rec, "primitiveCandidate")
        ) {
          dec.reason = "no-candidate";
          return rec;
        }
        const c = rec.primitiveCandidate;
        if (c && c.outside) {
          const ob =
            nativeCandidateProblem(c) ||
            (NATIVE_KINDS[c.kind] !== c.tag ? "candidate-kind" : null) ||
            (rec.boxId == null || !byBox.has(rec.boxId)
              ? "no-box"
              : nativeOutsideRecordsProblem(
                  byBox.get(rec.boxId),
                  objects,
                  c.outside,
                ));
          if (ob) {
            dec.reason = ob;
            return rec;
          }
          outsideJobs.push({
            anchor: objects.indexOf(rec),
            outside: c.outside,
            tag: c.outside.tag,
            dec: dec,
          });
          dec.native = true;
          dec.tag = c.outside.tag;
          dec.reason = "native";
          return rec; // replaced below (nativeOutsideApply), after all records are decided
        }
        const bad =
          nativeCandidateProblem(c) ||
          (NATIVE_KINDS[c.kind] !== c.tag ? "candidate-kind" : null) ||
          (rec.boxId == null || !byBox.has(rec.boxId)
            ? "no-box"
            : nativeRecordProblem(byBox.get(rec.boxId), objects)) ||
          nativeSingleSubpathProblem(rec);
        if (bad) {
          dec.reason = bad;
          return rec;
        }
        const node = nativeNodeFromAttrs(c.tag, rec, c.attrs).node;
        dec.native = true;
        dec.tag = c.tag;
        dec.reason = "native";
        return Object.assign({}, rec, {
          markupKind: "xml",
          text: { tree: node },
        });
      } catch (e) {
        dec.native = false;
        dec.tag = null;
        dec.reason = "candidate-error";
        dec.error = String((e && e.message) || e);
        return rec;
      }
    });
    // c3b: outside-stroke natives: anchor -> grown element, the box's other records (ring) are merged into it
    const replace = new Map();
    const drop = new Set();
    let styles = scene.styles;
    try {
      styles = nativeOutsideApply(scene, outsideJobs, replace, drop);
    } catch (e) {
      outsideJobs.forEach(function (j) {
        j.dec.native = false;
        j.dec.tag = null;
        j.dec.reason = "candidate-error";
        j.dec.error = String((e && e.message) || e);
      });
      replace.clear();
      drop.clear();
    }
    const finalOut = [];
    out.forEach(function (r, i) {
      if (drop.has(i)) {
        decisions[i].native = false;
        decisions[i].reason = "merged-into-native-outside";
        return;
      }
      finalOut.push(
        replace.has(i)
          ? Object.assign({}, r, {
              markupKind: "xml",
              text: { tree: replace.get(i) },
            })
          : r,
      );
    });
    return {
      svg: serializeScene(
        Object.assign({}, scene, { objects: finalOut, styles: styles }),
      ),
      decisions: decisions,
    };
  }

  // ---- e7d2s3b3: Geometry Consistency Guard + controlled native export (flag window.DESIGN_EXPORT_NATIVE) ----
  // nativeGeometryGuard(rec) proves, independently of the scene builder, that rec.primitiveCandidate describes
  // the SAME shape as rec.geometry.d. Both are in document units (0.01 mm, coordinateSpace "document"), so they
  // are compared directly. Geometry is read ONLY with Paper.js (the project's geometry engine; no new parser):
  // the path must be one closed subpath with finite coordinates; then per tag
  //   rect:    exactly 4 straight edges whose vertices == the 4 candidate corners in cyclic order (either
  //            direction), each within GUARD_VERTEX_TOL; rounded / irregular paths have curves or more edges;
  //   polygon: exactly N straight edges, vertices == candidate points in cyclic order (either direction),
  //            no self intersection in the path (Paper.js getIntersections), candidate already simple
  //            (nativeCandidateProblem -> nativeWrittenPolygonProblem);
  //   circle / ellipse: >= 4 curved segments, no straight edge; every anchor and 16 samples per segment lie on
  //            the candidate boundary: |rho - 1| <= GUARD_RADIAL_REL + GUARD_VERTEX_TOL / min(rx, ry) with
  //            rho = hypot((x-cx)/rx, (y-cy)/ry); and the samples sweep exactly one monotonic turn around the
  //            centre (so the whole boundary is covered, not only the bbox). A circle candidate on an ellipse
  //            path (or the reverse with rx != ry) fails the radial test.
  // Tolerances: candidate numbers are rounded to 2 decimals (<= 0.005), geometry.d to 3 (<= 0.0005); width /
  // height add a second rounding -> GUARD_VERTEX_TOL = 0.02 units (0.0002 mm). Four-arc cubic Bezier circle
  // approximation: max radial error 0.000273 (relative) -> GUARD_RADIAL_REL = 0.0003.
  // Any smallest dimension < GUARD_MIN_DIM (1 unit = 0.01 mm) -> geometry-unverifiable (the 0.02 tolerance is no
  // longer small against the shape). Bbox or area equality is never used as proof.
  // Result: { valid: true, reason: "geometry-ok", tag, maxError } or { valid: false, reason, detail }.
  // reasons: geometry-invalid | geometry-mismatch | geometry-tolerance-exceeded | geometry-unverifiable.
  // The guard never mutates rec, rec.geometry, the candidate or the scene (it only reads strings / numbers).
  const GUARD_VERTEX_TOL = 0.02;
  const GUARD_RADIAL_REL = 0.0003;
  const GUARD_MIN_DIM = 1;
  const GUARD_COARSE = 1; // structure ok but off by more than the tolerance: <= 1 unit -> tolerance-exceeded, else mismatch
  const GUARD_SAMPLES = 16;
  const GUARD_DEGENERATE = 0.005; // units; shorter edges / closer anchors are rounding leftovers of geometry.d

  function guardFail(reason, detail) {
    return { valid: false, reason: reason, detail: detail };
  }

  function guardEnsurePaper() {
    const P = typeof paper !== "undefined" ? paper : null;
    if (!P || typeof P.CompoundPath !== "function") return null;
    if (!P.project) {
      if (typeof document === "undefined") return null;
      const c = document.createElement("canvas");
      c.width = 8;
      c.height = 8;
      P.setup(c);
    }
    return P;
  }

  /** Candidate attrs -> numbers (written strings; nativeCandidateProblem already validated them). */
  function guardAttrs(c) {
    const o = {};
    c.attrs.forEach(function (a) {
      o[a[0]] =
        a[0] === "points"
          ? nativeParseWrittenPoints(a[1])
          : nativeWrittenValue(a[1]);
    });
    return o;
  }

  /** A curve shorter than GUARD_DEGENERATE (e.g. the closing segment left by the 3-decimal d rounding) is ignored. */
  function guardDegenerate(cv) {
    return cv.length <= GUARD_DEGENERATE;
  }

  /**
   * e7d2s3b3-fix: a cubic with handles counts as a straight edge ONLY if the whole curve stays on its chord and
   * moves forward: 32 samples, each within GUARD_DEGENERATE of the chord line, projections monotonic
   * (non-decreasing) and inside [0, length]. A collinear curve that backtracks along the edge or overshoots the
   * edge endpoints is rejected (Paper.js isStraight alone is not relied upon).
   */
  function guardStraightOnChord(cv) {
    const p1 = cv.point1,
      p2 = cv.point2;
    const dx = p2.x - p1.x,
      dy = p2.y - p1.y,
      len = Math.hypot(dx, dy);
    if (!(len > GUARD_DEGENERATE)) return false;
    const ux = dx / len,
      uy = dy / len;
    let prev = -Infinity;
    for (let k = 0; k <= 32; k++) {
      const q = cv.getPointAtTime(k / 32);
      const rx = q.x - p1.x,
        ry = q.y - p1.y;
      const along = rx * ux + ry * uy,
        off = Math.abs(rx * uy - ry * ux);
      if (!(off <= GUARD_DEGENERATE)) return false;
      if (along < -GUARD_DEGENERATE || along > len + GUARD_DEGENERATE)
        return false;
      if (along < prev - 1e-9) return false;
      prev = along;
    }
    return true;
  }

  /** Straight-edge vertex list of a closed path; null if any segment is curved. Drops degenerate edges. */
  function guardStraightVertices(path) {
    const out = [];
    for (let i = 0; i < path.curves.length; i++) {
      const cv = path.curves[i];
      if (guardDegenerate(cv)) continue;
      if (cv.hasHandles() && !guardStraightOnChord(cv)) return null;
    }
    const near = function (a, b) {
      return Math.hypot(a.x - b.x, a.y - b.y) <= GUARD_DEGENERATE;
    };
    path.segments.forEach(function (s) {
      const p = { x: s.point.x, y: s.point.y };
      const last = out[out.length - 1];
      if (!last || !near(last, p)) out.push(p);
    });
    while (out.length > 1 && near(out[0], out[out.length - 1])) out.pop();
    return out;
  }

  /** Max vertex distance for the best cyclic alignment (both directions); Infinity if counts differ. */
  function guardCyclicMatch(a, b) {
    const n = a.length;
    if (n !== b.length || !n) return Infinity;
    let best = Infinity;
    [1, -1].forEach(function (dir) {
      for (let s = 0; s < n; s++) {
        let m = 0;
        for (let i = 0; i < n && m < best; i++) {
          const q = b[(((s + dir * i) % n) + n) % n];
          m = Math.max(m, Math.hypot(a[i].x - q.x, a[i].y - q.y));
        }
        if (m < best) best = m;
      }
    });
    return best;
  }

  function guardVertexVerdict(tag, path, want) {
    const got = guardStraightVertices(path);
    if (!got)
      return guardFail("geometry-mismatch", tag + ": curved segment in path");
    if (got.length !== want.length)
      return guardFail(
        "geometry-mismatch",
        tag +
          ": path has " +
          got.length +
          " vertices, candidate " +
          want.length,
      );
    const err = guardCyclicMatch(got, want);
    // e7d2s3b3-fix: explicit bounds check (path bounds vs candidate bounds), in addition to the vertex match
    const pb = path.bounds;
    const cx = want.map(function (p) {
        return p.x;
      }),
      cy = want.map(function (p) {
        return p.y;
      });
    const bErr = Math.max(
      Math.abs(pb.left - Math.min.apply(null, cx)),
      Math.abs(pb.right - Math.max.apply(null, cx)),
      Math.abs(pb.top - Math.min.apply(null, cy)),
      Math.abs(pb.bottom - Math.max.apply(null, cy)),
    );
    if (!(bErr <= GUARD_VERTEX_TOL + 1e-9)) {
      return guardFail(
        bErr - GUARD_VERTEX_TOL <= GUARD_COARSE
          ? "geometry-tolerance-exceeded"
          : "geometry-mismatch",
        tag + ": bounds error " + bErr,
      );
    }
    if (!(err <= GUARD_VERTEX_TOL + 1e-9)) {
      // 1e-9: float noise of the comparison itself
      return guardFail(
        err - GUARD_VERTEX_TOL <= GUARD_COARSE
          ? "geometry-tolerance-exceeded"
          : "geometry-mismatch",
        tag + ": max vertex error " + err,
      );
    }
    return { valid: true, reason: "geometry-ok", tag: tag, maxError: err };
  }

  function guardConicVerdict(tag, path, cx, cy, rx, ry) {
    const curves = path.curves.filter(function (cv) {
      return !guardDegenerate(cv);
    });
    if (curves.length < 4)
      return guardFail(
        "geometry-mismatch",
        tag + ": " + curves.length + " segments",
      );
    const tol = GUARD_RADIAL_REL + GUARD_VERTEX_TOL / Math.min(rx, ry);
    let maxErr = 0,
      sweep = 0,
      prev = null,
      sign = 0;
    for (let i = 0; i < curves.length; i++) {
      const cv = curves[i];
      if (!cv.hasHandles() || cv.isStraight())
        return guardFail("geometry-mismatch", tag + ": straight edge " + i);
      for (let k = 0; k < GUARD_SAMPLES; k++) {
        const p = cv.getPointAtTime(k / GUARD_SAMPLES);
        if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y))
          return guardFail("geometry-invalid", tag + ": non-finite sample");
        const ux = (p.x - cx) / rx,
          uy = (p.y - cy) / ry;
        maxErr = Math.max(maxErr, Math.abs(Math.hypot(ux, uy) - 1));
        const ang = Math.atan2(uy, ux);
        if (prev !== null) {
          let da = ang - prev;
          if (da > Math.PI) da -= 2 * Math.PI;
          if (da < -Math.PI) da += 2 * Math.PI;
          const sg = da > 0 ? 1 : da < 0 ? -1 : 0;
          if (sg && sign && sg !== sign)
            return guardFail(
              "geometry-mismatch",
              tag + ": boundary not monotonic",
            );
          if (sg) sign = sg;
          sweep += da;
        }
        prev = ang;
      }
    }
    // close the loop back to the first sample
    const p0 = curves[0].getPointAtTime(0);
    let da = Math.atan2((p0.y - cy) / ry, (p0.x - cx) / rx) - prev;
    if (da > Math.PI) da -= 2 * Math.PI;
    if (da < -Math.PI) da += 2 * Math.PI;
    sweep += da;
    if (Math.abs(Math.abs(sweep) - 2 * Math.PI) > 1e-6)
      return guardFail("geometry-mismatch", tag + ": boundary sweep " + sweep);
    if (!(maxErr <= tol + 1e-12)) {
      return guardFail(
        (maxErr - tol) * Math.min(rx, ry) <= GUARD_COARSE
          ? "geometry-tolerance-exceeded"
          : "geometry-mismatch",
        tag + ": radial error " + maxErr + " > " + tol,
      );
    }
    return {
      valid: true,
      reason: "geometry-ok",
      tag: tag,
      maxError: maxErr,
      tolerance: tol,
    };
  }

  /**
   * nativeGeometryGuard(rec) -> { valid, reason[, tag, maxError, detail] }. Read-only; never throws for bad data
   * (an unexpected engine exception is caught by the caller and treated as a fallback).
   */
  function nativeGeometryGuard(rec) {
    if (!rec || typeof rec !== "object")
      return guardFail("geometry-invalid", "no record");
    const c = rec.primitiveCandidate;
    const bad = nativeCandidateProblem(c);
    if (bad) return guardFail("geometry-invalid", "candidate: " + bad);
    const g = rec.geometry;
    if (!g || typeof g.d !== "string" || !g.d.trim())
      return guardFail("geometry-invalid", "no geometry.d");
    if (g.coordinateSpace !== "document")
      return guardFail(
        "geometry-invalid",
        "geometry.coordinateSpace " + g.coordinateSpace,
      );
    if (
      /nan|inf/i.test(g.d) ||
      !/^[\s0-9eE+\-.,MmLlHhVvCcSsQqTtAaZz]*$/.test(g.d)
    )
      return guardFail("geometry-invalid", "non-numeric path data");
    const P = guardEnsurePaper();
    if (!P) return guardFail("geometry-unverifiable", "paper.js unavailable");
    const item = new P.CompoundPath({ pathData: g.d, insert: false });
    const kids = item.children || [];
    if (kids.length !== 1)
      return guardFail("geometry-mismatch", kids.length + " subpaths");
    const path = kids[0];
    if (!path.closed) return guardFail("geometry-mismatch", "open path");
    if (!path.segments.length)
      return guardFail("geometry-invalid", "empty path");
    const finite = path.segments.every(function (s) {
      return [
        s.point.x,
        s.point.y,
        s.handleIn.x,
        s.handleIn.y,
        s.handleOut.x,
        s.handleOut.y,
      ].every(Number.isFinite);
    });
    if (!finite)
      return guardFail("geometry-invalid", "non-finite path coordinates");
    const a = guardAttrs(c);
    if (c.tag === "rect") {
      if (Math.min(a.width, a.height) < GUARD_MIN_DIM)
        return guardFail(
          "geometry-unverifiable",
          "rect below " + GUARD_MIN_DIM + " unit",
        );
      return guardVertexVerdict("rect", path, [
        { x: a.x, y: a.y },
        { x: a.x + a.width, y: a.y },
        { x: a.x + a.width, y: a.y + a.height },
        { x: a.x, y: a.y + a.height },
      ]);
    }
    if (c.tag === "circle" || c.tag === "ellipse") {
      const rx = c.tag === "circle" ? a.r : a.rx,
        ry = c.tag === "circle" ? a.r : a.ry;
      if (Math.min(rx, ry) < GUARD_MIN_DIM)
        return guardFail(
          "geometry-unverifiable",
          c.tag + " below " + GUARD_MIN_DIM + " unit",
        );
      return guardConicVerdict(c.tag, path, a.cx, a.cy, rx, ry);
    }
    if (c.tag === "polygon") {
      const pts = (a.points || []).map(function (p) {
        return { x: Number(p[0]) / 100, y: Number(p[1]) / 100 };
      });
      if (pts.length < 3)
        return guardFail("geometry-invalid", "polygon points");
      let minX = Infinity,
        maxX = -Infinity,
        minY = Infinity,
        maxY = -Infinity;
      pts.forEach(function (p) {
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      });
      if (Math.min(maxX - minX, maxY - minY) < GUARD_MIN_DIM)
        return guardFail(
          "geometry-unverifiable",
          "polygon below " + GUARD_MIN_DIM + " unit",
        );
      const v = guardVertexVerdict("polygon", path, pts);
      if (!v.valid) return v;
      const xs = path.getIntersections ? path.getIntersections() : [];
      if (xs && xs.length)
        return guardFail(
          "geometry-mismatch",
          "polygon path self-intersects (" + xs.length + ")",
        );
      return v;
    }
    return guardFail("geometry-unverifiable", "tag " + c.tag);
  }

  /**
   * serializeNativeExport(scene, { guard? }) -> { svg, diagnostics, decisions }. Used by the export hook only when
   * window.DESIGN_EXPORT_NATIVE === true. Never mutates the scene: a TEMPORARY scene is built where every record
   * whose candidate the guard did not approve is a shallow copy without primitiveCandidate; that temporary scene
   * goes through serializeNativeScenePrototype (its own per-record gates; rejected records -> serializePath bytes).
   * Guard exceptions are per record (reason geometry-guard-error). A throw from the prototype propagates to the
   * caller, which then keeps the current SVG.
   */
  function serializeNativeExport(scene, options) {
    if (!scene || !scene.root || !Array.isArray(scene.objects))
      throw new Error("invalid export scene");
    const guard =
      options && typeof options.guard === "function"
        ? options.guard
        : nativeGeometryGuard;
    const guardResults = [];
    const temp = scene.objects.map(function (rec, i) {
      if (
        !rec ||
        typeof rec !== "object" ||
        !Object.prototype.hasOwnProperty.call(rec, "primitiveCandidate")
      )
        return rec;
      let v;
      try {
        v =
          rec.primitiveCandidate && rec.primitiveCandidate.outside
            ? nativeOutsideVerdict(rec, scene.objects, guard)
            : guard(rec);
        if (!v || typeof v !== "object")
          v = guardFail("geometry-invalid", "guard returned no verdict");
      } catch (e) {
        v = {
          valid: false,
          reason: "geometry-guard-error",
          detail: String((e && e.message) || e),
        };
      }
      guardResults[i] = v;
      if (v.valid === true) return rec;
      const copy = Object.assign({}, rec);
      delete copy.primitiveCandidate;
      return copy;
    });
    const res = serializeNativeScenePrototype(
      Object.assign({}, scene, { objects: temp }),
    );
    const diag = {
      enabled: true,
      version: "e7d2s3b3",
      status: "ok",
      totalRecords: scene.objects.length,
      native: 0,
      fallback: 0,
      candidates: 0,
      guardAccepted: 0,
      guardRejected: 0,
      reasons: {},
      guardReasons: {},
      records: [],
    };
    res.decisions.forEach(function (dec, i) {
      const v = guardResults[i];
      let reason = dec.reason;
      if (v) {
        diag.candidates++;
        if (v.valid === true) diag.guardAccepted++;
        else {
          diag.guardRejected++;
          diag.guardReasons[v.reason] = (diag.guardReasons[v.reason] || 0) + 1;
          reason = v.reason;
        }
      }
      if (dec.native) diag.native++;
      else {
        diag.fallback++;
        diag.reasons[reason] = (diag.reasons[reason] || 0) + 1;
      }
      const entry = {
        recordId: dec.recordId,
        boxId: dec.boxId,
        native: dec.native,
        tag: dec.tag,
        reason: dec.native ? "native" : reason,
      };
      if (v && !v.valid && v.detail) entry.detail = v.detail;
      if (v && v.valid) entry.maxError = v.maxError;
      if (dec.error) entry.error = dec.error;
      diag.records.push(entry);
    });
    return { svg: res.svg, diagnostics: diag, decisions: res.decisions };
  }

  window.DesignExportSvg = {
    version: "e7b",
    serializeScene: serializeScene,
    serializeObject: serializeObject,
    serializeCss: serializeCss,
    // e7d2s3a prototype (opt-in only; the export never calls it)
    serializeNativePrototype: serializeNativePrototype,
    // e7d2s3b1: scene builder hook (primitive metadata on Scene Records; serializeScene ignores it)
    attachPrimitiveCandidates: attachPrimitiveCandidates,
    // e7d2s3b2 prototype (opt-in only; the export never calls it): native output from rec.primitiveCandidate
    serializeNativeScenePrototype: serializeNativeScenePrototype,
    // e7d2s3b3: Geometry Consistency Guard + guarded native export (export hook only when window.DESIGN_EXPORT_NATIVE === true)
    nativeGeometryGuard: nativeGeometryGuard,
    serializeNativeExport: serializeNativeExport,
    geometryGuardTolerance: {
      vertex: GUARD_VERTEX_TOL,
      radialRel: GUARD_RADIAL_REL,
      minDim: GUARD_MIN_DIM,
      coarse: GUARD_COARSE,
      degenerate: GUARD_DEGENERATE,
      samplesPerSegment: GUARD_SAMPLES,
    },
    nativePrototype: {
      enabled: NATIVE_PROTOTYPE_ENABLED,
      decimals: NATIVE_DECIMALS,
      corelReference: {
        rect: "ref3.svg+ref4.svg",
        circle: "ref4.svg",
        ellipse: "ref4.svg",
        polygon: "ref4.svg",
        transform: null,
        rotated: null,
      },
      polygonPoints: nativePolygonPoints,
      simplePolygon: nativeSimplePolygon,
      writtenPolygonProblem: nativeWrittenPolygonProblem,
      writtenValue: nativeWrittenValue,
      parseWrittenPoints: nativeParseWrittenPoints,
      formatNumber: nativeNum,
      rotationToleranceDeg: NATIVE_ROT_TOL_DEG,
      nativeForBox: nativeForBox,
      docMapping: nativeDocMapping,
      defaultUnits: nativeDefaultUnits,
      decideBox: nativeDecideBox,
      candidateProblem: nativeCandidateProblem,
      clearCandidates: nativeClearCandidates,
      recordProblem: nativeRecordProblem,
      nodeFromAttrs: nativeNodeFromAttrs,
      geometryAttrs: NATIVE_GEOMETRY_ATTRS,
      // c3b: outside stroke kept native where exact
      outsideDecide: nativeOutsideDecide,
      outsideVerdict: nativeOutsideVerdict,
      outsideGrow: c3bGrow,
      outsideRingCheck: c3bRingCheck,
    },
  };
})();
