Geometry API refactor
=====================

New module:
- designs-geometry.js
  Owns generic Paper.js-backed path geometry:
  - getPathBounds(d)
  - transformPath(d, options)
  - rotatePathAround(d, options)
  - elementToPathData(el)

Changed modules:
- designs-weld.js
  No direct Paper.js usage remains. Geometry is injected as editor.geometry.
- designs.js
  Injects window.DesignGeometry into DesignWeld.create(...).
- designs-vector.js
  Unchanged.

Required script order
---------------------
All editor scripts now live in public/js/designnext/{core,io,render,tools,ui,geometry}/ plus main.js
(20261014-2150-designnext-folders). The authoritative order is SCRIPTS in components/DesignScripts.tsx:
libs (opentype, paper, arabic-reshaper, harfbuzz) -> geometry/designs-vector-*.js parts -> geometry/designs-vector.js
-> geometry/designs-geometry.js -> tools/designs-weld.js -> the DesignX bridge modules -> main.js (last).
Each bridge module only defines window.DesignX = { create(editor) }; main.js calls create() in place.