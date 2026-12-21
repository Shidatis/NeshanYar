/**
 * DesignNext HarfBuzz bootstrap (harfbuzzjs 0.4.x).
 * Loads once: wraps emscripten Module + hbjs, sets window.hb for shapeWithHarfBuzz.
 */
(function (global) {
  "use strict";

  var HB_BASE = "/lib/harfbuzzjs/";
  var LOAD_FAIL_MSG =
    "\u0628\u0627\u0631\u06af\u0630\u0627\u0631\u06cc HarfBuzz \u0646\u0627\u0645\u0648\u0641\u0642 \u0628\u0648\u062f\u061b \u0627\u062a\u0635\u0627\u0644 \u062d\u0631\u0648\u0641 \u0641\u0627\u0631\u0633\u06cc/\u0639\u0631\u0628\u06cc \u062f\u0631 \u067e\u06cc\u0634\u200c\u0646\u0645\u0627\u06cc\u0634 \u0648 \u062a\u0628\u062f\u06cc\u0644 \u0628\u0647 \u0645\u0646\u062d\u0646\u06cc \u0645\u0645\u06a9\u0646 \u0646\u06cc\u0633\u062a.";

  var loadPromise = null;
  var loadFailed = false;
  var failDetail = "";

  // Capture emscripten factory before other scripts overwrite `Module`.
  if (typeof global.Module === "function" && !global.createHarfBuzz) {
    global.createHarfBuzz = global.Module;
  }

  function isUsableHb(api) {
    return !!(
      api &&
      typeof api.createBlob === "function" &&
      typeof api.createFace === "function" &&
      typeof api.createFont === "function" &&
      typeof api.createBuffer === "function" &&
      typeof api.shape === "function"
    );
  }

  function ready() {
    if (isUsableHb(global.hb)) {
      return Promise.resolve(global.hb);
    }
    if (loadFailed) {
      return Promise.reject(new Error(LOAD_FAIL_MSG));
    }
    if (loadPromise) {
      return loadPromise;
    }

    var factory = global.createHarfBuzz || global.Module;
    var wrap = global.hbjs;
    if (typeof factory !== "function" || typeof wrap !== "function") {
      loadFailed = true;
      failDetail = "missing factory";
      global.__harfbuzzLoadError = LOAD_FAIL_MSG;
      return Promise.reject(new Error(LOAD_FAIL_MSG));
    }

    loadPromise = factory({
      locateFile: function (path) {
        return HB_BASE + path;
      },
    })
      .then(function (mod) {
        var api = wrap(mod);
        if (!isUsableHb(api)) {
          throw new Error("hbjs api");
        }
        global.hb = api;
        return api;
      })
      .catch(function (err) {
        loadFailed = true;
        failDetail = err && err.message ? String(err.message) : "init";
        global.__harfbuzzLoadError = LOAD_FAIL_MSG;
        loadPromise = null;
        throw new Error(LOAD_FAIL_MSG);
      });

    return loadPromise;
  }

  global.DesignHarfBuzz = {
    ready: ready,
    isReady: function () {
      return isUsableHb(global.hb);
    },
    didFail: function () {
      return loadFailed;
    },
    failMessage: LOAD_FAIL_MSG,
    failDetail: function () {
      return failDetail;
    },
  };

  // Kick off immediately so wasm starts while later scripts parse.
  ready().catch(function () {
    // Warning surfaces via DesignVector when shaping Arabic.
  });
})(typeof window !== "undefined" ? window : this);
