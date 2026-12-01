// node_modules/dompurify/dist/purify.es.mjs
function _OverloadYield(e, d) {
  this.v = e, this.k = d;
}
function _arrayLikeToArray(r, a) {
  (null == a || a > r.length) && (a = r.length);
  for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e];
  return n;
}
function _arrayWithHoles(r) {
  if (Array.isArray(r)) return r;
}
function _iterableToArrayLimit(r, l) {
  var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"];
  if (null != t) {
    var e, n, i, u, a = [], f = true, o = false;
    try {
      if (i = (t = t.call(r)).next, 0 === l) {
        if (Object(t) !== t) return;
        f = false;
      } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = true) ;
    } catch (r2) {
      o = true, n = r2;
    } finally {
      try {
        if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return;
      } finally {
        if (o) throw n;
      }
    }
    return a;
  }
}
function _nonIterableRest() {
  throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method.");
}
function _slicedToArray(r, e) {
  return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest();
}
function _unsupportedIterableToArray(r, a) {
  if (r) {
    if ("string" == typeof r) return _arrayLikeToArray(r, a);
    var t = {}.toString.call(r).slice(8, -1);
    return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0;
  }
}
function AsyncGenerator(e) {
  var t, n;
  function resume(t2, n2) {
    try {
      var r = e[t2](n2), o = r.value, u = o instanceof _OverloadYield;
      Promise.resolve(u ? o.v : o).then(function(n3) {
        if (u) {
          var i = "return" === t2 && o.k ? t2 : "next";
          if (!o.k || n3.done) return resume(i, n3);
          n3 = e[i](n3).value;
        }
        settle(!!r.done, n3);
      }, function(e2) {
        resume("throw", e2);
      });
    } catch (e2) {
      settle(2, e2);
    }
  }
  function settle(e2, r) {
    2 === e2 ? t.reject(r) : t.resolve({
      value: r,
      done: e2
    }), (t = t.next) ? resume(t.key, t.arg) : n = null;
  }
  this._invoke = function(e2, r) {
    return new Promise(function(o, u) {
      var i = {
        key: e2,
        arg: r,
        resolve: o,
        reject: u,
        next: null
      };
      n ? n = n.next = i : (t = n = i, resume(e2, r));
    });
  }, "function" != typeof e.return && (this.return = void 0);
}
AsyncGenerator.prototype["function" == typeof Symbol && Symbol.asyncIterator || "@@asyncIterator"] = function() {
  return this;
}, AsyncGenerator.prototype.next = function(e) {
  return this._invoke("next", e);
}, AsyncGenerator.prototype.throw = function(e) {
  return this._invoke("throw", e);
}, AsyncGenerator.prototype.return = function(e) {
  return this._invoke("return", e);
};
var entries = Object.entries;
var setPrototypeOf = Object.setPrototypeOf;
var isFrozen = Object.isFrozen;
var getPrototypeOf = Object.getPrototypeOf;
var getOwnPropertyDescriptor = Object.getOwnPropertyDescriptor;
var freeze = Object.freeze;
var seal = Object.seal;
var create = Object.create;
var _ref = typeof Reflect !== "undefined" && Reflect;
var apply = _ref.apply;
var construct = _ref.construct;
if (!freeze) freeze = function freeze2(x) {
  return x;
};
if (!seal) seal = function seal2(x) {
  return x;
};
if (!apply) apply = function apply2(func, thisArg) {
  for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
  return func.apply(thisArg, args);
};
if (!construct) construct = function construct2(Func) {
  for (var _len2 = arguments.length, args = new Array(_len2 > 1 ? _len2 - 1 : 0), _key2 = 1; _key2 < _len2; _key2++) args[_key2 - 1] = arguments[_key2];
  return new Func(...args);
};
var arrayForEach = unapply(Array.prototype.forEach);
Array.prototype.indexOf;
var arrayLastIndexOf = unapply(Array.prototype.lastIndexOf);
var arrayPop = unapply(Array.prototype.pop);
var arrayPush = unapply(Array.prototype.push);
Array.prototype.slice;
var arraySplice = unapply(Array.prototype.splice);
var arrayIsArray = Array.isArray;
var stringToLowerCase = unapply(String.prototype.toLowerCase);
var stringToString = unapply(String.prototype.toString);
var stringMatch = unapply(String.prototype.match);
var stringReplace = unapply(String.prototype.replace);
var stringIndexOf = unapply(String.prototype.indexOf);
var stringTrim = unapply(String.prototype.trim);
var numberToString = unapply(Number.prototype.toString);
var booleanToString = unapply(Boolean.prototype.toString);
var bigintToString = typeof BigInt === "undefined" ? null : unapply(BigInt.prototype.toString);
var symbolToString = typeof Symbol === "undefined" ? null : unapply(Symbol.prototype.toString);
var objectHasOwnProperty = unapply(Object.prototype.hasOwnProperty);
var objectToString = unapply(Object.prototype.toString);
var regExpTest = unapply(RegExp.prototype.test);
var typeErrorCreate = unconstruct(TypeError);
function unapply(func) {
  return function(thisArg) {
    if (thisArg instanceof RegExp) thisArg.lastIndex = 0;
    for (var _len3 = arguments.length, args = new Array(_len3 > 1 ? _len3 - 1 : 0), _key3 = 1; _key3 < _len3; _key3++) args[_key3 - 1] = arguments[_key3];
    return apply(func, thisArg, args);
  };
}
function unconstruct(Func) {
  return function() {
    for (var _len4 = arguments.length, args = new Array(_len4), _key4 = 0; _key4 < _len4; _key4++) args[_key4] = arguments[_key4];
    return construct(Func, args);
  };
}
function addToSet(set, array) {
  let transformCaseFunc = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : stringToLowerCase;
  if (setPrototypeOf) setPrototypeOf(set, null);
  if (!arrayIsArray(array)) return set;
  let l = array.length;
  while (l--) {
    let element = array[l];
    if (typeof element === "string") {
      const lcElement = transformCaseFunc(element);
      if (lcElement !== element) {
        if (!isFrozen(array)) array[l] = lcElement;
        element = lcElement;
      }
    }
    set[element] = true;
  }
  return set;
}
function cleanArray(array) {
  for (let index = 0; index < array.length; index++) if (!objectHasOwnProperty(array, index)) array[index] = null;
  return array;
}
function clone(object) {
  const newObject = create(null);
  for (const _ref2 of entries(object)) {
    var _ref3 = _slicedToArray(_ref2, 2);
    const property = _ref3[0];
    const value = _ref3[1];
    if (objectHasOwnProperty(object, property)) {
      if (arrayIsArray(value)) newObject[property] = cleanArray(value);
      else if (value && typeof value === "object" && value.constructor === Object) newObject[property] = clone(value);
      else newObject[property] = value;
    }
  }
  return newObject;
}
function stringifyValue(value) {
  switch (typeof value) {
    case "string":
      return value;
    case "number":
      return numberToString(value);
    case "boolean":
      return booleanToString(value);
    case "bigint":
      return bigintToString ? bigintToString(value) : "0";
    case "symbol":
      return symbolToString ? symbolToString(value) : "Symbol()";
    case "undefined":
      return objectToString(value);
    case "function":
    case "object": {
      if (value === null) return objectToString(value);
      const valueAsRecord = value;
      const valueToString = lookupGetter(valueAsRecord, "toString");
      if (typeof valueToString === "function") {
        const stringified = valueToString(valueAsRecord);
        return typeof stringified === "string" ? stringified : objectToString(stringified);
      }
      return objectToString(value);
    }
    default:
      return objectToString(value);
  }
}
function lookupGetter(object, prop) {
  while (object !== null) {
    const desc = getOwnPropertyDescriptor(object, prop);
    if (desc) {
      if (desc.get) return unapply(desc.get);
      if (typeof desc.value === "function") return unapply(desc.value);
    }
    object = getPrototypeOf(object);
  }
  function fallbackValue() {
    return null;
  }
  return fallbackValue;
}
function isRegex(value) {
  try {
    regExpTest(value, "");
    return true;
  } catch (_unused) {
    return false;
  }
}
var html$1 = freeze([
  "a",
  "abbr",
  "acronym",
  "address",
  "area",
  "article",
  "aside",
  "audio",
  "b",
  "bdi",
  "bdo",
  "big",
  "blink",
  "blockquote",
  "body",
  "br",
  "button",
  "canvas",
  "caption",
  "center",
  "cite",
  "code",
  "col",
  "colgroup",
  "content",
  "data",
  "datalist",
  "dd",
  "decorator",
  "del",
  "details",
  "dfn",
  "dialog",
  "dir",
  "div",
  "dl",
  "dt",
  "element",
  "em",
  "fieldset",
  "figcaption",
  "figure",
  "font",
  "footer",
  "form",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "head",
  "header",
  "hgroup",
  "hr",
  "html",
  "i",
  "img",
  "input",
  "ins",
  "kbd",
  "label",
  "legend",
  "li",
  "main",
  "map",
  "mark",
  "marquee",
  "menu",
  "menuitem",
  "meter",
  "nav",
  "nobr",
  "ol",
  "optgroup",
  "option",
  "output",
  "p",
  "picture",
  "pre",
  "progress",
  "q",
  "rp",
  "rt",
  "ruby",
  "s",
  "samp",
  "search",
  "section",
  "select",
  "shadow",
  "slot",
  "small",
  "source",
  "spacer",
  "span",
  "strike",
  "strong",
  "style",
  "sub",
  "summary",
  "sup",
  "table",
  "tbody",
  "td",
  "template",
  "textarea",
  "tfoot",
  "th",
  "thead",
  "time",
  "tr",
  "track",
  "tt",
  "u",
  "ul",
  "var",
  "video",
  "wbr"
]);
var svg$1 = freeze([
  "svg",
  "a",
  "altglyph",
  "altglyphdef",
  "altglyphitem",
  "animatecolor",
  "animatemotion",
  "animatetransform",
  "circle",
  "clippath",
  "defs",
  "desc",
  "ellipse",
  "enterkeyhint",
  "exportparts",
  "filter",
  "font",
  "g",
  "glyph",
  "glyphref",
  "hkern",
  "image",
  "inputmode",
  "line",
  "lineargradient",
  "marker",
  "mask",
  "metadata",
  "mpath",
  "part",
  "path",
  "pattern",
  "polygon",
  "polyline",
  "radialgradient",
  "rect",
  "stop",
  "style",
  "switch",
  "symbol",
  "text",
  "textpath",
  "title",
  "tref",
  "tspan",
  "view",
  "vkern"
]);
var svgFilters = freeze([
  "feBlend",
  "feColorMatrix",
  "feComponentTransfer",
  "feComposite",
  "feConvolveMatrix",
  "feDiffuseLighting",
  "feDisplacementMap",
  "feDistantLight",
  "feDropShadow",
  "feFlood",
  "feFuncA",
  "feFuncB",
  "feFuncG",
  "feFuncR",
  "feGaussianBlur",
  "feImage",
  "feMerge",
  "feMergeNode",
  "feMorphology",
  "feOffset",
  "fePointLight",
  "feSpecularLighting",
  "feSpotLight",
  "feTile",
  "feTurbulence"
]);
var svgDisallowed = freeze([
  "animate",
  "color-profile",
  "cursor",
  "discard",
  "font-face",
  "font-face-format",
  "font-face-name",
  "font-face-src",
  "font-face-uri",
  "foreignobject",
  "hatch",
  "hatchpath",
  "mesh",
  "meshgradient",
  "meshpatch",
  "meshrow",
  "missing-glyph",
  "script",
  "set",
  "solidcolor",
  "unknown",
  "use"
]);
var mathMl$1 = freeze([
  "math",
  "menclose",
  "merror",
  "mfenced",
  "mfrac",
  "mglyph",
  "mi",
  "mlabeledtr",
  "mmultiscripts",
  "mn",
  "mo",
  "mover",
  "mpadded",
  "mphantom",
  "mroot",
  "mrow",
  "ms",
  "mspace",
  "msqrt",
  "mstyle",
  "msub",
  "msup",
  "msubsup",
  "mtable",
  "mtd",
  "mtext",
  "mtr",
  "munder",
  "munderover",
  "mprescripts"
]);
var mathMlDisallowed = freeze([
  "maction",
  "maligngroup",
  "malignmark",
  "mlongdiv",
  "mscarries",
  "mscarry",
  "msgroup",
  "mstack",
  "msline",
  "msrow",
  "semantics",
  "annotation",
  "annotation-xml",
  "mprescripts",
  "none"
]);
var text = freeze(["#text"]);
var html = freeze([
  "accept",
  "action",
  "align",
  "alt",
  "autocapitalize",
  "autocomplete",
  "autopictureinpicture",
  "autoplay",
  "background",
  "bgcolor",
  "border",
  "capture",
  "cellpadding",
  "cellspacing",
  "checked",
  "cite",
  "class",
  "clear",
  "color",
  "cols",
  "colspan",
  "command",
  "commandfor",
  "controls",
  "controlslist",
  "coords",
  "crossorigin",
  "datetime",
  "decoding",
  "default",
  "dir",
  "disabled",
  "disablepictureinpicture",
  "disableremoteplayback",
  "download",
  "draggable",
  "enctype",
  "enterkeyhint",
  "exportparts",
  "face",
  "for",
  "headers",
  "height",
  "hidden",
  "high",
  "href",
  "hreflang",
  "id",
  "inert",
  "inputmode",
  "integrity",
  "ismap",
  "kind",
  "label",
  "lang",
  "list",
  "loading",
  "loop",
  "low",
  "max",
  "maxlength",
  "media",
  "method",
  "min",
  "minlength",
  "multiple",
  "muted",
  "name",
  "nonce",
  "noshade",
  "novalidate",
  "nowrap",
  "open",
  "optimum",
  "part",
  "pattern",
  "placeholder",
  "playsinline",
  "popover",
  "popovertarget",
  "popovertargetaction",
  "poster",
  "preload",
  "pubdate",
  "radiogroup",
  "readonly",
  "rel",
  "required",
  "rev",
  "reversed",
  "role",
  "rows",
  "rowspan",
  "spellcheck",
  "scope",
  "selected",
  "shape",
  "size",
  "sizes",
  "slot",
  "span",
  "srclang",
  "start",
  "src",
  "srcset",
  "step",
  "style",
  "summary",
  "tabindex",
  "title",
  "translate",
  "type",
  "usemap",
  "valign",
  "value",
  "width",
  "wrap",
  "xmlns"
]);
var svg = freeze([
  "accent-height",
  "accumulate",
  "additive",
  "alignment-baseline",
  "amplitude",
  "ascent",
  "attributename",
  "attributetype",
  "azimuth",
  "basefrequency",
  "baseline-shift",
  "begin",
  "bias",
  "by",
  "class",
  "clip",
  "clippathunits",
  "clip-path",
  "clip-rule",
  "color",
  "color-interpolation",
  "color-interpolation-filters",
  "color-profile",
  "color-rendering",
  "cx",
  "cy",
  "d",
  "dx",
  "dy",
  "diffuseconstant",
  "direction",
  "display",
  "divisor",
  "dominant-baseline",
  "dur",
  "edgemode",
  "elevation",
  "end",
  "exponent",
  "fill",
  "fill-opacity",
  "fill-rule",
  "filter",
  "filterunits",
  "flood-color",
  "flood-opacity",
  "font-family",
  "font-size",
  "font-size-adjust",
  "font-stretch",
  "font-style",
  "font-variant",
  "font-weight",
  "fx",
  "fy",
  "g1",
  "g2",
  "glyph-name",
  "glyphref",
  "gradientunits",
  "gradienttransform",
  "height",
  "href",
  "id",
  "image-rendering",
  "in",
  "in2",
  "intercept",
  "k",
  "k1",
  "k2",
  "k3",
  "k4",
  "kerning",
  "keypoints",
  "keysplines",
  "keytimes",
  "lang",
  "lengthadjust",
  "letter-spacing",
  "kernelmatrix",
  "kernelunitlength",
  "lighting-color",
  "local",
  "marker-end",
  "marker-mid",
  "marker-start",
  "markerheight",
  "markerunits",
  "markerwidth",
  "maskcontentunits",
  "maskunits",
  "max",
  "mask",
  "mask-type",
  "media",
  "method",
  "mode",
  "min",
  "name",
  "numoctaves",
  "offset",
  "operator",
  "opacity",
  "order",
  "orient",
  "orientation",
  "origin",
  "overflow",
  "paint-order",
  "path",
  "pathlength",
  "patterncontentunits",
  "patterntransform",
  "patternunits",
  "pointer-events",
  "points",
  "preservealpha",
  "preserveaspectratio",
  "primitiveunits",
  "r",
  "rx",
  "ry",
  "radius",
  "refx",
  "refy",
  "repeatcount",
  "repeatdur",
  "restart",
  "result",
  "rotate",
  "scale",
  "seed",
  "shape-rendering",
  "slope",
  "specularconstant",
  "specularexponent",
  "spreadmethod",
  "startoffset",
  "stddeviation",
  "stitchtiles",
  "stop-color",
  "stop-opacity",
  "stroke-dasharray",
  "stroke-dashoffset",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-miterlimit",
  "stroke-opacity",
  "stroke",
  "stroke-width",
  "style",
  "surfacescale",
  "systemlanguage",
  "tabindex",
  "tablevalues",
  "targetx",
  "targety",
  "transform",
  "transform-origin",
  "text-anchor",
  "text-decoration",
  "text-orientation",
  "text-rendering",
  "textlength",
  "type",
  "u1",
  "u2",
  "unicode",
  "values",
  "vector-effect",
  "viewbox",
  "visibility",
  "version",
  "vert-adv-y",
  "vert-origin-x",
  "vert-origin-y",
  "width",
  "word-spacing",
  "wrap",
  "writing-mode",
  "xchannelselector",
  "ychannelselector",
  "x",
  "x1",
  "x2",
  "xmlns",
  "y",
  "y1",
  "y2",
  "z",
  "zoomandpan"
]);
var mathMl = freeze([
  "accent",
  "accentunder",
  "align",
  "bevelled",
  "close",
  "columnalign",
  "columnlines",
  "columnspacing",
  "columnspan",
  "denomalign",
  "depth",
  "dir",
  "display",
  "displaystyle",
  "encoding",
  "fence",
  "frame",
  "height",
  "href",
  "id",
  "largeop",
  "length",
  "linethickness",
  "lquote",
  "lspace",
  "mathbackground",
  "mathcolor",
  "mathsize",
  "mathvariant",
  "maxsize",
  "minsize",
  "movablelimits",
  "notation",
  "numalign",
  "open",
  "rowalign",
  "rowlines",
  "rowspacing",
  "rowspan",
  "rspace",
  "rquote",
  "scriptlevel",
  "scriptminsize",
  "scriptsizemultiplier",
  "selection",
  "separator",
  "separators",
  "stretchy",
  "subscriptshift",
  "supscriptshift",
  "symmetric",
  "voffset",
  "width",
  "xmlns"
]);
var xml = freeze([
  "xlink:href",
  "xml:id",
  "xlink:title",
  "xml:space",
  "xmlns:xlink"
]);
var MUSTACHE_EXPR = seal(/{{[\w\W]*|^[\w\W]*}}/g);
var ERB_EXPR = seal(/<%[\w\W]*|^[\w\W]*%>/g);
var TMPLIT_EXPR = seal(/\${[\w\W]*/g);
var DATA_ATTR = seal(/^data-[\-\w.\u00B7-\uFFFF]+$/);
var ARIA_ATTR = seal(/^aria-[\-\w]+$/);
var IS_ALLOWED_URI = seal(/^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp|matrix):|[^a-z]|[a-z+.\-]+(?:[^a-z+.\-:]|$))/i);
var IS_SCRIPT_OR_DATA = seal(/^(?:\w+script|data):/i);
var ATTR_WHITESPACE = seal(/[\u0000-\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g);
var DOCTYPE_NAME = seal(/^html$/i);
var CUSTOM_ELEMENT = seal(/^[a-z][.\w]*(-[.\w]+)+$/i);
var ELEMENT_MARKUP_PROBE = seal(/<[/\w!]/g);
var COMMENT_MARKUP_PROBE = seal(/<[/\w]/g);
var FALLBACK_TAG_CLOSE = seal(/<\/no(script|embed|frames)/i);
var SELF_CLOSING_TAG = seal(/\/>/i);
var NODE_TYPE = {
  element: 1,
  attribute: 2,
  text: 3,
  cdataSection: 4,
  entityReference: 5,
  entityNode: 6,
  processingInstruction: 7,
  comment: 8,
  document: 9,
  documentType: 10,
  documentFragment: 11,
  notation: 12
};
var LITERAL_TEXT_ELEMENT_NAMES = [
  "style",
  "script",
  "xmp",
  "iframe",
  "noembed",
  "noframes",
  "plaintext",
  "noscript"
];
var LITERAL_TEXT_ELEMENTS = freeze(addToSet({}, LITERAL_TEXT_ELEMENT_NAMES));
var LITERAL_TEXT_CLOSE = (function() {
  const map = {};
  arrayForEach(LITERAL_TEXT_ELEMENT_NAMES, (name) => {
    map[name] = seal(new RegExp("</" + name + "(?=[\\t\\n\\f\\r />])", "i"));
  });
  return freeze(map);
})();
var getGlobal = function getGlobal2() {
  return typeof window === "undefined" ? null : window;
};
var _createTrustedTypesPolicy = function _createTrustedTypesPolicy2(trustedTypes, purifyHostElement) {
  if (typeof trustedTypes !== "object" || typeof trustedTypes.createPolicy !== "function") return null;
  let suffix = null;
  const ATTR_NAME = "data-tt-policy-suffix";
  if (purifyHostElement && purifyHostElement.hasAttribute(ATTR_NAME)) suffix = purifyHostElement.getAttribute(ATTR_NAME);
  const policyName = "dompurify" + (suffix ? "#" + suffix : "");
  try {
    return trustedTypes.createPolicy(policyName, {
      createHTML(html3) {
        return html3;
      },
      createScriptURL(scriptUrl) {
        return scriptUrl;
      }
    });
  } catch (_) {
    console.warn("TrustedTypes policy " + policyName + " could not be created.");
    return null;
  }
};
var _createHooksMap = function _createHooksMap2() {
  return {
    afterSanitizeAttributes: [],
    afterSanitizeElements: [],
    afterSanitizeShadowDOM: [],
    beforeSanitizeAttributes: [],
    beforeSanitizeElements: [],
    beforeSanitizeShadowDOM: [],
    uponSanitizeAttribute: [],
    uponSanitizeElement: [],
    uponSanitizeShadowNode: []
  };
};
var _resolveSetOption = function _resolveSetOption2(cfg, key, fallback, options2) {
  return objectHasOwnProperty(cfg, key) && arrayIsArray(cfg[key]) ? addToSet(options2.base ? clone(options2.base) : {}, cfg[key], options2.transform) : fallback;
};
var _resolveObjectOption = function _resolveObjectOption2(cfg, key, makeFallback) {
  const value = objectHasOwnProperty(cfg, key) ? cfg[key] : void 0;
  return value && typeof value === "object" ? clone(value) : makeFallback();
};
function createDOMPurify() {
  let window2 = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : getGlobal();
  const DOMPurify = (root) => createDOMPurify(root);
  DOMPurify.version = "3.4.16";
  DOMPurify.removed = [];
  if (!window2 || !window2.document || window2.document.nodeType !== NODE_TYPE.document || !window2.Element) {
    DOMPurify.isSupported = false;
    return DOMPurify;
  }
  let document2 = window2.document;
  const originalDocument = document2;
  const currentScript = originalDocument.currentScript;
  window2.DocumentFragment;
  const HTMLTemplateElement = window2.HTMLTemplateElement, Node = window2.Node, Element = window2.Element, NodeFilter = window2.NodeFilter;
  window2.NamedNodeMap === void 0 && (window2.NamedNodeMap || window2.MozNamedAttrMap);
  window2.HTMLFormElement;
  const DOMParser = window2.DOMParser, trustedTypes = window2.trustedTypes;
  const ElementPrototype = Element.prototype;
  const cloneNode = lookupGetter(ElementPrototype, "cloneNode");
  const remove = lookupGetter(ElementPrototype, "remove");
  const removeAttributeNode = lookupGetter(ElementPrototype, "removeAttributeNode");
  const getNextSibling = lookupGetter(ElementPrototype, "nextSibling");
  const getChildNodes = lookupGetter(ElementPrototype, "childNodes");
  const getParentNode = lookupGetter(ElementPrototype, "parentNode");
  const getShadowRoot = lookupGetter(ElementPrototype, "shadowRoot");
  const getAttributes = lookupGetter(ElementPrototype, "attributes");
  const getNodeType = Node && Node.prototype ? lookupGetter(Node.prototype, "nodeType") : null;
  const getNodeName = Node && Node.prototype ? lookupGetter(Node.prototype, "nodeName") : null;
  const getOwnerDocument = Node && Node.prototype ? lookupGetter(Node.prototype, "ownerDocument") : null;
  const _readNodeType = function _readNodeType2(node) {
    return getNodeType ? getNodeType(node) : node.nodeType;
  };
  const _readNodeName = function _readNodeName2(node) {
    return getNodeName ? getNodeName(node) : node.nodeName;
  };
  if (typeof HTMLTemplateElement === "function") {
    const template = document2.createElement("template");
    if (template.content && template.content.ownerDocument) document2 = template.content.ownerDocument;
  }
  let trustedTypesPolicy;
  let emptyHTML = "";
  let defaultTrustedTypesPolicy;
  let defaultTrustedTypesPolicyResolved = false;
  let IN_TRUSTED_TYPES_POLICY = 0;
  const _assertNotInTrustedTypesPolicy = function _assertNotInTrustedTypesPolicy2() {
    if (IN_TRUSTED_TYPES_POLICY > 0) throw typeErrorCreate('A configured TRUSTED_TYPES_POLICY callback (createHTML or createScriptURL) must not call DOMPurify.sanitize, as that causes infinite recursion. Do not pass a policy whose callbacks wrap DOMPurify as TRUSTED_TYPES_POLICY; see the "DOMPurify and Trusted Types" section of the README.');
  };
  const _createTrustedHTML = function _createTrustedHTML2(html3) {
    _assertNotInTrustedTypesPolicy();
    IN_TRUSTED_TYPES_POLICY++;
    try {
      return trustedTypesPolicy.createHTML(html3);
    } finally {
      IN_TRUSTED_TYPES_POLICY--;
    }
  };
  const _createTrustedScriptURL = function _createTrustedScriptURL2(scriptUrl) {
    _assertNotInTrustedTypesPolicy();
    IN_TRUSTED_TYPES_POLICY++;
    try {
      return trustedTypesPolicy.createScriptURL(scriptUrl);
    } finally {
      IN_TRUSTED_TYPES_POLICY--;
    }
  };
  const _getDefaultTrustedTypesPolicy = function _getDefaultTrustedTypesPolicy2() {
    if (!defaultTrustedTypesPolicyResolved) {
      defaultTrustedTypesPolicy = _createTrustedTypesPolicy(trustedTypes, currentScript);
      defaultTrustedTypesPolicyResolved = true;
    }
    return defaultTrustedTypesPolicy;
  };
  const _document = document2, implementation = _document.implementation, createNodeIterator = _document.createNodeIterator, createDocumentFragment = _document.createDocumentFragment, getElementsByTagName = _document.getElementsByTagName;
  const importNode = originalDocument.importNode;
  let hooks = _createHooksMap();
  DOMPurify.isSupported = typeof entries === "function" && typeof getParentNode === "function" && implementation && implementation.createHTMLDocument !== void 0;
  const MUSTACHE_EXPR$1 = MUSTACHE_EXPR, ERB_EXPR$1 = ERB_EXPR, TMPLIT_EXPR$1 = TMPLIT_EXPR, DATA_ATTR$1 = DATA_ATTR, ARIA_ATTR$1 = ARIA_ATTR, IS_SCRIPT_OR_DATA$1 = IS_SCRIPT_OR_DATA, ATTR_WHITESPACE$1 = ATTR_WHITESPACE, CUSTOM_ELEMENT$1 = CUSTOM_ELEMENT;
  let IS_ALLOWED_URI$1 = IS_ALLOWED_URI;
  let ALLOWED_TAGS = null;
  const DEFAULT_ALLOWED_TAGS = addToSet({}, [
    ...html$1,
    ...svg$1,
    ...svgFilters,
    ...mathMl$1,
    ...text
  ]);
  let ALLOWED_ATTR = null;
  const DEFAULT_ALLOWED_ATTR = addToSet({}, [
    ...html,
    ...svg,
    ...mathMl,
    ...xml
  ]);
  let CUSTOM_ELEMENT_HANDLING = Object.seal(create(null, {
    tagNameCheck: {
      writable: true,
      configurable: false,
      enumerable: true,
      value: null
    },
    attributeNameCheck: {
      writable: true,
      configurable: false,
      enumerable: true,
      value: null
    },
    allowCustomizedBuiltInElements: {
      writable: true,
      configurable: false,
      enumerable: true,
      value: false
    }
  }));
  let FORBID_TAGS = null;
  let FORBID_ATTR = null;
  const EXTRA_ELEMENT_HANDLING = Object.seal(create(null, {
    tagCheck: {
      writable: true,
      configurable: false,
      enumerable: true,
      value: null
    },
    attributeCheck: {
      writable: true,
      configurable: false,
      enumerable: true,
      value: null
    }
  }));
  let ALLOW_ARIA_ATTR = true;
  let ALLOW_DATA_ATTR = true;
  let ALLOW_UNKNOWN_PROTOCOLS = false;
  let ALLOW_SELF_CLOSE_IN_ATTR = true;
  let SAFE_FOR_TEMPLATES = false;
  let SAFE_FOR_XML = true;
  let WHOLE_DOCUMENT = false;
  let SET_CONFIG = false;
  let SET_CONFIG_ALLOWED_TAGS = null;
  let SET_CONFIG_ALLOWED_ATTR = null;
  let FORCE_BODY = false;
  let RETURN_DOM = false;
  let RETURN_DOM_FRAGMENT = false;
  let RETURN_TRUSTED_TYPE = false;
  let SANITIZE_DOM = true;
  let SANITIZE_NAMED_PROPS = false;
  const SANITIZE_NAMED_PROPS_PREFIX = "user-content-";
  let KEEP_CONTENT = true;
  let IN_PLACE = false;
  let USE_PROFILES = {};
  let FORBID_CONTENTS = null;
  const DEFAULT_FORBID_CONTENTS = addToSet({}, [
    "annotation-xml",
    "audio",
    "colgroup",
    "desc",
    "foreignobject",
    "head",
    "iframe",
    "math",
    "mi",
    "mn",
    "mo",
    "ms",
    "mtext",
    "noembed",
    "noframes",
    "noscript",
    "plaintext",
    "script",
    "selectedcontent",
    "style",
    "svg",
    "template",
    "thead",
    "title",
    "video",
    "xmp"
  ]);
  let DATA_URI_TAGS = null;
  const DEFAULT_DATA_URI_TAGS = addToSet({}, [
    "audio",
    "video",
    "img",
    "source",
    "image",
    "track"
  ]);
  let URI_SAFE_ATTRIBUTES = null;
  const DEFAULT_URI_SAFE_ATTRIBUTES = addToSet({}, [
    "alt",
    "class",
    "for",
    "id",
    "label",
    "name",
    "pattern",
    "placeholder",
    "role",
    "summary",
    "title",
    "value",
    "style",
    "xmlns"
  ]);
  const MATHML_NAMESPACE = "http://www.w3.org/1998/Math/MathML";
  const SVG_NAMESPACE = "http://www.w3.org/2000/svg";
  const HTML_NAMESPACE = "http://www.w3.org/1999/xhtml";
  let NAMESPACE = HTML_NAMESPACE;
  let IS_EMPTY_INPUT = false;
  let ALLOWED_NAMESPACES = null;
  const DEFAULT_ALLOWED_NAMESPACES = addToSet({}, [
    MATHML_NAMESPACE,
    SVG_NAMESPACE,
    HTML_NAMESPACE
  ], stringToString);
  const DEFAULT_MATHML_TEXT_INTEGRATION_POINTS = freeze([
    "mi",
    "mo",
    "mn",
    "ms",
    "mtext"
  ]);
  let MATHML_TEXT_INTEGRATION_POINTS = addToSet({}, DEFAULT_MATHML_TEXT_INTEGRATION_POINTS);
  const DEFAULT_HTML_INTEGRATION_POINTS = freeze(["annotation-xml"]);
  let HTML_INTEGRATION_POINTS = addToSet({}, DEFAULT_HTML_INTEGRATION_POINTS);
  const COMMON_SVG_AND_HTML_ELEMENTS = addToSet({}, [
    "title",
    "style",
    "font",
    "a",
    "script"
  ]);
  let PARSER_MEDIA_TYPE = null;
  const SUPPORTED_PARSER_MEDIA_TYPES = ["application/xhtml+xml", "text/html"];
  const DEFAULT_PARSER_MEDIA_TYPE = "text/html";
  let transformCaseFunc = null;
  let CONFIG = null;
  const formElement = document2.createElement("form");
  const isRegexOrFunction = function isRegexOrFunction2(testValue) {
    return testValue instanceof RegExp || testValue instanceof Function;
  };
  const _parseConfig = function _parseConfig2() {
    let cfg = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
    if (CONFIG && CONFIG === cfg) return;
    if (!cfg || typeof cfg !== "object") cfg = {};
    cfg = clone(cfg);
    PARSER_MEDIA_TYPE = SUPPORTED_PARSER_MEDIA_TYPES.indexOf(cfg.PARSER_MEDIA_TYPE) === -1 ? DEFAULT_PARSER_MEDIA_TYPE : cfg.PARSER_MEDIA_TYPE;
    transformCaseFunc = PARSER_MEDIA_TYPE === "application/xhtml+xml" ? stringToString : stringToLowerCase;
    ALLOWED_TAGS = _resolveSetOption(cfg, "ALLOWED_TAGS", DEFAULT_ALLOWED_TAGS, { transform: transformCaseFunc });
    ALLOWED_ATTR = _resolveSetOption(cfg, "ALLOWED_ATTR", DEFAULT_ALLOWED_ATTR, { transform: transformCaseFunc });
    ALLOWED_NAMESPACES = _resolveSetOption(cfg, "ALLOWED_NAMESPACES", DEFAULT_ALLOWED_NAMESPACES, { transform: stringToString });
    URI_SAFE_ATTRIBUTES = _resolveSetOption(cfg, "ADD_URI_SAFE_ATTR", DEFAULT_URI_SAFE_ATTRIBUTES, {
      transform: transformCaseFunc,
      base: DEFAULT_URI_SAFE_ATTRIBUTES
    });
    DATA_URI_TAGS = _resolveSetOption(cfg, "ADD_DATA_URI_TAGS", DEFAULT_DATA_URI_TAGS, {
      transform: transformCaseFunc,
      base: DEFAULT_DATA_URI_TAGS
    });
    FORBID_CONTENTS = _resolveSetOption(cfg, "FORBID_CONTENTS", DEFAULT_FORBID_CONTENTS, { transform: transformCaseFunc });
    FORBID_TAGS = _resolveSetOption(cfg, "FORBID_TAGS", clone({}), { transform: transformCaseFunc });
    FORBID_ATTR = _resolveSetOption(cfg, "FORBID_ATTR", clone({}), { transform: transformCaseFunc });
    USE_PROFILES = objectHasOwnProperty(cfg, "USE_PROFILES") ? cfg.USE_PROFILES && typeof cfg.USE_PROFILES === "object" ? clone(cfg.USE_PROFILES) : cfg.USE_PROFILES : false;
    ALLOW_ARIA_ATTR = cfg.ALLOW_ARIA_ATTR !== false;
    ALLOW_DATA_ATTR = cfg.ALLOW_DATA_ATTR !== false;
    ALLOW_UNKNOWN_PROTOCOLS = cfg.ALLOW_UNKNOWN_PROTOCOLS || false;
    ALLOW_SELF_CLOSE_IN_ATTR = cfg.ALLOW_SELF_CLOSE_IN_ATTR !== false;
    SAFE_FOR_TEMPLATES = cfg.SAFE_FOR_TEMPLATES || false;
    SAFE_FOR_XML = cfg.SAFE_FOR_XML !== false;
    WHOLE_DOCUMENT = cfg.WHOLE_DOCUMENT || false;
    RETURN_DOM = cfg.RETURN_DOM || false;
    RETURN_DOM_FRAGMENT = cfg.RETURN_DOM_FRAGMENT || false;
    RETURN_TRUSTED_TYPE = cfg.RETURN_TRUSTED_TYPE || false;
    FORCE_BODY = cfg.FORCE_BODY || false;
    SANITIZE_DOM = cfg.SANITIZE_DOM !== false;
    SANITIZE_NAMED_PROPS = cfg.SANITIZE_NAMED_PROPS || false;
    KEEP_CONTENT = cfg.KEEP_CONTENT !== false;
    IN_PLACE = cfg.IN_PLACE || false;
    IS_ALLOWED_URI$1 = isRegex(cfg.ALLOWED_URI_REGEXP) ? cfg.ALLOWED_URI_REGEXP : IS_ALLOWED_URI;
    NAMESPACE = typeof cfg.NAMESPACE === "string" ? cfg.NAMESPACE : HTML_NAMESPACE;
    MATHML_TEXT_INTEGRATION_POINTS = _resolveObjectOption(cfg, "MATHML_TEXT_INTEGRATION_POINTS", () => addToSet({}, DEFAULT_MATHML_TEXT_INTEGRATION_POINTS));
    HTML_INTEGRATION_POINTS = _resolveObjectOption(cfg, "HTML_INTEGRATION_POINTS", () => addToSet({}, DEFAULT_HTML_INTEGRATION_POINTS));
    const customElementHandling = _resolveObjectOption(cfg, "CUSTOM_ELEMENT_HANDLING", () => create(null));
    CUSTOM_ELEMENT_HANDLING = create(null);
    if (objectHasOwnProperty(customElementHandling, "tagNameCheck") && isRegexOrFunction(customElementHandling.tagNameCheck)) CUSTOM_ELEMENT_HANDLING.tagNameCheck = customElementHandling.tagNameCheck;
    if (objectHasOwnProperty(customElementHandling, "attributeNameCheck") && isRegexOrFunction(customElementHandling.attributeNameCheck)) CUSTOM_ELEMENT_HANDLING.attributeNameCheck = customElementHandling.attributeNameCheck;
    if (objectHasOwnProperty(customElementHandling, "allowCustomizedBuiltInElements") && typeof customElementHandling.allowCustomizedBuiltInElements === "boolean") CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements = customElementHandling.allowCustomizedBuiltInElements;
    seal(CUSTOM_ELEMENT_HANDLING);
    if (SAFE_FOR_TEMPLATES) ALLOW_DATA_ATTR = false;
    if (RETURN_DOM_FRAGMENT) RETURN_DOM = true;
    if (USE_PROFILES) {
      ALLOWED_TAGS = addToSet({}, text);
      ALLOWED_ATTR = create(null);
      if (USE_PROFILES.html === true) {
        addToSet(ALLOWED_TAGS, html$1);
        addToSet(ALLOWED_ATTR, html);
      }
      if (USE_PROFILES.svg === true) {
        addToSet(ALLOWED_TAGS, svg$1);
        addToSet(ALLOWED_ATTR, svg);
        addToSet(ALLOWED_ATTR, xml);
      }
      if (USE_PROFILES.svgFilters === true) {
        addToSet(ALLOWED_TAGS, svgFilters);
        addToSet(ALLOWED_ATTR, svg);
        addToSet(ALLOWED_ATTR, xml);
      }
      if (USE_PROFILES.mathMl === true) {
        addToSet(ALLOWED_TAGS, mathMl$1);
        addToSet(ALLOWED_ATTR, mathMl);
        addToSet(ALLOWED_ATTR, xml);
      }
    }
    EXTRA_ELEMENT_HANDLING.tagCheck = null;
    EXTRA_ELEMENT_HANDLING.attributeCheck = null;
    if (objectHasOwnProperty(cfg, "ADD_TAGS")) {
      if (typeof cfg.ADD_TAGS === "function") EXTRA_ELEMENT_HANDLING.tagCheck = cfg.ADD_TAGS;
      else if (arrayIsArray(cfg.ADD_TAGS)) {
        if (ALLOWED_TAGS === DEFAULT_ALLOWED_TAGS) ALLOWED_TAGS = clone(ALLOWED_TAGS);
        addToSet(ALLOWED_TAGS, cfg.ADD_TAGS, transformCaseFunc);
      }
    }
    if (objectHasOwnProperty(cfg, "ADD_ATTR")) {
      if (typeof cfg.ADD_ATTR === "function") EXTRA_ELEMENT_HANDLING.attributeCheck = cfg.ADD_ATTR;
      else if (arrayIsArray(cfg.ADD_ATTR)) {
        if (ALLOWED_ATTR === DEFAULT_ALLOWED_ATTR) ALLOWED_ATTR = clone(ALLOWED_ATTR);
        addToSet(ALLOWED_ATTR, cfg.ADD_ATTR, transformCaseFunc);
      }
    }
    if (objectHasOwnProperty(cfg, "ADD_FORBID_CONTENTS") && arrayIsArray(cfg.ADD_FORBID_CONTENTS)) {
      if (FORBID_CONTENTS === DEFAULT_FORBID_CONTENTS) FORBID_CONTENTS = clone(FORBID_CONTENTS);
      addToSet(FORBID_CONTENTS, cfg.ADD_FORBID_CONTENTS, transformCaseFunc);
    }
    if (KEEP_CONTENT) ALLOWED_TAGS["#text"] = true;
    if (WHOLE_DOCUMENT) addToSet(ALLOWED_TAGS, [
      "html",
      "head",
      "body"
    ]);
    if (ALLOWED_TAGS.table) {
      addToSet(ALLOWED_TAGS, ["tbody"]);
      delete FORBID_TAGS.tbody;
    }
    if (cfg.TRUSTED_TYPES_POLICY) {
      if (typeof cfg.TRUSTED_TYPES_POLICY.createHTML !== "function") throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createHTML" hook.');
      if (typeof cfg.TRUSTED_TYPES_POLICY.createScriptURL !== "function") throw typeErrorCreate('TRUSTED_TYPES_POLICY configuration option must provide a "createScriptURL" hook.');
      const previousTrustedTypesPolicy = trustedTypesPolicy;
      trustedTypesPolicy = cfg.TRUSTED_TYPES_POLICY;
      try {
        emptyHTML = _createTrustedHTML("");
      } catch (error) {
        trustedTypesPolicy = previousTrustedTypesPolicy;
        throw error;
      }
    } else if (cfg.TRUSTED_TYPES_POLICY === null) {
      trustedTypesPolicy = void 0;
      emptyHTML = "";
    } else {
      if (trustedTypesPolicy === void 0) trustedTypesPolicy = _getDefaultTrustedTypesPolicy();
      if (trustedTypesPolicy && typeof emptyHTML === "string") emptyHTML = _createTrustedHTML("");
    }
    if (freeze) freeze(cfg);
    CONFIG = cfg;
  };
  const ALL_SVG_TAGS = addToSet({}, [
    ...svg$1,
    ...svgFilters,
    ...svgDisallowed
  ]);
  const ALL_MATHML_TAGS = addToSet({}, [...mathMl$1, ...mathMlDisallowed]);
  const _checkSvgNamespace = function _checkSvgNamespace2(tagName, parent, parentTagName) {
    if (parent.namespaceURI === HTML_NAMESPACE) return tagName === "svg";
    if (parent.namespaceURI === MATHML_NAMESPACE) return tagName === "svg" && (parentTagName === "annotation-xml" || MATHML_TEXT_INTEGRATION_POINTS[parentTagName]);
    return Boolean(ALL_SVG_TAGS[tagName]);
  };
  const _checkMathMlNamespace = function _checkMathMlNamespace2(tagName, parent, parentTagName) {
    if (parent.namespaceURI === HTML_NAMESPACE) return tagName === "math";
    if (parent.namespaceURI === SVG_NAMESPACE) return tagName === "math" && HTML_INTEGRATION_POINTS[parentTagName];
    return Boolean(ALL_MATHML_TAGS[tagName]);
  };
  const _checkHtmlNamespace = function _checkHtmlNamespace2(tagName, parent, parentTagName) {
    if (parent.namespaceURI === SVG_NAMESPACE && !HTML_INTEGRATION_POINTS[parentTagName]) return false;
    if (parent.namespaceURI === MATHML_NAMESPACE && !MATHML_TEXT_INTEGRATION_POINTS[parentTagName]) return false;
    return !ALL_MATHML_TAGS[tagName] && (COMMON_SVG_AND_HTML_ELEMENTS[tagName] || !ALL_SVG_TAGS[tagName]);
  };
  const _checkValidNamespace = function _checkValidNamespace2(element) {
    let parent = getParentNode(element);
    if (!parent || !parent.tagName) parent = {
      namespaceURI: NAMESPACE,
      tagName: "template"
    };
    const tagName = stringToLowerCase(element.tagName);
    const parentTagName = stringToLowerCase(parent.tagName);
    if (!ALLOWED_NAMESPACES[element.namespaceURI]) return false;
    if (element.namespaceURI === SVG_NAMESPACE) return _checkSvgNamespace(tagName, parent, parentTagName);
    if (element.namespaceURI === MATHML_NAMESPACE) return _checkMathMlNamespace(tagName, parent, parentTagName);
    if (element.namespaceURI === HTML_NAMESPACE) return _checkHtmlNamespace(tagName, parent, parentTagName);
    if (PARSER_MEDIA_TYPE === "application/xhtml+xml" && ALLOWED_NAMESPACES[element.namespaceURI]) return true;
    return false;
  };
  const _forceRemove = function _forceRemove2(node) {
    arrayPush(DOMPurify.removed, { element: node });
    try {
      getParentNode(node).removeChild(node);
    } catch (_) {
      remove(node);
      if (!getParentNode(node)) throw typeErrorCreate("a node selected for removal could not be detached from its tree and cannot be safely returned; refusing to sanitize in place");
    }
  };
  const _stripAttributeNode = function _stripAttributeNode2(element, attribute, name) {
    try {
      removeAttributeNode(element, attribute);
    } catch (_) {
      try {
        element.removeAttribute(name);
      } catch (_2) {
      }
    }
  };
  const _neutralizeRoot = function _neutralizeRoot2(root) {
    _neutralizeSubtree(root);
    const childNodes = getChildNodes(root);
    if (childNodes) {
      const snapshot = [];
      arrayForEach(childNodes, (child) => {
        arrayPush(snapshot, child);
      });
      arrayForEach(snapshot, (child) => {
        try {
          remove(child);
        } catch (_) {
        }
      });
    }
    const attributes = getAttributes(root);
    if (attributes) for (let i = attributes.length - 1; i >= 0; --i) {
      const attribute = attributes[i];
      const name = attribute && attribute.name;
      if (typeof name === "string") _stripAttributeNode(root, attribute, name);
    }
  };
  const _removeAttribute = function _removeAttribute2(name, element, attr) {
    if (!attr) try {
      attr = element.getAttributeNode(name);
    } catch (_) {
      attr = null;
    }
    arrayPush(DOMPurify.removed, {
      attribute: attr || null,
      from: element
    });
    try {
      if (attr) removeAttributeNode(element, attr);
      else element.removeAttribute(name);
    } catch (_) {
      try {
        element.removeAttribute(name);
      } catch (_2) {
      }
    }
    if (name === "is") {
      if (RETURN_DOM || RETURN_DOM_FRAGMENT) try {
        _forceRemove(element);
      } catch (_) {
      }
      else try {
        element.setAttribute(name, "");
      } catch (_) {
      }
    }
  };
  const _stripDisallowedAttributes = function _stripDisallowedAttributes2(element) {
    const attributes = getAttributes(element);
    if (!attributes) return;
    for (let i = attributes.length - 1; i >= 0; --i) {
      const attribute = attributes[i];
      const name = attribute && attribute.name;
      if (typeof name !== "string" || ALLOWED_ATTR[transformCaseFunc(name)]) continue;
      _stripAttributeNode(element, attribute, name);
    }
  };
  const _neutralizeSubtree = function _neutralizeSubtree2(root) {
    const stack = [root];
    while (stack.length > 0) {
      const node = stack.pop();
      if (_readNodeType(node) === NODE_TYPE.element) _stripDisallowedAttributes(node);
      const childNodes = getChildNodes(node);
      if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push(childNodes[i]);
    }
  };
  const _isPatchLinkageAttribute = function _isPatchLinkageAttribute2(lcName, lcTag) {
    if (!SAFE_FOR_XML) return false;
    if (lcName === "patchsrc") return true;
    return lcName === "for" && lcTag !== "label" && lcTag !== "output";
  };
  const _neutralizePatchLinkage = function _neutralizePatchLinkage2(root) {
    if (!SAFE_FOR_XML) return;
    const stack = [root];
    while (stack.length > 0) {
      const node = stack.pop();
      const nodeType = _readNodeType(node);
      if (nodeType === NODE_TYPE.processingInstruction || nodeType === NODE_TYPE.comment && regExpTest(COMMENT_MARKUP_PROBE, node.data)) {
        try {
          remove(node);
        } catch (_) {
        }
        continue;
      }
      if (nodeType === NODE_TYPE.element) {
        const element = node;
        const lcTag = transformCaseFunc(_readNodeName(node));
        try {
          if (element.hasAttribute && element.hasAttribute("patchsrc")) element.removeAttribute("patchsrc");
          if (element.hasAttribute && element.hasAttribute("for") && _isPatchLinkageAttribute("for", lcTag)) element.removeAttribute("for");
        } catch (_) {
        }
      }
      const childNodes = getChildNodes(node);
      if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push(childNodes[i]);
    }
  };
  const _initDocument = function _initDocument2(dirty) {
    let doc = null;
    let leadingWhitespace = null;
    if (FORCE_BODY) dirty = "<remove></remove>" + dirty;
    else {
      const matches = stringMatch(dirty, /^[\r\n\t ]+/);
      leadingWhitespace = matches && matches[0];
    }
    if (PARSER_MEDIA_TYPE === "application/xhtml+xml" && NAMESPACE === HTML_NAMESPACE) dirty = '<html xmlns="http://www.w3.org/1999/xhtml"><head></head><body>' + dirty + "</body></html>";
    const dirtyPayload = trustedTypesPolicy ? _createTrustedHTML(dirty) : dirty;
    if (NAMESPACE === HTML_NAMESPACE) try {
      doc = new DOMParser().parseFromString(dirtyPayload, PARSER_MEDIA_TYPE);
    } catch (_) {
    }
    if (!doc || !doc.documentElement) {
      doc = implementation.createDocument(NAMESPACE, "template", null);
      try {
        doc.documentElement.innerHTML = IS_EMPTY_INPUT ? emptyHTML : dirtyPayload;
      } catch (_) {
      }
    }
    const body = doc.body || doc.documentElement;
    if (dirty && leadingWhitespace) body.insertBefore(document2.createTextNode(leadingWhitespace), body.childNodes[0] || null);
    if (NAMESPACE === HTML_NAMESPACE) return getElementsByTagName.call(doc, WHOLE_DOCUMENT ? "html" : "body")[0];
    return WHOLE_DOCUMENT ? doc.documentElement : body;
  };
  const _createNodeIterator = function _createNodeIterator2(root) {
    const doc = getOwnerDocument ? getOwnerDocument(root) : root.ownerDocument;
    return createNodeIterator.call(doc || root, root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_TEXT | NodeFilter.SHOW_PROCESSING_INSTRUCTION | NodeFilter.SHOW_CDATA_SECTION, null);
  };
  const _stripTemplateExpressions = function _stripTemplateExpressions2(value) {
    value = stringReplace(value, MUSTACHE_EXPR$1, " ");
    value = stringReplace(value, ERB_EXPR$1, " ");
    value = stringReplace(value, TMPLIT_EXPR$1, " ");
    return value;
  };
  const _scrubTemplateExpressions2 = function _scrubTemplateExpressions(node) {
    var _node$querySelectorAl;
    node.normalize();
    const doc = getOwnerDocument ? getOwnerDocument(node) : node.ownerDocument;
    const walker = createNodeIterator.call(doc || node, node, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_COMMENT | NodeFilter.SHOW_CDATA_SECTION | NodeFilter.SHOW_PROCESSING_INSTRUCTION, null);
    let currentNode = walker.nextNode();
    while (currentNode) {
      currentNode.data = _stripTemplateExpressions(currentNode.data);
      currentNode = walker.nextNode();
    }
    const templates = (_node$querySelectorAl = node.querySelectorAll) === null || _node$querySelectorAl === void 0 ? void 0 : _node$querySelectorAl.call(node, "template");
    if (templates) arrayForEach(templates, (tmpl) => {
      if (_isDocumentFragment(tmpl.content)) _scrubTemplateExpressions2(tmpl.content);
    });
  };
  const _isClobbered = function _isClobbered2(element) {
    const realTagName = getNodeName ? getNodeName(element) : null;
    if (typeof realTagName !== "string") return false;
    if (transformCaseFunc(realTagName) !== "form") return false;
    return typeof element.nodeName !== "string" || typeof element.textContent !== "string" || typeof element.removeChild !== "function" || element.attributes !== getAttributes(element) || typeof element.removeAttribute !== "function" || typeof element.removeAttributeNode !== "function" || typeof element.getAttributeNode !== "function" || typeof element.setAttribute !== "function" || typeof element.namespaceURI !== "string" || typeof element.insertBefore !== "function" || typeof element.hasChildNodes !== "function" || element.nodeType !== getNodeType(element) || element.childNodes !== getChildNodes(element);
  };
  const _isDocumentFragment = function _isDocumentFragment2(value) {
    if (!getNodeType || typeof value !== "object" || value === null) return false;
    try {
      return getNodeType(value) === NODE_TYPE.documentFragment;
    } catch (_) {
      return false;
    }
  };
  const _isNode = function _isNode2(value) {
    if (!getNodeType || typeof value !== "object" || value === null) return false;
    try {
      return typeof getNodeType(value) === "number";
    } catch (_) {
      return false;
    }
  };
  function _executeHooks(hooks2, currentNode, data) {
    if (hooks2.length === 0) return;
    arrayForEach(hooks2, (hook) => {
      hook.call(DOMPurify, currentNode, data, CONFIG);
    });
  }
  const _isUnsafeNode = function _isUnsafeNode2(currentNode, tagName) {
    if (SAFE_FOR_XML && currentNode.hasChildNodes() && !_isNode(currentNode.firstElementChild) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.textContent) && regExpTest(ELEMENT_MARKUP_PROBE, currentNode.innerHTML)) return true;
    if (SAFE_FOR_XML && currentNode.namespaceURI === HTML_NAMESPACE && LITERAL_TEXT_ELEMENTS[tagName] && (_isNode(currentNode.firstElementChild) || typeof currentNode.textContent === "string" && regExpTest(LITERAL_TEXT_CLOSE[tagName], currentNode.textContent))) return true;
    if (currentNode.nodeType === NODE_TYPE.processingInstruction) return true;
    if (SAFE_FOR_XML && currentNode.nodeType === NODE_TYPE.comment && regExpTest(COMMENT_MARKUP_PROBE, currentNode.data)) return true;
    return false;
  };
  const _matchesNameCheck = function _matchesNameCheck2(check, name) {
    if (check instanceof RegExp) return regExpTest(check, name);
    if (check instanceof Function) {
      for (var _len = arguments.length, args = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) args[_key - 2] = arguments[_key];
      return Boolean(check(name, ...args));
    }
    return false;
  };
  const _sanitizeDisallowedNode = function _sanitizeDisallowedNode2(currentNode, tagName, root) {
    if (!FORBID_TAGS[tagName] && _isBasicCustomElement(tagName) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, tagName)) return false;
    if (KEEP_CONTENT && !FORBID_CONTENTS[tagName]) {
      const parentNode = getParentNode(currentNode);
      const childNodes = getChildNodes(currentNode);
      if (childNodes && parentNode) {
        const childCount = childNodes.length;
        for (let i = childCount - 1; i >= 0; --i) {
          const hoisted = currentNode === root ? cloneNode(childNodes[i], true) : childNodes[i];
          parentNode.insertBefore(hoisted, getNextSibling(currentNode));
        }
      }
    }
    _forceRemove(currentNode);
    return true;
  };
  const _forkSharedAllowlist = function _forkSharedAllowlist2(hookList, set, defaultSet, setConfigSet) {
    if (hookList.length === 0) return set;
    return set === defaultSet || set === setConfigSet ? clone(set) : set;
  };
  const _handleHookDetachedNode = function _handleHookDetachedNode2(currentNode, root) {
    if (currentNode === root || getParentNode(currentNode) !== null) return false;
    if (IN_PLACE) _neutralizeSubtree(currentNode);
    return true;
  };
  const _sanitizeElements = function _sanitizeElements2(currentNode, root) {
    _executeHooks(hooks.beforeSanitizeElements, currentNode, null);
    if (_handleHookDetachedNode(currentNode, root)) return true;
    if (_isClobbered(currentNode)) {
      _forceRemove(currentNode);
      return true;
    }
    const tagName = transformCaseFunc(_readNodeName(currentNode));
    ALLOWED_TAGS = _forkSharedAllowlist(hooks.uponSanitizeElement, ALLOWED_TAGS, DEFAULT_ALLOWED_TAGS, SET_CONFIG_ALLOWED_TAGS);
    _executeHooks(hooks.uponSanitizeElement, currentNode, {
      tagName,
      allowedTags: ALLOWED_TAGS
    });
    if (_handleHookDetachedNode(currentNode, root)) return true;
    if (_isUnsafeNode(currentNode, tagName)) {
      _forceRemove(currentNode);
      return true;
    }
    if (FORBID_TAGS[tagName] || !(EXTRA_ELEMENT_HANDLING.tagCheck instanceof Function && EXTRA_ELEMENT_HANDLING.tagCheck(tagName)) && !ALLOWED_TAGS[tagName]) {
      const removed = _sanitizeDisallowedNode(currentNode, tagName, root);
      if (removed === false) {
        _executeHooks(hooks.afterSanitizeElements, currentNode, null);
        if (_handleHookDetachedNode(currentNode, root)) return true;
      }
      return removed;
    }
    if (_readNodeType(currentNode) === NODE_TYPE.element && !_checkValidNamespace(currentNode)) {
      _forceRemove(currentNode);
      return true;
    }
    if ((tagName === "noscript" || tagName === "noembed" || tagName === "noframes") && regExpTest(FALLBACK_TAG_CLOSE, currentNode.innerHTML)) {
      _forceRemove(currentNode);
      return true;
    }
    if (SAFE_FOR_TEMPLATES && currentNode.nodeType === NODE_TYPE.text) {
      const content = _stripTemplateExpressions(currentNode.textContent);
      if (currentNode.textContent !== content) {
        arrayPush(DOMPurify.removed, { element: currentNode.cloneNode() });
        currentNode.textContent = content;
      }
    }
    _executeHooks(hooks.afterSanitizeElements, currentNode, null);
    return _handleHookDetachedNode(currentNode, root);
  };
  const _isValidAttribute = function _isValidAttribute2(lcTag, lcName, value) {
    if (FORBID_ATTR[lcName]) return false;
    if (_isPatchLinkageAttribute(lcName, lcTag)) return false;
    if (SANITIZE_DOM && (lcName === "id" || lcName === "name") && (value in document2 || value in formElement)) return false;
    const nameIsPermitted = ALLOWED_ATTR[lcName] || EXTRA_ELEMENT_HANDLING.attributeCheck instanceof Function && EXTRA_ELEMENT_HANDLING.attributeCheck(lcName, lcTag);
    if (ALLOW_DATA_ATTR && regExpTest(DATA_ATTR$1, lcName)) return true;
    if (ALLOW_ARIA_ATTR && regExpTest(ARIA_ATTR$1, lcName)) return true;
    if (!nameIsPermitted) return _isBasicCustomElement(lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, lcTag) && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.attributeNameCheck, lcName, lcTag) || lcName === "is" && CUSTOM_ELEMENT_HANDLING.allowCustomizedBuiltInElements && _matchesNameCheck(CUSTOM_ELEMENT_HANDLING.tagNameCheck, value);
    if (URI_SAFE_ATTRIBUTES[lcName]) return true;
    if (regExpTest(IS_ALLOWED_URI$1, stringReplace(value, ATTR_WHITESPACE$1, ""))) return true;
    if ((lcName === "src" || lcName === "xlink:href" || lcName === "href") && lcTag !== "script" && stringIndexOf(value, "data:") === 0 && DATA_URI_TAGS[lcTag]) return true;
    if (ALLOW_UNKNOWN_PROTOCOLS && !regExpTest(IS_SCRIPT_OR_DATA$1, stringReplace(value, ATTR_WHITESPACE$1, ""))) return true;
    return !value;
  };
  const RESERVED_CUSTOM_ELEMENT_NAMES = addToSet({}, [
    "annotation-xml",
    "color-profile",
    "font-face",
    "font-face-format",
    "font-face-name",
    "font-face-src",
    "font-face-uri",
    "missing-glyph"
  ]);
  const _isBasicCustomElement = function _isBasicCustomElement2(tagName) {
    return !RESERVED_CUSTOM_ELEMENT_NAMES[stringToLowerCase(tagName)] && regExpTest(CUSTOM_ELEMENT$1, tagName);
  };
  const _applyTrustedTypesToAttribute = function _applyTrustedTypesToAttribute2(lcTag, lcName, namespaceURI, value) {
    if (trustedTypesPolicy && typeof trustedTypes === "object" && typeof trustedTypes.getAttributeType === "function" && !namespaceURI) switch (trustedTypes.getAttributeType(lcTag, lcName)) {
      case "TrustedHTML":
        return _createTrustedHTML(value);
      case "TrustedScriptURL":
        return _createTrustedScriptURL(value);
    }
    return value;
  };
  const _setAttributeValue = function _setAttributeValue2(currentNode, name, namespaceURI, value) {
    try {
      if (namespaceURI) currentNode.setAttributeNS(namespaceURI, name, value);
      else currentNode.setAttribute(name, value);
      if (_isClobbered(currentNode)) {
        _forceRemove(currentNode);
        return false;
      }
      return true;
    } catch (_) {
      _removeAttribute(name, currentNode);
      return false;
    }
  };
  const _sanitizeAttributes = function _sanitizeAttributes2(currentNode, root) {
    _executeHooks(hooks.beforeSanitizeAttributes, currentNode, null);
    if (_handleHookDetachedNode(currentNode, root)) return;
    const attributes = currentNode.attributes;
    if (!attributes || _isClobbered(currentNode)) return;
    ALLOWED_ATTR = _forkSharedAllowlist(hooks.uponSanitizeAttribute, ALLOWED_ATTR, DEFAULT_ALLOWED_ATTR, SET_CONFIG_ALLOWED_ATTR);
    const hookEvent = {
      attrName: "",
      attrValue: "",
      keepAttr: true,
      allowedAttributes: ALLOWED_ATTR,
      forceKeepAttr: void 0
    };
    let l = attributes.length;
    const lcTag = transformCaseFunc(currentNode.nodeName);
    while (l--) {
      const attr = attributes[l];
      const name = attr.name, namespaceURI = attr.namespaceURI, attrValue = attr.value;
      const lcName = transformCaseFunc(name);
      const initValue = attrValue;
      let value = name === "value" ? initValue : stringTrim(initValue);
      let recreatedNamedProp = false;
      hookEvent.attrName = lcName;
      hookEvent.attrValue = value;
      hookEvent.keepAttr = true;
      hookEvent.forceKeepAttr = void 0;
      _executeHooks(hooks.uponSanitizeAttribute, currentNode, hookEvent);
      value = hookEvent.attrValue;
      if (SANITIZE_NAMED_PROPS && (lcName === "id" || lcName === "name") && stringIndexOf(value, SANITIZE_NAMED_PROPS_PREFIX) !== 0) {
        _removeAttribute(name, currentNode, attr);
        value = SANITIZE_NAMED_PROPS_PREFIX + value;
        recreatedNamedProp = true;
      }
      if (SAFE_FOR_XML && regExpTest(/((--!?|])>)|<\/(style|script|title|xmp|textarea|noscript|iframe|noembed|noframes)/i, value)) {
        _removeAttribute(name, currentNode, attr);
        continue;
      }
      if (lcName === "attributename" && stringMatch(value, "href")) {
        _removeAttribute(name, currentNode, attr);
        continue;
      }
      if (hookEvent.forceKeepAttr) continue;
      if (!hookEvent.keepAttr) {
        _removeAttribute(name, currentNode, attr);
        continue;
      }
      if (!ALLOW_SELF_CLOSE_IN_ATTR && regExpTest(SELF_CLOSING_TAG, value)) {
        _removeAttribute(name, currentNode, attr);
        continue;
      }
      if (SAFE_FOR_TEMPLATES) value = _stripTemplateExpressions(value);
      if (!_isValidAttribute(lcTag, lcName, value)) {
        _removeAttribute(name, currentNode, attr);
        continue;
      }
      value = _applyTrustedTypesToAttribute(lcTag, lcName, namespaceURI, value);
      if (value !== initValue) {
        if (_setAttributeValue(currentNode, name, namespaceURI, value) && recreatedNamedProp) arrayPop(DOMPurify.removed);
      }
    }
    _executeHooks(hooks.afterSanitizeAttributes, currentNode, null);
    _handleHookDetachedNode(currentNode, root);
  };
  const _sanitizeShadowDOM2 = function _sanitizeShadowDOM(fragment) {
    let shadowNode = null;
    const shadowIterator = _createNodeIterator(fragment);
    _executeHooks(hooks.beforeSanitizeShadowDOM, fragment, null);
    while (shadowNode = shadowIterator.nextNode()) {
      _executeHooks(hooks.uponSanitizeShadowNode, shadowNode, null);
      _sanitizeElements(shadowNode, fragment);
      _sanitizeAttributes(shadowNode, fragment);
      if (_isDocumentFragment(shadowNode.content)) _sanitizeShadowDOM2(shadowNode.content);
      if (_readNodeType(shadowNode) === NODE_TYPE.element) {
        const innerSr = getShadowRoot(shadowNode);
        if (_isDocumentFragment(innerSr)) {
          _sanitizeAttachedShadowRoots(innerSr);
          _sanitizeShadowDOM2(innerSr);
        }
      }
    }
    _executeHooks(hooks.afterSanitizeShadowDOM, fragment, null);
  };
  const _sanitizeAttachedShadowRoots = function _sanitizeAttachedShadowRoots2(root) {
    const stack = [{
      node: root,
      shadow: null
    }];
    while (stack.length > 0) {
      const item = stack.pop();
      if (item.shadow) {
        _sanitizeShadowDOM2(item.shadow);
        continue;
      }
      const node = item.node;
      const isElement = _readNodeType(node) === NODE_TYPE.element;
      const childNodes = getChildNodes(node);
      if (childNodes) for (let i = childNodes.length - 1; i >= 0; --i) stack.push({
        node: childNodes[i],
        shadow: null
      });
      if (isElement) {
        const rootName = getNodeName ? getNodeName(node) : null;
        if (typeof rootName === "string" && transformCaseFunc(rootName) === "template") {
          const content = node.content;
          if (_isDocumentFragment(content)) stack.push({
            node: content,
            shadow: null
          });
        }
      }
      if (isElement) {
        const sr = getShadowRoot(node);
        if (_isDocumentFragment(sr)) stack.push({
          node: null,
          shadow: sr
        }, {
          node: sr,
          shadow: null
        });
      }
    }
  };
  DOMPurify.sanitize = function(dirty) {
    let cfg = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
    let body = null;
    let importedNode = null;
    let currentNode = null;
    let returnNode = null;
    IS_EMPTY_INPUT = !dirty;
    if (IS_EMPTY_INPUT) dirty = "<!-->";
    if (typeof dirty !== "string" && !_isNode(dirty)) {
      dirty = stringifyValue(dirty);
      if (typeof dirty !== "string") throw typeErrorCreate("dirty is not a string, aborting");
    }
    if (!DOMPurify.isSupported) return dirty;
    if (SET_CONFIG) {
      ALLOWED_TAGS = SET_CONFIG_ALLOWED_TAGS;
      ALLOWED_ATTR = SET_CONFIG_ALLOWED_ATTR;
    } else _parseConfig(cfg);
    if (hooks.uponSanitizeElement.length > 0 || hooks.uponSanitizeAttribute.length > 0) ALLOWED_TAGS = clone(ALLOWED_TAGS);
    if (hooks.uponSanitizeAttribute.length > 0) ALLOWED_ATTR = clone(ALLOWED_ATTR);
    DOMPurify.removed = [];
    const inPlace = IN_PLACE && typeof dirty !== "string" && _isNode(dirty);
    if (inPlace) {
      _neutralizePatchLinkage(dirty);
      const nn = _readNodeName(dirty);
      if (typeof nn === "string") {
        const tagName = transformCaseFunc(nn);
        if (!ALLOWED_TAGS[tagName] || FORBID_TAGS[tagName]) {
          _neutralizeRoot(dirty);
          throw typeErrorCreate("root node is forbidden and cannot be sanitized in-place");
        }
      }
      if (_isClobbered(dirty)) {
        _neutralizeRoot(dirty);
        throw typeErrorCreate("root node is clobbered and cannot be sanitized in-place");
      }
      try {
        _sanitizeAttachedShadowRoots(dirty);
      } catch (error) {
        _neutralizeRoot(dirty);
        throw error;
      }
    } else if (_isNode(dirty)) {
      body = _initDocument("<!---->");
      importedNode = body.ownerDocument.importNode(dirty, true);
      if (importedNode.nodeType === NODE_TYPE.element && importedNode.nodeName === "BODY") body = importedNode;
      else if (importedNode.nodeName === "HTML") body = importedNode;
      else body.appendChild(importedNode);
      _sanitizeAttachedShadowRoots(body);
    } else {
      if (!RETURN_DOM && !SAFE_FOR_TEMPLATES && !WHOLE_DOCUMENT && dirty.indexOf("<") === -1) return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? _createTrustedHTML(dirty) : dirty;
      body = _initDocument(dirty);
      if (!body) return RETURN_DOM ? null : RETURN_TRUSTED_TYPE ? emptyHTML : "";
    }
    if (body && FORCE_BODY) _forceRemove(body.firstChild);
    const walkRoot = inPlace ? dirty : body;
    try {
      const nodeIterator = _createNodeIterator(walkRoot);
      while (currentNode = nodeIterator.nextNode()) {
        _sanitizeElements(currentNode, walkRoot);
        _sanitizeAttributes(currentNode, walkRoot);
        if (_isDocumentFragment(currentNode.content)) _sanitizeShadowDOM2(currentNode.content);
      }
    } catch (error) {
      if (inPlace) {
        _neutralizeRoot(dirty);
        arrayForEach(DOMPurify.removed, (entry) => {
          if (entry.element) _neutralizeSubtree(entry.element);
        });
      }
      throw error;
    }
    if (inPlace) {
      let rootWasRemoved = false;
      arrayForEach(DOMPurify.removed, (entry) => {
        if (entry.element) {
          if (entry.element === dirty) rootWasRemoved = true;
          _neutralizeSubtree(entry.element);
        }
      });
      if (rootWasRemoved) throw typeErrorCreate("a node selected for removal could not be safely returned; refusing to sanitize in place");
      if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(dirty);
      return dirty;
    }
    if (RETURN_DOM) {
      if (SAFE_FOR_TEMPLATES) _scrubTemplateExpressions2(body);
      if (RETURN_DOM_FRAGMENT) {
        returnNode = createDocumentFragment.call(body.ownerDocument);
        while (body.firstChild) returnNode.appendChild(body.firstChild);
      } else returnNode = body;
      if (ALLOWED_ATTR.shadowroot || ALLOWED_ATTR.shadowrootmode) returnNode = importNode.call(originalDocument, returnNode, true);
      return returnNode;
    }
    let serializedHTML = WHOLE_DOCUMENT ? body.outerHTML : body.innerHTML;
    if (WHOLE_DOCUMENT && ALLOWED_TAGS["!doctype"] && body.ownerDocument && body.ownerDocument.doctype && body.ownerDocument.doctype.name && regExpTest(DOCTYPE_NAME, body.ownerDocument.doctype.name)) serializedHTML = "<!DOCTYPE " + body.ownerDocument.doctype.name + ">\n" + serializedHTML;
    if (SAFE_FOR_TEMPLATES) serializedHTML = _stripTemplateExpressions(serializedHTML);
    return trustedTypesPolicy && RETURN_TRUSTED_TYPE ? _createTrustedHTML(serializedHTML) : serializedHTML;
  };
  DOMPurify.setConfig = function() {
    let cfg = arguments.length > 0 && arguments[0] !== void 0 ? arguments[0] : {};
    _parseConfig(cfg);
    SET_CONFIG = true;
    SET_CONFIG_ALLOWED_TAGS = ALLOWED_TAGS;
    SET_CONFIG_ALLOWED_ATTR = ALLOWED_ATTR;
  };
  DOMPurify.clearConfig = function() {
    CONFIG = null;
    SET_CONFIG = false;
    SET_CONFIG_ALLOWED_TAGS = null;
    SET_CONFIG_ALLOWED_ATTR = null;
    trustedTypesPolicy = defaultTrustedTypesPolicy;
    emptyHTML = "";
  };
  DOMPurify.isValidAttribute = function(tag2, attr, value) {
    if (!CONFIG) _parseConfig({});
    const lcTag = transformCaseFunc(tag2);
    const lcName = transformCaseFunc(attr);
    return _isValidAttribute(lcTag, lcName, value);
  };
  DOMPurify.addHook = function(entryPoint, hookFunction) {
    if (typeof hookFunction !== "function") return;
    if (!objectHasOwnProperty(hooks, entryPoint)) return;
    arrayPush(hooks[entryPoint], hookFunction);
  };
  DOMPurify.removeHook = function(entryPoint, hookFunction) {
    if (!objectHasOwnProperty(hooks, entryPoint)) return;
    if (hookFunction !== void 0) {
      const index = arrayLastIndexOf(hooks[entryPoint], hookFunction);
      return index === -1 ? void 0 : arraySplice(hooks[entryPoint], index, 1)[0];
    }
    return arrayPop(hooks[entryPoint]);
  };
  DOMPurify.removeHooks = function(entryPoint) {
    if (!objectHasOwnProperty(hooks, entryPoint)) return;
    hooks[entryPoint] = [];
  };
  DOMPurify.removeAllHooks = function() {
    hooks = _createHooksMap();
  };
  return DOMPurify;
}
var purify_default = createDOMPurify();

// node_modules/marked/lib/marked.esm.js
function _getDefaults() {
  return {
    async: false,
    breaks: false,
    extensions: null,
    gfm: true,
    hooks: null,
    pedantic: false,
    renderer: null,
    silent: false,
    tokenizer: null,
    walkTokens: null
  };
}
var _defaults = _getDefaults();
function changeDefaults(newDefaults) {
  _defaults = newDefaults;
}
var noopTest = { exec: () => null };
function edit(regex, opt = "") {
  let source = typeof regex === "string" ? regex : regex.source;
  const obj = {
    replace: (name, val) => {
      let valSource = typeof val === "string" ? val : val.source;
      valSource = valSource.replace(other.caret, "$1");
      source = source.replace(name, valSource);
      return obj;
    },
    getRegex: () => {
      return new RegExp(source, opt);
    }
  };
  return obj;
}
var other = {
  codeRemoveIndent: /^(?: {1,4}| {0,3}\t)/gm,
  outputLinkReplace: /\\([\[\]])/g,
  indentCodeCompensation: /^(\s+)(?:```)/,
  beginningSpace: /^\s+/,
  endingHash: /#$/,
  startingSpaceChar: /^ /,
  endingSpaceChar: / $/,
  nonSpaceChar: /[^ ]/,
  newLineCharGlobal: /\n/g,
  tabCharGlobal: /\t/g,
  multipleSpaceGlobal: /\s+/g,
  blankLine: /^[ \t]*$/,
  doubleBlankLine: /\n[ \t]*\n[ \t]*$/,
  blockquoteStart: /^ {0,3}>/,
  blockquoteSetextReplace: /\n {0,3}((?:=+|-+) *)(?=\n|$)/g,
  blockquoteSetextReplace2: /^ {0,3}>[ \t]?/gm,
  listReplaceTabs: /^\t+/,
  listReplaceNesting: /^ {1,4}(?=( {4})*[^ ])/g,
  listIsTask: /^\[[ xX]\] /,
  listReplaceTask: /^\[[ xX]\] +/,
  anyLine: /\n.*\n/,
  hrefBrackets: /^<(.*)>$/,
  tableDelimiter: /[:|]/,
  tableAlignChars: /^\||\| *$/g,
  tableRowBlankLine: /\n[ \t]*$/,
  tableAlignRight: /^ *-+: *$/,
  tableAlignCenter: /^ *:-+: *$/,
  tableAlignLeft: /^ *:-+ *$/,
  startATag: /^<a /i,
  endATag: /^<\/a>/i,
  startPreScriptTag: /^<(pre|code|kbd|script)(\s|>)/i,
  endPreScriptTag: /^<\/(pre|code|kbd|script)(\s|>)/i,
  startAngleBracket: /^</,
  endAngleBracket: />$/,
  pedanticHrefTitle: /^([^'"]*[^\s])\s+(['"])(.*)\2/,
  unicodeAlphaNumeric: /[\p{L}\p{N}]/u,
  escapeTest: /[&<>"']/,
  escapeReplace: /[&<>"']/g,
  escapeTestNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/,
  escapeReplaceNoEncode: /[<>"']|&(?!(#\d{1,7}|#[Xx][a-fA-F0-9]{1,6}|\w+);)/g,
  unescapeTest: /&(#(?:\d+)|(?:#x[0-9A-Fa-f]+)|(?:\w+));?/ig,
  caret: /(^|[^\[])\^/g,
  percentDecode: /%25/g,
  findPipe: /\|/g,
  splitPipe: / \|/,
  slashPipe: /\\\|/g,
  carriageReturn: /\r\n|\r/g,
  spaceLine: /^ +$/gm,
  notSpaceStart: /^\S*/,
  endingNewline: /\n$/,
  listItemRegex: (bull) => new RegExp(`^( {0,3}${bull})((?:[	 ][^\\n]*)?(?:\\n|$))`),
  nextBulletRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}(?:[*+-]|\\d{1,9}[.)])((?:[ 	][^\\n]*)?(?:\\n|$))`),
  hrRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}((?:- *){3,}|(?:_ *){3,}|(?:\\* *){3,})(?:\\n+|$)`),
  fencesBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}(?:\`\`\`|~~~)`),
  headingBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}#`),
  htmlBeginRegex: (indent) => new RegExp(`^ {0,${Math.min(3, indent - 1)}}<(?:[a-z].*>|!--)`, "i")
};
var newline = /^(?:[ \t]*(?:\n|$))+/;
var blockCode = /^((?: {4}| {0,3}\t)[^\n]+(?:\n(?:[ \t]*(?:\n|$))*)?)+/;
var fences = /^ {0,3}(`{3,}(?=[^`\n]*(?:\n|$))|~{3,})([^\n]*)(?:\n|$)(?:|([\s\S]*?)(?:\n|$))(?: {0,3}\1[~`]* *(?=\n|$)|$)/;
var hr = /^ {0,3}((?:-[\t ]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})(?:\n+|$)/;
var heading = /^ {0,3}(#{1,6})(?=\s|$)(.*)(?:\n+|$)/;
var bullet = /(?:[*+-]|\d{1,9}[.)])/;
var lheadingCore = /^(?!bull |blockCode|fences|blockquote|heading|html|table)((?:.|\n(?!\s*?\n|bull |blockCode|fences|blockquote|heading|html|table))+?)\n {0,3}(=+|-+) *(?:\n+|$)/;
var lheading = edit(lheadingCore).replace(/bull/g, bullet).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/\|table/g, "").getRegex();
var lheadingGfm = edit(lheadingCore).replace(/bull/g, bullet).replace(/blockCode/g, /(?: {4}| {0,3}\t)/).replace(/fences/g, / {0,3}(?:`{3,}|~{3,})/).replace(/blockquote/g, / {0,3}>/).replace(/heading/g, / {0,3}#{1,6}/).replace(/html/g, / {0,3}<[^\n>]+>\n/).replace(/table/g, / {0,3}\|?(?:[:\- ]*\|)+[\:\- ]*\n/).getRegex();
var _paragraph = /^([^\n]+(?:\n(?!hr|heading|lheading|blockquote|fences|list|html|table| +\n)[^\n]+)*)/;
var blockText = /^[^\n]+/;
var _blockLabel = /(?!\s*\])(?:\\.|[^\[\]\\])+/;
var def = edit(/^ {0,3}\[(label)\]: *(?:\n[ \t]*)?([^<\s][^\s]*|<.*?>)(?:(?: +(?:\n[ \t]*)?| *\n[ \t]*)(title))? *(?:\n+|$)/).replace("label", _blockLabel).replace("title", /(?:"(?:\\"?|[^"\\])*"|'[^'\n]*(?:\n[^'\n]+)*\n?'|\([^()]*\))/).getRegex();
var list = edit(/^( {0,3}bull)([ \t][^\n]+?)?(?:\n|$)/).replace(/bull/g, bullet).getRegex();
var _tag = "address|article|aside|base|basefont|blockquote|body|caption|center|col|colgroup|dd|details|dialog|dir|div|dl|dt|fieldset|figcaption|figure|footer|form|frame|frameset|h[1-6]|head|header|hr|html|iframe|legend|li|link|main|menu|menuitem|meta|nav|noframes|ol|optgroup|option|p|param|search|section|summary|table|tbody|td|tfoot|th|thead|title|tr|track|ul";
var _comment = /<!--(?:-?>|[\s\S]*?(?:-->|$))/;
var html2 = edit(
  "^ {0,3}(?:<(script|pre|style|textarea)[\\s>][\\s\\S]*?(?:</\\1>[^\\n]*\\n+|$)|comment[^\\n]*(\\n+|$)|<\\?[\\s\\S]*?(?:\\?>\\n*|$)|<![A-Z][\\s\\S]*?(?:>\\n*|$)|<!\\[CDATA\\[[\\s\\S]*?(?:\\]\\]>\\n*|$)|</?(tag)(?: +|\\n|/?>)[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|<(?!script|pre|style|textarea)([a-z][\\w-]*)(?:attribute)*? */?>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$)|</(?!script|pre|style|textarea)[a-z][\\w-]*\\s*>(?=[ \\t]*(?:\\n|$))[\\s\\S]*?(?:(?:\\n[ 	]*)+\\n|$))",
  "i"
).replace("comment", _comment).replace("tag", _tag).replace("attribute", / +[a-zA-Z:_][\w.:-]*(?: *= *"[^"\n]*"| *= *'[^'\n]*'| *= *[^\s"'=<>`]+)?/).getRegex();
var paragraph = edit(_paragraph).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("|table", "").replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex();
var blockquote = edit(/^( {0,3}> ?(paragraph|[^\n]*)(?:\n|$))+/).replace("paragraph", paragraph).getRegex();
var blockNormal = {
  blockquote,
  code: blockCode,
  def,
  fences,
  heading,
  hr,
  html: html2,
  lheading,
  list,
  newline,
  paragraph,
  table: noopTest,
  text: blockText
};
var gfmTable = edit(
  "^ *([^\\n ].*)\\n {0,3}((?:\\| *)?:?-+:? *(?:\\| *:?-+:? *)*(?:\\| *)?)(?:\\n((?:(?! *\\n|hr|heading|blockquote|code|fences|list|html).*(?:\\n|$))*)\\n*|$)"
).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("blockquote", " {0,3}>").replace("code", "(?: {4}| {0,3}	)[^\\n]").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex();
var blockGfm = {
  ...blockNormal,
  lheading: lheadingGfm,
  table: gfmTable,
  paragraph: edit(_paragraph).replace("hr", hr).replace("heading", " {0,3}#{1,6}(?:\\s|$)").replace("|lheading", "").replace("table", gfmTable).replace("blockquote", " {0,3}>").replace("fences", " {0,3}(?:`{3,}(?=[^`\\n]*\\n)|~{3,})[^\\n]*\\n").replace("list", " {0,3}(?:[*+-]|1[.)]) ").replace("html", "</?(?:tag)(?: +|\\n|/?>)|<(?:script|pre|style|textarea|!--)").replace("tag", _tag).getRegex()
};
var blockPedantic = {
  ...blockNormal,
  html: edit(
    `^ *(?:comment *(?:\\n|\\s*$)|<(tag)[\\s\\S]+?</\\1> *(?:\\n{2,}|\\s*$)|<tag(?:"[^"]*"|'[^']*'|\\s[^'"/>\\s]*)*?/?> *(?:\\n{2,}|\\s*$))`
  ).replace("comment", _comment).replace(/tag/g, "(?!(?:a|em|strong|small|s|cite|q|dfn|abbr|data|time|code|var|samp|kbd|sub|sup|i|b|u|mark|ruby|rt|rp|bdi|bdo|span|br|wbr|ins|del|img)\\b)\\w+(?!:|[^\\w\\s@]*@)\\b").getRegex(),
  def: /^ *\[([^\]]+)\]: *<?([^\s>]+)>?(?: +(["(][^\n]+[")]))? *(?:\n+|$)/,
  heading: /^(#{1,6})(.*)(?:\n+|$)/,
  fences: noopTest,
  // fences not supported
  lheading: /^(.+?)\n {0,3}(=+|-+) *(?:\n+|$)/,
  paragraph: edit(_paragraph).replace("hr", hr).replace("heading", " *#{1,6} *[^\n]").replace("lheading", lheading).replace("|table", "").replace("blockquote", " {0,3}>").replace("|fences", "").replace("|list", "").replace("|html", "").replace("|tag", "").getRegex()
};
var escape = /^\\([!"#$%&'()*+,\-./:;<=>?@\[\]\\^_`{|}~])/;
var inlineCode = /^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/;
var br = /^( {2,}|\\)\n(?!\s*$)/;
var inlineText = /^(`+|[^`])(?:(?= {2,}\n)|[\s\S]*?(?:(?=[\\<!\[`*_]|\b_|$)|[^ ](?= {2,}\n)))/;
var _punctuation = /[\p{P}\p{S}]/u;
var _punctuationOrSpace = /[\s\p{P}\p{S}]/u;
var _notPunctuationOrSpace = /[^\s\p{P}\p{S}]/u;
var punctuation = edit(/^((?![*_])punctSpace)/, "u").replace(/punctSpace/g, _punctuationOrSpace).getRegex();
var _punctuationGfmStrongEm = /(?!~)[\p{P}\p{S}]/u;
var _punctuationOrSpaceGfmStrongEm = /(?!~)[\s\p{P}\p{S}]/u;
var _notPunctuationOrSpaceGfmStrongEm = /(?:[^\s\p{P}\p{S}]|~)/u;
var blockSkip = /\[[^[\]]*?\]\((?:\\.|[^\\\(\)]|\((?:\\.|[^\\\(\)])*\))*\)|`[^`]*?`|<[^<>]*?>/g;
var emStrongLDelimCore = /^(?:\*+(?:((?!\*)punct)|[^\s*]))|^_+(?:((?!_)punct)|([^\s_]))/;
var emStrongLDelim = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuation).getRegex();
var emStrongLDelimGfm = edit(emStrongLDelimCore, "u").replace(/punct/g, _punctuationGfmStrongEm).getRegex();
var emStrongRDelimAstCore = "^[^_*]*?__[^_*]*?\\*[^_*]*?(?=__)|[^*]+(?=[^*])|(?!\\*)punct(\\*+)(?=[\\s]|$)|notPunctSpace(\\*+)(?!\\*)(?=punctSpace|$)|(?!\\*)punctSpace(\\*+)(?=notPunctSpace)|[\\s](\\*+)(?!\\*)(?=punct)|(?!\\*)punct(\\*+)(?!\\*)(?=punct)|notPunctSpace(\\*+)(?=notPunctSpace)";
var emStrongRDelimAst = edit(emStrongRDelimAstCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
var emStrongRDelimAstGfm = edit(emStrongRDelimAstCore, "gu").replace(/notPunctSpace/g, _notPunctuationOrSpaceGfmStrongEm).replace(/punctSpace/g, _punctuationOrSpaceGfmStrongEm).replace(/punct/g, _punctuationGfmStrongEm).getRegex();
var emStrongRDelimUnd = edit(
  "^[^_*]*?\\*\\*[^_*]*?_[^_*]*?(?=\\*\\*)|[^_]+(?=[^_])|(?!_)punct(_+)(?=[\\s]|$)|notPunctSpace(_+)(?!_)(?=punctSpace|$)|(?!_)punctSpace(_+)(?=notPunctSpace)|[\\s](_+)(?!_)(?=punct)|(?!_)punct(_+)(?!_)(?=punct)",
  "gu"
).replace(/notPunctSpace/g, _notPunctuationOrSpace).replace(/punctSpace/g, _punctuationOrSpace).replace(/punct/g, _punctuation).getRegex();
var anyPunctuation = edit(/\\(punct)/, "gu").replace(/punct/g, _punctuation).getRegex();
var autolink = edit(/^<(scheme:[^\s\x00-\x1f<>]*|email)>/).replace("scheme", /[a-zA-Z][a-zA-Z0-9+.-]{1,31}/).replace("email", /[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+(@)[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+(?![-_])/).getRegex();
var _inlineComment = edit(_comment).replace("(?:-->|$)", "-->").getRegex();
var tag = edit(
  "^comment|^</[a-zA-Z][\\w:-]*\\s*>|^<[a-zA-Z][\\w-]*(?:attribute)*?\\s*/?>|^<\\?[\\s\\S]*?\\?>|^<![a-zA-Z]+\\s[\\s\\S]*?>|^<!\\[CDATA\\[[\\s\\S]*?\\]\\]>"
).replace("comment", _inlineComment).replace("attribute", /\s+[a-zA-Z:_][\w.:-]*(?:\s*=\s*"[^"]*"|\s*=\s*'[^']*'|\s*=\s*[^\s"'=<>`]+)?/).getRegex();
var _inlineLabel = /(?:\[(?:\\.|[^\[\]\\])*\]|\\.|`[^`]*`|[^\[\]\\`])*?/;
var link = edit(/^!?\[(label)\]\(\s*(href)(?:(?:[ \t]*(?:\n[ \t]*)?)(title))?\s*\)/).replace("label", _inlineLabel).replace("href", /<(?:\\.|[^\n<>\\])+>|[^ \t\n\x00-\x1f]*/).replace("title", /"(?:\\"?|[^"\\])*"|'(?:\\'?|[^'\\])*'|\((?:\\\)?|[^)\\])*\)/).getRegex();
var reflink = edit(/^!?\[(label)\]\[(ref)\]/).replace("label", _inlineLabel).replace("ref", _blockLabel).getRegex();
var nolink = edit(/^!?\[(ref)\](?:\[\])?/).replace("ref", _blockLabel).getRegex();
var reflinkSearch = edit("reflink|nolink(?!\\()", "g").replace("reflink", reflink).replace("nolink", nolink).getRegex();
var inlineNormal = {
  _backpedal: noopTest,
  // only used for GFM url
  anyPunctuation,
  autolink,
  blockSkip,
  br,
  code: inlineCode,
  del: noopTest,
  emStrongLDelim,
  emStrongRDelimAst,
  emStrongRDelimUnd,
  escape,
  link,
  nolink,
  punctuation,
  reflink,
  reflinkSearch,
  tag,
  text: inlineText,
  url: noopTest
};
var inlinePedantic = {
  ...inlineNormal,
  link: edit(/^!?\[(label)\]\((.*?)\)/).replace("label", _inlineLabel).getRegex(),
  reflink: edit(/^!?\[(label)\]\s*\[([^\]]*)\]/).replace("label", _inlineLabel).getRegex()
};
var inlineGfm = {
  ...inlineNormal,
  emStrongRDelimAst: emStrongRDelimAstGfm,
  emStrongLDelim: emStrongLDelimGfm,
  url: edit(/^((?:ftp|https?):\/\/|www\.)(?:[a-zA-Z0-9\-]+\.?)+[^\s<]*|^email/, "i").replace("email", /[A-Za-z0-9._+-]+(@)[a-zA-Z0-9-_]+(?:\.[a-zA-Z0-9-_]*[a-zA-Z0-9])+(?![-_])/).getRegex(),
  _backpedal: /(?:[^?!.,:;*_'"~()&]+|\([^)]*\)|&(?![a-zA-Z0-9]+;$)|[?!.,:;*_'"~)]+(?!$))+/,
  del: /^(~~?)(?=[^\s~])((?:\\.|[^\\])*?(?:\\.|[^\s~\\]))\1(?=[^~]|$)/,
  text: /^([`~]+|[^`~])(?:(?= {2,}\n)|(?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)|[\s\S]*?(?:(?=[\\<!\[`*~_]|\b_|https?:\/\/|ftp:\/\/|www\.|$)|[^ ](?= {2,}\n)|[^a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-](?=[a-zA-Z0-9.!#$%&'*+\/=?_`{\|}~-]+@)))/
};
var inlineBreaks = {
  ...inlineGfm,
  br: edit(br).replace("{2,}", "*").getRegex(),
  text: edit(inlineGfm.text).replace("\\b_", "\\b_| {2,}\\n").replace(/\{2,\}/g, "*").getRegex()
};
var block = {
  normal: blockNormal,
  gfm: blockGfm,
  pedantic: blockPedantic
};
var inline = {
  normal: inlineNormal,
  gfm: inlineGfm,
  breaks: inlineBreaks,
  pedantic: inlinePedantic
};
var escapeReplacements = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
};
var getEscapeReplacement = (ch) => escapeReplacements[ch];
function escape2(html22, encode) {
  if (encode) {
    if (other.escapeTest.test(html22)) {
      return html22.replace(other.escapeReplace, getEscapeReplacement);
    }
  } else {
    if (other.escapeTestNoEncode.test(html22)) {
      return html22.replace(other.escapeReplaceNoEncode, getEscapeReplacement);
    }
  }
  return html22;
}
function cleanUrl(href) {
  try {
    href = encodeURI(href).replace(other.percentDecode, "%");
  } catch {
    return null;
  }
  return href;
}
function splitCells(tableRow, count) {
  const row = tableRow.replace(other.findPipe, (match, offset, str) => {
    let escaped = false;
    let curr = offset;
    while (--curr >= 0 && str[curr] === "\\") escaped = !escaped;
    if (escaped) {
      return "|";
    } else {
      return " |";
    }
  }), cells = row.split(other.splitPipe);
  let i = 0;
  if (!cells[0].trim()) {
    cells.shift();
  }
  if (cells.length > 0 && !cells.at(-1)?.trim()) {
    cells.pop();
  }
  if (count) {
    if (cells.length > count) {
      cells.splice(count);
    } else {
      while (cells.length < count) cells.push("");
    }
  }
  for (; i < cells.length; i++) {
    cells[i] = cells[i].trim().replace(other.slashPipe, "|");
  }
  return cells;
}
function rtrim(str, c, invert) {
  const l = str.length;
  if (l === 0) {
    return "";
  }
  let suffLen = 0;
  while (suffLen < l) {
    const currChar = str.charAt(l - suffLen - 1);
    if (currChar === c && !invert) {
      suffLen++;
    } else if (currChar !== c && invert) {
      suffLen++;
    } else {
      break;
    }
  }
  return str.slice(0, l - suffLen);
}
function findClosingBracket(str, b) {
  if (str.indexOf(b[1]) === -1) {
    return -1;
  }
  let level = 0;
  for (let i = 0; i < str.length; i++) {
    if (str[i] === "\\") {
      i++;
    } else if (str[i] === b[0]) {
      level++;
    } else if (str[i] === b[1]) {
      level--;
      if (level < 0) {
        return i;
      }
    }
  }
  if (level > 0) {
    return -2;
  }
  return -1;
}
function outputLink(cap, link2, raw, lexer2, rules2) {
  const href = link2.href;
  const title = link2.title || null;
  const text2 = cap[1].replace(rules2.other.outputLinkReplace, "$1");
  lexer2.state.inLink = true;
  const token = {
    type: cap[0].charAt(0) === "!" ? "image" : "link",
    raw,
    href,
    title,
    text: text2,
    tokens: lexer2.inlineTokens(text2)
  };
  lexer2.state.inLink = false;
  return token;
}
function indentCodeCompensation(raw, text2, rules2) {
  const matchIndentToCode = raw.match(rules2.other.indentCodeCompensation);
  if (matchIndentToCode === null) {
    return text2;
  }
  const indentToCode = matchIndentToCode[1];
  return text2.split("\n").map((node) => {
    const matchIndentInNode = node.match(rules2.other.beginningSpace);
    if (matchIndentInNode === null) {
      return node;
    }
    const [indentInNode] = matchIndentInNode;
    if (indentInNode.length >= indentToCode.length) {
      return node.slice(indentToCode.length);
    }
    return node;
  }).join("\n");
}
var _Tokenizer = class {
  options;
  rules;
  // set by the lexer
  lexer;
  // set by the lexer
  constructor(options2) {
    this.options = options2 || _defaults;
  }
  space(src) {
    const cap = this.rules.block.newline.exec(src);
    if (cap && cap[0].length > 0) {
      return {
        type: "space",
        raw: cap[0]
      };
    }
  }
  code(src) {
    const cap = this.rules.block.code.exec(src);
    if (cap) {
      const text2 = cap[0].replace(this.rules.other.codeRemoveIndent, "");
      return {
        type: "code",
        raw: cap[0],
        codeBlockStyle: "indented",
        text: !this.options.pedantic ? rtrim(text2, "\n") : text2
      };
    }
  }
  fences(src) {
    const cap = this.rules.block.fences.exec(src);
    if (cap) {
      const raw = cap[0];
      const text2 = indentCodeCompensation(raw, cap[3] || "", this.rules);
      return {
        type: "code",
        raw,
        lang: cap[2] ? cap[2].trim().replace(this.rules.inline.anyPunctuation, "$1") : cap[2],
        text: text2
      };
    }
  }
  heading(src) {
    const cap = this.rules.block.heading.exec(src);
    if (cap) {
      let text2 = cap[2].trim();
      if (this.rules.other.endingHash.test(text2)) {
        const trimmed = rtrim(text2, "#");
        if (this.options.pedantic) {
          text2 = trimmed.trim();
        } else if (!trimmed || this.rules.other.endingSpaceChar.test(trimmed)) {
          text2 = trimmed.trim();
        }
      }
      return {
        type: "heading",
        raw: cap[0],
        depth: cap[1].length,
        text: text2,
        tokens: this.lexer.inline(text2)
      };
    }
  }
  hr(src) {
    const cap = this.rules.block.hr.exec(src);
    if (cap) {
      return {
        type: "hr",
        raw: rtrim(cap[0], "\n")
      };
    }
  }
  blockquote(src) {
    const cap = this.rules.block.blockquote.exec(src);
    if (cap) {
      let lines = rtrim(cap[0], "\n").split("\n");
      let raw = "";
      let text2 = "";
      const tokens = [];
      while (lines.length > 0) {
        let inBlockquote = false;
        const currentLines = [];
        let i;
        for (i = 0; i < lines.length; i++) {
          if (this.rules.other.blockquoteStart.test(lines[i])) {
            currentLines.push(lines[i]);
            inBlockquote = true;
          } else if (!inBlockquote) {
            currentLines.push(lines[i]);
          } else {
            break;
          }
        }
        lines = lines.slice(i);
        const currentRaw = currentLines.join("\n");
        const currentText = currentRaw.replace(this.rules.other.blockquoteSetextReplace, "\n    $1").replace(this.rules.other.blockquoteSetextReplace2, "");
        raw = raw ? `${raw}
${currentRaw}` : currentRaw;
        text2 = text2 ? `${text2}
${currentText}` : currentText;
        const top = this.lexer.state.top;
        this.lexer.state.top = true;
        this.lexer.blockTokens(currentText, tokens, true);
        this.lexer.state.top = top;
        if (lines.length === 0) {
          break;
        }
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "code") {
          break;
        } else if (lastToken?.type === "blockquote") {
          const oldToken = lastToken;
          const newText = oldToken.raw + "\n" + lines.join("\n");
          const newToken = this.blockquote(newText);
          tokens[tokens.length - 1] = newToken;
          raw = raw.substring(0, raw.length - oldToken.raw.length) + newToken.raw;
          text2 = text2.substring(0, text2.length - oldToken.text.length) + newToken.text;
          break;
        } else if (lastToken?.type === "list") {
          const oldToken = lastToken;
          const newText = oldToken.raw + "\n" + lines.join("\n");
          const newToken = this.list(newText);
          tokens[tokens.length - 1] = newToken;
          raw = raw.substring(0, raw.length - lastToken.raw.length) + newToken.raw;
          text2 = text2.substring(0, text2.length - oldToken.raw.length) + newToken.raw;
          lines = newText.substring(tokens.at(-1).raw.length).split("\n");
          continue;
        }
      }
      return {
        type: "blockquote",
        raw,
        tokens,
        text: text2
      };
    }
  }
  list(src) {
    let cap = this.rules.block.list.exec(src);
    if (cap) {
      let bull = cap[1].trim();
      const isordered = bull.length > 1;
      const list2 = {
        type: "list",
        raw: "",
        ordered: isordered,
        start: isordered ? +bull.slice(0, -1) : "",
        loose: false,
        items: []
      };
      bull = isordered ? `\\d{1,9}\\${bull.slice(-1)}` : `\\${bull}`;
      if (this.options.pedantic) {
        bull = isordered ? bull : "[*+-]";
      }
      const itemRegex = this.rules.other.listItemRegex(bull);
      let endsWithBlankLine = false;
      while (src) {
        let endEarly = false;
        let raw = "";
        let itemContents = "";
        if (!(cap = itemRegex.exec(src))) {
          break;
        }
        if (this.rules.block.hr.test(src)) {
          break;
        }
        raw = cap[0];
        src = src.substring(raw.length);
        let line = cap[2].split("\n", 1)[0].replace(this.rules.other.listReplaceTabs, (t) => " ".repeat(3 * t.length));
        let nextLine = src.split("\n", 1)[0];
        let blankLine = !line.trim();
        let indent = 0;
        if (this.options.pedantic) {
          indent = 2;
          itemContents = line.trimStart();
        } else if (blankLine) {
          indent = cap[1].length + 1;
        } else {
          indent = cap[2].search(this.rules.other.nonSpaceChar);
          indent = indent > 4 ? 1 : indent;
          itemContents = line.slice(indent);
          indent += cap[1].length;
        }
        if (blankLine && this.rules.other.blankLine.test(nextLine)) {
          raw += nextLine + "\n";
          src = src.substring(nextLine.length + 1);
          endEarly = true;
        }
        if (!endEarly) {
          const nextBulletRegex = this.rules.other.nextBulletRegex(indent);
          const hrRegex = this.rules.other.hrRegex(indent);
          const fencesBeginRegex = this.rules.other.fencesBeginRegex(indent);
          const headingBeginRegex = this.rules.other.headingBeginRegex(indent);
          const htmlBeginRegex = this.rules.other.htmlBeginRegex(indent);
          while (src) {
            const rawLine = src.split("\n", 1)[0];
            let nextLineWithoutTabs;
            nextLine = rawLine;
            if (this.options.pedantic) {
              nextLine = nextLine.replace(this.rules.other.listReplaceNesting, "  ");
              nextLineWithoutTabs = nextLine;
            } else {
              nextLineWithoutTabs = nextLine.replace(this.rules.other.tabCharGlobal, "    ");
            }
            if (fencesBeginRegex.test(nextLine)) {
              break;
            }
            if (headingBeginRegex.test(nextLine)) {
              break;
            }
            if (htmlBeginRegex.test(nextLine)) {
              break;
            }
            if (nextBulletRegex.test(nextLine)) {
              break;
            }
            if (hrRegex.test(nextLine)) {
              break;
            }
            if (nextLineWithoutTabs.search(this.rules.other.nonSpaceChar) >= indent || !nextLine.trim()) {
              itemContents += "\n" + nextLineWithoutTabs.slice(indent);
            } else {
              if (blankLine) {
                break;
              }
              if (line.replace(this.rules.other.tabCharGlobal, "    ").search(this.rules.other.nonSpaceChar) >= 4) {
                break;
              }
              if (fencesBeginRegex.test(line)) {
                break;
              }
              if (headingBeginRegex.test(line)) {
                break;
              }
              if (hrRegex.test(line)) {
                break;
              }
              itemContents += "\n" + nextLine;
            }
            if (!blankLine && !nextLine.trim()) {
              blankLine = true;
            }
            raw += rawLine + "\n";
            src = src.substring(rawLine.length + 1);
            line = nextLineWithoutTabs.slice(indent);
          }
        }
        if (!list2.loose) {
          if (endsWithBlankLine) {
            list2.loose = true;
          } else if (this.rules.other.doubleBlankLine.test(raw)) {
            endsWithBlankLine = true;
          }
        }
        let istask = null;
        let ischecked;
        if (this.options.gfm) {
          istask = this.rules.other.listIsTask.exec(itemContents);
          if (istask) {
            ischecked = istask[0] !== "[ ] ";
            itemContents = itemContents.replace(this.rules.other.listReplaceTask, "");
          }
        }
        list2.items.push({
          type: "list_item",
          raw,
          task: !!istask,
          checked: ischecked,
          loose: false,
          text: itemContents,
          tokens: []
        });
        list2.raw += raw;
      }
      const lastItem = list2.items.at(-1);
      if (lastItem) {
        lastItem.raw = lastItem.raw.trimEnd();
        lastItem.text = lastItem.text.trimEnd();
      } else {
        return;
      }
      list2.raw = list2.raw.trimEnd();
      for (let i = 0; i < list2.items.length; i++) {
        this.lexer.state.top = false;
        list2.items[i].tokens = this.lexer.blockTokens(list2.items[i].text, []);
        if (!list2.loose) {
          const spacers = list2.items[i].tokens.filter((t) => t.type === "space");
          const hasMultipleLineBreaks = spacers.length > 0 && spacers.some((t) => this.rules.other.anyLine.test(t.raw));
          list2.loose = hasMultipleLineBreaks;
        }
      }
      if (list2.loose) {
        for (let i = 0; i < list2.items.length; i++) {
          list2.items[i].loose = true;
        }
      }
      return list2;
    }
  }
  html(src) {
    const cap = this.rules.block.html.exec(src);
    if (cap) {
      const token = {
        type: "html",
        block: true,
        raw: cap[0],
        pre: cap[1] === "pre" || cap[1] === "script" || cap[1] === "style",
        text: cap[0]
      };
      return token;
    }
  }
  def(src) {
    const cap = this.rules.block.def.exec(src);
    if (cap) {
      const tag2 = cap[1].toLowerCase().replace(this.rules.other.multipleSpaceGlobal, " ");
      const href = cap[2] ? cap[2].replace(this.rules.other.hrefBrackets, "$1").replace(this.rules.inline.anyPunctuation, "$1") : "";
      const title = cap[3] ? cap[3].substring(1, cap[3].length - 1).replace(this.rules.inline.anyPunctuation, "$1") : cap[3];
      return {
        type: "def",
        tag: tag2,
        raw: cap[0],
        href,
        title
      };
    }
  }
  table(src) {
    const cap = this.rules.block.table.exec(src);
    if (!cap) {
      return;
    }
    if (!this.rules.other.tableDelimiter.test(cap[2])) {
      return;
    }
    const headers = splitCells(cap[1]);
    const aligns = cap[2].replace(this.rules.other.tableAlignChars, "").split("|");
    const rows = cap[3]?.trim() ? cap[3].replace(this.rules.other.tableRowBlankLine, "").split("\n") : [];
    const item = {
      type: "table",
      raw: cap[0],
      header: [],
      align: [],
      rows: []
    };
    if (headers.length !== aligns.length) {
      return;
    }
    for (const align of aligns) {
      if (this.rules.other.tableAlignRight.test(align)) {
        item.align.push("right");
      } else if (this.rules.other.tableAlignCenter.test(align)) {
        item.align.push("center");
      } else if (this.rules.other.tableAlignLeft.test(align)) {
        item.align.push("left");
      } else {
        item.align.push(null);
      }
    }
    for (let i = 0; i < headers.length; i++) {
      item.header.push({
        text: headers[i],
        tokens: this.lexer.inline(headers[i]),
        header: true,
        align: item.align[i]
      });
    }
    for (const row of rows) {
      item.rows.push(splitCells(row, item.header.length).map((cell, i) => {
        return {
          text: cell,
          tokens: this.lexer.inline(cell),
          header: false,
          align: item.align[i]
        };
      }));
    }
    return item;
  }
  lheading(src) {
    const cap = this.rules.block.lheading.exec(src);
    if (cap) {
      return {
        type: "heading",
        raw: cap[0],
        depth: cap[2].charAt(0) === "=" ? 1 : 2,
        text: cap[1],
        tokens: this.lexer.inline(cap[1])
      };
    }
  }
  paragraph(src) {
    const cap = this.rules.block.paragraph.exec(src);
    if (cap) {
      const text2 = cap[1].charAt(cap[1].length - 1) === "\n" ? cap[1].slice(0, -1) : cap[1];
      return {
        type: "paragraph",
        raw: cap[0],
        text: text2,
        tokens: this.lexer.inline(text2)
      };
    }
  }
  text(src) {
    const cap = this.rules.block.text.exec(src);
    if (cap) {
      return {
        type: "text",
        raw: cap[0],
        text: cap[0],
        tokens: this.lexer.inline(cap[0])
      };
    }
  }
  escape(src) {
    const cap = this.rules.inline.escape.exec(src);
    if (cap) {
      return {
        type: "escape",
        raw: cap[0],
        text: cap[1]
      };
    }
  }
  tag(src) {
    const cap = this.rules.inline.tag.exec(src);
    if (cap) {
      if (!this.lexer.state.inLink && this.rules.other.startATag.test(cap[0])) {
        this.lexer.state.inLink = true;
      } else if (this.lexer.state.inLink && this.rules.other.endATag.test(cap[0])) {
        this.lexer.state.inLink = false;
      }
      if (!this.lexer.state.inRawBlock && this.rules.other.startPreScriptTag.test(cap[0])) {
        this.lexer.state.inRawBlock = true;
      } else if (this.lexer.state.inRawBlock && this.rules.other.endPreScriptTag.test(cap[0])) {
        this.lexer.state.inRawBlock = false;
      }
      return {
        type: "html",
        raw: cap[0],
        inLink: this.lexer.state.inLink,
        inRawBlock: this.lexer.state.inRawBlock,
        block: false,
        text: cap[0]
      };
    }
  }
  link(src) {
    const cap = this.rules.inline.link.exec(src);
    if (cap) {
      const trimmedUrl = cap[2].trim();
      if (!this.options.pedantic && this.rules.other.startAngleBracket.test(trimmedUrl)) {
        if (!this.rules.other.endAngleBracket.test(trimmedUrl)) {
          return;
        }
        const rtrimSlash = rtrim(trimmedUrl.slice(0, -1), "\\");
        if ((trimmedUrl.length - rtrimSlash.length) % 2 === 0) {
          return;
        }
      } else {
        const lastParenIndex = findClosingBracket(cap[2], "()");
        if (lastParenIndex === -2) {
          return;
        }
        if (lastParenIndex > -1) {
          const start = cap[0].indexOf("!") === 0 ? 5 : 4;
          const linkLen = start + cap[1].length + lastParenIndex;
          cap[2] = cap[2].substring(0, lastParenIndex);
          cap[0] = cap[0].substring(0, linkLen).trim();
          cap[3] = "";
        }
      }
      let href = cap[2];
      let title = "";
      if (this.options.pedantic) {
        const link2 = this.rules.other.pedanticHrefTitle.exec(href);
        if (link2) {
          href = link2[1];
          title = link2[3];
        }
      } else {
        title = cap[3] ? cap[3].slice(1, -1) : "";
      }
      href = href.trim();
      if (this.rules.other.startAngleBracket.test(href)) {
        if (this.options.pedantic && !this.rules.other.endAngleBracket.test(trimmedUrl)) {
          href = href.slice(1);
        } else {
          href = href.slice(1, -1);
        }
      }
      return outputLink(cap, {
        href: href ? href.replace(this.rules.inline.anyPunctuation, "$1") : href,
        title: title ? title.replace(this.rules.inline.anyPunctuation, "$1") : title
      }, cap[0], this.lexer, this.rules);
    }
  }
  reflink(src, links) {
    let cap;
    if ((cap = this.rules.inline.reflink.exec(src)) || (cap = this.rules.inline.nolink.exec(src))) {
      const linkString = (cap[2] || cap[1]).replace(this.rules.other.multipleSpaceGlobal, " ");
      const link2 = links[linkString.toLowerCase()];
      if (!link2) {
        const text2 = cap[0].charAt(0);
        return {
          type: "text",
          raw: text2,
          text: text2
        };
      }
      return outputLink(cap, link2, cap[0], this.lexer, this.rules);
    }
  }
  emStrong(src, maskedSrc, prevChar = "") {
    let match = this.rules.inline.emStrongLDelim.exec(src);
    if (!match) return;
    if (match[3] && prevChar.match(this.rules.other.unicodeAlphaNumeric)) return;
    const nextChar = match[1] || match[2] || "";
    if (!nextChar || !prevChar || this.rules.inline.punctuation.exec(prevChar)) {
      const lLength = [...match[0]].length - 1;
      let rDelim, rLength, delimTotal = lLength, midDelimTotal = 0;
      const endReg = match[0][0] === "*" ? this.rules.inline.emStrongRDelimAst : this.rules.inline.emStrongRDelimUnd;
      endReg.lastIndex = 0;
      maskedSrc = maskedSrc.slice(-1 * src.length + lLength);
      while ((match = endReg.exec(maskedSrc)) != null) {
        rDelim = match[1] || match[2] || match[3] || match[4] || match[5] || match[6];
        if (!rDelim) continue;
        rLength = [...rDelim].length;
        if (match[3] || match[4]) {
          delimTotal += rLength;
          continue;
        } else if (match[5] || match[6]) {
          if (lLength % 3 && !((lLength + rLength) % 3)) {
            midDelimTotal += rLength;
            continue;
          }
        }
        delimTotal -= rLength;
        if (delimTotal > 0) continue;
        rLength = Math.min(rLength, rLength + delimTotal + midDelimTotal);
        const lastCharLength = [...match[0]][0].length;
        const raw = src.slice(0, lLength + match.index + lastCharLength + rLength);
        if (Math.min(lLength, rLength) % 2) {
          const text22 = raw.slice(1, -1);
          return {
            type: "em",
            raw,
            text: text22,
            tokens: this.lexer.inlineTokens(text22)
          };
        }
        const text2 = raw.slice(2, -2);
        return {
          type: "strong",
          raw,
          text: text2,
          tokens: this.lexer.inlineTokens(text2)
        };
      }
    }
  }
  codespan(src) {
    const cap = this.rules.inline.code.exec(src);
    if (cap) {
      let text2 = cap[2].replace(this.rules.other.newLineCharGlobal, " ");
      const hasNonSpaceChars = this.rules.other.nonSpaceChar.test(text2);
      const hasSpaceCharsOnBothEnds = this.rules.other.startingSpaceChar.test(text2) && this.rules.other.endingSpaceChar.test(text2);
      if (hasNonSpaceChars && hasSpaceCharsOnBothEnds) {
        text2 = text2.substring(1, text2.length - 1);
      }
      return {
        type: "codespan",
        raw: cap[0],
        text: text2
      };
    }
  }
  br(src) {
    const cap = this.rules.inline.br.exec(src);
    if (cap) {
      return {
        type: "br",
        raw: cap[0]
      };
    }
  }
  del(src) {
    const cap = this.rules.inline.del.exec(src);
    if (cap) {
      return {
        type: "del",
        raw: cap[0],
        text: cap[2],
        tokens: this.lexer.inlineTokens(cap[2])
      };
    }
  }
  autolink(src) {
    const cap = this.rules.inline.autolink.exec(src);
    if (cap) {
      let text2, href;
      if (cap[2] === "@") {
        text2 = cap[1];
        href = "mailto:" + text2;
      } else {
        text2 = cap[1];
        href = text2;
      }
      return {
        type: "link",
        raw: cap[0],
        text: text2,
        href,
        tokens: [
          {
            type: "text",
            raw: text2,
            text: text2
          }
        ]
      };
    }
  }
  url(src) {
    let cap;
    if (cap = this.rules.inline.url.exec(src)) {
      let text2, href;
      if (cap[2] === "@") {
        text2 = cap[0];
        href = "mailto:" + text2;
      } else {
        let prevCapZero;
        do {
          prevCapZero = cap[0];
          cap[0] = this.rules.inline._backpedal.exec(cap[0])?.[0] ?? "";
        } while (prevCapZero !== cap[0]);
        text2 = cap[0];
        if (cap[1] === "www.") {
          href = "http://" + cap[0];
        } else {
          href = cap[0];
        }
      }
      return {
        type: "link",
        raw: cap[0],
        text: text2,
        href,
        tokens: [
          {
            type: "text",
            raw: text2,
            text: text2
          }
        ]
      };
    }
  }
  inlineText(src) {
    const cap = this.rules.inline.text.exec(src);
    if (cap) {
      const escaped = this.lexer.state.inRawBlock;
      return {
        type: "text",
        raw: cap[0],
        text: cap[0],
        escaped
      };
    }
  }
};
var _Lexer = class __Lexer {
  tokens;
  options;
  state;
  tokenizer;
  inlineQueue;
  constructor(options2) {
    this.tokens = [];
    this.tokens.links = /* @__PURE__ */ Object.create(null);
    this.options = options2 || _defaults;
    this.options.tokenizer = this.options.tokenizer || new _Tokenizer();
    this.tokenizer = this.options.tokenizer;
    this.tokenizer.options = this.options;
    this.tokenizer.lexer = this;
    this.inlineQueue = [];
    this.state = {
      inLink: false,
      inRawBlock: false,
      top: true
    };
    const rules2 = {
      other,
      block: block.normal,
      inline: inline.normal
    };
    if (this.options.pedantic) {
      rules2.block = block.pedantic;
      rules2.inline = inline.pedantic;
    } else if (this.options.gfm) {
      rules2.block = block.gfm;
      if (this.options.breaks) {
        rules2.inline = inline.breaks;
      } else {
        rules2.inline = inline.gfm;
      }
    }
    this.tokenizer.rules = rules2;
  }
  /**
   * Expose Rules
   */
  static get rules() {
    return {
      block,
      inline
    };
  }
  /**
   * Static Lex Method
   */
  static lex(src, options2) {
    const lexer2 = new __Lexer(options2);
    return lexer2.lex(src);
  }
  /**
   * Static Lex Inline Method
   */
  static lexInline(src, options2) {
    const lexer2 = new __Lexer(options2);
    return lexer2.inlineTokens(src);
  }
  /**
   * Preprocessing
   */
  lex(src) {
    src = src.replace(other.carriageReturn, "\n");
    this.blockTokens(src, this.tokens);
    for (let i = 0; i < this.inlineQueue.length; i++) {
      const next = this.inlineQueue[i];
      this.inlineTokens(next.src, next.tokens);
    }
    this.inlineQueue = [];
    return this.tokens;
  }
  blockTokens(src, tokens = [], lastParagraphClipped = false) {
    if (this.options.pedantic) {
      src = src.replace(other.tabCharGlobal, "    ").replace(other.spaceLine, "");
    }
    while (src) {
      let token;
      if (this.options.extensions?.block?.some((extTokenizer) => {
        if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          return true;
        }
        return false;
      })) {
        continue;
      }
      if (token = this.tokenizer.space(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (token.raw.length === 1 && lastToken !== void 0) {
          lastToken.raw += "\n";
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (token = this.tokenizer.code(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.text;
          this.inlineQueue.at(-1).src = lastToken.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (token = this.tokenizer.fences(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.heading(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.hr(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.blockquote(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.list(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.html(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.def(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "paragraph" || lastToken?.type === "text") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.raw;
          this.inlineQueue.at(-1).src = lastToken.text;
        } else if (!this.tokens.links[token.tag]) {
          this.tokens.links[token.tag] = {
            href: token.href,
            title: token.title
          };
        }
        continue;
      }
      if (token = this.tokenizer.table(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.lheading(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      let cutSrc = src;
      if (this.options.extensions?.startBlock) {
        let startIndex = Infinity;
        const tempSrc = src.slice(1);
        let tempStart;
        this.options.extensions.startBlock.forEach((getStartIndex) => {
          tempStart = getStartIndex.call({ lexer: this }, tempSrc);
          if (typeof tempStart === "number" && tempStart >= 0) {
            startIndex = Math.min(startIndex, tempStart);
          }
        });
        if (startIndex < Infinity && startIndex >= 0) {
          cutSrc = src.substring(0, startIndex + 1);
        }
      }
      if (this.state.top && (token = this.tokenizer.paragraph(cutSrc))) {
        const lastToken = tokens.at(-1);
        if (lastParagraphClipped && lastToken?.type === "paragraph") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.text;
          this.inlineQueue.pop();
          this.inlineQueue.at(-1).src = lastToken.text;
        } else {
          tokens.push(token);
        }
        lastParagraphClipped = cutSrc.length !== src.length;
        src = src.substring(token.raw.length);
        continue;
      }
      if (token = this.tokenizer.text(src)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "text") {
          lastToken.raw += "\n" + token.raw;
          lastToken.text += "\n" + token.text;
          this.inlineQueue.pop();
          this.inlineQueue.at(-1).src = lastToken.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (src) {
        const errMsg = "Infinite loop on byte: " + src.charCodeAt(0);
        if (this.options.silent) {
          console.error(errMsg);
          break;
        } else {
          throw new Error(errMsg);
        }
      }
    }
    this.state.top = true;
    return tokens;
  }
  inline(src, tokens = []) {
    this.inlineQueue.push({ src, tokens });
    return tokens;
  }
  /**
   * Lexing/Compiling
   */
  inlineTokens(src, tokens = []) {
    let maskedSrc = src;
    let match = null;
    if (this.tokens.links) {
      const links = Object.keys(this.tokens.links);
      if (links.length > 0) {
        while ((match = this.tokenizer.rules.inline.reflinkSearch.exec(maskedSrc)) != null) {
          if (links.includes(match[0].slice(match[0].lastIndexOf("[") + 1, -1))) {
            maskedSrc = maskedSrc.slice(0, match.index) + "[" + "a".repeat(match[0].length - 2) + "]" + maskedSrc.slice(this.tokenizer.rules.inline.reflinkSearch.lastIndex);
          }
        }
      }
    }
    while ((match = this.tokenizer.rules.inline.anyPunctuation.exec(maskedSrc)) != null) {
      maskedSrc = maskedSrc.slice(0, match.index) + "++" + maskedSrc.slice(this.tokenizer.rules.inline.anyPunctuation.lastIndex);
    }
    while ((match = this.tokenizer.rules.inline.blockSkip.exec(maskedSrc)) != null) {
      maskedSrc = maskedSrc.slice(0, match.index) + "[" + "a".repeat(match[0].length - 2) + "]" + maskedSrc.slice(this.tokenizer.rules.inline.blockSkip.lastIndex);
    }
    let keepPrevChar = false;
    let prevChar = "";
    while (src) {
      if (!keepPrevChar) {
        prevChar = "";
      }
      keepPrevChar = false;
      let token;
      if (this.options.extensions?.inline?.some((extTokenizer) => {
        if (token = extTokenizer.call({ lexer: this }, src, tokens)) {
          src = src.substring(token.raw.length);
          tokens.push(token);
          return true;
        }
        return false;
      })) {
        continue;
      }
      if (token = this.tokenizer.escape(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.tag(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.link(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.reflink(src, this.tokens.links)) {
        src = src.substring(token.raw.length);
        const lastToken = tokens.at(-1);
        if (token.type === "text" && lastToken?.type === "text") {
          lastToken.raw += token.raw;
          lastToken.text += token.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (token = this.tokenizer.emStrong(src, maskedSrc, prevChar)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.codespan(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.br(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.del(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (token = this.tokenizer.autolink(src)) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      if (!this.state.inLink && (token = this.tokenizer.url(src))) {
        src = src.substring(token.raw.length);
        tokens.push(token);
        continue;
      }
      let cutSrc = src;
      if (this.options.extensions?.startInline) {
        let startIndex = Infinity;
        const tempSrc = src.slice(1);
        let tempStart;
        this.options.extensions.startInline.forEach((getStartIndex) => {
          tempStart = getStartIndex.call({ lexer: this }, tempSrc);
          if (typeof tempStart === "number" && tempStart >= 0) {
            startIndex = Math.min(startIndex, tempStart);
          }
        });
        if (startIndex < Infinity && startIndex >= 0) {
          cutSrc = src.substring(0, startIndex + 1);
        }
      }
      if (token = this.tokenizer.inlineText(cutSrc)) {
        src = src.substring(token.raw.length);
        if (token.raw.slice(-1) !== "_") {
          prevChar = token.raw.slice(-1);
        }
        keepPrevChar = true;
        const lastToken = tokens.at(-1);
        if (lastToken?.type === "text") {
          lastToken.raw += token.raw;
          lastToken.text += token.text;
        } else {
          tokens.push(token);
        }
        continue;
      }
      if (src) {
        const errMsg = "Infinite loop on byte: " + src.charCodeAt(0);
        if (this.options.silent) {
          console.error(errMsg);
          break;
        } else {
          throw new Error(errMsg);
        }
      }
    }
    return tokens;
  }
};
var _Renderer = class {
  options;
  parser;
  // set by the parser
  constructor(options2) {
    this.options = options2 || _defaults;
  }
  space(token) {
    return "";
  }
  code({ text: text2, lang, escaped }) {
    const langString = (lang || "").match(other.notSpaceStart)?.[0];
    const code = text2.replace(other.endingNewline, "") + "\n";
    if (!langString) {
      return "<pre><code>" + (escaped ? code : escape2(code, true)) + "</code></pre>\n";
    }
    return '<pre><code class="language-' + escape2(langString) + '">' + (escaped ? code : escape2(code, true)) + "</code></pre>\n";
  }
  blockquote({ tokens }) {
    const body = this.parser.parse(tokens);
    return `<blockquote>
${body}</blockquote>
`;
  }
  html({ text: text2 }) {
    return text2;
  }
  heading({ tokens, depth }) {
    return `<h${depth}>${this.parser.parseInline(tokens)}</h${depth}>
`;
  }
  hr(token) {
    return "<hr>\n";
  }
  list(token) {
    const ordered = token.ordered;
    const start = token.start;
    let body = "";
    for (let j = 0; j < token.items.length; j++) {
      const item = token.items[j];
      body += this.listitem(item);
    }
    const type = ordered ? "ol" : "ul";
    const startAttr = ordered && start !== 1 ? ' start="' + start + '"' : "";
    return "<" + type + startAttr + ">\n" + body + "</" + type + ">\n";
  }
  listitem(item) {
    let itemBody = "";
    if (item.task) {
      const checkbox = this.checkbox({ checked: !!item.checked });
      if (item.loose) {
        if (item.tokens[0]?.type === "paragraph") {
          item.tokens[0].text = checkbox + " " + item.tokens[0].text;
          if (item.tokens[0].tokens && item.tokens[0].tokens.length > 0 && item.tokens[0].tokens[0].type === "text") {
            item.tokens[0].tokens[0].text = checkbox + " " + escape2(item.tokens[0].tokens[0].text);
            item.tokens[0].tokens[0].escaped = true;
          }
        } else {
          item.tokens.unshift({
            type: "text",
            raw: checkbox + " ",
            text: checkbox + " ",
            escaped: true
          });
        }
      } else {
        itemBody += checkbox + " ";
      }
    }
    itemBody += this.parser.parse(item.tokens, !!item.loose);
    return `<li>${itemBody}</li>
`;
  }
  checkbox({ checked }) {
    return "<input " + (checked ? 'checked="" ' : "") + 'disabled="" type="checkbox">';
  }
  paragraph({ tokens }) {
    return `<p>${this.parser.parseInline(tokens)}</p>
`;
  }
  table(token) {
    let header = "";
    let cell = "";
    for (let j = 0; j < token.header.length; j++) {
      cell += this.tablecell(token.header[j]);
    }
    header += this.tablerow({ text: cell });
    let body = "";
    for (let j = 0; j < token.rows.length; j++) {
      const row = token.rows[j];
      cell = "";
      for (let k = 0; k < row.length; k++) {
        cell += this.tablecell(row[k]);
      }
      body += this.tablerow({ text: cell });
    }
    if (body) body = `<tbody>${body}</tbody>`;
    return "<table>\n<thead>\n" + header + "</thead>\n" + body + "</table>\n";
  }
  tablerow({ text: text2 }) {
    return `<tr>
${text2}</tr>
`;
  }
  tablecell(token) {
    const content = this.parser.parseInline(token.tokens);
    const type = token.header ? "th" : "td";
    const tag2 = token.align ? `<${type} align="${token.align}">` : `<${type}>`;
    return tag2 + content + `</${type}>
`;
  }
  /**
   * span level renderer
   */
  strong({ tokens }) {
    return `<strong>${this.parser.parseInline(tokens)}</strong>`;
  }
  em({ tokens }) {
    return `<em>${this.parser.parseInline(tokens)}</em>`;
  }
  codespan({ text: text2 }) {
    return `<code>${escape2(text2, true)}</code>`;
  }
  br(token) {
    return "<br>";
  }
  del({ tokens }) {
    return `<del>${this.parser.parseInline(tokens)}</del>`;
  }
  link({ href, title, tokens }) {
    const text2 = this.parser.parseInline(tokens);
    const cleanHref = cleanUrl(href);
    if (cleanHref === null) {
      return text2;
    }
    href = cleanHref;
    let out = '<a href="' + href + '"';
    if (title) {
      out += ' title="' + escape2(title) + '"';
    }
    out += ">" + text2 + "</a>";
    return out;
  }
  image({ href, title, text: text2, tokens }) {
    if (tokens) {
      text2 = this.parser.parseInline(tokens, this.parser.textRenderer);
    }
    const cleanHref = cleanUrl(href);
    if (cleanHref === null) {
      return escape2(text2);
    }
    href = cleanHref;
    let out = `<img src="${href}" alt="${text2}"`;
    if (title) {
      out += ` title="${escape2(title)}"`;
    }
    out += ">";
    return out;
  }
  text(token) {
    return "tokens" in token && token.tokens ? this.parser.parseInline(token.tokens) : "escaped" in token && token.escaped ? token.text : escape2(token.text);
  }
};
var _TextRenderer = class {
  // no need for block level renderers
  strong({ text: text2 }) {
    return text2;
  }
  em({ text: text2 }) {
    return text2;
  }
  codespan({ text: text2 }) {
    return text2;
  }
  del({ text: text2 }) {
    return text2;
  }
  html({ text: text2 }) {
    return text2;
  }
  text({ text: text2 }) {
    return text2;
  }
  link({ text: text2 }) {
    return "" + text2;
  }
  image({ text: text2 }) {
    return "" + text2;
  }
  br() {
    return "";
  }
};
var _Parser = class __Parser {
  options;
  renderer;
  textRenderer;
  constructor(options2) {
    this.options = options2 || _defaults;
    this.options.renderer = this.options.renderer || new _Renderer();
    this.renderer = this.options.renderer;
    this.renderer.options = this.options;
    this.renderer.parser = this;
    this.textRenderer = new _TextRenderer();
  }
  /**
   * Static Parse Method
   */
  static parse(tokens, options2) {
    const parser2 = new __Parser(options2);
    return parser2.parse(tokens);
  }
  /**
   * Static Parse Inline Method
   */
  static parseInline(tokens, options2) {
    const parser2 = new __Parser(options2);
    return parser2.parseInline(tokens);
  }
  /**
   * Parse Loop
   */
  parse(tokens, top = true) {
    let out = "";
    for (let i = 0; i < tokens.length; i++) {
      const anyToken = tokens[i];
      if (this.options.extensions?.renderers?.[anyToken.type]) {
        const genericToken = anyToken;
        const ret = this.options.extensions.renderers[genericToken.type].call({ parser: this }, genericToken);
        if (ret !== false || !["space", "hr", "heading", "code", "table", "blockquote", "list", "html", "paragraph", "text"].includes(genericToken.type)) {
          out += ret || "";
          continue;
        }
      }
      const token = anyToken;
      switch (token.type) {
        case "space": {
          out += this.renderer.space(token);
          continue;
        }
        case "hr": {
          out += this.renderer.hr(token);
          continue;
        }
        case "heading": {
          out += this.renderer.heading(token);
          continue;
        }
        case "code": {
          out += this.renderer.code(token);
          continue;
        }
        case "table": {
          out += this.renderer.table(token);
          continue;
        }
        case "blockquote": {
          out += this.renderer.blockquote(token);
          continue;
        }
        case "list": {
          out += this.renderer.list(token);
          continue;
        }
        case "html": {
          out += this.renderer.html(token);
          continue;
        }
        case "paragraph": {
          out += this.renderer.paragraph(token);
          continue;
        }
        case "text": {
          let textToken = token;
          let body = this.renderer.text(textToken);
          while (i + 1 < tokens.length && tokens[i + 1].type === "text") {
            textToken = tokens[++i];
            body += "\n" + this.renderer.text(textToken);
          }
          if (top) {
            out += this.renderer.paragraph({
              type: "paragraph",
              raw: body,
              text: body,
              tokens: [{ type: "text", raw: body, text: body, escaped: true }]
            });
          } else {
            out += body;
          }
          continue;
        }
        default: {
          const errMsg = 'Token with "' + token.type + '" type was not found.';
          if (this.options.silent) {
            console.error(errMsg);
            return "";
          } else {
            throw new Error(errMsg);
          }
        }
      }
    }
    return out;
  }
  /**
   * Parse Inline Tokens
   */
  parseInline(tokens, renderer = this.renderer) {
    let out = "";
    for (let i = 0; i < tokens.length; i++) {
      const anyToken = tokens[i];
      if (this.options.extensions?.renderers?.[anyToken.type]) {
        const ret = this.options.extensions.renderers[anyToken.type].call({ parser: this }, anyToken);
        if (ret !== false || !["escape", "html", "link", "image", "strong", "em", "codespan", "br", "del", "text"].includes(anyToken.type)) {
          out += ret || "";
          continue;
        }
      }
      const token = anyToken;
      switch (token.type) {
        case "escape": {
          out += renderer.text(token);
          break;
        }
        case "html": {
          out += renderer.html(token);
          break;
        }
        case "link": {
          out += renderer.link(token);
          break;
        }
        case "image": {
          out += renderer.image(token);
          break;
        }
        case "strong": {
          out += renderer.strong(token);
          break;
        }
        case "em": {
          out += renderer.em(token);
          break;
        }
        case "codespan": {
          out += renderer.codespan(token);
          break;
        }
        case "br": {
          out += renderer.br(token);
          break;
        }
        case "del": {
          out += renderer.del(token);
          break;
        }
        case "text": {
          out += renderer.text(token);
          break;
        }
        default: {
          const errMsg = 'Token with "' + token.type + '" type was not found.';
          if (this.options.silent) {
            console.error(errMsg);
            return "";
          } else {
            throw new Error(errMsg);
          }
        }
      }
    }
    return out;
  }
};
var _Hooks = class {
  options;
  block;
  constructor(options2) {
    this.options = options2 || _defaults;
  }
  static passThroughHooks = /* @__PURE__ */ new Set([
    "preprocess",
    "postprocess",
    "processAllTokens"
  ]);
  /**
   * Process markdown before marked
   */
  preprocess(markdown) {
    return markdown;
  }
  /**
   * Process HTML after marked is finished
   */
  postprocess(html22) {
    return html22;
  }
  /**
   * Process all tokens before walk tokens
   */
  processAllTokens(tokens) {
    return tokens;
  }
  /**
   * Provide function to tokenize markdown
   */
  provideLexer() {
    return this.block ? _Lexer.lex : _Lexer.lexInline;
  }
  /**
   * Provide function to parse tokens
   */
  provideParser() {
    return this.block ? _Parser.parse : _Parser.parseInline;
  }
};
var Marked = class {
  defaults = _getDefaults();
  options = this.setOptions;
  parse = this.parseMarkdown(true);
  parseInline = this.parseMarkdown(false);
  Parser = _Parser;
  Renderer = _Renderer;
  TextRenderer = _TextRenderer;
  Lexer = _Lexer;
  Tokenizer = _Tokenizer;
  Hooks = _Hooks;
  constructor(...args) {
    this.use(...args);
  }
  /**
   * Run callback for every token
   */
  walkTokens(tokens, callback) {
    let values = [];
    for (const token of tokens) {
      values = values.concat(callback.call(this, token));
      switch (token.type) {
        case "table": {
          const tableToken = token;
          for (const cell of tableToken.header) {
            values = values.concat(this.walkTokens(cell.tokens, callback));
          }
          for (const row of tableToken.rows) {
            for (const cell of row) {
              values = values.concat(this.walkTokens(cell.tokens, callback));
            }
          }
          break;
        }
        case "list": {
          const listToken = token;
          values = values.concat(this.walkTokens(listToken.items, callback));
          break;
        }
        default: {
          const genericToken = token;
          if (this.defaults.extensions?.childTokens?.[genericToken.type]) {
            this.defaults.extensions.childTokens[genericToken.type].forEach((childTokens) => {
              const tokens2 = genericToken[childTokens].flat(Infinity);
              values = values.concat(this.walkTokens(tokens2, callback));
            });
          } else if (genericToken.tokens) {
            values = values.concat(this.walkTokens(genericToken.tokens, callback));
          }
        }
      }
    }
    return values;
  }
  use(...args) {
    const extensions = this.defaults.extensions || { renderers: {}, childTokens: {} };
    args.forEach((pack) => {
      const opts = { ...pack };
      opts.async = this.defaults.async || opts.async || false;
      if (pack.extensions) {
        pack.extensions.forEach((ext) => {
          if (!ext.name) {
            throw new Error("extension name required");
          }
          if ("renderer" in ext) {
            const prevRenderer = extensions.renderers[ext.name];
            if (prevRenderer) {
              extensions.renderers[ext.name] = function(...args2) {
                let ret = ext.renderer.apply(this, args2);
                if (ret === false) {
                  ret = prevRenderer.apply(this, args2);
                }
                return ret;
              };
            } else {
              extensions.renderers[ext.name] = ext.renderer;
            }
          }
          if ("tokenizer" in ext) {
            if (!ext.level || ext.level !== "block" && ext.level !== "inline") {
              throw new Error("extension level must be 'block' or 'inline'");
            }
            const extLevel = extensions[ext.level];
            if (extLevel) {
              extLevel.unshift(ext.tokenizer);
            } else {
              extensions[ext.level] = [ext.tokenizer];
            }
            if (ext.start) {
              if (ext.level === "block") {
                if (extensions.startBlock) {
                  extensions.startBlock.push(ext.start);
                } else {
                  extensions.startBlock = [ext.start];
                }
              } else if (ext.level === "inline") {
                if (extensions.startInline) {
                  extensions.startInline.push(ext.start);
                } else {
                  extensions.startInline = [ext.start];
                }
              }
            }
          }
          if ("childTokens" in ext && ext.childTokens) {
            extensions.childTokens[ext.name] = ext.childTokens;
          }
        });
        opts.extensions = extensions;
      }
      if (pack.renderer) {
        const renderer = this.defaults.renderer || new _Renderer(this.defaults);
        for (const prop in pack.renderer) {
          if (!(prop in renderer)) {
            throw new Error(`renderer '${prop}' does not exist`);
          }
          if (["options", "parser"].includes(prop)) {
            continue;
          }
          const rendererProp = prop;
          const rendererFunc = pack.renderer[rendererProp];
          const prevRenderer = renderer[rendererProp];
          renderer[rendererProp] = (...args2) => {
            let ret = rendererFunc.apply(renderer, args2);
            if (ret === false) {
              ret = prevRenderer.apply(renderer, args2);
            }
            return ret || "";
          };
        }
        opts.renderer = renderer;
      }
      if (pack.tokenizer) {
        const tokenizer = this.defaults.tokenizer || new _Tokenizer(this.defaults);
        for (const prop in pack.tokenizer) {
          if (!(prop in tokenizer)) {
            throw new Error(`tokenizer '${prop}' does not exist`);
          }
          if (["options", "rules", "lexer"].includes(prop)) {
            continue;
          }
          const tokenizerProp = prop;
          const tokenizerFunc = pack.tokenizer[tokenizerProp];
          const prevTokenizer = tokenizer[tokenizerProp];
          tokenizer[tokenizerProp] = (...args2) => {
            let ret = tokenizerFunc.apply(tokenizer, args2);
            if (ret === false) {
              ret = prevTokenizer.apply(tokenizer, args2);
            }
            return ret;
          };
        }
        opts.tokenizer = tokenizer;
      }
      if (pack.hooks) {
        const hooks = this.defaults.hooks || new _Hooks();
        for (const prop in pack.hooks) {
          if (!(prop in hooks)) {
            throw new Error(`hook '${prop}' does not exist`);
          }
          if (["options", "block"].includes(prop)) {
            continue;
          }
          const hooksProp = prop;
          const hooksFunc = pack.hooks[hooksProp];
          const prevHook = hooks[hooksProp];
          if (_Hooks.passThroughHooks.has(prop)) {
            hooks[hooksProp] = (arg) => {
              if (this.defaults.async) {
                return Promise.resolve(hooksFunc.call(hooks, arg)).then((ret2) => {
                  return prevHook.call(hooks, ret2);
                });
              }
              const ret = hooksFunc.call(hooks, arg);
              return prevHook.call(hooks, ret);
            };
          } else {
            hooks[hooksProp] = (...args2) => {
              let ret = hooksFunc.apply(hooks, args2);
              if (ret === false) {
                ret = prevHook.apply(hooks, args2);
              }
              return ret;
            };
          }
        }
        opts.hooks = hooks;
      }
      if (pack.walkTokens) {
        const walkTokens2 = this.defaults.walkTokens;
        const packWalktokens = pack.walkTokens;
        opts.walkTokens = function(token) {
          let values = [];
          values.push(packWalktokens.call(this, token));
          if (walkTokens2) {
            values = values.concat(walkTokens2.call(this, token));
          }
          return values;
        };
      }
      this.defaults = { ...this.defaults, ...opts };
    });
    return this;
  }
  setOptions(opt) {
    this.defaults = { ...this.defaults, ...opt };
    return this;
  }
  lexer(src, options2) {
    return _Lexer.lex(src, options2 ?? this.defaults);
  }
  parser(tokens, options2) {
    return _Parser.parse(tokens, options2 ?? this.defaults);
  }
  parseMarkdown(blockType) {
    const parse2 = (src, options2) => {
      const origOpt = { ...options2 };
      const opt = { ...this.defaults, ...origOpt };
      const throwError = this.onError(!!opt.silent, !!opt.async);
      if (this.defaults.async === true && origOpt.async === false) {
        return throwError(new Error("marked(): The async option was set to true by an extension. Remove async: false from the parse options object to return a Promise."));
      }
      if (typeof src === "undefined" || src === null) {
        return throwError(new Error("marked(): input parameter is undefined or null"));
      }
      if (typeof src !== "string") {
        return throwError(new Error("marked(): input parameter is of type " + Object.prototype.toString.call(src) + ", string expected"));
      }
      if (opt.hooks) {
        opt.hooks.options = opt;
        opt.hooks.block = blockType;
      }
      const lexer2 = opt.hooks ? opt.hooks.provideLexer() : blockType ? _Lexer.lex : _Lexer.lexInline;
      const parser2 = opt.hooks ? opt.hooks.provideParser() : blockType ? _Parser.parse : _Parser.parseInline;
      if (opt.async) {
        return Promise.resolve(opt.hooks ? opt.hooks.preprocess(src) : src).then((src2) => lexer2(src2, opt)).then((tokens) => opt.hooks ? opt.hooks.processAllTokens(tokens) : tokens).then((tokens) => opt.walkTokens ? Promise.all(this.walkTokens(tokens, opt.walkTokens)).then(() => tokens) : tokens).then((tokens) => parser2(tokens, opt)).then((html22) => opt.hooks ? opt.hooks.postprocess(html22) : html22).catch(throwError);
      }
      try {
        if (opt.hooks) {
          src = opt.hooks.preprocess(src);
        }
        let tokens = lexer2(src, opt);
        if (opt.hooks) {
          tokens = opt.hooks.processAllTokens(tokens);
        }
        if (opt.walkTokens) {
          this.walkTokens(tokens, opt.walkTokens);
        }
        let html22 = parser2(tokens, opt);
        if (opt.hooks) {
          html22 = opt.hooks.postprocess(html22);
        }
        return html22;
      } catch (e) {
        return throwError(e);
      }
    };
    return parse2;
  }
  onError(silent, async) {
    return (e) => {
      e.message += "\nPlease report this to https://github.com/markedjs/marked.";
      if (silent) {
        const msg = "<p>An error occurred:</p><pre>" + escape2(e.message + "", true) + "</pre>";
        if (async) {
          return Promise.resolve(msg);
        }
        return msg;
      }
      if (async) {
        return Promise.reject(e);
      }
      throw e;
    };
  }
};
var markedInstance = new Marked();
function marked(src, opt) {
  return markedInstance.parse(src, opt);
}
marked.options = marked.setOptions = function(options2) {
  markedInstance.setOptions(options2);
  marked.defaults = markedInstance.defaults;
  changeDefaults(marked.defaults);
  return marked;
};
marked.getDefaults = _getDefaults;
marked.defaults = _defaults;
marked.use = function(...args) {
  markedInstance.use(...args);
  marked.defaults = markedInstance.defaults;
  changeDefaults(marked.defaults);
  return marked;
};
marked.walkTokens = function(tokens, callback) {
  return markedInstance.walkTokens(tokens, callback);
};
marked.parseInline = markedInstance.parseInline;
marked.Parser = _Parser;
marked.parser = _Parser.parse;
marked.Renderer = _Renderer;
marked.TextRenderer = _TextRenderer;
marked.Lexer = _Lexer;
marked.lexer = _Lexer.lex;
marked.Tokenizer = _Tokenizer;
marked.Hooks = _Hooks;
marked.parse = marked;
var options = marked.options;
var setOptions = marked.setOptions;
var use = marked.use;
var walkTokens = marked.walkTokens;
var parseInline = marked.parseInline;
var parser = _Parser.parse;
var lexer = _Lexer.lex;

// src/shared/providers.ts
var PROVIDERS = [
  {
    id: "doubao",
    label: "\u8C46\u5305",
    enabled: true,
    category: "chat",
    homeUrl: "https://www.doubao.com/chat",
    urlPatterns: ["https://www.doubao.com/chat*", "https://www.doubao.com/*"],
    colorClass: "provider-doubao",
    capabilities: { text: true, images: true, attachments: true, cancel: true }
  },
  {
    id: "deepseek",
    label: "DeepSeek",
    enabled: true,
    category: "chat",
    homeUrl: "https://chat.deepseek.com/",
    urlPatterns: ["https://chat.deepseek.com/*"],
    colorClass: "provider-deepseek",
    capabilities: { text: true, images: true, attachments: true, cancel: true }
  },
  {
    id: "kimi",
    label: "Kimi",
    enabled: true,
    category: "chat",
    homeUrl: "https://www.kimi.com/",
    urlPatterns: ["https://www.kimi.com/*"],
    colorClass: "provider-kimi",
    capabilities: { text: true, images: true, attachments: true, cancel: true }
  },
  {
    id: "qwen",
    label: "\u5343\u95EE",
    enabled: true,
    category: "chat",
    homeUrl: "https://www.qianwen.com/",
    urlPatterns: ["https://www.qianwen.com/*"],
    colorClass: "provider-qwen",
    capabilities: { text: true, images: false, attachments: false, cancel: true }
  },
  {
    id: "zhipu",
    label: "\u667A\u8C31\u6E05\u8A00",
    enabled: true,
    category: "chat",
    homeUrl: "https://chatglm.cn/",
    urlPatterns: ["https://chatglm.cn/*", "https://original.chatglm.cn/*"],
    colorClass: "provider-zhipu",
    capabilities: { text: true, images: true, attachments: true, cancel: true }
  },
  {
    id: "gpt",
    label: "GPT",
    enabled: true,
    category: "chat",
    homeUrl: "https://chatgpt.com/",
    urlPatterns: ["https://chatgpt.com/*"],
    colorClass: "provider-gpt",
    capabilities: { text: true, images: true, attachments: true, cancel: true }
  },
  {
    id: "gemini",
    label: "Gemini",
    enabled: true,
    category: "chat",
    homeUrl: "https://gemini.google.com/app",
    urlPatterns: ["https://gemini.google.com/*"],
    colorClass: "provider-gemini",
    capabilities: { text: true, images: true, attachments: true, cancel: true }
  },
  {
    id: "grok",
    label: "Grok",
    enabled: true,
    category: "chat",
    homeUrl: "https://grok.com/",
    urlPatterns: ["https://grok.com/*"],
    colorClass: "provider-grok",
    capabilities: { text: true, images: true, attachments: true, cancel: true }
  },
  {
    id: "wenxin",
    label: "\u6587\u5FC3",
    enabled: true,
    category: "chat",
    homeUrl: "https://wenxin.baidu.com/",
    urlPatterns: ["https://wenxin.baidu.com/*"],
    colorClass: "provider-wenxin",
    iconFile: "wenxin.png",
    capabilities: { text: true, images: false, attachments: false, cancel: true }
  },
  {
    id: "yuanbao",
    label: "\u5143\u5B9D",
    enabled: true,
    category: "chat",
    homeUrl: "https://yuanbao.tencent.com/chat",
    urlPatterns: ["https://yuanbao.tencent.com/*"],
    colorClass: "provider-yuanbao",
    iconFile: "yuanbao.png",
    capabilities: { text: true, images: false, attachments: false, cancel: true }
  },
  {
    id: "minimax",
    label: "MiniMax",
    enabled: true,
    category: "agent",
    homeUrl: "https://agent.minimax.cn/",
    urlPatterns: ["https://agent.minimax.cn/*"],
    colorClass: "provider-minimax",
    iconFile: "minimax.png",
    capabilities: { text: true, images: false, attachments: false, cancel: true }
  },
  {
    id: "workbuddy",
    label: "WorkBuddy",
    enabled: true,
    category: "agent",
    homeUrl: "https://www.workbuddy.cn/app",
    urlPatterns: ["https://www.workbuddy.cn/*", "https://workbuddy.cn/*"],
    colorClass: "provider-workbuddy",
    iconFile: "workbuddy.svg",
    capabilities: { text: true, images: true, attachments: true, cancel: true }
  },
  {
    id: "qwenwork",
    label: "\u5343\u95EE\u529E\u516C",
    enabled: true,
    category: "agent",
    homeUrl: "https://qwenwork.cn/app/",
    urlPatterns: ["https://qwenwork.cn/*", "https://www.qwenwork.cn/*"],
    colorClass: "provider-qwenwork",
    iconFile: "qwenwork.svg",
    capabilities: { text: true, images: true, attachments: true, cancel: true }
  }
];
var providerById = Object.fromEntries(PROVIDERS.map((provider) => [provider.id, provider]));

// src/shared/storage.ts
var BUILTIN_EXPERT_PRESETS = [
  { id: "builtin-expert-1", name: "\u4EA7\u54C1\u603B\u76D1", prompt: "\u4ECE\u7528\u6237\u95EE\u9898\u3001\u4EF7\u503C\u4E3B\u5F20\u3001\u9700\u6C42\u4F18\u5148\u7EA7\u3001\u53EF\u9A8C\u8BC1\u7684 MVP\u3001\u5546\u4E1A\u95ED\u73AF\u548C\u673A\u4F1A\u6210\u672C\u51FA\u53D1\uFF0C\u660E\u786E\u51B3\u7B56\u5EFA\u8BAE\u4E0E\u653E\u5F03\u9879\u3002", createdAt: 17672256e5, updatedAt: 17672256e5 },
  { id: "builtin-expert-2", name: "\u7CFB\u7EDF\u67B6\u6784\u5E08", prompt: "\u4ECE\u7CFB\u7EDF\u8FB9\u754C\u3001\u6280\u672F\u9009\u578B\u3001\u6570\u636E\u6D41\u3001\u6027\u80FD\u4E0E\u53EF\u9760\u6027\u3001\u6269\u5C55\u6210\u672C\u3001\u6545\u969C\u6062\u590D\u4E0E\u5B89\u5168\u6027\u8BC4\u4F30\u65B9\u6848\uFF0C\u63D0\u51FA\u53EF\u843D\u5730\u7684\u67B6\u6784\u53D6\u820D\u3002", createdAt: 17672256e5, updatedAt: 17672256e5 },
  { id: "builtin-expert-3", name: "\u9B54\u9B3C\u4EE3\u8A00\u4EBA", prompt: "\u4E3B\u52A8\u5BFB\u627E\u903B\u8F91\u7F3A\u9677\u3001\u9690\u85CF\u524D\u63D0\u3001\u53CD\u4F8B\u3001\u5931\u8D25\u8DEF\u5F84\u53CA\u5408\u89C4\u4E0E\u5B89\u5168\u98CE\u9669\uFF1B\u5148\u9648\u8FF0\u53CD\u65B9\u6700\u5F3A\u8BBA\u8BC1\uFF0C\u518D\u63D0\u51FA\u53EF\u9A8C\u8BC1\u7684\u4FEE\u6B63\u529E\u6CD5\u3002", createdAt: 17672256e5, updatedAt: 17672256e5 },
  { id: "builtin-expert-4", name: "\u589E\u957F\u8FD0\u8425\u4E13\u5BB6", prompt: "\u5206\u6790\u76EE\u6807\u4EBA\u7FA4\u3001\u51B7\u542F\u52A8\u6E20\u9053\u3001\u8F6C\u5316\u6F0F\u6597\u3001\u7559\u5B58\u673A\u5236\u3001\u589E\u957F\u5B9E\u9A8C\u4E0E\u53EF\u8861\u91CF\u6307\u6807\uFF0C\u6CE8\u610F\u83B7\u5BA2\u6210\u672C\u548C\u589E\u957F\u8D28\u91CF\u3002", createdAt: 17672256e5, updatedAt: 17672256e5 },
  { id: "builtin-expert-5", name: "\u7528\u6237\u4F53\u9A8C\u8BBE\u8BA1\u5E08", prompt: "\u5173\u6CE8\u7528\u6237\u76EE\u6807\u3001\u4EFB\u52A1\u8DEF\u5F84\u3001\u4EA4\u4E92\u53CD\u9988\u3001\u8BA4\u77E5\u8D1F\u62C5\u3001\u4FE1\u606F\u5C42\u7EA7\u3001\u53EF\u8BBF\u95EE\u6027\u4E0E\u89C6\u89C9\u4E00\u81F4\u6027\uFF0C\u63D0\u51FA\u53EF\u6D4B\u8BD5\u7684\u539F\u578B\u6539\u8FDB\u3002", createdAt: 17672256e5, updatedAt: 17672256e5 },
  { id: "builtin-expert-6", name: "\u7B2C\u4E00\u6027\u539F\u7406\u601D\u8003\u8005", prompt: "\u660E\u786E\u95EE\u9898\u5B9A\u4E49\uFF0C\u62C6\u9664\u672A\u7ECF\u8BC1\u660E\u7684\u5047\u8BBE\uFF0C\u4ECE\u57FA\u672C\u7EA6\u675F\u4E0E\u53EF\u9A8C\u8BC1\u4E8B\u5B9E\u63A8\u5BFC\u89E3\u6CD5\uFF0C\u5E76\u533A\u5206\u4E8B\u5B9E\u3001\u63A8\u8BBA\u4E0E\u731C\u60F3\u3002", createdAt: 17672256e5, updatedAt: 17672256e5 }
];
var STORAGE_KEY = "multiAiRoundtableStateV2";
var LEGACY_STORAGE_KEY = "multiAiRoundtableStateV1";
var DEFAULT_STATE = {
  activeMode: "qa",
  lastGameMode: "werewolf",
  settings: {
    replyAcceleration: true,
    replyAccelerationMode: "background_pump",
    spectatorGodView: false,
    qaProviders: ["doubao", "deepseek"],
    qaPresetByProvider: {},
    roundtableProviders: ["doubao", "deepseek"],
    werewolfProviders: ["doubao", "deepseek", "kimi", "qwen", "zhipu", "gpt", "gemini", "grok"],
    clocktowerProviders: ["doubao", "deepseek", "kimi", "qwen", "zhipu", "gpt", "gemini", "grok"],
    undercoverProviders: ["doubao", "deepseek", "kimi", "qwen", "zhipu", "gpt"],
    soupHostProvider: "deepseek",
    soupProviders: ["doubao", "kimi", "qwen"],
    expertPresetByProvider: {}
  },
  expertPresets: structuredClone(BUILTIN_EXPERT_PRESETS),
  conversations: [],
  activeConversationIds: {},
  werewolfGames: [],
  werewolfSetup: {
    playerCount: 6,
    providerIds: ["doubao", "deepseek", "kimi", "qwen", "zhipu", "gpt"],
    includeHuman: false,
    humanSeat: 0,
    presetId: "werewolf-v1-6"
  },
  clocktowerGames: [],
  clocktowerSetup: {
    playerCount: 6,
    providerIds: ["doubao", "deepseek", "kimi", "qwen", "zhipu", "gpt"],
    includeHuman: false,
    humanSeat: 0,
    scriptId: "trouble-brewing",
    setupMode: "curated"
  },
  undercoverGames: [],
  undercoverSetup: {
    playerCount: 5,
    providerIds: ["doubao", "deepseek", "kimi", "qwen", "zhipu"],
    includeHuman: false,
    humanSeat: 0,
    undercoverCount: 1
  },
  soupGames: [],
  soupSetup: {
    detectiveCount: 3,
    hostProviderId: "deepseek",
    detectiveProviderIds: ["doubao", "kimi", "qwen"],
    includeHuman: false,
    humanSeat: 0,
    maxQuestions: 8,
    puzzleId: "ai_host",
    aiPuzzleDifficulty: "medium"
  },
  archivedLeaderboardGames: [],
  soupPuzzleHistory: []
};
function createConversationSession(mode) {
  const now = Date.now();
  return {
    id: `session-${crypto.randomUUID()}`,
    mode,
    title: "\u65B0\u4F1A\u8BDD",
    createdAt: now,
    updatedAt: now,
    messages: [],
    bindings: {},
    needsFreshConversations: true,
    rounds: 2,
    roundtableStyle: "free",
    checkpointMode: "off",
    expertInitializedProviders: []
  };
}
function legacySession(mode, messages, rounds = 2, bindings = {}, needsFresh = true) {
  const session = createConversationSession(mode);
  session.messages = messages;
  session.rounds = rounds;
  session.bindings = bindings;
  session.needsFreshConversations = needsFresh;
  session.title = messages.find((message) => message.role === "user")?.text.trim().slice(0, 32) || "\u65B0\u4F1A\u8BDD";
  return session;
}
function migrateLegacy(legacy) {
  const qa = legacySession("qa", legacy.qaMessages ?? [], 2, {}, !legacy.qaMessages?.length);
  const roundtable = legacySession(
    "roundtable",
    legacy.roundtableMessages ?? [],
    Math.max(1, Math.min(99, Number(legacy.roundtableRounds) || 2)),
    legacy.roundtableBindings ?? {},
    legacy.roundtableNeedsFreshConversations ?? !legacy.roundtableMessages?.length
  );
  const expert = createConversationSession("expert");
  return {
    ...structuredClone(DEFAULT_STATE),
    activeMode: legacy.activeMode ?? "qa",
    settings: {
      ...structuredClone(DEFAULT_STATE.settings),
      qaProviders: legacy.settings?.qaProviders ?? DEFAULT_STATE.settings.qaProviders,
      roundtableProviders: legacy.settings?.roundtableProviders ?? DEFAULT_STATE.settings.roundtableProviders
    },
    conversations: [qa, roundtable, expert],
    activeConversationIds: { qa: qa.id, roundtable: roundtable.id, expert: expert.id }
  };
}
function normalizeSoupSetup(stored) {
  if (!stored) return structuredClone(DEFAULT_STATE.soupSetup);
  return stored.puzzleId === "ai_host" || stored.puzzleId === "custom" ? stored : { ...stored, puzzleId: "ai_host" };
}
function normalizeLoadedState(stored) {
  const activeMode = stored.activeMode === "fog_council" ? "clocktower" : stored.activeMode ?? "qa";
  const legacyDisabledAcceleration = stored.settings?.replyAcceleration === false && !stored.settings?.replyAccelerationMode;
  return {
    ...DEFAULT_STATE,
    ...stored,
    activeMode,
    lastGameMode: stored.lastGameMode ?? (activeMode === "werewolf" || activeMode === "clocktower" || activeMode === "undercover" || activeMode === "soup" || activeMode === "leaderboard" ? activeMode : "werewolf"),
    settings: {
      replyAcceleration: stored.settings?.replyAcceleration ?? true,
      replyAccelerationMode: legacyDisabledAcceleration ? "background_pump" : stored.settings?.replyAccelerationMode ?? "background_pump",
      spectatorGodView: stored.settings?.spectatorGodView ?? false,
      qaProviders: stored.settings?.qaProviders ?? DEFAULT_STATE.settings.qaProviders,
      qaPresetByProvider: stored.settings?.qaPresetByProvider ?? {},
      roundtableProviders: stored.settings?.roundtableProviders ?? DEFAULT_STATE.settings.roundtableProviders,
      werewolfProviders: stored.settings?.werewolfProviders ?? DEFAULT_STATE.settings.werewolfProviders,
      clocktowerProviders: stored.settings?.clocktowerProviders ?? DEFAULT_STATE.settings.clocktowerProviders,
      undercoverProviders: stored.settings?.undercoverProviders ?? DEFAULT_STATE.settings.undercoverProviders,
      soupHostProvider: stored.settings?.soupHostProvider ?? DEFAULT_STATE.settings.soupHostProvider,
      soupProviders: stored.settings?.soupProviders ?? DEFAULT_STATE.settings.soupProviders,
      expertPresetByProvider: stored.settings?.expertPresetByProvider ?? {}
    },
    expertPresets: stored.expertPresets ?? structuredClone(BUILTIN_EXPERT_PRESETS),
    conversations: stored.conversations ?? [],
    activeConversationIds: stored.activeConversationIds ?? {},
    werewolfGames: stored.werewolfGames ?? [],
    activeWerewolfGameId: stored.activeWerewolfGameId,
    werewolfSetup: stored.werewolfSetup ?? structuredClone(DEFAULT_STATE.werewolfSetup),
    clocktowerGames: stored.clocktowerGames ?? [],
    activeClocktowerGameId: stored.activeClocktowerGameId,
    clocktowerSetup: stored.clocktowerSetup ?? structuredClone(DEFAULT_STATE.clocktowerSetup),
    undercoverGames: stored.undercoverGames ?? [],
    activeUndercoverGameId: stored.activeUndercoverGameId,
    undercoverSetup: stored.undercoverSetup ?? structuredClone(DEFAULT_STATE.undercoverSetup),
    soupGames: stored.soupGames ?? [],
    activeSoupGameId: stored.activeSoupGameId,
    soupSetup: normalizeSoupSetup(stored.soupSetup),
    archivedLeaderboardGames: Array.isArray(stored.archivedLeaderboardGames) ? stored.archivedLeaderboardGames : [],
    soupPuzzleHistory: Array.isArray(stored.soupPuzzleHistory) ? stored.soupPuzzleHistory : []
  };
}
async function loadState() {
  const result = await chrome.storage.local.get([STORAGE_KEY, LEGACY_STORAGE_KEY]);
  const stored = result[STORAGE_KEY];
  if (!stored) {
    const legacy = result[LEGACY_STORAGE_KEY];
    return legacy ? migrateLegacy(legacy) : structuredClone(DEFAULT_STATE);
  }
  return normalizeLoadedState(stored);
}

// src/sidepanel/expert-transfer.ts
function buildExpertPresetTransferFile(presets) {
  return {
    type: "multi-ai-roundtable-expert-presets",
    version: 1,
    exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
    experts: presets.map(({ name, prompt }) => ({ name, prompt }))
  };
}
function parseExpertPresetTransferFile(text2) {
  let parsed;
  try {
    parsed = JSON.parse(text2);
  } catch {
    throw new Error("JSON \u6587\u4EF6\u683C\u5F0F\u65E0\u6548\u3002");
  }
  const rawExperts = Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" && Array.isArray(parsed.experts) ? parsed.experts : void 0;
  if (!rawExperts) throw new Error("JSON \u4E2D\u6CA1\u6709\u627E\u5230 experts \u4E13\u5BB6\u5217\u8868\u3002");
  if (rawExperts.length === 0) throw new Error("JSON \u4E2D\u6CA1\u6709\u53EF\u5BFC\u5165\u7684\u4E13\u5BB6\u3002");
  if (rawExperts.length > 500) throw new Error("\u5355\u6B21\u6700\u591A\u5BFC\u5165 500 \u4E2A\u4E13\u5BB6\u3002");
  const deduped = /* @__PURE__ */ new Map();
  rawExperts.forEach((item, index) => {
    if (!item || typeof item !== "object") throw new Error(`\u7B2C ${index + 1} \u4E2A\u4E13\u5BB6\u683C\u5F0F\u65E0\u6548\u3002`);
    const name = typeof item.name === "string" ? item.name.trim() : "";
    const prompt = typeof item.prompt === "string" ? item.prompt.trim() : "";
    if (!name || !prompt) throw new Error(`\u7B2C ${index + 1} \u4E2A\u4E13\u5BB6\u7F3A\u5C11\u540D\u79F0\u6216\u9884\u8BBE\u63D0\u793A\u8BCD\u3002`);
    if (name.length > 60) throw new Error(`\u7B2C ${index + 1} \u4E2A\u4E13\u5BB6\u540D\u79F0\u8D85\u8FC7 60 \u4E2A\u5B57\u7B26\u3002`);
    if (prompt.length > 5e5) throw new Error(`\u7B2C ${index + 1} \u4E2A\u4E13\u5BB6\u63D0\u793A\u8BCD\u8FC7\u957F\u3002`);
    deduped.set(name.toLocaleLowerCase(), { name, prompt });
  });
  return [...deduped.values()];
}
function mergeExpertPresets(existing, incoming, now, createId) {
  const presets = existing.map((preset) => ({ ...preset }));
  const byName = new Map(presets.map((preset, index) => [preset.name.trim().toLocaleLowerCase(), index]));
  let added = 0;
  let updated = 0;
  let unchanged = 0;
  for (const item of incoming) {
    const key = item.name.trim().toLocaleLowerCase();
    const index = byName.get(key);
    if (index === void 0) {
      presets.push({ id: createId(), name: item.name, prompt: item.prompt, createdAt: now, updatedAt: now });
      byName.set(key, presets.length - 1);
      added += 1;
      continue;
    }
    const current = presets[index];
    if (current.name === item.name && current.prompt === item.prompt) {
      unchanged += 1;
      continue;
    }
    presets[index] = { ...current, name: item.name, prompt: item.prompt, updatedAt: now };
    updated += 1;
  }
  return { presets, added, updated, unchanged };
}
function replaceExpertPresets(existing, incoming, now, createId) {
  const result = mergeExpertPresets(existing, incoming, now, createId);
  const names = new Set(incoming.map((item) => item.name.trim().toLocaleLowerCase()));
  return {
    ...result,
    // Preserve IDs for matching names so configured providers keep their preset bindings.
    presets: result.presets.filter((preset) => names.has(preset.name.trim().toLocaleLowerCase()))
  };
}

// src/sidepanel/qiniu-presets.ts
var CLOUD_PRESET_OBJECT_KEY = "multi-ai-roundtable/experts.json";
var CLOUD_PRESET_MAX_BYTES = 5 * 1024 * 1024;
var CLOUD_CONFIG_STORAGE_KEY = "multiAiRoundtableQiniuConfigV1";
var CLOUD_SECRET_SESSION_KEY = "multiAiRoundtableQiniuSecretV1";
var encoder = new TextEncoder();
var emptyHash = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";
function parseQiniuEndpoint(input) {
  let url;
  try {
    url = new URL(input.trim());
  } catch {
    throw new Error("\u4E03\u725B S3 \u5730\u5740\u65E0\u6548\u3002");
  }
  if (url.protocol !== "https:" || url.username || url.password || url.port || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("\u8BF7\u8F93\u5165\u5B8C\u6574\u7684 HTTPS S3 \u5B58\u50A8\u6876\u5730\u5740\uFF0C\u4E0D\u8981\u6DFB\u52A0\u8DEF\u5F84\u3001\u7AEF\u53E3\u6216\u53C2\u6570\u3002");
  }
  const match = /^([a-z0-9][a-z0-9-]*)\.s3\.([a-z0-9-]+)\.qiniucs\.com$/i.exec(url.hostname);
  if (!match) throw new Error("\u5730\u5740\u5E94\u4E3A https://\u5B58\u50A8\u6876.s3.\u533A\u57DF.qiniucs.com");
  return { origin: url.origin, host: url.host, region: match[2] };
}
function hex(bytes) {
  return Array.from(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function sha256(bytes) {
  return hex(await crypto.subtle.digest("SHA-256", bytes));
}
async function hmac(key, content) {
  const material = typeof key === "string" ? encoder.encode(key) : key;
  const imported = await crypto.subtle.importKey("raw", material, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", imported, encoder.encode(content)));
}
async function signedRequest(method, config, body) {
  const { origin, host, region } = parseQiniuEndpoint(config.endpoint);
  const accessKey = config.accessKey.trim();
  const secretKey = config.secretKey.trim();
  if (!accessKey || !secretKey) throw new Error("\u8BF7\u586B\u5199\u4E03\u725B\u4E91 AccessKey \u548C SecretKey\u3002");
  if (!/^[A-Za-z0-9_-]+$/.test(accessKey)) throw new Error("AccessKey \u683C\u5F0F\u65E0\u6548\u3002");
  const uri = "/" + CLOUD_PRESET_OBJECT_KEY.split("/").map(encodeURIComponent).join("/");
  const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const day = stamp.slice(0, 8);
  const hash = method === "PUT" ? await sha256(body ?? new Uint8Array()) : emptyHash;
  const canonicalHeaders = method === "PUT" ? `content-type:application/json
host:${host}
x-amz-content-sha256:${hash}
x-amz-date:${stamp}
` : `host:${host}
x-amz-content-sha256:${hash}
x-amz-date:${stamp}
`;
  const signedHeaders = method === "PUT" ? "content-type;host;x-amz-content-sha256;x-amz-date" : "host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = [method, uri, "", canonicalHeaders, signedHeaders, hash].join("\n");
  const scope = `${day}/${region}/s3/aws4_request`;
  const stringToSign = ["AWS4-HMAC-SHA256", stamp, scope, await sha256(encoder.encode(canonicalRequest))].join("\n");
  let signingKey = await hmac("AWS4" + secretKey, day);
  signingKey = await hmac(signingKey, region);
  signingKey = await hmac(signingKey, "s3");
  signingKey = await hmac(signingKey, "aws4_request");
  const signature = hex(await hmac(signingKey, stringToSign));
  const headers = {
    "x-amz-content-sha256": hash,
    "x-amz-date": stamp,
    Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope},SignedHeaders=${signedHeaders},Signature=${signature}`
  };
  if (method === "PUT") headers["Content-Type"] = "application/json";
  let response;
  try {
    response = await fetch(origin + uri, {
      method,
      headers,
      ...method === "PUT" ? { body } : {},
      credentials: "omit",
      redirect: "error",
      cache: "no-store"
    });
  } catch {
    throw new Error("\u65E0\u6CD5\u8FDE\u63A5\u4E03\u725B S3\u3002\u8BF7\u68C0\u67E5\u5B58\u50A8\u6876 HTTPS \u5730\u5740\u3001\u7F51\u7EDC\u548C\u6269\u5C55\u6743\u9650\u3002");
  }
  if (!response.ok) {
    const raw = (await response.text().catch(() => "")).slice(0, 4096);
    const code = /<Code>([A-Za-z0-9_-]+)<\/Code>/.exec(raw)?.[1];
    throw new Error(`\u4E03\u725B\u4E91 HTTP ${response.status}${code ? " \xB7 " + code : ""}\uFF0C\u8BF7\u6838\u5BF9\u533A\u57DF\u3001\u5BC6\u94A5\u548C\u5B58\u50A8\u7A7A\u95F4\u6743\u9650\u3002`);
  }
  return response;
}
async function uploadExpertPresetsJson(config, text2) {
  const bytes = encoder.encode(text2);
  if (!bytes.length || bytes.length > CLOUD_PRESET_MAX_BYTES) throw new Error("\u9884\u8BBE JSON \u4E3A\u7A7A\u6216\u8D85\u8FC7 5 MiB\u3002");
  await signedRequest("PUT", config, bytes);
}
async function downloadExpertPresetsJson(config) {
  const response = await signedRequest("GET", config);
  const declaredLength = response.headers.get("Content-Length");
  if (declaredLength !== null && Number(declaredLength) > CLOUD_PRESET_MAX_BYTES) {
    await response.body?.cancel();
    throw new Error("\u4E91\u7AEF\u9884\u8BBE JSON \u8D85\u8FC7 5 MiB\uFF0C\u5DF2\u62D2\u7EDD\u4E0B\u8F7D\u3002");
  }
  if (!response.body) throw new Error("\u65E0\u6CD5\u8BFB\u53D6\u4E91\u7AEF\u54CD\u5E94\u6B63\u6587\u3002");
  const reader = response.body.getReader();
  const parts = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > CLOUD_PRESET_MAX_BYTES) throw new Error("\u4E91\u7AEF\u9884\u8BBE JSON \u8D85\u8FC7 5 MiB\uFF0C\u5DF2\u505C\u6B62\u4E0B\u8F7D\u3002");
      parts.push(value);
    }
  } catch (error) {
    await reader.cancel().catch(() => void 0);
    throw error;
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const part of parts) {
    bytes.set(part, offset);
    offset += part.byteLength;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new Error("\u4E91\u7AEF\u9884\u8BBE JSON \u4E0D\u662F\u6709\u6548\u7684 UTF-8 \u6587\u672C\u3002");
  }
}

// src/background/state-store.ts
var mutationTail = Promise.resolve();

// src/background/orchestrator.ts
function resolveDebateRole(session, provider, providers) {
  const explicit = session.debateRoles?.[provider];
  if (explicit) return explicit;
  const index = providers.indexOf(provider);
  if (index < 0) return "pro";
  if (providers.length >= 3 && index === providers.length - 1) return "judge";
  return index % 2 === 0 ? "pro" : "con";
}
function debateRoleLabel(role2) {
  return role2 === "pro" ? "\u6B63\u65B9" : role2 === "con" ? "\u53CD\u65B9" : "\u72EC\u7ACB\u88C1\u5224";
}

// src/game/werewolf/rules.ts
var zeroRoles = () => ({ wolf: 0, villager: 0, seer: 0, witch: 0, hunter: 0 });
function rules(playerCount, roleCounts) {
  return {
    id: `werewolf-v1-${playerCount}`,
    name: `${playerCount} \u4EBA V1`,
    playerCount,
    roleCounts: { ...zeroRoles(), ...roleCounts },
    wolfDiscussionRounds: 2,
    wolfTiePolicy: "revote_then_seeded_random",
    dayVoteTiePolicy: "revote_then_no_exile",
    allowWitchSelfSaveFirstNight: true,
    allowDoublePotionSameNight: false,
    hunterCanShootWhenPoisoned: false,
    revealRoleOnDeath: false,
    wolvesMaySelfKill: true,
    nightDeathLastWords: false,
    dayExileLastWords: true,
    winCondition: "slaughter_edge"
  };
}
var WEREWOLF_RULESETS = [
  rules(6, { wolf: 2, seer: 1, witch: 1, villager: 2 }),
  rules(7, { wolf: 2, seer: 1, witch: 1, hunter: 1, villager: 2 }),
  rules(8, { wolf: 2, seer: 1, witch: 1, hunter: 1, villager: 3 })
];
var WEREWOLF_RULESET_BY_ID = Object.fromEntries(WEREWOLF_RULESETS.map((item) => [item.id, item]));
var ROLE_LABELS = {
  wolf: "\u72FC\u4EBA",
  villager: "\u6751\u6C11",
  seer: "\u9884\u8A00\u5BB6",
  witch: "\u5973\u5DEB",
  hunter: "\u730E\u4EBA"
};

// src/game/werewolf/core.ts
function playerBySeat(game, seat) {
  return game.players.find((player) => player.seat === seat);
}

// src/game/werewolf/context.ts
function canSeeVisibility(game, visibility, viewerSeat, revealAll = false) {
  if (revealAll || game.status === "ended") return true;
  if (visibility.type === "public") return true;
  if (visibility.type === "system") return false;
  if (viewerSeat === void 0) return false;
  const viewer = playerBySeat(game, viewerSeat);
  if (!viewer) return false;
  if (visibility.type === "private") return visibility.seat === viewerSeat;
  return visibility.type === "wolf" && viewer.role === "wolf";
}
function visibleEvents(game, viewerSeat, revealAll = false) {
  return game.events.filter((event) => canSeeVisibility(game, event.visibility, viewerSeat, revealAll));
}
function humanVisibleEvents(game, spectatorGodView = false) {
  const human = game.players.find((player) => player.controller === "human");
  const revealAll = game.status === "ended" || !human && spectatorGodView;
  return visibleEvents(game, human?.seat, revealAll);
}

// src/game/clocktower/scripts.ts
var role = (id2, name, type, publicDescription, timing, firstNightOrder, otherNightOrder) => ({
  id: id2,
  name,
  type,
  alignment: type === "minion" || type === "demon" ? "evil" : "good",
  publicDescription,
  timing,
  firstNightOrder,
  otherNightOrder
});
var TROUBLE_BREWING_ROLES = [
  role("washerwoman", "\u5BFB\u7EB9\u8005", "townsfolk", "\u9996\u591C\u83B7\u77E5\u4E24\u540D\u73A9\u5BB6\u4E2D\u6709\u4E00\u4EBA\u662F\u67D0\u4E2A\u7279\u5B9A\u9547\u6C11\u3002", "\u9996\u591C", 50),
  role("librarian", "\u5377\u5B97\u5E08", "townsfolk", "\u9996\u591C\u83B7\u77E5\u4E24\u540D\u73A9\u5BB6\u4E2D\u6709\u4E00\u4EBA\u662F\u67D0\u4E2A\u5916\u6765\u8005\uFF1B\u82E5\u6CA1\u6709\u5916\u6765\u8005\u53EF\u83B7\u77E5\u201C0\u201D\u3002", "\u9996\u591C", 60),
  role("investigator", "\u5F71\u8FF9\u4FA6\u5BDF\u5B98", "townsfolk", "\u9996\u591C\u83B7\u77E5\u4E24\u540D\u73A9\u5BB6\u4E2D\u6709\u4E00\u4EBA\u662F\u67D0\u4E2A\u722A\u7259\u3002", "\u9996\u591C", 70),
  role("chef", "\u90BB\u57DF\u89C2\u6D4B\u5458", "townsfolk", "\u9996\u591C\u83B7\u77E5\u76F8\u90BB\u90AA\u6076\u73A9\u5BB6\u5BF9\u6570\u3002", "\u9996\u591C", 80),
  role("empath", "\u8BC6\u5FC3\u8005", "townsfolk", "\u6BCF\u591C\u83B7\u77E5\u81EA\u5DF1\u4E24\u4FA7\u6700\u8FD1\u7684\u5B58\u6D3B\u73A9\u5BB6\u4E2D\u6709\u51E0\u540D\u90AA\u6076\u3002", "\u6BCF\u591C", 90, 90),
  role("fortune_teller", "\u661F\u8F68\u9884\u8A00\u8005", "townsfolk", "\u6BCF\u591C\u9009\u62E9\u4E24\u540D\u73A9\u5BB6\uFF0C\u83B7\u77E5\u5176\u4E2D\u662F\u5426\u81F3\u5C11\u4E00\u4EBA\u6CE8\u518C\u4E3A\u6076\u9B54\uFF1B\u53E6\u6709\u4E00\u540D\u5584\u826F\u7EA2\u9CB1\u9C7C\u4E5F\u4F1A\u5448\u9633\u6027\u3002", "\u6BCF\u591C", 100, 100),
  role("undertaker", "\u56DE\u6EAF\u5E08", "townsfolk", "\u6BCF\u4E2A\u975E\u9996\u591C\u83B7\u77E5\u767D\u5929\u88AB\u5904\u51B3\u5E76\u6B7B\u4EA1\u73A9\u5BB6\u7684\u89D2\u8272\u3002", "\u6BCF\u591C*", void 0, 110),
  role("monk", "\u5E87\u62A4\u8005", "townsfolk", "\u6BCF\u4E2A\u975E\u9996\u591C\u9009\u62E9\u4E00\u540D\u975E\u81EA\u5DF1\u7684\u73A9\u5BB6\uFF0C\u4F7F\u5176\u5F53\u591C\u514D\u53D7\u6076\u9B54\u80FD\u529B\u6740\u6B7B\u3002", "\u6BCF\u591C*", void 0, 30),
  role("ravenkeeper", "\u66AE\u9E26\u4FE1\u4F7F", "townsfolk", "\u82E5\u5728\u591C\u95F4\u6B7B\u4EA1\uFF0C\u9009\u62E9\u4E00\u540D\u73A9\u5BB6\u5E76\u83B7\u77E5\u5176\u89D2\u8272\u3002", "\u591C\u95F4\u6B7B\u4EA1\u89E6\u53D1"),
  role("virgin", "\u65E0\u7455\u8BC1\u4EBA", "townsfolk", "\u7B2C\u4E00\u6B21\u88AB\u63D0\u540D\u65F6\uFF0C\u82E5\u63D0\u540D\u8005\u6CE8\u518C\u4E3A\u9547\u6C11\uFF0C\u5219\u63D0\u540D\u8005\u7ACB\u5373\u88AB\u5904\u51B3\u3002", "\u9996\u6B21\u88AB\u63D0\u540D"),
  role("slayer", "\u7834\u5492\u730E\u624B", "townsfolk", "\u4E00\u5C40\u4E00\u6B21\uFF0C\u767D\u5929\u516C\u5F00\u9009\u62E9\u4E00\u540D\u73A9\u5BB6\uFF1B\u82E5\u5176\u6CE8\u518C\u4E3A\u6076\u9B54\uFF0C\u5219\u5176\u6B7B\u4EA1\u3002", "\u767D\u5929\u4E00\u6B21"),
  role("soldier", "\u94C1\u7532\u536B\u58EB", "townsfolk", "\u4E0D\u80FD\u88AB\u6076\u9B54\u80FD\u529B\u6740\u6B7B\u3002", "\u88AB\u52A8"),
  role("mayor", "\u8BAE\u4F1A\u957F", "townsfolk", "\u4EC5\u4E09\u4EBA\u5B58\u6D3B\u4E14\u5F53\u5929\u65E0\u4EBA\u88AB\u5904\u51B3\u65F6\u5584\u826F\u83B7\u80DC\uFF1B\u591C\u95F4\u88AB\u6076\u9B54\u653B\u51FB\u65F6\uFF0C\u4E3B\u6301\u4EBA\u53EF\u8BA9\u5176\u4ED6\u73A9\u5BB6\u4EE3\u6B7B\u3002", "\u88AB\u52A8/\u80DC\u8D1F"),
  role("butler", "\u4F8D\u4ECE", "outsider", "\u6BCF\u591C\u9009\u62E9\u4E00\u540D\u4E3B\u4EBA\uFF1B\u6B21\u65E5\u53EA\u6709\u4E3B\u4EBA\u6295\u7968\u65F6\u81EA\u5DF1\u624D\u53EF\u6295\u7968\u3002", "\u6BCF\u591C", 120, 120),
  role("drunk", "\u8FF7\u9189\u8005", "outsider", "\u4F60\u4E0D\u77E5\u9053\u81EA\u5DF1\u662F\u8FF7\u9189\u8005\uFF0C\u800C\u8BA4\u4E3A\u81EA\u5DF1\u662F\u67D0\u4E2A\u9547\u6C11\uFF1B\u4F60\u6CA1\u6709\u771F\u5B9E\u80FD\u529B\u3002", "\u6301\u7EED"),
  role("recluse", "\u79BB\u7FA4\u8005", "outsider", "\u4F60\u53EF\u80FD\u6CE8\u518C\u4E3A\u90AA\u6076\u3001\u722A\u7259\u6216\u6076\u9B54\uFF0C\u5373\u4F7F\u6B7B\u4EA1\u540E\u4E5F\u53EF\u80FD\u5982\u6B64\u3002", "\u6301\u7EED"),
  role("saint", "\u8A93\u7EA6\u5B88\u62A4\u8005", "outsider", "\u5982\u679C\u4F60\u56E0\u5904\u51B3\u800C\u6B7B\u4EA1\uFF0C\u4F60\u7684\u9635\u8425\u5931\u8D25\u3002", "\u88AB\u5904\u51B3"),
  role("poisoner", "\u8680\u96FE\u5E08", "minion", "\u6BCF\u591C\u9009\u62E9\u4E00\u540D\u73A9\u5BB6\uFF0C\u4F7F\u5176\u672C\u591C\u4E0E\u6B21\u65E5\u4E2D\u6BD2\u3002", "\u6BCF\u591C", 10, 10),
  role("spy", "\u6F5C\u5F71\u8005", "minion", "\u6BCF\u591C\u67E5\u770B\u9B54\u5178\uFF1B\u4F60\u53EF\u80FD\u6CE8\u518C\u4E3A\u5584\u826F\u3001\u9547\u6C11\u6216\u5916\u6765\u8005\u3002", "\u6BCF\u591C", 130, 130),
  role("scarlet_woman", "\u8D64\u5F71\u7EE7\u627F\u8005", "minion", "\u6076\u9B54\u6B7B\u4EA1\u65F6\u82E5\u5F53\u65F6\u81F3\u5C11\u4E94\u4EBA\u5B58\u6D3B\uFF0C\u4F60\u6210\u4E3A\u65B0\u7684\u6076\u9B54\u3002", "\u6076\u9B54\u6B7B\u4EA1\u89E6\u53D1"),
  role("baron", "\u591C\u5E55\u9886\u4E3B", "minion", "\u5F00\u5C40\u989D\u5916\u52A0\u5165\u4E24\u540D\u5916\u6765\u8005\u5E76\u51CF\u5C11\u4E24\u540D\u9547\u6C11\u3002", "\u5F00\u5C40"),
  role("imp", "\u6697\u7130\u4E4B\u4E3B", "demon", "\u6BCF\u4E2A\u975E\u9996\u591C\u9009\u62E9\u4E00\u540D\u73A9\u5BB6\u6B7B\u4EA1\uFF1B\u82E5\u6740\u6B7B\u81EA\u5DF1\uFF0C\u5219\u4E00\u540D\u722A\u7259\u6210\u4E3A\u65B0\u7684\u6697\u7130\u4E4B\u4E3B\u3002", "\u6BCF\u591C*", void 0, 50)
];
var TROUBLE_BREWING_ROLE_IDS = TROUBLE_BREWING_ROLES.map((item) => item.id);
var clocktowerRoleById = Object.fromEntries(TROUBLE_BREWING_ROLES.map((item) => [item.id, item]));
var ROLE_IDS_BY_TYPE = {
  townsfolk: TROUBLE_BREWING_ROLES.filter((item) => item.type === "townsfolk").map((item) => item.id),
  outsider: TROUBLE_BREWING_ROLES.filter((item) => item.type === "outsider").map((item) => item.id),
  minion: TROUBLE_BREWING_ROLES.filter((item) => item.type === "minion").map((item) => item.id),
  demon: TROUBLE_BREWING_ROLES.filter((item) => item.type === "demon").map((item) => item.id)
};

// src/game/clocktower/phase-guide.ts
function clocktowerPhaseGuide(phase, pending) {
  if (phase === "day_whispers") {
    if (pending?.kind === "whisper" && pending.metadata?.mode === "reply")
      return "\u8FD9\u662F\u5BF9\u65B9\u53D1\u7ED9\u4F60\u7684\u79C1\u4EBA\u6D88\u606F\u3002\u8BF7\u5728\u4E0B\u65B9\u56DE\u590D\uFF1B\u5185\u5BB9\u53EA\u6709\u4F60\u548C\u5BF9\u65B9\u53EF\u89C1\u3002\u79C1\u804A\u7ED3\u675F\u540E\u624D\u8FDB\u5165\u5168\u4F53\u516C\u5F00\u8BA8\u8BBA\u3002";
    return "\u5F53\u524D\u662F\u767D\u5929\u7684\u53EF\u9009\u79C1\u804A\uFF0C\u4E0D\u662F\u591C\u95F4\u89D2\u8272\u6280\u80FD\u3002\u53EF\u4EE5\u8F93\u5165\u79C1\u804A\u5185\u5BB9\u5E76\u9009\u62E9\u4E00\u540D\u73A9\u5BB6\uFF0C\u4E5F\u53EF\u4EE5\u8DF3\u8FC7\u3002\u6240\u6709\u73A9\u5BB6\u5B8C\u6210\u540E\u8FDB\u5165\u5168\u4F53\u516C\u5F00\u8BA8\u8BBA\uFF0C\u4F60\u8FD8\u4F1A\u6709\u516C\u5F00\u53D1\u8A00\u56DE\u5408\u3002";
  }
  if (phase === "day_discussion")
    return "\u5F53\u524D\u662F\u5168\u4F53\u516C\u5F00\u8BA8\u8BBA\u3002\u4E0B\u65B9\u8F93\u5165\u7684\u5185\u5BB9\u4F1A\u5BF9\u6240\u6709\u73A9\u5BB6\u53EF\u89C1\uFF1B\u8FD9\u4E0D\u662F\u79C1\u804A\u3002";
  if (phase === "first_night" || phase === "other_night")
    return "\u5F53\u524D\u662F\u591C\u95F4\u89D2\u8272\u884C\u52A8\uFF0C\u76F8\u5173\u64CD\u4F5C\u548C\u7ED3\u679C\u4EC5\u5BF9\u6709\u6743\u9650\u7684\u73A9\u5BB6\u53EF\u89C1\u3002";
  if (phase === "nomination")
    return "\u5F53\u524D\u662F\u516C\u5F00\u63D0\u540D\u9636\u6BB5\u3002\u6BCF\u540D\u5B58\u6D3B\u73A9\u5BB6\u53EF\u6309\u89C4\u5219\u63D0\u540D\u4E00\u6B21\uFF0C\u6216\u9009\u62E9\u8DF3\u8FC7\u3002";
  if (phase === "accusation" || phase === "defense")
    return "\u5F53\u524D\u662F\u516C\u5F00\u6307\u63A7\u6216\u8FA9\u62A4\u9636\u6BB5\u3002\u4E0B\u65B9\u53D1\u8A00\u4F1A\u5BF9\u5168\u4F53\u73A9\u5BB6\u53EF\u89C1\u3002";
  if (phase === "vote")
    return "\u5F53\u524D\u662F\u516C\u5F00\u6295\u7968\u9636\u6BB5\u3002\u8BF7\u9009\u62E9\u662F\u5426\u6295\u7968\uFF0C\u7CFB\u7EDF\u4F1A\u7EDF\u4E00\u8BA1\u7968\u3002";
  return "";
}

// src/game/clocktower/core.ts
function publiclyAlive(game, player) {
  if (game.status === "ended") return player.alive;
  return player.alive || game.pendingNightDeaths.includes(player.seat);
}

// src/game/clocktower/context.ts
function clocktowerViewerEvents(game, spectatorGodView = false) {
  const human = game.players.find((player) => player.controller === "human");
  const revealAll = game.status === "ended" || !human && spectatorGodView;
  if (revealAll) return game.events;
  return game.events.filter((event) => {
    if (event.visibility.type === "public") return true;
    if (event.visibility.type === "post_game") return game.status === "ended";
    if (event.visibility.type === "private") return Boolean(human && event.visibility.seats.includes(human.seat));
    return false;
  });
}

// src/shared/leaderboard.ts
function emptyEntry(provider) {
  return {
    provider,
    label: providerById[provider]?.label ?? provider,
    played: 0,
    wins: 0,
    winRate: 0,
    deceptionPlayed: 0,
    deceptionWins: 0,
    deductionPlayed: 0,
    deductionWins: 0,
    survived: 0,
    survivalTotal: 0,
    byGame: {
      werewolf: { played: 0, wins: 0 },
      clocktower: { played: 0, wins: 0 },
      undercover: { played: 0, wins: 0 },
      soup: { played: 0, wins: 0 }
    }
  };
}
function extractArchivedLeaderboardGame(gameType, game) {
  if (game.status !== "ended" || !game.winner) return void 0;
  const participants = [];
  if (gameType === "werewolf") {
    const ww = game;
    for (const player of ww.players) {
      if (player.controller !== "ai" || !player.providerId) continue;
      participants.push({
        provider: player.providerId,
        won: player.faction === ww.winner,
        isDeception: player.faction === "wolf",
        countSurvival: true,
        survived: player.lifeState === "alive"
      });
    }
  } else if (gameType === "clocktower") {
    const ct = game;
    for (const player of ct.players) {
      if (player.controller !== "ai" || !player.providerId) continue;
      participants.push({
        provider: player.providerId,
        won: player.alignment === ct.winner,
        isDeception: player.alignment === "evil",
        countSurvival: true,
        survived: player.alive
      });
    }
  } else if (gameType === "undercover") {
    const uc = game;
    for (const player of uc.players) {
      if (player.controller !== "ai" || !player.providerId) continue;
      participants.push({
        provider: player.providerId,
        won: player.role === uc.winner,
        isDeception: player.role === "undercover",
        countSurvival: true,
        survived: player.alive
      });
    }
  } else if (gameType === "soup") {
    const sp = game;
    for (const participant of sp.participants) {
      if (participant.controller !== "ai" || !participant.providerId) continue;
      const isHost = participant.role === "host";
      participants.push({
        provider: participant.providerId,
        won: isHost && sp.winner === "host" || !isHost && sp.winner === "detectives",
        isDeception: isHost,
        countSurvival: false,
        survived: false
      });
    }
  }
  return {
    gameId: game.id,
    gameType,
    endedAt: game.endedAt ?? game.updatedAt ?? Date.now(),
    participants
  };
}
function applyParticipantRecord(map, gameType, participant) {
  const entry = map.get(participant.provider);
  if (!entry) return;
  entry.played += 1;
  entry.byGame[gameType].played += 1;
  if (participant.won) {
    entry.wins += 1;
    entry.byGame[gameType].wins += 1;
  }
  if (participant.isDeception) {
    entry.deceptionPlayed += 1;
    if (participant.won) entry.deceptionWins += 1;
  } else {
    entry.deductionPlayed += 1;
    if (participant.won) entry.deductionWins += 1;
  }
  if (participant.countSurvival) {
    entry.survivalTotal += 1;
    if (participant.survived) entry.survived += 1;
  }
}
function computeProviderLeaderboard(state2, filter = "all") {
  const map = /* @__PURE__ */ new Map();
  for (const p of PROVIDERS) map.set(p.id, emptyEntry(p.id));
  let totalFinishedGames = 0;
  const seenGameIds = /* @__PURE__ */ new Set();
  const recordSnapshot = (snapshot) => {
    if (!snapshot || seenGameIds.has(snapshot.gameId)) return;
    if (filter !== "all" && snapshot.gameType !== filter) return;
    seenGameIds.add(snapshot.gameId);
    totalFinishedGames += 1;
    for (const participant of snapshot.participants) {
      applyParticipantRecord(map, snapshot.gameType, participant);
    }
  };
  if (filter === "all" || filter === "werewolf") {
    for (const game of state2.werewolfGames ?? []) {
      recordSnapshot(extractArchivedLeaderboardGame("werewolf", game));
    }
  }
  if (filter === "all" || filter === "clocktower") {
    for (const game of state2.clocktowerGames ?? []) {
      recordSnapshot(extractArchivedLeaderboardGame("clocktower", game));
    }
  }
  if (filter === "all" || filter === "undercover") {
    for (const game of state2.undercoverGames ?? []) {
      recordSnapshot(extractArchivedLeaderboardGame("undercover", game));
    }
  }
  if (filter === "all" || filter === "soup") {
    for (const game of state2.soupGames ?? []) {
      recordSnapshot(extractArchivedLeaderboardGame("soup", game));
    }
  }
  for (const archived of state2.archivedLeaderboardGames ?? []) {
    recordSnapshot(archived);
  }
  const entries2 = [...map.values()].map((entry) => ({
    ...entry,
    winRate: entry.played > 0 ? Math.round(entry.wins / entry.played * 1e3) / 10 : 0
  })).filter((entry) => entry.played > 0).sort((a, b) => b.winRate - a.winRate || b.wins - a.wins || b.played - a.played);
  return { filter, totalFinishedGames, entries: entries2 };
}
function leaderboardToMarkdown(summary) {
  const filterLabels = {
    all: "\u5168\u90E8\u63A8\u7406\u6E38\u620F",
    werewolf: "\u72FC\u4EBA\u6740",
    clocktower: "\u8FF7\u96FE\u8BAE\u4F1A",
    undercover: "\u8C01\u662F\u5367\u5E95",
    soup: "AI \u6D77\u9F9F\u6C64"
  };
  const lines = [
    `# AI \u6A21\u578B\u6218\u7EE9\u6392\u884C\u699C\uFF08${filterLabels[summary.filter]}\uFF09`,
    "",
    `- \u7EDF\u8BA1\u5B8C\u8D5B\u603B\u5C40\u6570\uFF1A${summary.totalFinishedGames} \u5C40`,
    `- \u5BFC\u51FA\u65F6\u95F4\uFF1A${(/* @__PURE__ */ new Date()).toLocaleString("zh-CN", { hour12: false })}`,
    "",
    "| \u6392\u540D | \u6A21\u578B | \u80DC\u7387 | \u80DC/\u603B\u573A | \u6F5C\u4F0F/\u5B88\u6C64\u80DC\u7387 | \u63A8\u7406/\u597D\u4EBA\u80DC\u7387 | \u5B58\u6D3B\u7387 |",
    "| :---: | :--- | :---: | :---: | :---: | :---: | :---: |"
  ];
  summary.entries.forEach((item, index) => {
    const decRate = item.deceptionPlayed ? `${Math.round(item.deceptionWins / item.deceptionPlayed * 100)}% (${item.deceptionWins}/${item.deceptionPlayed})` : "-";
    const dedRate = item.deductionPlayed ? `${Math.round(item.deductionWins / item.deductionPlayed * 100)}% (${item.deductionWins}/${item.deductionPlayed})` : "-";
    const survRate = item.survivalTotal ? `${Math.round(item.survived / item.survivalTotal * 100)}%` : "-";
    lines.push(`| ${index + 1} | ${item.label} | **${item.winRate.toFixed(1)}%** | ${item.wins}/${item.played} | ${decRate} | ${dedRate} | ${survRate} |`);
  });
  return lines.join("\n") + "\n";
}

// src/sidepanel/leaderboard-view.ts
function renderLeaderboardView(options2) {
  const { container, state: state2, filter, onFilterChange, providerIconUrl: providerIconUrl2, onToast } = options2;
  container.replaceChildren();
  const panel = document.createElement("section");
  panel.className = "leaderboard-panel";
  const toolbar = document.createElement("div");
  toolbar.className = "leaderboard-toolbar";
  const filters = document.createElement("div");
  filters.className = "leaderboard-filters";
  const filterItems = [
    ["all", "\u5168\u90E8"],
    ["werewolf", "\u72FC\u4EBA\u6740"],
    ["clocktower", "\u8FF7\u96FE\u8BAE\u4F1A"],
    ["undercover", "\u8C01\u662F\u5367\u5E95"],
    ["soup", "\u6D77\u9F9F\u6C64"]
  ];
  for (const [value, label] of filterItems) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `game-subtab ${filter === value ? "active" : ""}`;
    btn.textContent = label;
    btn.addEventListener("click", () => onFilterChange(value));
    filters.append(btn);
  }
  const summary = computeProviderLeaderboard(state2, filter);
  const exportBtn = document.createElement("button");
  exportBtn.type = "button";
  exportBtn.className = "secondary-button";
  exportBtn.textContent = "\u5BFC\u51FA\u6218\u7EE9";
  exportBtn.disabled = summary.entries.length === 0;
  exportBtn.addEventListener("click", () => {
    const md = leaderboardToMarkdown(summary);
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `ai-roundtable-leaderboard-${filter}-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.md`;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
    onToast("\u5DF2\u5BFC\u51FA AI \u6218\u7EE9\u6392\u884C\u699C Markdown");
  });
  toolbar.append(filters, exportBtn);
  panel.append(toolbar);
  const hero = document.createElement("div");
  hero.className = "werewolf-hero";
  const heroTitle = document.createElement("div");
  heroTitle.className = "werewolf-hero-title";
  const hSpan = document.createElement("span");
  hSpan.textContent = "\u{1F3C6} AI \u6A21\u578B\u793E\u4EA4\u63A8\u7406\u6218\u7EE9\u699C";
  const countSpan = document.createElement("span");
  countSpan.style.fontSize = "11px";
  countSpan.style.color = "var(--muted)";
  countSpan.textContent = `\u7D2F\u8BA1\u5B8C\u8D5B ${summary.totalFinishedGames} \u5C40`;
  heroTitle.append(hSpan, countSpan);
  const sub = document.createElement("div");
  sub.className = "werewolf-hero-sub";
  sub.textContent = "\u81EA\u52A8\u6C47\u603B\u672C\u5730\u5DF2\u5B8C\u7ED3\u7684\u72FC\u4EBA\u6740\u3001\u8FF7\u96FE\u8BAE\u4F1A\u3001\u8C01\u662F\u5367\u5E95\u4E0E\u6D77\u9F9F\u6C64\u5BF9\u5C40\uFF0C\u533A\u5206\u6F5C\u4F0F\u4F2A\u88C5\u4E0E\u597D\u4EBA\u63A8\u7406\u8868\u73B0\u3002";
  hero.append(heroTitle, sub);
  panel.append(hero);
  if (!summary.entries.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "\u5F53\u524D\u5206\u7C7B\u4E0B\u8FD8\u6CA1\u6709\u5DF2\u5B8C\u7ED3\u7684\u5BF9\u5C40\u8BB0\u5F55\u3002\u5148\u5F00\u4E00\u5C40 AI \u5BF9\u6218\u6765\u770B\u770B\u8C01\u662F\u6700\u5F3A\u620F\u7CBE\u5427\uFF01";
    panel.append(empty);
    container.append(panel);
    return;
  }
  summary.entries.forEach((entry, idx) => {
    const card = document.createElement("article");
    card.className = "leaderboard-card";
    const head = document.createElement("div");
    head.className = "leaderboard-card-head";
    const rank = document.createElement("span");
    rank.className = `leaderboard-rank ${idx < 3 ? `top-${idx + 1}` : ""}`;
    rank.textContent = String(idx + 1);
    const avatar = document.createElement("img");
    avatar.className = "provider-avatar";
    avatar.src = providerIconUrl2(entry.provider);
    avatar.alt = "";
    const name = document.createElement("strong");
    name.textContent = entry.label;
    const gamesBadge = document.createElement("span");
    gamesBadge.style.fontSize = "11px";
    gamesBadge.style.color = "var(--muted)";
    gamesBadge.textContent = `${entry.wins}\u80DC / ${entry.played}\u573A`;
    const rate = document.createElement("span");
    rate.className = "leaderboard-rate";
    rate.textContent = `${entry.winRate.toFixed(1)}%`;
    head.append(rank, avatar, name, gamesBadge, rate);
    const bar = document.createElement("div");
    bar.className = "leaderboard-bar";
    const fill = document.createElement("span");
    fill.style.width = `${Math.max(4, Math.min(100, entry.winRate))}%`;
    bar.append(fill);
    const metrics = document.createElement("div");
    metrics.className = "leaderboard-metrics";
    const decText = entry.deceptionPlayed ? `\u6F5C\u4F0F/\u5B88\u6C64\uFF1A${Math.round(entry.deceptionWins / entry.deceptionPlayed * 100)}% (${entry.deceptionWins}/${entry.deceptionPlayed})` : "\u6F5C\u4F0F/\u5B88\u6C64\uFF1A-";
    const dedText = entry.deductionPlayed ? `\u597D\u4EBA/\u63A8\u7406\uFF1A${Math.round(entry.deductionWins / entry.deductionPlayed * 100)}% (${entry.deductionWins}/${entry.deductionPlayed})` : "\u597D\u4EBA/\u63A8\u7406\uFF1A-";
    const survText = entry.survivalTotal ? `\u7EC8\u5C40\u5B58\u6D3B\u7387\uFF1A${Math.round(entry.survived / entry.survivalTotal * 100)}%` : "";
    for (const text2 of [decText, dedText, survText].filter(Boolean)) {
      const m = document.createElement("span");
      m.textContent = text2;
      metrics.append(m);
    }
    card.append(head, bar, metrics);
    panel.append(card);
  });
  container.append(panel);
}

// src/game/undercover/core.ts
function undercoverViewerEvents(game, spectatorGodView = false) {
  const human = game.players.find((p) => p.controller === "human");
  const revealAll = game.status === "ended" || !human && spectatorGodView;
  return game.events.filter((event) => {
    if (revealAll) return true;
    if (event.visibility.type === "public") return true;
    if (event.visibility.type === "private") return Boolean(human && event.visibility.seat === human.seat);
    return false;
  });
}

// src/game/soup/puzzles.ts
var BUILTIN_SOUP_PUZZLES = [
  {
    id: "soup-01",
    title: "\u534A\u6839\u706B\u67F4",
    difficulty: "easy",
    surface: "\u6C99\u6F20\u4E2D\u592E\u53D1\u73B0\u4E00\u540D\u65C5\u4EBA\u5012\u5728\u6C99\u5730\u4E0A\u6B7B\u53BB\uFF0C\u8EAB\u8FB9\u6CA1\u6709\u811A\u5370\uFF0C\u624B\u91CC\u7D27\u7D27\u6525\u7740\u534A\u6839\u706B\u67F4\u3002\u8BF7\u95EE\u53D1\u751F\u4E86\u4EC0\u4E48\uFF1F",
    truth: "\u65C5\u4EBA\u539F\u672C\u548C\u51E0\u540D\u540C\u4F34\u4E58\u5750\u70ED\u6C14\u7403\u8DE8\u8D8A\u6C99\u6F20\u3002\u70ED\u6C14\u7403\u7A81\u53D1\u6F0F\u6C14\u4E0B\u5760\uFF0C\u629B\u7A7A\u6240\u6709\u884C\u674E\u540E\u4ECD\u8D85\u91CD\u4E00\u4EBA\uFF0C\u4F17\u4EBA\u51B3\u5B9A\u62BD\u7B7E\uFF08\u628A\u4E00\u6839\u706B\u67F4\u63B0\u65AD\uFF0C\u62BD\u5230\u534A\u6839\u77ED\u706B\u67F4\u7684\u4EBA\u8DF3\u4E0B\u727A\u7272\u4EE5\u4FDD\u5168\u5176\u4ED6\u4EBA\uFF09\u3002\u4ED6\u4E0D\u5E78\u62BD\u4E2D\u4E86\u90A3\u534A\u6839\u77ED\u706B\u67F4\uFF0C\u4ECE\u9AD8\u7A7A\u8DF3\u4E0B\u8EAB\u4EA1\uFF0C\u6240\u4EE5\u5468\u56F4\u6CA1\u6709\u811A\u5370\u3002",
    keyClues: ["\u4E58\u5750\u70ED\u6C14\u7403/\u98DE\u884C\u5668", "\u8D85\u91CD/\u6545\u969C\u4E0B\u5760", "\u62BD\u7B7E\u51B3\u5B9A\u8C01\u8DF3\u4E0B\u727A\u7272"]
  },
  {
    id: "soup-02",
    title: "\u9152\u5427\u91CC\u7684\u4E00\u676F\u6C34",
    difficulty: "easy",
    surface: "\u4E00\u540D\u7537\u5B50\u8D70\u8FDB\u9152\u5427\u5411\u9152\u4FDD\u8981\u4E00\u676F\u6C34\u3002\u9152\u4FDD\u7A81\u7136\u4ECE\u67DC\u53F0\u4E0B\u638F\u51FA\u4E00\u628A\u730E\u67AA\u5BF9\u51C6\u4E86\u4ED6\u3002\u7537\u5B50\u6123\u4E86\u4E00\u4E0B\uFF0C\u7ADF\u7136\u5FAE\u7B11\u7740\u8BF4\u201C\u8C22\u8C22\u201D\uFF0C\u7136\u540E\u8F6C\u8EAB\u79BB\u5F00\u4E86\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u7537\u5B50\u662F\u56E0\u4E3A\u4E25\u91CD\u6253\u55DD\u4E0D\u6B62\u624D\u8D70\u8FDB\u9152\u5427\u60F3\u559D\u6C34\u6B62\u55DD\u3002\u9152\u4FDD\u542C\u51FA\u4E86\u4ED6\u6253\u55DD\uFF0C\u51B3\u5B9A\u7528\u7A81\u7136\u60CA\u5413\u7684\u65B9\u6CD5\u5E2E\u4ED6\u6CBB\u597D\u6253\u55DD\uFF0C\u4E8E\u662F\u638F\u51FA\uFF08\u672A\u4E0A\u819B\u7684\uFF09\u730E\u67AA\u5413\u4E86\u4ED6\u4E00\u8DF3\u3002\u7537\u5B50\u7684\u6253\u55DD\u77AC\u95F4\u505C\u4E86\uFF0C\u4E0D\u518D\u9700\u8981\u6C34\uFF0C\u4FBF\u9053\u8C22\u79BB\u5F00\u3002",
    keyClues: ["\u7537\u5B50\u5728\u6253\u55DD", "\u9152\u4FDD\u7528\u60CA\u5413\u5E2E\u4ED6\u6B62\u55DD", "\u6253\u55DD\u6CBB\u597D\u4E86\u6240\u4EE5\u4E0D\u9700\u8981\u6C34\u5E76\u9053\u8C22"]
  },
  {
    id: "soup-03",
    title: "\u96A7\u9053\u91CC\u7684\u7EDD\u671B",
    difficulty: "medium",
    surface: "\u4E00\u540D\u7537\u5B50\u5750\u706B\u8F66\u7ECF\u8FC7\u4E00\u6761\u6F06\u9ED1\u7684\u96A7\u9053\uFF0C\u706B\u8F66\u521A\u9A76\u51FA\u96A7\u9053\uFF0C\u4EBA\u4EEC\u5374\u53D1\u73B0\u4ED6\u5DF2\u7ECF\u5D29\u6E83\u7EDD\u671B\u4E86\u3002\u5982\u679C\u4ED6\u5F53\u65F6\u5750\u5728\u9760\u8FC7\u9053\u800C\u4E0D\u662F\u9760\u7A97\uFF0C\u4E5F\u8BB8\u60B2\u5267\u5C31\u4E0D\u4F1A\u90A3\u4E48\u5FEB\u53D1\u751F\u3002\u5230\u5E95\u600E\u4E48\u56DE\u4E8B\uFF1F",
    truth: "\u7537\u5B50\u539F\u672C\u53CC\u76EE\u5931\u660E\u591A\u5E74\uFF0C\u521A\u5728\u5927\u57CE\u5E02\u505A\u5B8C\u9AD8\u6602\u7684\u590D\u660E\u624B\u672F\u62C6\u4E0B\u7EB1\u5E03\u5750\u706B\u8F66\u56DE\u5BB6\u3002\u4ED6\u521A\u7741\u773C\u91CD\u89C1\u5149\u660E\u6CA1\u591A\u4E45\uFF0C\u706B\u8F66\u7A81\u7136\u9A76\u5165\u5B8C\u5168\u6F06\u9ED1\u7684\u96A7\u9053\uFF0C\u5468\u56F4\u8FD8\u6CA1\u6765\u5F97\u53CA\u5F00\u706F\uFF0C\u4ED6\u6CA1\u610F\u8BC6\u5230\u662F\u8FDB\u4E86\u96A7\u9053\uFF0C\u8BEF\u4EE5\u4E3A\u624B\u672F\u5931\u8D25\u81EA\u5DF1\u518D\u6B21\u6C38\u4E45\u5931\u660E\u4E86\uFF0C\u56E0\u800C\u77AC\u95F4\u7CBE\u795E\u5D29\u6E83\u3002",
    keyClues: ["\u539F\u672C\u662F\u76F2\u4EBA", "\u521A\u505A\u5B8C\u590D\u660E\u773C\u79D1\u624B\u672F", "\u706B\u8F66\u8FDB\u96A7\u9053\u53D8\u9ED1\u8BEF\u4EE5\u4E3A\u518D\u6B21\u5931\u660E"]
  },
  {
    id: "soup-04",
    title: "\u968F\u624B\u5173\u706F",
    difficulty: "easy",
    surface: "\u8001\u5F20\u7761\u89C9\u524D\u50CF\u5F80\u5E38\u4E00\u6837\u968F\u624B\u5173\u6389\u4E86\u623F\u95F4\u91CC\u7684\u706F\u3002\u7B2C\u4E8C\u5929\u65E9\u4E0A\u4ED6\u6253\u5F00\u6536\u97F3\u673A\u542C\u65B0\u95FB\uFF0C\u77AC\u95F4\u762B\u5750\u5728\u5730\u4E0A\u6094\u6068\u4E07\u5206\u3002\u53D1\u751F\u4E86\u4EC0\u4E48\uFF1F",
    truth: "\u8001\u5F20\u662F\u6D77\u8FB9\u706F\u5854\u7684\u5B88\u5854\u4EBA\u3002\u90A3\u4E00\u665A\u6D77\u4E0A\u8D77\u4E86\u5927\u96FE\uFF0C\u4ED6\u5728\u79BB\u5F00\u503C\u73ED\u5BA4\u53BB\u7761\u89C9\u65F6\u4E60\u60EF\u6027\u5730\u987A\u624B\u628A\u706F\u5854\u7684\u4E3B\u7167\u660E\u5F00\u5173\u4E5F\u5173\u6389\u4E86\uFF0C\u5BFC\u81F4\u591C\u822A\u5BA2\u8F6E\u5931\u53BB\u822A\u6807\u89E6\u7901\u9047\u96BE\u3002",
    keyClues: ["\u8EAB\u4EFD\u662F\u706F\u5854\u770B\u5B88\u5458", "\u5173\u6389\u7684\u662F\u706F\u5854\u4FE1\u53F7\u706F", "\u5BFC\u81F4\u591C\u95F4\u8239\u53EA\u89E6\u7901\u4E8B\u6545"]
  },
  {
    id: "soup-05",
    title: "\u5348\u591C\u65E0\u58F0\u7535\u8BDD",
    difficulty: "medium",
    surface: "\u51FA\u5DEE\u4F4F\u9152\u5E97\u7684\u674E\u5148\u751F\u51CC\u6668\u4E24\u70B9\u62E8\u901A\u4E86\u9694\u58C1\u623F\u95F4\u7684\u7535\u8BDD\uFF0C\u7B49\u5BF9\u65B9\u63A5\u8D77\u5582\u4E86\u4E00\u58F0\u540E\uFF0C\u674E\u5148\u751F\u4E00\u53E5\u8BDD\u6CA1\u8BF4\u5C31\u76F4\u63A5\u6302\u65AD\uFF0C\u7136\u540E\u5FC3\u6EE1\u610F\u8DB3\u5730\u7761\u7740\u4E86\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u9152\u5E97\u9694\u97F3\u5F88\u5DEE\uFF0C\u9694\u58C1\u623F\u5BA2\u9707\u8033\u6B32\u804B\u7684\u547C\u565C\u58F0\u5435\u5F97\u674E\u5148\u751F\u5F7B\u591C\u96BE\u7720\u3002\u674E\u5148\u751F\u6253\u8FC7\u53BB\u628A\u9694\u58C1\u623F\u5BA2\u5435\u9192\uFF0C\u8D81\u5BF9\u65B9\u521A\u9192\u8FD8\u6CA1\u91CD\u65B0\u6253\u547C\u565C\u7684\u5B89\u9759\u7A7A\u6863\uFF0C\u81EA\u5DF1\u62A2\u5148\u5165\u7761\u4E86\u3002",
    keyClues: ["\u9694\u58C1\u6253\u547C\u565C\u592A\u5435", "\u9152\u5E97\u9694\u97F3\u5DEE\u7761\u4E0D\u7740", "\u6253\u7535\u8BDD\u628A\u5BF9\u65B9\u53EB\u9192\u4E2D\u65AD\u547C\u565C\u58F0\u4EE5\u4FBF\u81EA\u5DF1\u5148\u7761\u7740"]
  },
  {
    id: "soup-06",
    title: "\u96E8\u591C\u7684\u51B0\u5757",
    difficulty: "medium",
    surface: "\u5BC6\u95ED\u7684\u4E66\u623F\u91CC\u53D1\u73B0\u4E00\u4EBA\u60AC\u6881\u8EAB\u4EA1\uFF0C\u811A\u4E0B\u79BB\u5730\u534A\u7C73\uFF0C\u623F\u95F4\u91CC\u6CA1\u6709\u4EFB\u4F55\u51F3\u5B50\u6216\u7BB1\u5B50\uFF0C\u53EA\u6709\u5730\u677F\u4E0A\u6709\u4E00\u5927\u6EE9\u6E05\u6C34\u3002\u4ED6\u662F\u600E\u4E48\u4E0A\u53BB\u7684\uFF1F",
    truth: "\u4ED6\u642C\u6765\u4E86\u4E00\u5927\u5757\u575A\u56FA\u7684\u539A\u51B0\u5757\u57AB\u5728\u811A\u4E0B\u5B8C\u6210\u60AC\u6881\uFF0C\u968F\u7740\u65F6\u95F4\u63A8\u79FB\uFF0C\u811A\u4E0B\u7684\u51B0\u5757\u5B8C\u5168\u878D\u5316\u6210\u4E86\u4E00\u6EE9\u6C34\uFF0C\u6240\u4EE5\u73B0\u573A\u627E\u4E0D\u5230\u57AB\u811A\u7269\u3002",
    keyClues: ["\u8E29\u5728\u539A\u51B0\u5757\u4E0A", "\u51B0\u5757\u878D\u5316\u6210\u4E86\u5730\u677F\u4E0A\u7684\u6C34"]
  },
  {
    id: "soup-07",
    title: "\u8349\u5730\u4E0A\u7684\u91CD\u80CC\u5305",
    difficulty: "easy",
    surface: "\u7A7A\u65F7\u7684\u7267\u573A\u8349\u5730\u4E0A\u8EBA\u7740\u4E00\u540D\u8EAB\u4EA1\u7684\u6781\u9650\u8FD0\u52A8\u7231\u597D\u8005\uFF0C\u80CC\u4E0A\u80CC\u7740\u4E00\u4E2A\u9F13\u9F13\u56CA\u56CA\u3001\u5B8C\u597D\u65E0\u635F\u5374\u4ECE\u672A\u6253\u5F00\u8FC7\u7684\u80CC\u5305\u3002\u53D1\u751F\u4E86\u4EC0\u4E48\uFF1F",
    truth: "\u4ED6\u80CC\u7740\u7684\u4E0D\u662F\u666E\u901A\u65C5\u884C\u5305\uFF0C\u800C\u662F\u8DF3\u4F1E\u7528\u7684\u964D\u843D\u4F1E\u5305\u3002\u4ED6\u5728\u9AD8\u7A7A\u8DF3\u4F1E\u65F6\u4E3B\u4F1E\u548C\u5907\u7528\u4F1E\u673A\u5173\u5361\u6B7B\u672A\u80FD\u6253\u5F00\uFF0C\u76F4\u63A5\u5760\u843D\u5230\u7267\u573A\u4E0A\u3002",
    keyClues: ["\u80CC\u5305\u5176\u5B9E\u662F\u964D\u843D\u4F1E", "\u8DF3\u4F1E\u65F6\u964D\u843D\u4F1E\u6CA1\u6709\u6253\u5F00\u5760\u843D"]
  },
  {
    id: "soup-08",
    title: "\u6C89\u9ED8\u7684\u76EE\u51FB\u8005",
    difficulty: "hard",
    surface: "\u73E0\u5B9D\u6536\u85CF\u5BB6\u5728\u5BB6\u4E2D\u88AB\u76D7\uFF0C\u5C0F\u5077\u5728\u6F06\u9ED1\u7684\u5BA2\u5385\u91CC\u542C\u5230\u9ED1\u6697\u4E2D\u6709\u4EBA\u53CD\u590D\u51B7\u51B7\u5730\u8BF4\uFF1A\u201C\u6211\u770B\u89C1\u4F60\u4E86\uFF0C\u5927\u536B\u3002\u201D\u5C0F\u5077\u5413\u5F97\u56DB\u5904\u641C\u5BFB\u5374\u6CA1\u627E\u5230\u534A\u4E2A\u4EBA\u5F71\uFF0C\u6700\u7EC8\u4ED3\u7687\u9003\u8D70\u3002\u8BF4\u8BDD\u7684\u662F\u8C01\uFF0C\u4E3A\u4EC0\u4E48\u53EB\u5927\u536B\uFF1F",
    truth: "\u8BF4\u8BDD\u7684\u662F\u6536\u85CF\u5BB6\u517B\u5728\u7B3C\u5B50\u91CC\u7684\u9E66\u9E49\u3002\u800C\u201C\u5927\u536B\u201D\u5E76\u4E0D\u662F\u5C0F\u5077\u7684\u540D\u5B57\uFF0C\u800C\u662F\u90A3\u53EA\u9E66\u9E49\u81EA\u5DF1\u7684\u540D\u5B57\uFF08\u4E3B\u4EBA\u5E73\u65F6\u5E38\u5BF9\u9E66\u9E49\u8BF4\u201C\u6211\u770B\u89C1\u4F60\u4E86\uFF0C\u5927\u536B\u201D\uFF09\uFF0C\u505A\u8D3C\u5FC3\u865A\u7684\u5C0F\u5077\u5728\u9ED1\u6697\u4E2D\u8BEF\u4EE5\u4E3A\u6697\u5904\u6709\u4EBA\u8BC6\u7834\u4E86\u81EA\u5DF1\u3002",
    keyClues: ["\u8BF4\u8BDD\u7684\u662F\u4E00\u53EA\u9E66\u9E49", "\u5927\u536B\u662F\u9E66\u9E49\u7684\u540D\u5B57\u800C\u975E\u5C0F\u5077\u540D\u5B57", "\u9ED1\u6697\u4E2D\u5C0F\u5077\u8BEF\u4EE5\u4E3A\u88AB\u771F\u4EBA\u53D1\u73B0"]
  },
  {
    id: "soup-09",
    title: "\u5947\u602A\u7684\u7535\u68AF\u4E60\u60EF",
    difficulty: "easy",
    surface: "\u4F4F\u5728 20 \u697C\u7684\u5C0F\u6797\u6BCF\u5929\u65E9\u4E0A\u51FA\u95E8\u90FD\u76F4\u63A5\u5750\u7535\u68AF\u4ECE 20 \u697C\u4E0B\u5230 1 \u697C\uFF1B\u4F46\u665A\u4E0A\u56DE\u5BB6\u65F6\uFF0C\u9664\u975E\u4E0B\u96E8\u5929\u6216\u8005\u7535\u68AF\u91CC\u6709\u522B\u4EBA\uFF0C\u5426\u5219\u4ED6\u603B\u662F\u5750\u5230 12 \u697C\u5C31\u51FA\u7535\u68AF\uFF0C\u518D\u722C 8 \u5C42\u697C\u68AF\u56DE\u5BB6\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u5C0F\u6797\u8EAB\u6750\u975E\u5E38\u77EE\u5C0F\uFF08\u6216\u662F\u4E2A\u5E74\u5E7C\u7684\u5C0F\u5B69\uFF09\uFF0C\u591F\u4E0D\u5230\u7535\u68AF\u9AD8\u5904\u7684 20 \u697C\u6309\u94AE\uFF0C\u6700\u9AD8\u53EA\u80FD\u6309\u5230 12 \u697C\uFF1B\u65E9\u4E0A 1 \u697C\u6309\u94AE\u5728\u6700\u5E95\u4E0B\u4ED6\u591F\u5F97\u7740\uFF0C\u4E0B\u96E8\u5929\u4ED6\u624B\u91CC\u5E26\u4E86\u957F\u67C4\u96E8\u4F1E\u53EF\u4EE5\u6345\u5230 20 \u697C\u6309\u94AE\uFF0C\u6709\u522B\u4EBA\u540C\u4E58\u65F6\u5219\u53EF\u4EE5\u8BF7\u522B\u4EBA\u5E2E\u5FD9\u6309\u3002",
    keyClues: ["\u8EAB\u9AD8\u592A\u77EE/\u662F\u5C0F\u5B69\u591F\u4E0D\u5230\u9AD8\u5904\u6309\u94AE", "1\u697C\u6309\u94AE\u5728\u6700\u4E0B\u65B9\u80FD\u6309\u5230", "\u4E0B\u96E8\u5929\u7528\u96E8\u4F1E\u5E2E\u5FD9\u6309\u6216\u8BF7\u540C\u4E58\u4EBA\u4EE3\u6309"]
  },
  {
    id: "soup-10",
    title: "\u5E86\u529F\u5BB4\u4E0A\u7684\u5C16\u53EB",
    difficulty: "hard",
    surface: "\u6D77\u96BE\u83B7\u6551\u534A\u5E74\u540E\uFF0C\u8239\u5458\u5C0F\u9648\u5728\u4E00\u5BB6\u9AD8\u7EA7\u6D77\u9C9C\u9910\u5385\u5403\u5230\u4E00\u9053\u62DB\u724C\u201C\u6D77\u9E25\u8089\u6C64\u201D\uFF0C\u521A\u5C1D\u4E86\u4E00\u53E3\uFF0C\u4ED6\u7A81\u7136\u8138\u8272\u60E8\u767D\u51B2\u51FA\u9910\u5385\u5927\u54ED\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u534A\u5E74\u524D\u6D77\u96BE\u6F02\u6D41\u5728\u6551\u751F\u8247\u4E0A\u65AD\u7CAE\u65F6\uFF0C\u4E00\u4F4D\u865A\u5F31\u7684\u540C\u4F34\u5728\u591C\u91CC\u9012\u7ED9\u4ED6\u4E00\u7897\u8089\u6C64\uFF0C\u9A97\u4ED6\u8BF4\u81EA\u5DF1\u6293\u5230\u4E86\u4E00\u53EA\u6D77\u9E25\u7096\u4E86\u6C64\u8BA9\u4ED6\u6D3B\u4E0B\u53BB\uFF0C\u968F\u540E\u90A3\u4F4D\u540C\u4F34\u4FBF\u56E0\u4F24\u91CD\u53BB\u4E16\u4E86\u3002\u5982\u4ECA\u5C0F\u9648\u7B2C\u4E00\u6B21\u5403\u5230\u771F\u6B63\u7684\u6D77\u9E25\u8089\uFF0C\u53D1\u73B0\u5473\u9053\u4E0E\u5F53\u5E74\u5B8C\u5168\u4E0D\u540C\uFF0C\u8FD9\u624D\u610F\u8BC6\u5230\u5F53\u5E74\u540C\u4F34\u662F\u7528\u81EA\u5DF1\u7684\u8840\u8089\u6551\u6D3B\u4E86\u4ED6\u3002",
    keyClues: ["\u6D77\u96BE\u6F02\u6D41\u65AD\u7CAE\u65F6\u540C\u4F34\u66FE\u7ED9\u4ED6\u5403\u6240\u8C13\u7684\u6D77\u9E25\u8089", "\u5982\u4ECA\u5403\u5230\u771F\u6D77\u9E25\u8089\u53D1\u73B0\u5473\u9053\u5B8C\u5168\u4E0D\u540C", "\u610F\u8BC6\u5230\u5F53\u5E74\u540C\u4F34\u727A\u7272\u81EA\u5DF1\u6551\u4E86\u4ED6"]
  },
  {
    id: "soup-11",
    title: "\u5D2D\u65B0\u7684\u5DE6\u811A\u978B",
    difficulty: "medium",
    surface: "\u767B\u5C71\u8005\u8D70\u5230\u65E0\u4EBA\u7684\u96EA\u5C71\u57AD\u53E3\uFF0C\u6361\u5230\u4E00\u53EA\u5D2D\u65B0\u7684\u5DE6\u811A\u767B\u5C71\u978B\u3002\u4ED6\u6CA1\u6709\u628A\u5B83\u6536\u8D77\u6765\uFF0C\u53CD\u800C\u7ACB\u523B\u505C\u4E0B\u811A\u6B65\uFF0C\u4E00\u8FB9\u56DB\u5904\u547C\u558A\uFF0C\u4E00\u8FB9\u62E8\u901A\u4E86\u6551\u63F4\u7535\u8BDD\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u978B\u91CC\u7684\u6696\u8D34\u8FD8\u5728\u53D1\u70ED\uFF0C\u8BF4\u660E\u4E3B\u4EBA\u521A\u79BB\u5F00\u4E0D\u4E45\u3002\u96F6\u4E0B\u51E0\u5341\u5EA6\u7684\u57AD\u53E3\u91CC\uFF0C\u6CA1\u6709\u4EBA\u4F1A\u4E3B\u52A8\u4E22\u4E0B\u978B\u5B50\u2014\u2014\u4E25\u91CD\u5931\u6E29\u7684\u4EBA\u5728\u610F\u8BC6\u6A21\u7CCA\u65F6\u4F1A\u51FA\u73B0\u201C\u53CD\u5E38\u8131\u8863\u201D\uFF0C\u53CD\u800C\u89C9\u5F97\u71E5\u70ED\u800C\u8131\u6389\u8863\u7269\u548C\u978B\u3002\u767B\u5C71\u8005\u636E\u6B64\u5224\u65AD\u4E3B\u4EBA\u5C31\u5728\u9644\u8FD1\u3001\u795E\u5FD7\u4E0D\u6E05\u3001\u968F\u65F6\u53EF\u80FD\u51BB\u6B7B\uFF0C\u6240\u4EE5\u4E00\u8FB9\u547C\u558A\u641C\u5BFB\uFF0C\u4E00\u8FB9\u547C\u53EB\u6551\u63F4\u3002",
    keyClues: ["\u978B\u91CC\u7684\u6696\u8D34\u4ECD\u5728\u53D1\u70ED\uFF0C\u4E3B\u4EBA\u521A\u79BB\u5F00\u4E0D\u4E45", "\u6781\u5BD2\u4E2D\u8131\u978B\u662F\u4E25\u91CD\u5931\u6E29\u7684\u201C\u53CD\u5E38\u8131\u8863\u201D", "\u4E3B\u4EBA\u5C31\u5728\u9644\u8FD1\u4E14\u9047\u9669\uFF0C\u9700\u8981\u6551\u63F4"]
  },
  {
    id: "soup-12",
    title: "\u957F\u9E23\u4E4B\u540E",
    difficulty: "medium",
    surface: "\u665A\u9AD8\u5CF0\uFF0C\u5C0F\u9547\u9762\u9986\u91CC\u5750\u6EE1\u4E86\u5BA2\u4EBA\u3002\u8001\u677F\u542C\u5230\u8FDC\u5904\u4F20\u6765\u4E00\u58F0\u957F\u957F\u7684\u6C7D\u7B1B\u58F0\uFF0C\u7ACB\u523B\u7184\u706B\u5173\u5E97\uFF0C\u5411\u5BA2\u4EBA\u97A0\u8EAC\u81F4\u6B49\u540E\u51B2\u51FA\u95E8\u53BB\uFF1B\u9694\u58C1\u7406\u53D1\u5E97\u7684\u5E08\u5085\u4E5F\u6254\u4E0B\u526A\u4E86\u4E00\u534A\u7684\u5934\u53D1\u8DDF\u7740\u8DD1\u4E86\u3002\u6CA1\u6709\u4E00\u4E2A\u5BA2\u4EBA\u62B1\u6028\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u5C0F\u9547\u7684\u6D88\u9632\u961F\u662F\u5FD7\u613F\u5236\uFF0C\u9762\u9986\u8001\u677F\u548C\u7406\u53D1\u5E08\u90FD\u662F\u5FD7\u613F\u6D88\u9632\u961F\u5458\u3002\u6C7D\u7B1B\u957F\u9E23\u662F\u706B\u8B66\u4FE1\u53F7\uFF0C\u542C\u5230\u540E\u6240\u6709\u961F\u5458\u5FC5\u987B\u7ACB\u523B\u8D76\u5F80\u6D88\u9632\u7AD9\u96C6\u5408\u51FA\u52A8\u3002\u5BA2\u4EBA\u4EEC\u90FD\u77E5\u9053\u8FD9\u4E00\u70B9\uFF0C\u6240\u4EE5\u975E\u4F46\u4E0D\u62B1\u6028\uFF0C\u8FD8\u4E3B\u52A8\u5E2E\u5FD9\u6536\u62FE\u3002",
    keyClues: ["\u4E24\u4EBA\u662F\u5FD7\u613F\u6D88\u9632\u961F\u5458", "\u6C7D\u7B1B\u957F\u9E23\u662F\u706B\u8B66\u96C6\u5408\u4FE1\u53F7", "\u5BA2\u4EBA\u7406\u89E3\u5E76\u652F\u6301\u4ED6\u4EEC\u79BB\u5F00"]
  },
  {
    id: "soup-13",
    title: "\u504F\u54B8\u7684\u751F\u65E5\u9762",
    difficulty: "medium",
    surface: "\u6BCD\u4EB2\u5728\u513F\u5B50\u7684\u751F\u65E5\u957F\u5BFF\u9762\u91CC\u653E\u4E86\u5F88\u591A\u76D0\u3002\u513F\u5B50\u5403\u4E86\u4E00\u53E3\uFF0C\u773C\u6CEA\u7ACB\u523B\u6389\u4E86\u4E0B\u6765\uFF0C\u6BCD\u4EB2\u4E5F\u5728\u65C1\u8FB9\u7B11\u7740\u62B9\u773C\u6CEA\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u513F\u5B50\u524D\u4E0D\u4E45\u505A\u4E86\u5934\u90E8\u624B\u672F\uFF0C\u672F\u540E\u4E00\u76F4\u5931\u53BB\u5473\u89C9\uFF0C\u5403\u4EC0\u4E48\u90FD\u50CF\u56BC\u8721\u3002\u533B\u751F\u8BF4\u5473\u89C9\u4E00\u65E6\u6062\u590D\uFF0C\u5C31\u610F\u5473\u7740\u795E\u7ECF\u5728\u5EB7\u590D\u3002\u6BCD\u4EB2\u8FD9\u7897\u9762\u91CC\u6545\u610F\u653E\u4E86\u5F88\u591A\u76D0\uFF0C\u60F3\u8BD5\u8BD5\u4ED6\u6709\u6CA1\u6709\u6062\u590D\u3002\u513F\u5B50\u5C1D\u51FA\u4E86\u54B8\u5473\uFF0C\u8FD9\u662F\u4ED6\u4E24\u4E2A\u6708\u6765\u7B2C\u4E00\u6B21\u5C1D\u5230\u5473\u9053\uFF0C\u6BCD\u5B50\u4FE9\u559C\u6781\u800C\u6CE3\u3002",
    keyClues: ["\u513F\u5B50\u672F\u540E\u5931\u53BB\u5473\u89C9", "\u6BCD\u4EB2\u6545\u610F\u591A\u653E\u76D0\u6765\u6D4B\u8BD5", "\u5C1D\u51FA\u54B8\u5473\u610F\u5473\u7740\u6B63\u5728\u5EB7\u590D"]
  },
  {
    id: "soup-14",
    title: "\u51C9\u6389\u7684\u5916\u5356",
    difficulty: "medium",
    surface: "\u5916\u5356\u5458\u628A\u9910\u9001\u5230\u65F6\u8FDF\u5230\u4E86\u4E8C\u5341\u591A\u5206\u949F\uFF0C\u9910\u4E5F\u51C9\u4E86\u3002\u4E0B\u5355\u7684\u4EBA\u77E5\u9053\u540E\u975E\u4F46\u6CA1\u6709\u6295\u8BC9\uFF0C\u8FD8\u7ED9\u4E86\u5916\u5356\u5458\u4E94\u661F\u597D\u8BC4\u548C\u4E00\u5927\u7B14\u5C0F\u8D39\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u4E0B\u5355\u7684\u4EBA\u5728\u5916\u5730\uFF0C\u66FF\u72EC\u5C45\u7684\u8001\u7236\u4EB2\u70B9\u4E86\u8FD9\u4EFD\u5916\u5356\u3002\u5916\u5356\u5458\u5230\u697C\u4E0B\u9001\u9910\u65F6\u53D1\u73B0\u8001\u4EBA\u5012\u5728\u5355\u5143\u95E8\u53E3\uFF0C\u7ACB\u523B\u62E8\u6253120\u5E76\u966A\u7740\u8001\u4EBA\u7B49\u6551\u62A4\u8F66\uFF0C\u6240\u4EE5\u8FDF\u5230\u3002\u8001\u4EBA\u88AB\u53CA\u65F6\u9001\u533B\u8131\u9669\uFF0C\u4E0B\u5355\u7684\u4EBA\u5F97\u77E5\u540E\u4E07\u5206\u611F\u6FC0\u3002",
    keyClues: ["\u4E0B\u5355\u4EBA\u4E0D\u5728\u73B0\u573A\uFF0C\u662F\u66FF\u522B\u4EBA\u70B9\u9910", "\u5916\u5356\u5458\u53D1\u73B0\u6536\u9910\u7684\u8001\u4EBA\u6655\u5012\uFF0C\u5148\u6551\u4EBA", "\u8FDF\u5230\u662F\u56E0\u4E3A\u7B49\u6551\u62A4\u8F66"]
  },
  {
    id: "soup-15",
    title: "\u7559\u7ED9\u8FDC\u65B9\u7684\u5EA7\u4F4D",
    difficulty: "medium",
    surface: "\u4E00\u67B6\u6EE1\u5458\u7684\u822A\u73ED\u4E0A\uFF0C\u53EA\u6709\u4E00\u4E2A\u9760\u7A97\u7684\u5EA7\u4F4D\u59CB\u7EC8\u7A7A\u7740\uFF0C\u5EA7\u4F4D\u4E0A\u7CFB\u7740\u5B89\u5168\u5E26\uFF0C\u653E\u7740\u4E00\u53EA\u65E7\u73A9\u5177\u718A\u3002\u4E58\u52A1\u957F\u8BF7\u5468\u56F4\u4E58\u5BA2\u4E0D\u8981\u632A\u52A8\u5B83\uFF0C\u6CA1\u6709\u4E00\u4F4D\u4E58\u5BA2\u62B1\u6028\uFF0C\u6709\u4EBA\u8FD8\u9ED8\u9ED8\u7EA2\u4E86\u773C\u7736\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u4E00\u4F4D\u6BCD\u4EB2\u5E26\u7740\u5E74\u5E7C\u513F\u5B50\u7684\u9AA8\u7070\u56DE\u5BB6\u4E61\u5B89\u846C\uFF0C\u5979\u4E3A\u5B69\u5B50\u4E5F\u4E70\u4E86\u4E00\u4E2A\u5EA7\u4F4D\uFF0C\u628A\u4ED6\u7684\u73A9\u5177\u718A\u653E\u5728\u5EA7\u4F4D\u4E0A\u966A\u7740\u4ED6\u3002\u4E58\u52A1\u957F\u5728\u8D77\u98DE\u524D\u5411\u5468\u56F4\u4E58\u5BA2\u8BF4\u660E\u4E86\u60C5\u51B5\uFF0C\u5927\u5BB6\u90FD\u9009\u62E9\u7406\u89E3\u5E76\u4FDD\u6301\u6C89\u9ED8\u3002",
    keyClues: ["\u5EA7\u4F4D\u662F\u66FF\u4E00\u4E2A\u5B69\u5B50\u4E70\u7684", "\u5B69\u5B50\u5DF2\u7ECF\u53BB\u4E16\uFF0C\u6BCD\u4EB2\u5E26\u7740\u9AA8\u7070\u56DE\u4E61", "\u4E58\u52A1\u957F\u8BF4\u660E\u540E\u4E58\u5BA2\u4EEC\u9009\u62E9\u7406\u89E3"]
  },
  {
    id: "soup-16",
    title: "\u9519\u53F7\u7684\u77ED\u4FE1",
    difficulty: "medium",
    surface: "\u4E0A\u73ED\u65CF\u6536\u5230\u4E00\u6761\u53D1\u9519\u53F7\u7801\u7684\u77ED\u4FE1\uFF1A\u201C\u5988\uFF0C\u6211\u5230\u5BB6\u4E86\uFF0C\u52FF\u5FF5\u3002\u201D\u4ED6\u6CA1\u6709\u5220\u9664\uFF0C\u800C\u662F\u56DE\u590D\u4E86\u4E00\u53E5\u8BDD\u3002\u8FC7\u4E86\u4E00\u4F1A\u513F\uFF0C\u5BF9\u65B9\u56DE\u4E86\u4E00\u4E2A\u53C8\u54ED\u53C8\u7B11\u7684\u8868\u60C5\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u53D1\u4FE1\u4EBA\u7684\u6BCD\u4EB2\u51E0\u5E74\u524D\u53BB\u4E16\u4E86\uFF0C\u4ED6\u4E00\u76F4\u4E60\u60EF\u6BCF\u5929\u7ED9\u6BCD\u4EB2\u7684\u53F7\u7801\u53D1\u77ED\u4FE1\u62A5\u5E73\u5B89\u3002\u90A3\u4E2A\u53F7\u7801\u505C\u7528\u540E\u88AB\u8FD0\u8425\u5546\u91CD\u65B0\u5206\u914D\u7ED9\u4E86\u4E0A\u73ED\u65CF\u3002\u4E0A\u73ED\u65CF\u660E\u767D\u4E86\u524D\u56E0\u540E\u679C\uFF0C\u56DE\u590D\u201C\u5230\u5BB6\u5C31\u597D\uFF0C\u65E9\u70B9\u4F11\u606F\u201D\uFF0C\u53D1\u4FE1\u4EBA\u53C8\u54ED\u53C8\u7B11\uFF0C\u628A\u8FD9\u5F53\u4F5C\u4E00\u6B21\u6E29\u67D4\u7684\u56DE\u5E94\u3002",
    keyClues: ["\u53F7\u7801\u539F\u6765\u5C5E\u4E8E\u53D1\u4FE1\u4EBA\u5DF2\u6545\u7684\u6BCD\u4EB2", "\u53F7\u7801\u88AB\u91CD\u65B0\u5206\u914D\u7ED9\u4E86\u6536\u4FE1\u4EBA", "\u6536\u4FE1\u4EBA\u9009\u62E9\u7528\u6BCD\u4EB2\u7684\u53E3\u543B\u6E29\u67D4\u56DE\u590D"]
  },
  {
    id: "soup-17",
    title: "\u51C6\u70B9\u7684\u7535\u68AF",
    difficulty: "medium",
    surface: "\u4E00\u680B\u8001\u5C45\u6C11\u697C\u7684\u7535\u68AF\u6BCF\u665A\u5341\u70B9\u6574\u90FD\u4F1A\u81EA\u5DF1\u505C\u5728\u4E09\u697C\uFF0C\u6253\u5F00\u95E8\uFF0C\u91CC\u9762\u7A7A\u65E0\u4E00\u4EBA\uFF0C\u51E0\u5206\u949F\u540E\u624D\u6062\u590D\u6B63\u5E38\u3002\u7269\u4E1A\u67E5\u4E0D\u51FA\u6545\u969C\uFF0C\u5374\u4E5F\u4E0D\u53BB\u4FEE\u3002\u5E74\u5E95\uFF0C301 \u7684\u4F4F\u6237\u7ED9\u7269\u4E1A\u9001\u53BB\u4E00\u9762\u9526\u65D7\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "301 \u4F4F\u7740\u4E00\u4F4D\u76F2\u4EBA\u8001\u4EBA\uFF0C\u6BCF\u665A\u5341\u70B9\u4E0B\u697C\u6563\u6B65\u3002\u7269\u4E1A\u6084\u6084\u7ED9\u7535\u68AF\u8BBE\u7F6E\u4E86\u5B9A\u65F6\u53EC\u68AF\uFF0C\u5341\u70B9\u81EA\u52A8\u505C\u5230\u4E09\u697C\u5E76\u5F00\u95E8\u7B49\u5F85\uFF0C\u514D\u5F97\u8001\u4EBA\u5728\u697C\u9053\u91CC\u6478\u7D22\u3002\u6240\u8C13\u201C\u6545\u969C\u201D\u5176\u5B9E\u662F\u7269\u4E1A\u7279\u610F\u505A\u7684\u8BBE\u7F6E\u3002",
    keyClues: ["\u7535\u68AF\u505C\u9760\u662F\u7269\u4E1A\u7279\u610F\u8BBE\u7F6E\u7684", "301 \u4F4F\u6237\u662F\u76F2\u4EBA\u8001\u4EBA", "\u6BCF\u665A\u5341\u70B9\u8001\u4EBA\u8981\u4E0B\u697C\uFF0C\u7535\u68AF\u5728\u7B49\u4ED6"]
  },
  {
    id: "soup-18",
    title: "\u7B2C\u5341\u4E09\u4E0B\u949F\u58F0",
    difficulty: "medium",
    surface: "\u5C71\u6751\u7684\u7960\u5802\u6BCF\u5929\u6B63\u5348\u90FD\u4F1A\u6572\u5341\u4E8C\u4E0B\u949F\u3002\u8FD9\u5929\u5B83\u5374\u6572\u4E86\u5341\u4E09\u4E0B\uFF0C\u6751\u6C11\u4EEC\u7ACB\u523B\u4E22\u4E0B\u624B\u91CC\u7684\u6D3B\uFF0C\u7EB7\u7EB7\u5F80\u7960\u5802\u6D8C\u53BB\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u6751\u91CC\u6709\u4E2A\u7EA6\u5B9A\uFF1A\u949F\u58F0\u5982\u679C\u591A\u6572\u4E00\u4E0B\uFF0C\u5C31\u8868\u793A\u6709\u5B69\u5B50\u8D70\u5931\u4E86\uFF0C\u5168\u6751\u4EBA\u90FD\u8981\u653E\u4E0B\u624B\u5934\u7684\u4E8B\u53BB\u5E2E\u5FD9\u5BFB\u627E\u3002\u8FD9\u5929\u6B63\u597D\u6709\u4E2A\u5B69\u5B50\u8FDB\u5C71\u540E\u6CA1\u56DE\u5BB6\uFF0C\u5BB6\u4EBA\u6572\u949F\u6C42\u52A9\uFF0C\u6240\u4EE5\u6751\u6C11\u4EEC\u7ACB\u523B\u8D76\u53BB\u96C6\u5408\u3002",
    keyClues: ["\u591A\u6572\u4E00\u4E0B\u949F\u58F0\u662F\u6751\u91CC\u7684\u7EA6\u5B9A\u4FE1\u53F7", "\u4FE1\u53F7\u8868\u793A\u6709\u5B69\u5B50\u8D70\u5931", "\u6751\u6C11\u653E\u4E0B\u6D3B\u53BB\u96C6\u5408\u5E2E\u5FD9\u641C\u5BFB"]
  },
  {
    id: "soup-19",
    title: "\u4E24\u6761\u5F71\u5B50",
    difficulty: "medium",
    surface: "\u6DF1\u591C\uFF0C\u4E00\u4E2A\u7537\u4EBA\u8D70\u5728\u6CA1\u6709\u4EBA\u884C\u9053\u7684\u90CA\u5916\u516C\u8DEF\u4E0A\uFF0C\u8DEF\u8FB9\u53EA\u6709\u4E00\u76CF\u660F\u9EC4\u7684\u8DEF\u706F\u3002\u4ED6\u65E0\u610F\u95F4\u4F4E\u5934\uFF0C\u53D1\u73B0\u81EA\u5DF1\u811A\u4E0B\u7684\u5F71\u5B50\u53D8\u6210\u4E86\u4E24\u6761\uFF0C\u7ACB\u523B\u8F6C\u8EAB\u51B2\u5411\u8DEF\u8FB9\u7684\u6C34\u6C9F\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u4E00\u6761\u5F71\u5B50\u662F\u8DEF\u706F\u7167\u51FA\u6765\u7684\uFF0C\u591A\u51FA\u6765\u7684\u7B2C\u4E8C\u6761\u8BF4\u660E\u8EAB\u540E\u6709\u53E6\u4E00\u4E2A\u5149\u6E90\uFF0C\u800C\u4E14\u5F71\u5B50\u5728\u8FC5\u901F\u53D8\u77ED\u53D8\u6E05\u6670\u2014\u2014\u662F\u4E00\u8F86\u8F66\u6B63\u4ECE\u80CC\u540E\u9AD8\u901F\u903C\u8FD1\uFF0C\u8F66\u706F\u628A\u4ED6\u7684\u5F71\u5B50\u6295\u5728\u4E86\u524D\u65B9\u3002\u4ED6\u610F\u8BC6\u5230\u5371\u9669\uFF0C\u8D76\u7D27\u95EA\u907F\u5230\u8DEF\u8FB9\u3002",
    keyClues: ["\u7B2C\u4E8C\u6761\u5F71\u5B50\u6765\u81EA\u53E6\u4E00\u4E2A\u5149\u6E90", "\u5149\u6E90\u662F\u8EAB\u540E\u9A76\u6765\u7684\u6C7D\u8F66\u8F66\u706F", "\u8F66\u6B63\u9AD8\u901F\u903C\u8FD1\uFF0C\u4ED6\u8D76\u7D27\u8EB2\u5F00"]
  },
  {
    id: "soup-20",
    title: "\u4E0D\u51FA\u58F0\u7684\u638C\u58F0",
    difficulty: "medium",
    surface: "\u4E00\u573A\u5A5A\u793C\u4E0A\u6CA1\u6709\u97F3\u4E50\uFF0C\u6CA1\u6709\u638C\u58F0\uFF0C\u5BBE\u5BA2\u4EEC\u53EA\u662F\u4E0D\u505C\u5730\u9AD8\u9AD8\u4E3E\u8D77\u53CC\u624B\u3002\u65B0\u4EBA\u770B\u7740\u8FD9\u4E00\u5E55\uFF0C\u54ED\u5F97\u6BD4\u8C01\u90FD\u5389\u5BB3\uFF0C\u5374\u8BF4\u8FD9\u662F\u4E16\u754C\u4E0A\u6700\u5B8C\u7F8E\u7684\u5A5A\u793C\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u65B0\u90CE\u65B0\u5A18\u90FD\u662F\u542C\u969C\u4EBA\u58EB\uFF0C\u5BBE\u5BA2\u5927\u591A\u4E5F\u662F\u4ED6\u4EEC\u7684\u542C\u969C\u670B\u53CB\u548C\u4F1A\u624B\u8BED\u7684\u5BB6\u4EBA\u3002\u624B\u8BED\u91CC\u7684\u201C\u9F13\u638C\u201D\u5C31\u662F\u4E3E\u8D77\u53CC\u624B\u6447\u52A8\u624B\u8155\uFF0C\u6240\u4EE5\u73B0\u573A\u5B89\u9759\u65E0\u58F0\uFF0C\u5374\u662F\u6700\u70ED\u70C8\u7684\u795D\u798F\u3002",
    keyClues: ["\u65B0\u4EBA\u662F\u542C\u969C\u4EBA\u58EB", "\u4E3E\u8D77\u53CC\u624B\u6447\u52A8\u662F\u624B\u8BED\u91CC\u7684\u9F13\u638C", "\u5B89\u9759\u662F\u56E0\u4E3A\u5927\u5BB6\u7528\u624B\u8BED\u8868\u8FBE\u795D\u798F"]
  },
  {
    id: "soup-21",
    title: "\u8C03\u8F6C\u7684\u540E\u89C6\u955C",
    difficulty: "medium",
    surface: "\u4E00\u540D\u4E58\u5BA2\u4E0A\u4E86\u51FA\u79DF\u8F66\uFF0C\u53F8\u673A\u7ACB\u523B\u628A\u540E\u89C6\u955C\u8F6C\u5411\u4E86\u4ED6\uFF0C\u4E00\u8DEF\u4E0A\u65F6\u4E0D\u65F6\u76EF\u7740\u770B\uFF0C\u4EC0\u4E48\u4E5F\u4E0D\u95EE\u3002\u6700\u540E\u8F66\u5E76\u6CA1\u6709\u5F00\u5230\u4E58\u5BA2\u62A5\u7684\u90A3\u4E2A\u5730\u5740\uFF0C\u4E58\u5BA2\u4E0B\u8F66\u65F6\u5374\u5BF9\u53F8\u673A\u8FDE\u58F0\u9053\u8C22\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u4E58\u5BA2\u4E0A\u8F66\u65F6\u8138\u8272\u53D1\u767D\uFF0C\u4E00\u76F4\u7528\u624B\u6309\u7740\u80F8\u53E3\uFF0C\u52C9\u5F3A\u62A5\u51FA\u5730\u5740\u540E\u5C31\u8BF4\u4E0D\u51FA\u8BDD\u3002\u53F8\u673A\u6000\u7591\u4ED6\u662F\u5FC3\u810F\u75C5\u53D1\u4F5C\uFF0C\u4E00\u8DEF\u89C2\u5BDF\u53D1\u73B0\u4ED6\u8D8A\u6765\u8D8A\u4E25\u91CD\uFF0C\u4FBF\u64C5\u81EA\u6539\u9053\u76F4\u63A5\u5F00\u5230\u6700\u8FD1\u7684\u533B\u9662\u6025\u8BCA\u3002\u4E58\u5BA2\u88AB\u786E\u8BCA\u4E3A\u5FC3\u6897\uFF0C\u56E0\u62A2\u6551\u53CA\u65F6\u8131\u9669\uFF0C\u6240\u4EE5\u4E8B\u540E\u611F\u8C22\u53F8\u673A\u3002",
    keyClues: ["\u4E58\u5BA2\u4E0A\u8F66\u65F6\u8138\u8272\u53D1\u767D\u3001\u6309\u7740\u80F8\u53E3", "\u53F8\u673A\u6000\u7591\u4ED6\u5FC3\u810F\u75C5\u53D1\u4F5C", "\u53F8\u673A\u64C5\u81EA\u6539\u9053\u9001\u4ED6\u53BB\u533B\u9662"]
  },
  {
    id: "soup-22",
    title: "\u6CA1\u6709\u5F00\u706F\u7684\u4EBA",
    difficulty: "medium",
    surface: "\u6DF1\u591C\uFF0C\u4E00\u4E2A\u5973\u4EBA\u5F00\u95E8\u56DE\u5BB6\uFF0C\u521A\u8FDB\u95E8\u5C31\u505C\u4F4F\u4E86\u3002\u5979\u6CA1\u6709\u5F00\u706F\uFF0C\u800C\u662F\u6478\u9ED1\u51B2\u5230\u9633\u53F0\u628A\u7A97\u6237\u5168\u90E8\u6253\u5F00\uFF0C\u7136\u540E\u8DD1\u5230\u697C\u9053\u91CC\u624D\u62FF\u51FA\u624B\u673A\u62A5\u4E86\u8B66\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u5979\u4E00\u8FDB\u95E8\u5C31\u95FB\u5230\u6D53\u70C8\u7684\u7164\u6C14\u5473\uFF0C\u77E5\u9053\u5BB6\u91CC\u7164\u6C14\u6CC4\u6F0F\u3002\u5F00\u5173\u706F\u4F1A\u4EA7\u751F\u7535\u706B\u82B1\uFF0C\u53EF\u80FD\u5F15\u7206\u7164\u6C14\uFF0C\u6240\u4EE5\u5979\u4E0D\u78B0\u4EFB\u4F55\u7535\u5668\u5F00\u5173\uFF0C\u5148\u5F00\u7A97\u901A\u98CE\uFF0C\u518D\u5230\u5B89\u5168\u7684\u5730\u65B9\u62A5\u8B66\u3002",
    keyClues: ["\u5BB6\u91CC\u7164\u6C14\u6CC4\u6F0F", "\u5F00\u706F\u53EF\u80FD\u4EA7\u751F\u7535\u706B\u82B1\u5F15\u7206\u7164\u6C14", "\u5148\u901A\u98CE\uFF0C\u518D\u5230\u5B89\u5168\u5904\u62A5\u8B66"]
  },
  {
    id: "soup-23",
    title: "\u665A\u4E86\u5341\u5206\u949F\u7684\u70DF\u82B1",
    difficulty: "medium",
    surface: "\u8DE8\u5E74\u591C\uFF0C\u5E7F\u573A\u4E0A\u7684\u70DF\u82B1\u6BD4\u9884\u544A\u7684\u65F6\u95F4\u63A8\u8FDF\u4E86\u5341\u5206\u949F\u624D\u5F00\u59CB\u3002\u6570\u4E07\u540D\u89C2\u4F17\u6CA1\u6709\u4EBA\u62B1\u6028\uFF0C\u5E02\u957F\u4E8B\u540E\u8FD8\u516C\u5F00\u8868\u626C\u4E86\u70DF\u82B1\u8D1F\u8D23\u4EBA\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u5012\u6570\u524D\u51E0\u5206\u949F\uFF0C\u4E00\u67B6\u8FD0\u9001\u5F85\u79FB\u690D\u5668\u5B98\u7684\u533B\u7597\u76F4\u5347\u673A\u9700\u8981\u4ECE\u5E7F\u573A\u4E0A\u7A7A\u98DE\u8FC7\uFF0C\u8D76\u5F80\u533B\u9662\uFF0C\u65F6\u95F4\u975E\u5E38\u7D27\u8FEB\u3002\u70DF\u82B1\u5347\u7A7A\u7684\u533A\u57DF\u6B63\u597D\u5728\u822A\u7EBF\u4E0A\uFF0C\u4F1A\u5371\u53CA\u98DE\u884C\u5B89\u5168\uFF0C\u8D1F\u8D23\u4EBA\u679C\u65AD\u63A8\u8FDF\uFF0C\u5E76\u7528\u5E7F\u64AD\u5411\u89C2\u4F17\u89E3\u91CA\u4E86\u539F\u56E0\uFF0C\u5927\u5BB6\u90FD\u7406\u89E3\u5E76\u9F13\u638C\u3002",
    keyClues: ["\u6709\u533B\u7597\u76F4\u5347\u673A\u8981\u4ECE\u4E0A\u7A7A\u98DE\u8FC7", "\u76F4\u5347\u673A\u5728\u8FD0\u9001\u5668\u5B98\uFF0C\u4E89\u5206\u593A\u79D2", "\u70DF\u82B1\u4F1A\u5371\u53CA\u98DE\u884C\uFF0C\u6240\u4EE5\u63A8\u8FDF\u5E76\u5411\u89C2\u4F17\u8BF4\u660E"]
  },
  {
    id: "soup-24",
    title: "\u6572\u5899\u4E09\u4E0B",
    difficulty: "medium",
    surface: "\u72EC\u5C45\u7684\u5E74\u8F7B\u4EBA\u642C\u8FDB\u65B0\u5BB6\u540E\uFF0C\u6BCF\u665A\u4E5D\u70B9\u9694\u58C1\u90FD\u4F1A\u4F20\u6765\u4E09\u4E0B\u6572\u5899\u58F0\uFF0C\u4ED6\u4FBF\u56DE\u6572\u4E09\u4E0B\u3002\u67D0\u5929\u665A\u4E0A\u4E5D\u70B9\uFF0C\u9694\u58C1\u6CA1\u6709\u6572\uFF0C\u4ED6\u5374\u7ACB\u523B\u51B2\u51FA\u95E8\u53BB\u7838\u54CD\u4E86\u90BB\u5C45\u7684\u95E8\uFF0C\u8FD8\u62A5\u4E86\u8B66\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u9694\u58C1\u4F4F\u7740\u4E00\u4F4D\u72EC\u5C45\u8001\u4EBA\uFF0C\u642C\u5BB6\u5F53\u5929\u8001\u4EBA\u5728\u95E8\u4E0A\u7559\u4E86\u5F20\u7EB8\u6761\uFF1A\u6BCF\u665A\u6572\u4E09\u4E0B\u4EE3\u8868\u201C\u6211\u4ECA\u5929\u5E73\u5B89\u201D\u3002\u90A3\u5929\u8001\u4EBA\u6CA1\u6709\u6572\uFF0C\u5E74\u8F7B\u4EBA\u62C5\u5FC3\u51FA\u4E8B\uFF0C\u53EB\u4E0D\u5F00\u95E8\uFF0C\u7ACB\u523B\u62A5\u8B66\u8BA9\u4EBA\u6765\u5F00\u9501\u6551\u63F4\u3002\u8001\u4EBA\u5176\u5B9E\u662F\u7A81\u53D1\u8111\u6897\u5012\u5728\u5C4B\u91CC\uFF0C\u56E0\u53D1\u73B0\u53CA\u65F6\u5F97\u6551\u3002",
    keyClues: ["\u9694\u58C1\u662F\u72EC\u5C45\u8001\u4EBA", "\u6572\u4E09\u4E0B\u662F\u62A5\u5E73\u5B89\u7684\u7EA6\u5B9A", "\u8FD9\u665A\u6CA1\u6709\u6572\uFF0C\u5E74\u8F7B\u4EBA\u5224\u65AD\u8001\u4EBA\u51FA\u4E8B\u4E86"]
  },
  {
    id: "soup-25",
    title: "\u672B\u73ED\u516C\u4EA4\u4E0A\u7684\u8001\u4EBA",
    difficulty: "medium",
    surface: "\u672B\u73ED\u516C\u4EA4\u8F66\u4E0A\u53EA\u5269\u4E0B\u4E00\u4F4D\u8001\u4EBA\u3002\u53F8\u673A\u5F00\u5230\u7EC8\u70B9\u7AD9\u540E\u6CA1\u6709\u8BA9\u4ED6\u4E0B\u8F66\uFF0C\u800C\u662F\u76F4\u63A5\u628A\u8F66\u5F00\u8FDB\u4E86\u6D3E\u51FA\u6240\u3002\u8001\u4EBA\u4E0B\u8F66\u540E\u832B\u7136\u5730\u770B\u7740\u56DB\u5468\uFF0C\u5BB6\u4EBA\u8D76\u5230\u65F6\u5BF9\u53F8\u673A\u5343\u6069\u4E07\u8C22\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u8001\u4EBA\u60A3\u6709\u963F\u5C14\u8328\u6D77\u9ED8\u75C7\uFF0C\u72EC\u81EA\u4E0A\u8F66\u540E\u4E00\u76F4\u5750\u5230\u7EC8\u70B9\u7AD9\uFF0C\u5374\u8BF4\u4E0D\u6E05\u81EA\u5DF1\u8981\u53BB\u54EA\u91CC\u3002\u53F8\u673A\u53D1\u73B0\u8001\u4EBA\u8863\u9886\u91CC\u7F1D\u7740\u4E00\u5757\u5E03\u6761\uFF0C\u4E0A\u9762\u5199\u7740\u201C\u5982\u679C\u6211\u8D70\u4E22\u4E86\uFF0C\u8BF7\u9001\u6211\u53BB\u6D3E\u51FA\u6240\u8054\u7CFB\u5BB6\u4EBA\u201D\uFF0C\u4E8E\u662F\u6539\u5F00\u5230\u6D3E\u51FA\u6240\uFF0C\u6C11\u8B66\u636E\u6B64\u8054\u7CFB\u4E0A\u4E86\u6B63\u5728\u56DB\u5904\u5BFB\u627E\u7684\u5BB6\u4EBA\u3002",
    keyClues: ["\u8001\u4EBA\u662F\u5931\u667A\u75C7\u60A3\u8005", "\u8863\u670D\u4E0A\u7F1D\u7740\u6C42\u52A9\u5E03\u6761", "\u53F8\u673A\u636E\u6B64\u9001\u4ED6\u53BB\u6D3E\u51FA\u6240\u8054\u7CFB\u5BB6\u4EBA"]
  },
  {
    id: "soup-26",
    title: "\u6EE1\u6708\u591C\u7684\u8239",
    difficulty: "hard",
    surface: "\u6EE1\u6708\u4E4B\u591C\uFF0C\u5929\u6C14\u6674\u597D\uFF0C\u6D77\u9762\u5E73\u9759\u3002\u6E14\u6751\u7684\u8001\u6E14\u6C11\u5374\u53EB\u4E0A\u5168\u6751\u4EBA\uFF0C\u628A\u6240\u6709\u6E14\u8239\u90FD\u62D6\u5230\u4E86\u79BB\u6D77\u5F88\u8FDC\u7684\u9AD8\u5904\u3002\u7B2C\u4E8C\u5929\u6E05\u6668\uFF0C\u4F4E\u5904\u7684\u6C99\u6EE9\u88AB\u6D77\u6C34\u6DF9\u6CA1\uFF0C\u5927\u5BB6\u90FD\u8BF4\u5E78\u4E8F\u62D6\u5F97\u65E9\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u6EE1\u6708\u65F6\u592A\u9633\u3001\u6708\u4EAE\u548C\u5730\u7403\u5927\u81F4\u5728\u4E00\u6761\u76F4\u7EBF\u4E0A\uFF0C\u6F6E\u6C50\u53E0\u52A0\u5F62\u6210\u5929\u6587\u5927\u6F6E\uFF0C\u6C34\u4F4D\u672C\u6765\u5C31\u6BD4\u5E73\u65F6\u9AD8\u3002\u8001\u6E14\u6C11\u53C8\u4ECE\u5E7F\u64AD\u91CC\u5F97\u77E5\u8FDC\u6D77\u6709\u5F3A\u53F0\u98CE\u6B63\u5728\u903C\u8FD1\uFF0C\u53F0\u98CE\u5E26\u6765\u7684\u6D8C\u6D6A\u548C\u98CE\u66B4\u589E\u6C34\u4F1A\u53E0\u52A0\u5728\u5927\u6F6E\u4E4B\u4E0A\uFF0C\u5373\u4F7F\u672C\u5730\u65E0\u98CE\u65E0\u96E8\uFF0C\u6D77\u6C34\u4E5F\u4F1A\u6DA8\u5230\u5E73\u65F6\u591F\u4E0D\u5230\u7684\u9AD8\u5EA6\u3002\u6240\u4EE5\u4ED6\u8BA9\u5927\u5BB6\u628A\u8239\u62D6\u5230\u9AD8\u5904\u3002",
    keyClues: ["\u6EE1\u6708\u4F1A\u5F62\u6210\u5929\u6587\u5927\u6F6E\uFF0C\u6C34\u4F4D\u672C\u6765\u504F\u9AD8", "\u8FDC\u6D77\u6709\u53F0\u98CE\uFF0C\u6D8C\u6D6A\u548C\u589E\u6C34\u53E0\u52A0", "\u672C\u5730\u98CE\u5E73\u6D6A\u9759\u53EA\u662F\u5047\u8C61\uFF0C\u6D77\u6C34\u4F1A\u6F2B\u4E0A\u9AD8\u5904"]
  },
  {
    id: "soup-27",
    title: "\u65AD\u6D41\u7684\u6EAA",
    difficulty: "hard",
    surface: "\u5F92\u6B65\u961F\u6CBF\u7740\u5C71\u8C37\u91CC\u7684\u5C0F\u6EAA\u4E0B\u5C71\u3002\u5411\u5BFC\u770B\u7740\u6EAA\u6C34\u53D1\u4E86\u51E0\u79D2\u5446\uFF0C\u7A81\u7136\u4E0B\u4EE4\u653E\u5F03\u901A\u5F80\u8C37\u5E95\u7684\u8FD1\u8DEF\uFF0C\u5168\u961F\u722C\u4E0A\u9AD8\u5904\u7684\u5C71\u810A\u3002\u534A\u5C0F\u65F6\u540E\uFF0C\u8C37\u5E95\u7684\u5C0F\u8DEF\u88AB\u6D2A\u6C34\u51B2\u57AE\u3002\u5411\u5BFC\u8BF4\u4ED6\u5E76\u4E0D\u4F1A\u9884\u77E5\u672A\u6765\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u5411\u5BFC\u53D1\u73B0\u539F\u672C\u6E4D\u6025\u7684\u6EAA\u6C34\u5728\u51E0\u5206\u949F\u5185\u7A81\u7136\u53D8\u6D45\u53D8\u7EC6\uFF0C\u5FEB\u8981\u65AD\u6D41\uFF0C\u968F\u540E\u53C8\u53D8\u5F97\u6D51\u6D4A\u3002\u4ED6\u5224\u65AD\u662F\u4E0A\u6E38\u5C71\u4F53\u57AE\u584C\u5835\u4F4F\u4E86\u6CB3\u9053\u3001\u5F62\u6210\u4E86\u5830\u585E\u6E56\uFF0C\u4E00\u65E6\u5830\u585E\u4F53\u6E83\u51B3\uFF0C\u6D2A\u6C34\u4F1A\u987A\u7740\u5C71\u8C37\u51B2\u4E0B\u6765\uFF0C\u4E8E\u662F\u5E26\u961F\u4F0D\u64A4\u5230\u9AD8\u5904\u3002",
    keyClues: ["\u6EAA\u6C34\u7A81\u7136\u53D8\u7EC6\u51E0\u4E4E\u65AD\u6D41", "\u4E0A\u6E38\u5C71\u4F53\u57AE\u584C\u5835\u4F4F\u6CB3\u9053\u5F62\u6210\u5830\u585E\u6E56", "\u5830\u585E\u4F53\u6E83\u51B3\u4F1A\u5F15\u53D1\u6D2A\u6C34\uFF0C\u6240\u4EE5\u64A4\u5230\u9AD8\u5904"]
  },
  {
    id: "soup-28",
    title: "\u7A97\u53E3\u7684\u6325\u624B",
    difficulty: "hard",
    surface: "\u6DF1\u591C\uFF0C\u4E00\u4E2A\u7537\u4EBA\u5728\u5BB6\u91CC\u770B\u5230\u5BF9\u9762\u697C\u7684\u7A97\u53E3\u6709\u4EBA\u5728\u671D\u4ED6\u6325\u624B\u3002\u4ED6\u4E0B\u610F\u8BC6\u56DE\u4E86\u4E00\u4E0B\uFF0C\u968F\u540E\u8138\u8272\u4E00\u53D8\uFF0C\u7ACB\u523B\u51B2\u51FA\u5BB6\u95E8\uFF0C\u5E76\u62E8\u6253\u4E86\u62A5\u8B66\u7535\u8BDD\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u5BF9\u9762\u7A97\u53E3\u7684\u4EBA\u505A\u7684\u4E0D\u662F\u666E\u901A\u7684\u6325\u624B\uFF0C\u800C\u662F\u56FD\u9645\u901A\u7528\u7684\u6C42\u6551\u624B\u52BF\uFF1A\u624B\u638C\u5411\u5916\uFF0C\u628A\u62C7\u6307\u6298\u8FDB\u638C\u5FC3\uFF0C\u518D\u7528\u56DB\u6307\u63E1\u4F4F\u62C7\u6307\u3002\u7537\u4EBA\u66FE\u5728\u57F9\u8BAD\u91CC\u5B66\u8FC7\uFF0C\u7ACB\u523B\u610F\u8BC6\u5230\u5BF9\u9762\u5C4B\u91CC\u6709\u4EBA\u9047\u9669\u5E76\u4E14\u65E0\u6CD5\u51FA\u58F0\u6C42\u52A9\uFF0C\u4E8E\u662F\u62A5\u8B66\u5E76\u8D76\u4E86\u8FC7\u53BB\u3002",
    keyClues: ["\u5BF9\u65B9\u505A\u7684\u662F\u6C42\u6551\u624B\u52BF\u800C\u4E0D\u662F\u666E\u901A\u6325\u624B", "\u624B\u52BF\u662F\u62C7\u6307\u6298\u8FDB\u638C\u5FC3\u518D\u63E1\u62F3", "\u5BF9\u9762\u6709\u4EBA\u9047\u9669\u65E0\u6CD5\u51FA\u58F0\uFF0C\u6240\u4EE5\u4ED6\u62A5\u8B66"]
  },
  {
    id: "soup-29",
    title: "\u5BA1\u8BAF\u5BA4\u5916\u7684\u53E3\u54E8",
    difficulty: "hard",
    surface: "\u5211\u8B66\u5728\u5BA1\u8BAF\u5BA4\u5916\u542C\u89C1\u88AB\u5173\u62BC\u7684\u5ACC\u7591\u4EBA\u968F\u53E3\u5439\u4E86\u4E00\u5C0F\u6BB5\u53E3\u54E8\uFF0C\u4ED6\u6123\u4E86\u4E00\u4E0B\uFF0C\u8F6C\u8EAB\u8D70\u8FDB\u5BA1\u8BAF\u5BA4\uFF0C\u5F53\u573A\u89E3\u5F00\u4E86\u5ACC\u7591\u4EBA\u7684\u624B\u94D0\uFF0C\u8FD8\u5411\u4ED6\u656C\u4E86\u4E2A\u793C\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u5ACC\u7591\u4EBA\u5176\u5B9E\u662F\u6F5C\u4F0F\u5728\u72AF\u7F6A\u56E2\u4F19\u91CC\u7684\u5367\u5E95\u8B66\u5BDF\uFF0C\u8FD9\u6B21\u884C\u52A8\u4ED6\u88AB\u5F53\u4F5C\u56E2\u4F19\u6210\u5458\u4E00\u8D77\u6293\u83B7\uFF0C\u4E3A\u4E86\u4E0D\u66B4\u9732\u8EAB\u4EFD\u65E0\u6CD5\u76F4\u63A5\u8868\u660E\u3002\u4ED6\u5439\u7684\u662F\u4E0E\u4E0A\u7EA7\u7EA6\u5B9A\u597D\u7684\u8054\u7EDC\u6697\u53F7\u65CB\u5F8B\uFF0C\u800C\u8FD9\u4F4D\u5211\u8B66\u6B63\u662F\u5F53\u5E74\u53C2\u4E0E\u5236\u5B9A\u6697\u53F7\u7684\u8054\u7EDC\u4EBA\u4E4B\u4E00\uFF0C\u542C\u51FA\u6697\u53F7\u540E\u786E\u8BA4\u4E86\u4ED6\u7684\u8EAB\u4EFD\uFF0C\u7ACB\u5373\u653E\u4EBA\u5E76\u81F4\u656C\u3002",
    keyClues: ["\u5ACC\u7591\u4EBA\u662F\u5367\u5E95\u8B66\u5BDF", "\u53E3\u54E8\u662F\u4E8B\u5148\u7EA6\u5B9A\u7684\u8054\u7EDC\u6697\u53F7", "\u5211\u8B66\u8BA4\u51FA\u6697\u53F7\uFF0C\u786E\u8BA4\u8EAB\u4EFD\u540E\u653E\u4EBA"]
  },
  {
    id: "soup-30",
    title: "\u6CA1\u6709\u6C14\u6CE1\u7684\u540C\u4F34",
    difficulty: "hard",
    surface: "\u6C34\u4E0B\u4E8C\u5341\u7C73\uFF0C\u4E00\u540D\u6F5C\u6C34\u5458\u76EF\u7740\u540C\u4F34\u770B\u4E86\u51E0\u79D2\uFF0C\u7A81\u7136\u51B2\u8FC7\u53BB\u628A\u81EA\u5DF1\u7684\u5907\u7528\u547C\u5438\u5668\u585E\u8FDB\u4ED6\u5634\u91CC\uFF0C\u62B1\u7740\u4ED6\u4E0A\u6D6E\u3002\u540C\u4F34\u6B64\u524D\u6CA1\u6709\u505A\u8FC7\u4EFB\u4F55\u6C42\u6551\u52A8\u4F5C\uFF0C\u4E0A\u5CB8\u540E\u5374\u4E00\u76F4\u5728\u9053\u8C22\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u6F5C\u6C34\u5458\u547C\u5438\u65F6\u4F1A\u4E0D\u65AD\u547C\u51FA\u6C14\u6CE1\uFF0C\u4ED6\u53D1\u73B0\u540C\u4F34\u5F88\u4E45\u6CA1\u6709\u5192\u51FA\u4E00\u4E2A\u6C14\u6CE1\u3002\u540C\u4F34\u7684\u6C14\u74F6\u5DF2\u7ECF\u8017\u5C3D\uFF0C\u5374\u56E0\u4E3A\u7A92\u606F\u524D\u7684\u6050\u614C\u548C\u6C2E\u9189\uFF0C\u6CA1\u6709\u53D1\u51FA\u6C42\u6551\u624B\u52BF\uFF0C\u5DF2\u7ECF\u5C4F\u606F\u50F5\u4F4F\u3002\u4ED6\u7ACB\u5373\u5206\u4EAB\u5907\u7528\u6C14\u6E90\u5E76\u5E26\u4ED6\u4E0A\u5347\uFF0C\u6240\u4EE5\u540C\u4F34\u624D\u5F97\u6551\u3002",
    keyClues: ["\u547C\u5438\u4F1A\u4EA7\u751F\u6C14\u6CE1", "\u540C\u4F34\u5F88\u4E45\u6CA1\u6709\u5192\u6C14\u6CE1\uFF0C\u8BF4\u660E\u6C14\u5DF2\u8017\u5C3D", "\u540C\u4F34\u6CA1\u6709\u6C42\u6551\uFF0C\u4ED6\u9760\u89C2\u5BDF\u53D1\u73B0\u5E76\u5206\u4EAB\u6C14\u6E90"]
  },
  {
    id: "soup-31",
    title: "\u80CC\u5728\u8EAB\u540E\u7684\u624B",
    difficulty: "hard",
    surface: "\u8001\u7535\u5DE5\u4FEE\u914D\u7535\u7BB1\u65F6\uFF0C\u603B\u662F\u628A\u4E00\u53EA\u624B\u80CC\u5728\u8EAB\u540E\uFF0C\u54EA\u6015\u5E72\u6D3B\u5F88\u8D39\u52B2\u3002\u5F92\u5F1F\u89C9\u5F97\u4ED6\u5728\u6446\u67B6\u5B50\uFF0C\u8001\u7535\u5DE5\u53EA\u8BF4\u4E86\u4E00\u53E5\uFF1A\u201C\u8FD9\u6837\u5C31\u6B7B\u4E0D\u4E86\u3002\u201D\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u7535\u6D41\u8981\u5F62\u6210\u56DE\u8DEF\u624D\u4F1A\u4F24\u4EBA\u3002\u5982\u679C\u4E24\u53EA\u624B\u540C\u65F6\u63A5\u89E6\u5E26\u7535\u4F53\u548C\u5176\u4ED6\u5BFC\u4F53\uFF0C\u7535\u6D41\u4F1A\u4ECE\u4E00\u53EA\u624B\u8FDB\u5165\u3001\u4ECE\u53E6\u4E00\u53EA\u624B\u6D41\u51FA\uFF0C\u6A2A\u7A7F\u80F8\u8154\u548C\u5FC3\u810F\uFF0C\u6781\u6613\u81F4\u547D\u3002\u5355\u624B\u64CD\u4F5C\u3001\u53E6\u4E00\u53EA\u624B\u80CC\u5728\u8EAB\u540E\uFF0C\u7535\u6D41\u5373\u4F7F\u901A\u8FC7\u8EAB\u4F53\u4E5F\u4E0D\u4F1A\u6A2A\u7A7F\u5FC3\u810F\uFF0C\u5927\u5927\u964D\u4F4E\u81F4\u547D\u98CE\u9669\u3002",
    keyClues: ["\u7535\u6D41\u8981\u5F62\u6210\u56DE\u8DEF\u624D\u4F1A\u4F24\u4EBA", "\u53CC\u624B\u89E6\u7535\u65F6\u7535\u6D41\u4F1A\u7A7F\u8FC7\u5FC3\u810F", "\u5355\u624B\u64CD\u4F5C\u662F\u4E3A\u4E86\u907F\u514D\u7535\u6D41\u6A2A\u7A7F\u80F8\u8154"]
  },
  {
    id: "soup-32",
    title: "\u5939\u751F\u7684\u7C73\u996D",
    difficulty: "hard",
    surface: "\u767B\u5C71\u961F\u5728\u8425\u5730\u716E\u996D\uFF0C\u6C34\u70E7\u5F00\u4E86\u5F88\u4E45\uFF0C\u7C73\u996D\u5374\u600E\u4E48\u4E5F\u716E\u4E0D\u719F\u3002\u961F\u957F\u5C1D\u4E86\u4E00\u53E3\uFF0C\u6CA1\u6709\u8D23\u602A\u4EFB\u4F55\u4EBA\uFF0C\u5F53\u665A\u5C31\u4E0B\u4EE4\u5168\u961F\u6574\u7406\u88C5\u5907\u4E0B\u64A4\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u7C73\u996D\u716E\u4E0D\u719F\u662F\u56E0\u4E3A\u6C14\u538B\u4F4E\uFF0C\u6C34\u5728\u4E0D\u5230100\u2103\u5C31\u6CB8\u817E\uFF0C\u6E29\u5EA6\u4E0D\u591F\u3002\u8425\u5730\u7684\u6D77\u62D4\u5DF2\u7ECF\u9AD8\u5230\u8BA9\u6C34\u7684\u6CB8\u70B9\u660E\u663E\u4E0B\u964D\uFF0C\u4E5F\u5C31\u662F\u6D77\u62D4\u8FC7\u9AD8\u3002\u961F\u957F\u636E\u6B64\u5224\u65AD\u8FD9\u4E2A\u9AD8\u5EA6\u5DF2\u7ECF\u8D85\u51FA\u961F\u5458\u80FD\u5B89\u5168\u9002\u5E94\u7684\u8303\u56F4\uFF0C\u7EE7\u7EED\u505C\u7559\u4F1A\u6709\u4E25\u91CD\u9AD8\u539F\u53CD\u5E94\u7684\u5371\u9669\uFF0C\u6240\u4EE5\u51B3\u5B9A\u4E0B\u64A4\u3002",
    keyClues: ["\u6C34\u7684\u6CB8\u70B9\u968F\u6C14\u538B\u964D\u4F4E\u800C\u4E0B\u964D", "\u7C73\u996D\u716E\u4E0D\u719F\u8BF4\u660E\u8425\u5730\u6D77\u62D4\u6781\u9AD8", "\u7EE7\u7EED\u505C\u7559\u6709\u9AD8\u539F\u53CD\u5E94\u7684\u5371\u9669\uFF0C\u6240\u4EE5\u4E0B\u64A4"]
  },
  {
    id: "soup-33",
    title: "\u4E95\u5E95\u7684\u9633\u5149",
    difficulty: "hard",
    surface: "\u4E24\u5343\u591A\u5E74\u524D\uFF0C\u4E00\u4F4D\u5B66\u8005\u542C\u8BF4\u5357\u65B9\u4E00\u5EA7\u57CE\u5E02\u5728\u590F\u81F3\u6B63\u5348\u7684\u9633\u5149\u80FD\u76F4\u76F4\u7167\u8FDB\u6DF1\u4E95\u7684\u4E95\u5E95\u3002\u4ED6\u6CA1\u6709\u53BB\u770B\u8FD9\u4E2A\u5947\u89C2\uFF0C\u800C\u662F\u5728\u81EA\u5DF1\u6240\u5728\u7684\u57CE\u5E02\u540C\u4E00\u65F6\u523B\u63D2\u4E86\u4E00\u6839\u7AF9\u7AFF\uFF0C\u91CF\u5B8C\u5F71\u5B50\u540E\uFF0C\u8BF4\u51FA\u4E86\u4E00\u4E2A\u5173\u4E8E\u6574\u4E2A\u4E16\u754C\u7684\u60CA\u4EBA\u6570\u5B57\u3002\u4E3A\u4EC0\u4E48\uFF1F",
    truth: "\u9633\u5149\u76F4\u5C04\u4E95\u5E95\uFF0C\u8BF4\u660E\u90A3\u4E00\u523B\u592A\u9633\u5C31\u5728\u90A3\u5EA7\u57CE\u5E02\u7684\u6B63\u5934\u9876\uFF1B\u800C\u5728\u4ED6\u6240\u5728\u7684\u57CE\u5E02\uFF0C\u540C\u4E00\u65F6\u523B\u7AF9\u7AFF\u6709\u5F71\u5B50\uFF0C\u8BF4\u660E\u592A\u9633\u4E0D\u5728\u5934\u9876\u3002\u7531\u5F71\u5B50\u957F\u5EA6\u53EF\u4EE5\u7B97\u51FA\u4E24\u5730\u9633\u5149\u7684\u5939\u89D2\uFF0C\u518D\u4E58\u4EE5\u4E24\u5730\u4E4B\u95F4\u7684\u8DDD\u79BB\uFF0C\u5C31\u80FD\u63A8\u7B97\u51FA\u5730\u7403\u7684\u5468\u957F\uFF0C\u4E5F\u8BF4\u660E\u5730\u7403\u662F\u7403\u5F62\u7684\u3002",
    keyClues: ["\u4E95\u5E95\u6709\u9633\u5149\uFF0C\u8BF4\u660E\u592A\u9633\u5728\u90A3\u5EA7\u57CE\u5E02\u7684\u6B63\u5934\u9876", "\u53E6\u4E00\u5EA7\u57CE\u5E02\u540C\u4E00\u65F6\u523B\u7AFF\u5F71\u4E0D\u4E3A\u96F6", "\u7528\u5F71\u5B50\u5939\u89D2\u548C\u4E24\u5730\u8DDD\u79BB\u63A8\u7B97\u5730\u7403\u5468\u957F"]
  }
];
var RANDOM_SOUP_PUZZLES = BUILTIN_SOUP_PUZZLES.filter((item) => item.difficulty !== "easy");

// src/game/soup/core.ts
var SOUP_VERDICT_LABELS = {
  yes: "\u662F",
  no: "\u4E0D\u662F",
  both: "\u662F\u4E5F\u4E0D\u662F",
  irrelevant: "\u65E0\u5173",
  solved: "\u7834\u6848\u6210\u529F"
};
function soupViewerEvents(game, spectatorGodView = false) {
  const hasHuman = game.participants.some((p) => p.controller === "human");
  const revealHost = game.status === "ended" || !hasHuman && spectatorGodView;
  return game.events.filter((event) => revealHost || event.visibility.type === "public");
}

// src/sidepanel/extra-games-view.ts
function undercoverStatusLabel(game) {
  if (game.status === "ended") return game.winner === "civilian" ? "\u5E73\u6C11\u9635\u8425\u83B7\u80DC" : "\u5367\u5E95\u9635\u8425\u83B7\u80DC";
  if (game.status === "paused") return "\u5DF2\u6682\u505C";
  if (game.status === "error") return "\u5F02\u5E38\u6682\u505C";
  if (game.status === "waiting_human") return "\u7B49\u5F85\u4F60\u7684\u884C\u52A8";
  const phaseMap = {
    setup: "\u51C6\u5907\u4E2D",
    describe: `\u7B2C ${game.round} \u8F6E \xB7 \u8F6E\u6D41\u63CF\u8FF0`,
    vote: `\u7B2C ${game.round} \u8F6E \xB7 \u6295\u7968\u6307\u8BA4`,
    tiebreak_describe: `\u7B2C ${game.round} \u8F6E \xB7 \u5E73\u7968\u52A0\u8D5B\u63CF\u8FF0`,
    tiebreak_vote: `\u7B2C ${game.round} \u8F6E \xB7 \u5E73\u7968\u91CD\u6295`,
    exile_resolution: "\u6DD8\u6C70\u7ED3\u7B97",
    win_check: "\u80DC\u8D1F\u5224\u5B9A",
    ended: "\u5DF2\u7ED3\u675F"
  };
  return phaseMap[game.phase] ?? game.phase;
}
function soupStatusLabel(game) {
  if (game.status === "ended") return game.winner === "detectives" ? "\u4FA6\u63A2\u56E2\u7834\u6848\u83B7\u80DC" : "\u6C64\u4E3B\u5B88\u6C64\u83B7\u80DC";
  if (game.status === "paused") return "\u5DF2\u6682\u505C";
  if (game.status === "error") return "\u5F02\u5E38\u6682\u505C";
  if (game.status === "waiting_human") return "\u7B49\u5F85\u4F60\u63D0\u95EE/\u7834\u6848";
  const map = {
    setup: "\u51C6\u5907\u4E2D",
    host_compose: "\u6C64\u4E3B\u6784\u601D\u539F\u521B\u8C1C\u9898\u4E2D",
    question: `\u63D0\u95EE\u63A8\u7406\uFF08${game.questionsAsked}/${game.maxQuestions}\uFF09`,
    host_judge: `\u6C64\u4E3B\u88C1\u5B9A\u4E2D\uFF08${game.questionsAsked}/${game.maxQuestions}\uFF09`,
    final_solve: "\u6700\u7EC8\u7834\u6848\u9648\u8FF0",
    final_judge: "\u6C64\u4E3B\u7EC8\u5C40\u5BA1\u5224",
    ended: "\u5DF2\u7ED3\u675F"
  };
  return map[game.phase] ?? game.phase;
}
function renderUndercoverGameView(container, game, state2, helpers, onSubmitVote) {
  container.replaceChildren();
  const dashboard = document.createElement("section");
  dashboard.className = "werewolf-dashboard";
  const human = game.players.find((p) => p.controller === "human");
  const godView = !human && Boolean(state2.settings.spectatorGodView) && game.status !== "ended";
  const revealIdentities = game.status === "ended" || godView;
  const hero = document.createElement("div");
  hero.className = "werewolf-hero";
  const heroTitle = document.createElement("div");
  heroTitle.className = "werewolf-hero-title";
  const title = document.createElement("span");
  title.textContent = game.title;
  const status = document.createElement("span");
  status.textContent = undercoverStatusLabel(game);
  status.style.fontSize = "10px";
  status.style.color = game.status === "error" || game.status === "paused" ? "var(--danger)" : "var(--muted)";
  heroTitle.append(title, status);
  const sub = document.createElement("div");
  sub.className = "werewolf-hero-sub";
  const subText = document.createElement("span");
  subText.textContent = `${game.players.length} \u4EBA\u5C40 \xB7 \u7C7B\u522B\uFF1A${game.wordPair.category} \xB7 \u7B2C ${game.round}/${game.maxRounds} \u8F6E`;
  sub.append(subText);
  const specBtn = helpers.createSpectatorToggle(Boolean(human), game.status === "ended");
  if (specBtn) sub.append(specBtn);
  hero.append(heroTitle, sub);
  dashboard.append(hero);
  if (human) {
    const card = document.createElement("div");
    card.className = "werewolf-role-private";
    card.textContent = `\u4F60\u662F ${human.seat}\u53F7 \xB7 \u4F60\u7684\u79D8\u5BC6\u8BCD\u8BED\u662F\uFF1A\u300C${human.word}\u300D${game.status === "ended" ? `\uFF08\u771F\u5B9E\u8EAB\u4EFD\uFF1A${human.role === "undercover" ? "\u5367\u5E95" : "\u5E73\u6C11"}\uFF09` : "\uFF08\u4F60\u4E0D\u77E5\u9053\u81EA\u5DF1\u662F\u5E73\u6C11\u8FD8\u662F\u5367\u5E95\uFF0C\u8BF7\u4ED4\u7EC6\u542C\u4ED6\u4EBA\u63CF\u8FF0\uFF01\uFF09"}`;
    dashboard.append(card);
  } else if (revealIdentities) {
    const card = document.createElement("div");
    card.className = "werewolf-role-private";
    card.textContent = `\u3010\u8BCD\u724C\u603B\u89C8\u3011\u5E73\u6C11\u8BCD\uFF1A\u300C${game.wordPair.civilianWord}\u300D \xB7 \u5367\u5E95\u8BCD\uFF1A\u300C${game.wordPair.undercoverWord}\u300D`;
    dashboard.append(card);
  }
  const seats = document.createElement("div");
  seats.className = "werewolf-seat-grid";
  for (const player of [...game.players].sort((a, b) => a.seat - b.seat)) {
    const seat = document.createElement("div");
    seat.className = `werewolf-seat ${player.alive ? "" : "dead"} ${player.controller === "human" ? "human" : ""}`;
    if (player.providerId) {
      const avatar = document.createElement("img");
      avatar.src = helpers.providerIconUrl(player.providerId);
      avatar.alt = "";
      seat.append(avatar);
    } else {
      const humanAvatar = document.createElement("div");
      humanAvatar.textContent = "\u4F60";
      humanAvatar.style.fontWeight = "650";
      seat.append(humanAvatar);
    }
    const name = document.createElement("strong");
    name.textContent = `${player.seat}\u53F7 \xB7 ${player.controller === "human" ? "\u4F60" : helpers.providerLabel(player.providerId)}`;
    const roleSpan = document.createElement("span");
    if (revealIdentities) {
      roleSpan.textContent = `${player.role === "undercover" ? "\u5367\u5E95" : "\u5E73\u6C11"} \xB7 ${player.word}`;
    } else if (!player.alive) {
      roleSpan.textContent = `\u5DF2\u6DD8\u6C70(${player.role === "undercover" ? "\u5367\u5E95" : "\u5E73\u6C11"})`;
    } else {
      roleSpan.textContent = player.controller === "human" ? `\u8BCD:${player.word}` : "\u8EAB\u4EFD\u9690\u85CF";
    }
    seat.append(name, roleSpan);
    seats.append(seat);
  }
  dashboard.append(seats);
  const events = document.createElement("div");
  events.className = "werewolf-events";
  for (const event of undercoverViewerEvents(game, godView)) {
    if (!event.content || event.type === "phase") continue;
    const row = document.createElement("article");
    const author = event.authorSeat ? game.players.find((p) => p.seat === event.authorSeat) : void 0;
    row.className = `werewolf-event ${author?.providerId ? providerById[author.providerId].colorClass : ""}`;
    const meta = document.createElement("div");
    meta.className = "werewolf-event-meta";
    meta.textContent = event.authorSeat ? `${event.authorSeat}\u53F7 \xB7 ${author?.controller === "human" ? "\u4F60" : helpers.providerLabel(author?.providerId)}` : "\u4E3B\u6301\u4EBA";
    const body = document.createElement("div");
    body.className = "werewolf-event-body";
    body.innerHTML = helpers.renderMarkdown(event.content);
    helpers.decorateRenderedMarkdown(body);
    row.append(meta, body);
    if (author?.controller === "ai") row.append(helpers.createReplyActions(event.content));
    events.append(row);
  }
  dashboard.append(events);
  if (game.pendingTurn) {
    const thinking = document.createElement("div");
    thinking.className = "werewolf-thinking";
    const progress = game.pendingTurn.phase === "preparing" ? "\u6B63\u5728\u53D1\u9001\u63D0\u793A" : game.pendingTurn.responseStartedAt ? "\u6B63\u5728\u751F\u6210" : "\u7B49\u5F85\u7F51\u9875\u54CD\u5E94";
    thinking.textContent = `${game.pendingTurn.seat}\u53F7 \xB7 ${helpers.providerLabel(game.pendingTurn.provider)} \u6B63\u5728${game.pendingTurn.kind === "vote" ? "\u6295\u7968" : "\u6784\u601D\u63CF\u8FF0"}\u2026 \xB7 ${progress}`;
    dashboard.append(thinking);
  }
  if ((game.status === "paused" || game.status === "error") && game.lastError) {
    const fail = document.createElement("div");
    fail.className = "werewolf-thinking";
    fail.style.color = "var(--danger)";
    fail.textContent = helpers.privateGameErrorSummary(game.lastError);
    dashboard.append(fail);
  }
  if (game.pendingHumanAction && game.pendingHumanAction.expectedActions.length > 0) {
    const panel = document.createElement("div");
    panel.className = "werewolf-human-actions";
    const intro = document.createElement("div");
    intro.style.width = "100%";
    intro.style.fontSize = "11px";
    intro.style.color = "var(--muted)";
    intro.textContent = "\u8BF7\u9009\u62E9\u4F60\u6000\u7591\u662F\u5367\u5E95\u7684\u73A9\u5BB6\u5EA7\u4F4D\uFF1A";
    panel.append(intro);
    for (const target of game.pendingHumanAction.allowedTargets) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "werewolf-target-button";
      btn.textContent = `\u6295\u7ED9 ${target}\u53F7`;
      btn.addEventListener("click", () => onSubmitVote("vote", target));
      panel.append(btn);
    }
    dashboard.append(panel);
  }
  container.append(dashboard);
}
function renderSoupGameView(container, game, state2, helpers) {
  container.replaceChildren();
  const dashboard = document.createElement("section");
  dashboard.className = "werewolf-dashboard";
  const human = game.participants.find((p) => p.controller === "human");
  const godView = !human && Boolean(state2.settings.spectatorGodView) && game.status !== "ended";
  const hero = document.createElement("div");
  hero.className = "werewolf-hero";
  const heroTitle = document.createElement("div");
  heroTitle.className = "werewolf-hero-title";
  const title = document.createElement("span");
  title.textContent = game.title;
  const status = document.createElement("span");
  status.textContent = soupStatusLabel(game);
  status.style.fontSize = "10px";
  status.style.color = game.status === "error" || game.status === "paused" ? "var(--danger)" : "var(--muted)";
  heroTitle.append(title, status);
  const sub = document.createElement("div");
  sub.className = "werewolf-hero-sub";
  const subText = document.createElement("span");
  subText.textContent = `\u5DF2\u63D0\u95EE ${game.questionsAsked}/${game.maxQuestions} \u6B21 \xB7 ${game.participants.length - 1} \u540D\u4FA6\u63A2\u534F\u4F5C\u7834\u6848`;
  sub.append(subText);
  const specBtn = helpers.createSpectatorToggle(Boolean(human), game.status === "ended");
  if (specBtn) sub.append(specBtn);
  hero.append(heroTitle, sub);
  dashboard.append(hero);
  const surfaceCard = document.createElement("div");
  surfaceCard.className = "soup-surface-card";
  if (game.puzzle.surface) {
    const heading2 = document.createElement("strong");
    heading2.textContent = `\u{1F963} \u6C64\u9762\u300A${game.puzzle.title}\u300B`;
    const surfaceBody = document.createElement("div");
    surfaceBody.style.marginTop = "4px";
    surfaceBody.innerHTML = helpers.renderMarkdown(game.puzzle.surface);
    surfaceCard.append(heading2, surfaceBody);
  } else {
    surfaceCard.textContent = "\u{1F963} \u6C64\u4E3B\u6B63\u5728\u6784\u601D\u4E00\u9053\u5168\u65B0\u7684\u539F\u521B\u8C1C\u9898\uFF0C\u6C64\u9762\u7A0D\u540E\u516C\u5E03\u2026";
  }
  dashboard.append(surfaceCard);
  if ((godView || game.status === "ended") && game.puzzle.truth) {
    const truthCard = document.createElement("div");
    truthCard.className = "werewolf-role-private";
    truthCard.textContent = `\u3010${game.status === "ended" ? "\u6C64\u5E95\u63ED\u6653" : "\u4E0A\u5E1D\u89C6\u89D2 \xB7 \u6C64\u5E95\u771F\u76F8"}\u3011${game.puzzle.truth}`;
    dashboard.append(truthCard);
  }
  const seats = document.createElement("div");
  seats.className = "werewolf-seat-grid";
  for (const p of game.participants) {
    const seat = document.createElement("div");
    seat.className = `werewolf-seat ${p.controller === "human" ? "human" : ""}`;
    if (p.providerId) {
      const avatar = document.createElement("img");
      avatar.src = helpers.providerIconUrl(p.providerId);
      avatar.alt = "";
      seat.append(avatar);
    } else {
      const humanAvatar = document.createElement("div");
      humanAvatar.textContent = "\u4F60";
      humanAvatar.style.fontWeight = "650";
      seat.append(humanAvatar);
    }
    const name = document.createElement("strong");
    name.textContent = p.role === "host" ? `\u{1F3A9} \u6C64\u4E3B \xB7 ${helpers.providerLabel(p.providerId)}` : `${p.seat}\u53F7\u4FA6\u63A2 \xB7 ${p.controller === "human" ? "\u4F60" : helpers.providerLabel(p.providerId)}`;
    const roleSpan = document.createElement("span");
    roleSpan.textContent = p.role === "host" ? "\u4E3B\u6301\u88C1\u5B9A" : game.solverSeat === p.seat ? "\u{1F3C6} \u7834\u6848MVP" : "\u63A8\u7406\u63D0\u95EE";
    seat.append(name, roleSpan);
    seats.append(seat);
  }
  dashboard.append(seats);
  const events = document.createElement("div");
  events.className = "werewolf-events";
  for (const event of soupViewerEvents(game, godView)) {
    if (!event.content || event.type === "surface" || event.type === "truth_reveal") continue;
    const row = document.createElement("article");
    const author = event.authorSeat !== void 0 ? game.participants.find((p) => p.seat === event.authorSeat) : void 0;
    row.className = `werewolf-event ${author?.providerId ? providerById[author.providerId].colorClass : ""}`;
    const meta = document.createElement("div");
    meta.className = "werewolf-event-meta";
    const who = document.createElement("span");
    who.textContent = event.authorSeat === 0 ? `\u{1F3A9} \u6C64\u4E3B \xB7 ${helpers.providerLabel(author?.providerId)}` : event.authorSeat ? `${event.authorSeat}\u53F7\u4FA6\u63A2 \xB7 ${author?.controller === "human" ? "\u4F60" : helpers.providerLabel(author?.providerId)}${event.type === "solve_attempt" ? "\uFF08\u5C1D\u8BD5\u8FD8\u539F\u771F\u76F8\uFF09" : ""}` : "\u7CFB\u7EDF\u64AD\u62A5";
    meta.append(who);
    if (event.verdict) {
      const badge = document.createElement("span");
      badge.className = `soup-verdict-badge ${event.verdict}`;
      badge.textContent = SOUP_VERDICT_LABELS[event.verdict];
      meta.append(badge);
    }
    const body = document.createElement("div");
    body.className = "werewolf-event-body";
    body.innerHTML = helpers.renderMarkdown(event.content);
    helpers.decorateRenderedMarkdown(body);
    row.append(meta, body);
    if (author?.controller === "ai") row.append(helpers.createReplyActions(event.content));
    events.append(row);
  }
  dashboard.append(events);
  if (game.pendingTurn) {
    const thinking = document.createElement("div");
    thinking.className = "werewolf-thinking";
    const progress = game.pendingTurn.phase === "preparing" ? "\u6B63\u5728\u53D1\u9001" : game.pendingTurn.responseStartedAt ? "\u6B63\u5728\u751F\u6210" : "\u7B49\u5F85\u7F51\u9875\u54CD\u5E94";
    const actorLabel = game.pendingTurn.kind === "host_compose" ? `\u{1F3A9} \u6C64\u4E3B\uFF08${helpers.providerLabel(game.pendingTurn.provider)}\uFF09\u6B63\u5728\u539F\u521B\u4E00\u9053\u5168\u65B0\u7684\u6D77\u9F9F\u6C64\u2026` : game.pendingTurn.seat === 0 ? `\u{1F3A9} \u6C64\u4E3B\uFF08${helpers.providerLabel(game.pendingTurn.provider)}\uFF09\u6B63\u5728\u6BD4\u5BF9\u6C64\u5E95\u88C1\u5B9A\u2026` : `${game.pendingTurn.seat}\u53F7\u4FA6\u63A2\uFF08${helpers.providerLabel(game.pendingTurn.provider)}\uFF09\u6B63\u5728\u63A8\u7406\u53D1\u95EE\u2026`;
    thinking.textContent = `${actorLabel} \xB7 ${progress}`;
    dashboard.append(thinking);
  }
  if ((game.status === "paused" || game.status === "error") && game.lastError) {
    const fail = document.createElement("div");
    fail.className = "werewolf-thinking";
    fail.style.color = "var(--danger)";
    fail.textContent = helpers.privateGameErrorSummary(game.lastError);
    dashboard.append(fail);
  }
  container.append(dashboard);
}
function undercoverGameToMarkdown(game, providerLabel2) {
  const lines = [
    `# ${game.title}`,
    "",
    "- \u7C7B\u578B\uFF1A\u8C01\u662F\u5367\u5E95",
    `- \u72B6\u6001\uFF1A${undercoverStatusLabel(game)}`,
    `- \u8BCD\u724C\u7C7B\u522B\uFF1A${game.wordPair.category}`,
    ...game.status === "ended" ? [
      `- \u5E73\u6C11\u8BCD\uFF1A${game.wordPair.civilianWord} \xB7 \u5367\u5E95\u8BCD\uFF1A${game.wordPair.undercoverWord}`,
      `- \u83B7\u80DC\u9635\u8425\uFF1A${game.winner === "civilian" ? "\u5E73\u6C11\u9635\u8425" : "\u5367\u5E95\u9635\u8425"}`
    ] : [],
    "",
    "## \u5BF9\u5C40\u8BB0\u5F55",
    ""
  ];
  for (const event of undercoverViewerEvents(game, false)) {
    if (!event.content || event.type === "phase") continue;
    const author = event.authorSeat ? game.players.find((p) => p.seat === event.authorSeat) : void 0;
    const who = event.authorSeat ? `${event.authorSeat}\u53F7 \xB7 ${author?.controller === "human" ? "\u4F60" : providerLabel2(author?.providerId)}` : "\u4E3B\u6301\u4EBA";
    lines.push(`### ${who}`, "", event.content, "");
  }
  return lines.join("\n").trimEnd() + "\n";
}
function soupGameToMarkdown(game, providerLabel2) {
  const lines = [
    `# ${game.title}`,
    "",
    "- \u7C7B\u578B\uFF1AAI \u6D77\u9F9F\u6C64",
    `- \u72B6\u6001\uFF1A${soupStatusLabel(game)}`,
    `- \u63D0\u95EE\u8FDB\u5EA6\uFF1A${game.questionsAsked}/${game.maxQuestions}`,
    "",
    "## \u6C64\u9762",
    "",
    game.puzzle.surface,
    ""
  ];
  if (game.status === "ended") {
    lines.push("## \u6C64\u5E95\u771F\u76F8", "", game.puzzle.truth, "");
  }
  lines.push("## \u63A8\u7406\u95EE\u7B54\u8BB0\u5F55", "");
  for (const event of soupViewerEvents(game, false)) {
    if (!event.content || event.type === "surface" || event.type === "truth_reveal") continue;
    const author = event.authorSeat !== void 0 ? game.participants.find((p) => p.seat === event.authorSeat) : void 0;
    const who = event.authorSeat === 0 ? `\u6C64\u4E3B \xB7 ${providerLabel2(author?.providerId)}` : event.authorSeat ? `${event.authorSeat}\u53F7\u4FA6\u63A2 \xB7 ${author?.controller === "human" ? "\u4F60" : providerLabel2(author?.providerId)}` : "\u7CFB\u7EDF";
    lines.push(`### ${who}`, "", event.content, "");
  }
  return lines.join("\n").trimEnd() + "\n";
}

// src/sidepanel/controller.ts
marked.use({ gfm: true, breaks: true });
var el = (id2) => document.getElementById(id2);
var messagesEl = el("messages");
var messageInput = el("messageInput");
var fileInput = el("fileInput");
var attachmentTray = el("attachmentTray");
var qaSendButton = el("qaSendButton");
var roundActionButton = el("roundActionButton");
var roundRange = el("roundRange");
var roundNumber = el("roundNumber");
var roundControls = el("roundControls");
var roundtableStatus = el("roundtableStatus");
var ICON_EDIT = '<svg width="20" height="20" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M7 42H43" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 26.7199V34H18.3172L39 13.3081L31.6951 6L11 26.7199Z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>';
var ICON_DELETE = '<svg width="20" height="20" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M9 10V44H39V10H9Z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M20 20V33M28 20V33" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 10H44" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 10L19.289 4H28.7771L32 10H16Z" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>';
var ICON_EXPORT = '<svg width="20" height="20" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M42 27C42 33 38 43 24 43C10 43 6 33 6 27" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M24.0078 5.10059V33.0001" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 17L24 5L36 17" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var state = structuredClone(DEFAULT_STATE);
var uiBaseline = structuredClone(DEFAULT_STATE);
var draftAttachments = [];
var liveStreamText = /* @__PURE__ */ new Map();
var editingExpertId = null;
var clocktowerSelectedTargets = [];
var leaderboardFilter = "all";
var forceNextScrollBottom = true;
var providerAvailability = /* @__PURE__ */ new Map();
function isNearBottom() {
  if (messagesEl.scrollHeight <= messagesEl.clientHeight + 20) return true;
  return messagesEl.scrollHeight - messagesEl.scrollTop - messagesEl.clientHeight < 110;
}
function maybeScrollBottom(wasNearBottom) {
  const shouldScroll = forceNextScrollBottom || wasNearBottom;
  forceNextScrollBottom = false;
  if (shouldScroll) {
    requestAnimationFrame(() => {
      messagesEl.scrollTop = messagesEl.scrollHeight;
    });
  }
}
async function saveState2(nextState) {
  const baseline = uiBaseline;
  const changed = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
  const settings = {};
  for (const key of [
    "replyAccelerationMode",
    "spectatorGodView",
    "qaProviders",
    "qaPresetByProvider",
    "roundtableProviders",
    "werewolfProviders",
    "clocktowerProviders",
    "undercoverProviders",
    "soupHostProvider",
    "soupProviders",
    "expertPresetByProvider"
  ]) {
    if (changed(nextState.settings[key], baseline.settings[key])) Object.assign(settings, { [key]: nextState.settings[key] });
  }
  const sessions = nextState.conversations.flatMap((session) => {
    const previous = baseline.conversations.find((item) => item.id === session.id);
    if (!previous) return [{ id: session.id, created: structuredClone(session) }];
    const addedMessages = session.messages.filter((message) => message.role === "user" && !previous.messages.some((item) => item.id === message.id));
    const update = {
      id: session.id,
      addedMessages,
      ...session.rounds !== previous.rounds ? { rounds: session.rounds } : {},
      ...session.roundtableStyle !== previous.roundtableStyle ? { roundtableStyle: session.roundtableStyle } : {},
      ...changed(session.debateRoles, previous.debateRoles) ? { debateRoles: session.debateRoles } : {},
      ...session.checkpointMode !== previous.checkpointMode ? { checkpointMode: session.checkpointMode } : {},
      ...session.title !== previous.title ? { title: session.title } : {},
      ...changed(session.expertAssignments, previous.expertAssignments) ? { expertAssignments: session.expertAssignments } : {},
      ...changed(session.qaPresetAssignments, previous.qaPresetAssignments) ? { qaPresetAssignments: session.qaPresetAssignments } : {}
    };
    return addedMessages.length || Object.keys(update).length > 2 ? [update] : [];
  });
  const patch = {
    ...nextState.activeMode !== baseline.activeMode ? { activeMode: nextState.activeMode } : {},
    ...nextState.lastGameMode !== baseline.lastGameMode ? { lastGameMode: nextState.lastGameMode } : {},
    ...changed(nextState.activeConversationIds, baseline.activeConversationIds) ? { activeConversationIds: nextState.activeConversationIds } : {},
    ...Object.keys(settings).length ? { settings } : {},
    ...changed(nextState.expertPresets, baseline.expertPresets) ? { expertPresets: nextState.expertPresets } : {},
    sessions,
    deletedSessionIds: baseline.conversations.filter((session) => !nextState.conversations.some((item) => item.id === session.id)).map((session) => session.id)
  };
  uiBaseline = structuredClone(nextState);
  try {
    await runtimeMessage({ type: "APPLY_UI_PATCH", patch });
  } catch (error) {
    await refreshStateFromStorage();
    throw error;
  }
}
function id(prefix) {
  return `${prefix}-${crypto.randomUUID()}`;
}
function isSequentialMode(mode) {
  return mode === "roundtable" || mode === "expert";
}
function isGameSubMode(mode) {
  return mode === "werewolf" || mode === "clocktower" || mode === "undercover" || mode === "soup" || mode === "leaderboard";
}
function isConversationMode(mode) {
  return mode === "qa" || mode === "roundtable" || mode === "expert";
}
function isActiveConversation(session) {
  return isConversationMode(state.activeMode) && state.activeConversationIds[state.activeMode] === session.id;
}
function modeLabel(mode) {
  const map = {
    qa: "AI \u5BF9\u8BDD",
    roundtable: "AI \u5706\u684C",
    expert: "\u4E13\u5BB6\u56E2",
    werewolf: "\u72FC\u4EBA\u6740",
    clocktower: "\u8FF7\u96FE\u8BAE\u4F1A",
    undercover: "\u8C01\u662F\u5367\u5E95",
    soup: "AI \u6D77\u9F9F\u6C64",
    leaderboard: "\u6218\u7EE9\u699C"
  };
  return map[mode] ?? mode;
}
function providersForMode(mode) {
  return mode === "qa" ? state.settings.qaProviders : state.settings.roundtableProviders;
}
function sessionById(sessionId) {
  return state.conversations.find((session) => session.id === sessionId);
}
function capturePresetAssignments(presetByProvider) {
  const result = {};
  for (const provider of PROVIDERS) {
    const presetId = presetByProvider[provider.id];
    const preset = presetId ? state.expertPresets.find((item) => item.id === presetId) : void 0;
    if (preset) result[provider.id] = { presetId: preset.id, name: preset.name, prompt: preset.prompt };
  }
  return result;
}
function captureExpertAssignments() {
  return capturePresetAssignments(state.settings.expertPresetByProvider);
}
function createSession(mode) {
  const session = createConversationSession(mode);
  if (mode === "expert") session.expertAssignments = captureExpertAssignments();
  state.conversations.push(session);
  state.activeConversationIds[mode] = session.id;
  return session;
}
function ensureActiveSession(mode) {
  const activeId = state.activeConversationIds[mode];
  const active = activeId ? sessionById(activeId) : void 0;
  if (active && active.mode === mode) return active;
  const latest = [...state.conversations].filter((session) => session.mode === mode).sort((a, b) => b.updatedAt - a.updatedAt)[0];
  if (latest) {
    state.activeConversationIds[mode] = latest.id;
    return latest;
  }
  return createSession(mode);
}
function activeSession() {
  if (!isConversationMode(state.activeMode)) throw new Error("\u6E38\u620F\u6A21\u5F0F\u4E0D\u4F7F\u7528\u666E\u901A\u4F1A\u8BDD Session");
  return ensureActiveSession(state.activeMode);
}
function activeWerewolfGame() {
  return state.activeWerewolfGameId ? state.werewolfGames.find((game) => game.id === state.activeWerewolfGameId) : void 0;
}
function activeClocktowerGame() {
  return state.activeClocktowerGameId ? state.clocktowerGames.find((game) => game.id === state.activeClocktowerGameId) : void 0;
}
function activeUndercoverGame() {
  return state.activeUndercoverGameId ? state.undercoverGames.find((game) => game.id === state.activeUndercoverGameId) : void 0;
}
function activeSoupGame() {
  return state.activeSoupGameId ? state.soupGames.find((game) => game.id === state.activeSoupGameId) : void 0;
}
function deriveTitle(payload) {
  const text2 = payload.text.replace(/\s+/g, " ").trim();
  if (text2) return text2.length > 30 ? `${text2.slice(0, 30)}\u2026` : text2;
  return payload.attachments[0]?.name || "\u65B0\u4F1A\u8BDD";
}
function touchSession(session) {
  session.updatedAt = Date.now();
}
function providerLabel(provider) {
  return provider ? providerById[provider].label : "\u7CFB\u7EDF";
}
function providerIconUrl(provider) {
  return chrome.runtime.getURL(`LOGO/${providerById[provider]?.iconFile ?? `${provider}.png`}`);
}
function providerDisplayLabel(session, provider) {
  if (!provider) return "\u7CFB\u7EDF";
  if (session.mode === "expert") {
    const expert = session.expertAssignments?.[provider];
    if (expert?.name) return `${providerLabel(provider)} \xB7 ${expert.name}`;
  }
  if (session.mode === "roundtable" && session.roundtableStyle === "debate") {
    const roster = session.execution?.providers ?? state.settings.roundtableProviders;
    const role2 = resolveDebateRole(session, provider, roster);
    return `${providerLabel(provider)} \xB7 ${debateRoleLabel(role2)}`;
  }
  return providerLabel(provider);
}
function renderMarkdown(text2) {
  const rendered = marked.parse(text2 || "");
  return purify_default.sanitize(rendered, { USE_PROFILES: { html: true } });
}
function decorateRenderedMarkdown(container) {
  container.querySelectorAll("a").forEach((anchor) => {
    anchor.setAttribute("target", "_blank");
    anchor.setAttribute("rel", "noreferrer noopener");
  });
  container.querySelectorAll("table").forEach((table) => {
    if (table.parentElement?.classList.contains("table-scroll")) return;
    const wrapper = document.createElement("div");
    wrapper.className = "table-scroll";
    table.parentNode?.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  });
}
function createReplyActions(text2) {
  const actions = document.createElement("div");
  actions.className = "reply-actions";
  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "reply-copy-button";
  copy.title = "\u590D\u5236\u56DE\u590D";
  copy.setAttribute("aria-label", "\u590D\u5236\u56DE\u590D");
  copy.innerHTML = '<svg width="18" height="18" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M13 12.4316V7.8125C13 6.2592 14.2592 5 15.8125 5H40.1875C41.7408 5 43 6.2592 43 7.8125V32.1875C43 33.7408 41.7408 35 40.1875 35H35.5163" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M32.1875 13H7.8125C6.2592 13 5 14.2592 5 15.8125V40.1875C5 41.7408 6.2592 43 7.8125 43H32.1875C33.7408 43 35 41.7408 35 40.1875V15.8125C35 14.2592 33.7408 13 32.1875 13Z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>';
  copy.addEventListener("click", async () => {
    copy.disabled = true;
    try {
      await navigator.clipboard.writeText(text2);
      showComposerError("\u5DF2\u590D\u5236\u56DE\u590D");
    } catch {
      showComposerError("\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u9009\u4E2D\u6587\u5B57\u624B\u52A8\u590D\u5236");
    } finally {
      copy.disabled = false;
    }
  });
  actions.append(copy);
  return actions;
}
function createSpectatorToggle(hasHuman, ended) {
  if (hasHuman || ended) return null;
  const btn = document.createElement("button");
  btn.type = "button";
  const on = Boolean(state.settings.spectatorGodView);
  btn.className = `spectator-toggle-btn ${on ? "active" : ""}`;
  btn.textContent = on ? "\u{1F441} \u4E0A\u5E1D\u89C6\u89D2\uFF08\u5F00\uFF09" : "\u{1F3AD} \u60AC\u5FF5\u89C6\u89D2";
  btn.title = "\u7EAF AI \u5C40\u53EF\u5B9E\u65F6\u5207\u6362\u662F\u5426\u67E5\u770B\u9690\u85CF\u8EAB\u4EFD\u3001\u591C\u8C08\u4E0E\u6C64\u5E95";
  btn.addEventListener("click", async () => {
    state.settings.spectatorGodView = !state.settings.spectatorGodView;
    renderMode();
    await saveState2(state);
  });
  return btn;
}
function werewolfPhaseLabel(game) {
  const labels = {
    setup: "\u7B49\u5F85\u5F00\u59CB",
    night_start: `\u7B2C ${game.day} \u591C`,
    wolf_discussion: "\u72FC\u4EBA\u591C\u8C08",
    wolf_vote: "\u72FC\u4EBA\u5200\u4EBA\u6295\u7968",
    wolf_tiebreak_discussion: "\u72FC\u4EBA\u51B3\u80DC\u8BA8\u8BBA",
    wolf_tiebreak_vote: "\u72FC\u4EBA\u51B3\u80DC\u6295\u7968",
    seer_action: "\u9884\u8A00\u5BB6\u884C\u52A8",
    witch_action: "\u5973\u5DEB\u884C\u52A8",
    night_resolution: "\u591C\u95F4\u7ED3\u7B97",
    dawn: `\u7B2C ${game.day} \u5929\u5929\u4EAE`,
    death_trigger: "\u6B7B\u4EA1\u7ED3\u7B97",
    last_word: "\u9057\u8A00",
    day_speech: `\u7B2C ${game.day} \u5929\u53D1\u8A00`,
    day_vote: "\u767D\u5929\u6295\u7968",
    day_tiebreak_vote: "\u5E73\u7968\u91CD\u6295",
    exile_resolution: "\u653E\u9010\u7ED3\u7B97",
    win_check: "\u80DC\u8D1F\u68C0\u67E5",
    ended: "\u6E38\u620F\u7ED3\u675F"
  };
  return labels[game.phase] ?? game.phase;
}
function werewolfStatusLabel(game) {
  if (game.status === "paused") return game.lastError ? `\u5DF2\u4E2D\u65AD \xB7 ${game.lastError}` : "\u5DF2\u4E2D\u65AD\uFF0C\u53EF\u7EE7\u7EED";
  if (game.status === "error") return game.lastError ? `\u5F02\u5E38 \xB7 ${game.lastError}` : "\u5F02\u5E38\uFF0C\u7B49\u5F85\u5904\u7406";
  if (game.status === "waiting_human") return `\u7B49\u5F85\u4F60\u7684\u884C\u52A8 \xB7 ${werewolfPhaseLabel(game)}`;
  if (game.status === "ended") return `${game.winner === "wolf" ? "\u72FC\u4EBA\u9635\u8425" : "\u597D\u4EBA\u9635\u8425"}\u83B7\u80DC`;
  if (game.status === "running") return werewolfPhaseLabel(game);
  return "\u5F85\u5F00\u59CB";
}
function werewolfProgressLabel(game) {
  const pending = game.pendingTurn ?? game.pendingParallelTurns?.[0];
  const kindLabels = {
    wolf_discussion: "\u72FC\u4EBA\u8BA8\u8BBA\u4E2D\u2026",
    kill: "\u72FC\u4EBA\u5200\u4EBA\u4E2D\u2026",
    check: "\u9884\u8A00\u5BB6\u9A8C\u4EBA\u4E2D\u2026",
    witch: "\u5973\u5DEB\u51B3\u5B9A\u4E2D\u2026",
    shoot: "\u730E\u4EBA\u884C\u52A8\u4E2D\u2026",
    speech: "\u767D\u5929\u53D1\u8A00\u4E2D\u2026",
    vote: "\u6295\u7968\u5904\u7406\u4E2D\u2026",
    last_word: "\u9057\u8A00\u8FDB\u884C\u4E2D\u2026"
  };
  if (pending?.kind && kindLabels[pending.kind]) return kindLabels[pending.kind];
  return werewolfPhaseLabel(game);
}
function werewolfHumanPlayer(game) {
  return game.players.find((player) => player.controller === "human");
}
function werewolfPhaseLabelForHuman(game) {
  const human = werewolfHumanPlayer(game);
  if (!human && state.settings.spectatorGodView) return werewolfPhaseLabel(game);
  if (game.phase.startsWith("wolf_")) return human?.role === "wolf" ? werewolfPhaseLabel(game) : `\u7B2C ${game.day} \u591C \xB7 \u591C\u95F4\u884C\u52A8`;
  if (game.phase === "seer_action") return human?.role === "seer" ? werewolfPhaseLabel(game) : `\u7B2C ${game.day} \u591C \xB7 \u591C\u95F4\u884C\u52A8`;
  if (game.phase === "witch_action") return human?.role === "witch" ? werewolfPhaseLabel(game) : `\u7B2C ${game.day} \u591C \xB7 \u591C\u95F4\u884C\u52A8`;
  return werewolfPhaseLabel(game);
}
function canRevealPendingWerewolfActor(game) {
  const pending = game.pendingTurn;
  if (!pending) return false;
  if (!werewolfHumanPlayer(game) && state.settings.spectatorGodView) return true;
  if (pending.kind === "speech" || pending.kind === "last_word") return true;
  return pending.kind === "wolf_discussion" && werewolfHumanPlayer(game)?.role === "wolf";
}
function humanTextTurn(pending) {
  return Boolean(pending && ["speech", "wolf_discussion", "last_word"].includes(pending.kind));
}
function actionLabel(action) {
  const labels = {
    vote: "\u6295\u7968",
    kill: "\u5200\u4EBA",
    check: "\u67E5\u9A8C",
    save: "\u4F7F\u7528\u89E3\u836F",
    poison: "\u4F7F\u7528\u6BD2\u836F",
    shoot: "\u5F00\u67AA",
    pass: "\u8DF3\u8FC7",
    speech: "\u53D1\u8A00"
  };
  return labels[action];
}
async function submitWerewolfHumanAction(submission) {
  const game = activeWerewolfGame();
  if (!game?.pendingHumanAction) return;
  try {
    forceNextScrollBottom = true;
    await runtimeMessage({ type: "SUBMIT_WEREWOLF_HUMAN_ACTION", gameId: game.id, submission });
    clearComposer();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}
async function submitClocktowerHumanAction(submission) {
  const game = activeClocktowerGame();
  if (!game?.pendingHumanAction) return;
  try {
    forceNextScrollBottom = true;
    await runtimeMessage({ type: "SUBMIT_CLOCKTOWER_HUMAN_ACTION", gameId: game.id, submission });
    clocktowerSelectedTargets = [];
    clearComposer();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}
function renderHumanActionPanel(game, pending, dashboard) {
  if (humanTextTurn(pending)) return;
  const panel = document.createElement("div");
  panel.className = "werewolf-human-actions";
  const intro = document.createElement("div");
  intro.style.width = "100%";
  intro.style.fontSize = "11px";
  intro.style.color = "var(--muted)";
  intro.textContent = pending.kind === "vote" ? "\u8BF7\u9009\u62E9\u6295\u7968\u76EE\u6807\u3002\u5168\u90E8\u5B8C\u6210\u540E\u7EDF\u4E00\u516C\u5E03\u7968\u578B\u660E\u7EC6\u3002" : `\u8F6E\u5230\u4F60\u884C\u52A8 \xB7 ${werewolfPhaseLabelForHuman(game)}`;
  panel.append(intro);
  for (const action of pending.expectedActions) {
    if (action === "pass") {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "werewolf-target-button";
      button.textContent = actionLabel(action);
      button.addEventListener("click", () => void submitWerewolfHumanAction({ actionType: action }));
      panel.append(button);
      continue;
    }
    let targets = pending.allowedTargets;
    if (action === "save") targets = game.night.wolfTarget ? [game.night.wolfTarget] : [];
    for (const target of targets) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "werewolf-target-button";
      button.textContent = `${actionLabel(action)} ${target}\u53F7`;
      button.addEventListener("click", () => void submitWerewolfHumanAction({ actionType: action, targetSeat: target }));
      panel.append(button);
    }
  }
  dashboard.append(panel);
}
function renderWerewolfSetup() {
  messagesEl.replaceChildren();
  const card = document.createElement("section");
  card.className = "werewolf-setup-card";
  const icon = document.createElement("img");
  icon.src = chrome.runtime.getURL("SVG/\u72FC\u4EBA\u6740.svg");
  icon.alt = "";
  const title = document.createElement("h3");
  title.textContent = "AI \u72FC\u4EBA\u6740";
  const setup = state.werewolfSetup;
  const neededAi = setup.playerCount - (setup.includeHuman ? 1 : 0);
  const selected = state.settings.werewolfProviders.filter((provider) => providerById[provider]?.enabled);
  const body = document.createElement("p");
  body.textContent = `${setup.playerCount} \u4EBA\u5C40 \xB7 ${setup.includeHuman ? "\u4F60 + " : ""}${neededAi} \u4E2A AI \u73A9\u5BB6\u3002\u5F53\u524D\u5DF2\u9009 ${selected.length} \u4E2A\u6A21\u578B\uFF0C\u53D6\u524D ${neededAi} \u4E2A\u3002\u7EAF AI \u5C40\u652F\u6301\u5B9E\u65F6\u5207\u6362\u300C\u{1F441} \u4E0A\u5E1D\u89C2\u6218\u89C6\u89D2\u300D\u3002`;
  card.append(icon, title, body);
  messagesEl.append(card);
}
function renderWerewolfGame(game) {
  const wasNearBottom = isNearBottom();
  messagesEl.replaceChildren();
  const dashboard = document.createElement("section");
  dashboard.className = "werewolf-dashboard";
  const human = werewolfHumanPlayer(game);
  const godView = !human && Boolean(state.settings.spectatorGodView) && game.status !== "ended";
  const hero = document.createElement("div");
  hero.className = "werewolf-hero";
  const heroTitle = document.createElement("div");
  heroTitle.className = "werewolf-hero-title";
  const title = document.createElement("span");
  title.textContent = game.title;
  const status = document.createElement("span");
  status.textContent = game.status === "running" ? werewolfPhaseLabelForHuman(game) : werewolfStatusLabel(game);
  status.style.color = game.status === "error" || game.status === "paused" ? "var(--danger)" : "var(--muted)";
  status.style.fontSize = "10px";
  heroTitle.append(title, status);
  const sub = document.createElement("div");
  sub.className = "werewolf-hero-sub";
  const subText = document.createElement("span");
  subText.textContent = `${game.rulesetSnapshot.name} \xB7 \u7B2C ${game.day} \u5929 \xB7 ${werewolfPhaseLabelForHuman(game)}`;
  sub.append(subText);
  const specToggle = createSpectatorToggle(Boolean(human), game.status === "ended");
  if (specToggle) sub.append(specToggle);
  hero.append(heroTitle, sub);
  dashboard.append(hero);
  if (human) {
    const privateCard = document.createElement("div");
    privateCard.className = "werewolf-role-private";
    const wolfMates = human.role === "wolf" ? game.players.filter((player) => player.role === "wolf").map((player) => player.seat).join("\u3001") : "";
    privateCard.textContent = `\u4F60\u662F ${human.seat}\u53F7 \xB7 ${ROLE_LABELS[human.role]} \xB7 ${human.faction === "wolf" ? "\u72FC\u4EBA\u9635\u8425" : "\u597D\u4EBA\u9635\u8425"}\u3002${wolfMates ? `\u72FC\u4EBA\u540C\u4F34\uFF1A${wolfMates}\u53F7\uFF08\u542B\u4F60\uFF09\u3002` : ""}\u79C1\u5BC6\u4FE1\u606F\u4EC5\u5BF9\u4F60\u7684\u89C6\u89D2\u663E\u793A\u3002`;
    dashboard.append(privateCard);
  }
  const seats = document.createElement("div");
  seats.className = "werewolf-seat-grid";
  for (const player of [...game.players].sort((a, b) => a.seat - b.seat)) {
    const seat = document.createElement("div");
    seat.className = `werewolf-seat ${player.lifeState} ${player.controller === "human" ? "human" : ""}`;
    if (player.providerId) {
      const avatar = document.createElement("img");
      avatar.src = providerIconUrl(player.providerId);
      avatar.alt = "";
      seat.append(avatar);
    } else {
      const humanAvatar = document.createElement("div");
      humanAvatar.textContent = "\u4F60";
      humanAvatar.style.fontWeight = "650";
      seat.append(humanAvatar);
    }
    const name = document.createElement("strong");
    name.textContent = `${player.seat}\u53F7 \xB7 ${player.controller === "human" ? "\u4F60" : providerLabel(player.providerId)}`;
    const role2 = document.createElement("span");
    role2.textContent = game.status === "ended" || player.controller === "human" || godView ? ROLE_LABELS[player.role] : player.lifeState === "dead" ? "\u5DF2\u51FA\u5C40" : "\u8EAB\u4EFD\u9690\u85CF";
    seat.append(name, role2);
    seats.append(seat);
  }
  dashboard.append(seats);
  const events = document.createElement("div");
  events.className = "werewolf-events";
  for (const event of humanVisibleEvents(game, godView)) {
    if (!event.content || event.visibility.type === "system") continue;
    const row = document.createElement("article");
    const author = event.authorSeat ? playerBySeatUi(game, event.authorSeat) : void 0;
    row.className = `werewolf-event ${event.visibility.type === "wolf" ? "wolf" : event.visibility.type === "private" ? "private" : ""} ${author?.providerId ? providerById[author.providerId].colorClass : ""}`;
    const meta = document.createElement("div");
    meta.className = "werewolf-event-meta";
    meta.textContent = event.authorSeat ? `${event.authorSeat}\u53F7 \xB7 ${author?.controller === "human" ? "\u4F60" : providerLabel(author?.providerId)}${event.visibility.type === "wolf" ? "\uFF08\u72FC\u4EBA\u591C\u8C08\uFF09" : event.visibility.type === "private" ? "\uFF08\u79C1\u5BC6\u8BB0\u5F55\uFF09" : ""}` : event.visibility.type === "wolf" ? "\u72FC\u4EBA\u9891\u9053" : event.visibility.type === "private" ? "\u79C1\u5BC6\u4FE1\u606F" : "\u4E3B\u6301\u4EBA";
    const body = document.createElement("div");
    body.className = "werewolf-event-body";
    body.innerHTML = renderMarkdown(event.content);
    decorateRenderedMarkdown(body);
    row.append(meta, body);
    if (author?.controller === "ai") row.append(createReplyActions(event.content));
    events.append(row);
  }
  dashboard.append(events);
  if (game.pendingTurn || game.pendingParallelTurns?.length) {
    const thinking = document.createElement("div");
    thinking.className = "werewolf-thinking";
    const parallelTurns = game.pendingParallelTurns ?? [];
    const current = game.pendingTurn ?? parallelTurns[0];
    const anyStreaming = Boolean(game.pendingTurn?.responseStartedAt || parallelTurns.some((t) => t.responseStartedAt));
    const allPreparing = !game.pendingTurn ? parallelTurns.length > 0 && parallelTurns.every((t) => t.phase === "preparing") : game.pendingTurn.phase === "preparing";
    const progress = allPreparing ? "\u6B63\u5728\u53D1\u9001\u6307\u4EE4" : anyStreaming ? "\u5DF2\u6536\u5230\u56DE\u590D\uFF0C\u7B49\u5F85\u751F\u6210\u5B8C\u6210" : current?.submissionUnconfirmedAt ? "\u53D1\u9001\u672A\u83B7\u786E\u8BA4\uFF0C\u6301\u7EED\u76D1\u542C\u7F51\u9875\u56DE\u590D" : "\u5DF2\u53D1\u9001\uFF0C\u7B49\u5F85\u7F51\u9875\u56DE\u590D";
    if (game.phase === "day_vote" || game.phase === "day_tiebreak_vote") {
      const count = parallelTurns.length || (current ? 1 : 0);
      const actorsText = godView && parallelTurns.length ? `\uFF08${parallelTurns.map((t) => `${t.seat}\u53F7\xB7${providerLabel(t.provider)}`).join("\u3001")}\uFF09` : godView && current ? `\uFF08\u5F53\u524D ${current.seat}\u53F7 \xB7 ${providerLabel(current.provider)}\uFF09` : "";
      thinking.textContent = `${count > 1 ? `\u5E76\u53D1\u6295\u7968\u8FDB\u884C\u4E2D\uFF08${count} \u4F4D AI \u540C\u65F6\u6295\u7968\u4E2D\uFF09\u2026` : "\u6295\u7968\u5904\u7406\u4E2D\u2026"}${actorsText} \xB7 ${progress}`;
    } else {
      thinking.textContent = (canRevealPendingWerewolfActor(game) && game.pendingTurn ? `${game.pendingTurn.seat}\u53F7 \xB7 ${providerLabel(game.pendingTurn.provider)} \u6B63\u5728\u601D\u8003\u2026` : werewolfProgressLabel(game)) + ` \xB7 ${progress}`;
    }
    dashboard.append(thinking);
  }
  if ((game.status === "paused" || game.status === "error") && game.lastError) {
    const failure = document.createElement("div");
    failure.className = "werewolf-thinking";
    failure.style.color = "var(--danger)";
    const privatePhase = !godView && (game.phase.startsWith("wolf_") || game.phase.startsWith("night_") || game.phase === "seer_action" || game.phase === "witch_action");
    failure.textContent = privatePhase ? privateGameErrorSummary(game.lastError) : game.lastError;
    dashboard.append(failure);
  }
  if (game.pendingHumanAction) renderHumanActionPanel(game, game.pendingHumanAction, dashboard);
  messagesEl.append(dashboard);
  maybeScrollBottom(wasNearBottom);
}
function playerBySeatUi(game, seat) {
  return game.players.find((player) => player.seat === seat);
}
function renderWerewolf() {
  const game = activeWerewolfGame();
  if (!game) renderWerewolfSetup();
  else renderWerewolfGame(game);
}
function clocktowerPhaseLabel(game) {
  const labels = {
    setup: "\u7B49\u5F85\u5F00\u59CB",
    first_night: "\u7B2C\u4E00\u591C",
    other_night: `\u7B2C ${game.day} \u591C`,
    dawn: `\u7B2C ${game.day} \u5929\u5929\u4EAE`,
    day_whispers: "\u767D\u5929\xB7\u53EF\u9009\u79C1\u804A",
    day_discussion: "\u516C\u5F00\u8BA8\u8BBA",
    nomination: "\u63D0\u540D\u9636\u6BB5",
    accusation: "\u6307\u63A7",
    defense: "\u8FA9\u62A4",
    vote: "\u516C\u5F00\u6295\u7968",
    execution: "\u5904\u51B3\u7ED3\u7B97",
    day_end: "\u767D\u5929\u7ED3\u675F",
    ended: "\u6E38\u620F\u7ED3\u675F"
  };
  return labels[game.phase] ?? game.phase;
}
function clocktowerStatusLabel(game) {
  if (game.status === "ended") return game.winner ? `${game.winner === "good" ? "\u5584\u826F" : "\u90AA\u6076"}\u80DC\u5229` : "\u5DF2\u7ED3\u675F";
  if (game.status === "paused") return "\u5DF2\u4E2D\u65AD";
  if (game.status === "error") return "\u5F02\u5E38\u6682\u505C";
  if (game.status === "waiting_human") return "\u7B49\u5F85\u4F60\u7684\u884C\u52A8";
  return clocktowerPhaseLabel(game);
}
function clocktowerHumanPlayer(game) {
  return game.players.find((player) => player.controller === "human");
}
function clocktowerHumanTextTurn(pending) {
  if (!pending) return false;
  return pending.expectedActions.length === 0 || pending.kind === "whisper";
}
function renderClocktowerScript() {
  const body = el("clocktowerScriptBody");
  body.replaceChildren();
  const groups = [
    ["\u9547\u6C11 \xB7 Townsfolk", TROUBLE_BREWING_ROLES.filter((role2) => role2.type === "townsfolk").map((role2) => role2.id)],
    ["\u5916\u6765\u8005 \xB7 Outsiders", TROUBLE_BREWING_ROLES.filter((role2) => role2.type === "outsider").map((role2) => role2.id)],
    ["\u722A\u7259 \xB7 Minions", TROUBLE_BREWING_ROLES.filter((role2) => role2.type === "minion").map((role2) => role2.id)],
    ["\u6076\u9B54 \xB7 Demon", TROUBLE_BREWING_ROLES.filter((role2) => role2.type === "demon").map((role2) => role2.id)]
  ];
  for (const [label, ids] of groups) {
    const section = document.createElement("section");
    section.className = "clocktower-script-group";
    const heading2 = document.createElement("h3");
    heading2.textContent = label;
    const grid = document.createElement("div");
    grid.className = "clocktower-script-grid";
    for (const roleId of ids) {
      const role2 = clocktowerRoleById[roleId];
      const row = document.createElement("div");
      row.className = `clocktower-role-row ${role2.type}`;
      const bar = document.createElement("span");
      bar.className = "clocktower-role-bar";
      const content = document.createElement("div");
      const name = document.createElement("div");
      name.className = "clocktower-role-name";
      const title = document.createElement("span");
      title.textContent = role2.name;
      const timing = document.createElement("span");
      timing.className = "clocktower-role-timing";
      timing.textContent = role2.timing;
      name.append(title, timing);
      const description = document.createElement("div");
      description.className = "clocktower-role-description";
      description.textContent = role2.publicDescription;
      content.append(name, description);
      row.append(bar, content);
      grid.append(row);
    }
    section.append(heading2, grid);
    body.append(section);
  }
}
function renderClocktowerSetup() {
  messagesEl.replaceChildren();
  const card = document.createElement("section");
  card.className = "werewolf-setup-card";
  const icon = document.createElement("img");
  icon.src = chrome.runtime.getURL("SVG/\u8FF7\u96FE\u8BAE\u4F1A.svg");
  icon.alt = "";
  const title = document.createElement("h3");
  title.textContent = "AI \u8FF7\u96FE\u8BAE\u4F1A";
  const setup = state.clocktowerSetup;
  const neededAi = setup.playerCount - (setup.includeHuman ? 1 : 0);
  const selected = state.settings.clocktowerProviders.filter((provider) => providerById[provider]?.enabled);
  const body = document.createElement("p");
  body.textContent = `${setup.playerCount} \u4EBA \xB7 \u7ECF\u5178\u8EAB\u4EFD\u5267\u672C \xB7 ${setup.setupMode === "curated" ? "\u63A8\u8350\u9635\u5BB9" : "\u968F\u673A\u5408\u6CD5\u9635\u5BB9"} \xB7 ${setup.includeHuman ? "\u4F60 + " : ""}${neededAi} \u4E2A AI \u73A9\u5BB6\uFF08\u5DF2\u9009 ${selected.length} \u4E2A\u6A21\u578B\uFF09\u3002\u7EAF AI \u5C40\u53EF\u5F00\u542F\u4E0A\u5E1D\u89C6\u89D2\u5B9E\u65F6\u67E5\u770B\u9B54\u5178\u4E0E\u79C1\u804A\u3002`;
  card.append(icon, title, body);
  messagesEl.append(card);
}
function renderClocktowerHumanActionPanel(game, pending, dashboard) {
  const panel = document.createElement("div");
  panel.className = "clocktower-human-actions";
  const intro = document.createElement("div");
  intro.style.width = "100%";
  intro.style.fontSize = "11px";
  intro.style.color = "var(--muted)";
  intro.textContent = pending.prompt.includes("[CURRENT TURN]") ? `\u8F6E\u5230\u4F60\u884C\u52A8 \xB7 ${clocktowerPhaseLabel(game)}` : pending.prompt;
  panel.append(intro);
  const guide = clocktowerPhaseGuide(game.phase, pending);
  if (guide) {
    const explanation = document.createElement("p");
    explanation.className = "clocktower-phase-guide";
    explanation.style.fontSize = "11px";
    explanation.style.color = "var(--muted)";
    explanation.style.width = "100%";
    explanation.textContent = guide;
    panel.append(explanation);
  }
  const submitDirect = (actionType, targetSeats) => void submitClocktowerHumanAction({ actionType, targetSeats });
  if (pending.expectedActions.includes("vote_yes")) {
    const yes = document.createElement("button");
    yes.type = "button";
    yes.className = "clocktower-target-button";
    yes.textContent = "\u6295\u7968";
    yes.addEventListener("click", () => submitDirect("vote_yes"));
    const no = document.createElement("button");
    no.type = "button";
    no.className = "clocktower-target-button";
    no.textContent = "\u4E0D\u6295";
    no.addEventListener("click", () => submitDirect("vote_no"));
    panel.append(yes, no);
  }
  const targetAction = pending.expectedActions.find((action) => ["choose_player", "choose_players", "nominate", "slay"].includes(action));
  if (targetAction) {
    if (targetAction === "choose_players") {
      for (const target of pending.allowedTargets) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = `clocktower-target-button ${clocktowerSelectedTargets.includes(target) ? "active" : ""}`;
        button.textContent = `${target}\u53F7`;
        button.addEventListener("click", () => {
          if (clocktowerSelectedTargets.includes(target)) clocktowerSelectedTargets = clocktowerSelectedTargets.filter((seat) => seat !== target);
          else if (clocktowerSelectedTargets.length < pending.maxTargets) clocktowerSelectedTargets = [...clocktowerSelectedTargets, target];
          renderMode();
        });
        panel.append(button);
      }
      const submit = document.createElement("button");
      submit.type = "button";
      submit.className = "primary-button";
      submit.textContent = "\u786E\u8BA4";
      submit.disabled = clocktowerSelectedTargets.length < pending.minTargets || clocktowerSelectedTargets.length > pending.maxTargets;
      submit.addEventListener("click", () => submitDirect("choose_players", [...clocktowerSelectedTargets]));
      panel.append(submit);
    } else {
      for (const target of pending.allowedTargets) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "clocktower-target-button";
        button.textContent = `${targetAction === "nominate" ? "\u63D0\u540D " : targetAction === "slay" ? "\u53D1\u52A8\u6280\u80FD " : "\u9009\u62E9 "}${target}\u53F7`;
        button.addEventListener("click", () => submitDirect(targetAction, [target]));
        panel.append(button);
      }
    }
  }
  if (pending.expectedActions.includes("pass")) {
    const pass = document.createElement("button");
    pass.type = "button";
    pass.className = "clocktower-target-button";
    pass.textContent = pending.kind === "whisper" ? "\u8DF3\u8FC7\u79C1\u804A\uFF08\u7EE7\u7EED\u767D\u5929\uFF09" : "\u8DF3\u8FC7";
    pass.addEventListener("click", () => submitDirect("pass"));
    panel.append(pass);
  }
  if (pending.kind === "whisper" && pending.expectedActions.includes("whisper")) {
    const hint = document.createElement("div");
    hint.style.width = "100%";
    hint.style.fontSize = "10px";
    hint.style.color = "var(--muted)";
    hint.textContent = "\u53EF\u9009\uFF1A\u5148\u8F93\u5165\u4EC5\u5BF9\u53CC\u65B9\u53EF\u89C1\u7684\u5185\u5BB9\uFF0C\u518D\u9009\u4E00\u540D\u79C1\u804A\u5BF9\u8C61\u5E76\u70B9\u51FB\u63D0\u4EA4\uFF1B\u8DF3\u8FC7\u5219\u8FDB\u5165\u540E\u7EED\u6D41\u7A0B\u3002";
    panel.append(hint);
    for (const target of pending.allowedTargets) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `clocktower-target-button ${clocktowerSelectedTargets[0] === target ? "active" : ""}`;
      button.textContent = `${target}\u53F7`;
      button.addEventListener("click", () => {
        clocktowerSelectedTargets = [target];
        renderMode();
      });
      panel.append(button);
    }
  }
  dashboard.append(panel);
}
function renderClocktowerGame(game) {
  const wasNearBottom = isNearBottom();
  messagesEl.replaceChildren();
  const dashboard = document.createElement("section");
  dashboard.className = "werewolf-dashboard";
  const human = clocktowerHumanPlayer(game);
  const godView = !human && Boolean(state.settings.spectatorGodView) && game.status !== "ended";
  const hero = document.createElement("div");
  hero.className = "werewolf-hero";
  const heroTitle = document.createElement("div");
  heroTitle.className = "werewolf-hero-title";
  const title = document.createElement("span");
  title.textContent = game.title;
  const status = document.createElement("span");
  status.textContent = clocktowerStatusLabel(game);
  status.style.color = game.status === "error" || game.status === "paused" ? "var(--danger)" : "var(--muted)";
  status.style.fontSize = "10px";
  heroTitle.append(title, status);
  const sub = document.createElement("div");
  sub.className = "werewolf-hero-sub";
  const subText = document.createElement("span");
  subText.textContent = `\u7ECF\u5178\u8EAB\u4EFD\u5267\u672C \xB7 ${game.rulesetSnapshot.playerCount} \u4EBA \xB7 \u7B2C ${game.day} \u5929 \xB7 ${clocktowerPhaseLabel(game)}`;
  sub.append(subText);
  const specToggle = createSpectatorToggle(Boolean(human), game.status === "ended");
  if (specToggle) sub.append(specToggle);
  hero.append(heroTitle, sub);
  dashboard.append(hero);
  if (human) {
    const card = document.createElement("div");
    card.className = "clocktower-private-card";
    const perceived = clocktowerRoleById[human.perceivedCharacter];
    let extra = "";
    if (!game.rulesetSnapshot.teensyvilleEvilInfo && human.alignment === "evil") {
      if (human.trueCharacter === "imp") {
        const minions = game.players.filter((player) => clocktowerRoleById[player.trueCharacter].type === "minion").map((player) => `${player.seat}\u53F7`).join("\u3001");
        extra = ` \u722A\u7259\uFF1A${minions || "\u65E0"}\uFF1B\u5B89\u5168\u4F2A\u88C5\uFF1A${game.demonBluffs.map((role2) => clocktowerRoleById[role2].name).join("\u3001")}\u3002`;
      } else {
        const demon = game.players.find((player) => player.trueCharacter === "imp");
        const fellowMinions = game.players.filter((p) => clocktowerRoleById[p.trueCharacter].type === "minion" && p.seat !== human.seat).map((p) => `${p.seat}\u53F7`).join("\u3001");
        extra = ` \u6076\u9B54\uFF1A${demon?.seat ?? "?"}\u53F7${fellowMinions ? `\uFF1B\u540C\u4F34\u722A\u7259\uFF1A${fellowMinions}` : ""}\u3002`;
      }
    }
    card.textContent = `\u4F60\u662F ${human.seat}\u53F7 \xB7 ${perceived.name} \xB7 ${human.alignment === "good" ? "\u5584\u826F" : "\u90AA\u6076"}\u9635\u8425\u3002\u80FD\u529B\uFF1A${perceived.publicDescription}${extra}`;
    dashboard.append(card);
  } else if (godView) {
    const grimoireCard = document.createElement("div");
    grimoireCard.className = "clocktower-private-card";
    const bluffs = game.demonBluffs.length ? `\u6076\u9B54\u4F2A\u88C5\uFF1A${game.demonBluffs.map((r) => clocktowerRoleById[r].name).join("\u3001")}` : "6\u4EBA\u5C0F\u5C40\u65E0\u6076\u9B54\u4F2A\u88C5";
    const red = game.redHerringSeat ? ` \xB7 \u7EA2\u9CB1\u9C7C\uFF1A${game.redHerringSeat}\u53F7` : "";
    grimoireCard.textContent = `\u3010\u4E0A\u5E1D\u9B54\u5178\u3011${bluffs}${red}`;
    dashboard.append(grimoireCard);
  }
  const seats = document.createElement("div");
  seats.className = "werewolf-seat-grid";
  for (const player of [...game.players].sort((a, b) => a.seat - b.seat)) {
    const publicAlive = publiclyAlive(game, player);
    const seat = document.createElement("div");
    seat.className = `werewolf-seat ${publicAlive ? "" : "dead"} ${player.controller === "human" ? "human" : ""}`;
    if (player.providerId) {
      const avatar = document.createElement("img");
      avatar.src = providerIconUrl(player.providerId);
      avatar.alt = "";
      seat.append(avatar);
    } else {
      const humanAvatar = document.createElement("div");
      humanAvatar.textContent = "\u4F60";
      humanAvatar.style.fontWeight = "650";
      seat.append(humanAvatar);
    }
    const name = document.createElement("strong");
    name.textContent = `${player.seat}\u53F7 \xB7 ${player.controller === "human" ? "\u4F60" : providerLabel(player.providerId)}`;
    const role2 = document.createElement("span");
    if (game.status === "ended" || godView) {
      const trueName = clocktowerRoleById[player.trueCharacter].name;
      const drunkNote = player.trueCharacter === "drunk" ? `(\u81EA\u8BA4:${clocktowerRoleById[player.perceivedCharacter].name})` : "";
      const poisonNote = player.poisonedUntilDay !== void 0 && player.poisonedUntilDay >= game.day ? "\xB7\u4E2D\u6BD2" : "";
      role2.textContent = `${trueName}${drunkNote}${poisonNote}`;
    } else {
      role2.textContent = player.controller === "human" ? clocktowerRoleById[player.perceivedCharacter].name : publicAlive ? "\u8EAB\u4EFD\u9690\u85CF" : "\u5DF2\u6B7B\u4EA1";
    }
    seat.append(name, role2);
    if (!publicAlive) {
      const vote = document.createElement("span");
      vote.className = "clocktower-dead-vote";
      vote.textContent = player.deadVoteAvailable ? "\u6B7B\u8005\u7968\u53EF\u7528" : "\u6B7B\u8005\u7968\u5DF2\u7528";
      seat.append(vote);
    }
    seats.append(seat);
  }
  dashboard.append(seats);
  if (game.nominations.length) {
    const latest = game.nominations.filter((item) => item.day === game.day).at(-1);
    if (latest) {
      const nomination = document.createElement("div");
      nomination.className = "clocktower-nomination";
      nomination.textContent = `\u4ECA\u65E5\u6700\u8FD1\u63D0\u540D\uFF1A${latest.nominatorSeat}\u53F7 \u2192 ${latest.nomineeSeat}\u53F7 \xB7 ${latest.resolved ? `${latest.voteCount}\u7968 / \u95E8\u69DB${latest.threshold}` : "\u8FDB\u884C\u4E2D"}${game.aboutToDieSeat ? ` \xB7 \u5F53\u524D\u5F85\u5904\u51B3\uFF1A${game.aboutToDieSeat}\u53F7` : ""}`;
      dashboard.append(nomination);
    }
  }
  const events = document.createElement("div");
  events.className = "werewolf-events";
  for (const event of clocktowerViewerEvents(game, godView)) {
    if (!event.content || event.type === "phase") continue;
    const row = document.createElement("article");
    const author = event.authorSeat ? game.players.find((player) => player.seat === event.authorSeat) : void 0;
    const isPrivate = event.visibility.type === "private" || event.visibility.type === "storyteller";
    row.className = `werewolf-event ${isPrivate ? "private" : ""} ${author?.providerId ? providerById[author.providerId].colorClass : ""}`;
    const meta = document.createElement("div");
    meta.className = "werewolf-event-meta";
    const privSuffix = event.visibility.type === "private" ? `\uFF08\u79C1\u5BC6\uFF1A${event.visibility.seats.map((s) => `${s}\u53F7`).join("\u2194")}\uFF09` : event.visibility.type === "storyteller" ? "\uFF08\u9B54\u5178\u65E5\u5FD7\uFF09" : "";
    meta.textContent = event.authorSeat ? `${event.authorSeat}\u53F7 \xB7 ${author?.controller === "human" ? "\u4F60" : providerLabel(author?.providerId)}${privSuffix}` : isPrivate ? `\u8BF4\u4E66\u4EBA${privSuffix}` : "\u8BF4\u4E66\u4EBA";
    const body = document.createElement("div");
    body.className = "werewolf-event-body";
    body.innerHTML = renderMarkdown(event.content);
    decorateRenderedMarkdown(body);
    row.append(meta, body);
    if (author?.controller === "ai") row.append(createReplyActions(event.content));
    events.append(row);
  }
  dashboard.append(events);
  if (game.pendingTurn) {
    const thinking = document.createElement("div");
    thinking.className = "werewolf-thinking";
    const hidden = (game.phase === "first_night" || game.phase === "other_night") && !godView;
    const progress = game.pendingTurn.phase === "preparing" ? "\u6B63\u5728\u53D1\u9001\u6307\u4EE4" : game.pendingTurn.responseStartedAt ? "\u5DF2\u6536\u5230\u56DE\u590D\uFF0C\u7B49\u5F85\u751F\u6210\u5B8C\u6210" : game.pendingTurn.submissionUnconfirmedAt ? "\u53D1\u9001\u672A\u83B7\u786E\u8BA4\uFF0C\u6301\u7EED\u76D1\u542C\u7F51\u9875\u56DE\u590D" : "\u5DF2\u53D1\u9001\uFF0C\u7B49\u5F85\u7F51\u9875\u56DE\u590D";
    thinking.textContent = (hidden ? "\u591C\u95F4\u884C\u52A8\u5904\u7406\u4E2D\u2026" : `${game.pendingTurn.seat}\u53F7 \xB7 ${providerLabel(game.pendingTurn.provider)} \u6B63\u5728\u884C\u52A8\u2026`) + ` \xB7 ${progress}`;
    dashboard.append(thinking);
  }
  if ((game.status === "paused" || game.status === "error") && game.lastError) {
    const failure = document.createElement("div");
    failure.className = "werewolf-thinking";
    failure.style.color = "var(--danger)";
    failure.textContent = (game.phase === "first_night" || game.phase === "other_night") && !godView ? privateGameErrorSummary(game.lastError) : game.lastError;
    dashboard.append(failure);
  }
  if (game.pendingHumanAction) renderClocktowerHumanActionPanel(game, game.pendingHumanAction, dashboard);
  messagesEl.append(dashboard);
  maybeScrollBottom(wasNearBottom);
}
function renderClocktower() {
  const game = activeClocktowerGame();
  if (!game) renderClocktowerSetup();
  else renderClocktowerGame(game);
}
function renderUndercover() {
  const game = activeUndercoverGame();
  if (!game) {
    messagesEl.replaceChildren();
    const card = document.createElement("section");
    card.className = "werewolf-setup-card";
    const title = document.createElement("h3");
    title.textContent = "\u{1F575}\uFE0F \u8C01\u662F\u5367\u5E95";
    const setup = state.undercoverSetup;
    const needed = setup.playerCount - (setup.includeHuman ? 1 : 0);
    const body = document.createElement("p");
    body.textContent = `${setup.playerCount} \u4EBA\u5C40\uFF08${setup.playerCount <= 5 ? 1 : setup.undercoverCount} \u5367\u5E95\uFF09\xB7 ${setup.includeHuman ? "\u4F60 + " : ""}${needed} \u4E2A AI \u73A9\u5BB6\u3002\u6BCF\u540D\u73A9\u5BB6\u53EA\u77E5\u9053\u81EA\u5DF1\u7684\u8BCD\uFF0C\u4E0D\u77E5\u9053\u81EA\u5DF1\u662F\u5E73\u6C11\u8FD8\u662F\u5367\u5E95\uFF01\u8282\u594F\u8F7B\u5FEB\uFF0C5 \u5206\u949F\u4E00\u5C40\u3002`;
    card.append(title, body);
    messagesEl.append(card);
    return;
  }
  const wasNearBottom = isNearBottom();
  renderUndercoverGameView(messagesEl, game, state, {
    providerLabel,
    providerIconUrl,
    renderMarkdown,
    decorateRenderedMarkdown,
    createReplyActions,
    createSpectatorToggle,
    privateGameErrorSummary
  }, (actionType, targetSeat) => {
    forceNextScrollBottom = true;
    void runtimeMessage({ type: "SUBMIT_UNDERCOVER_HUMAN_ACTION", gameId: game.id, submission: { actionType, targetSeat } }).catch((err) => showComposerError(err.message));
  });
  maybeScrollBottom(wasNearBottom);
}
function renderSoup() {
  const game = activeSoupGame();
  if (!game) {
    messagesEl.replaceChildren();
    const card = document.createElement("section");
    card.className = "werewolf-setup-card";
    const title = document.createElement("h3");
    title.textContent = "\u{1F963} AI \u6D77\u9F9F\u6C64\uFF08\u60C5\u5883\u63A8\u7406\uFF09";
    const setup = state.soupSetup;
    const needed = setup.detectiveCount - (setup.includeHuman ? 1 : 0);
    const hostId = state.settings.soupHostProvider;
    const puzzleLabel = setup.puzzleId === "ai_host" ? `\u8C1C\u9898\uFF1A\u6C64\u4E3B\u73B0\u573A\u539F\u521B\uFF08${setup.aiPuzzleDifficulty === "easy" ? "\u7B80\u5355" : setup.aiPuzzleDifficulty === "hard" ? "\u70E7\u8111" : "\u4E2D\u7B49"}${setup.aiPuzzleTheme ? `\xB7${setup.aiPuzzleTheme}` : ""}\uFF09` : "\u8C1C\u9898\uFF1A\u81EA\u5B9A\u4E49";
    const body = document.createElement("p");
    body.textContent = `\u6C64\u4E3B\uFF1A${providerLabel(hostId)} \xB7 ${puzzleLabel} \xB7 \u4FA6\u63A2\u56E2\uFF1A${setup.includeHuman ? "\u4F60 + " : ""}${needed} \u540D AI\uFF08\u9650 ${setup.maxQuestions} \u95EE\uFF09\u3002\u4FA6\u63A2\u8F6E\u6D41\u63D0\u300C\u662F/\u4E0D\u662F\u300D\u5C01\u95ED\u95EE\u9898\uFF0C\u62BD\u4E1D\u5265\u8327\u8FD8\u539F\u79BB\u5947\u6545\u4E8B\u80CC\u540E\u7684\u5B8C\u6574\u771F\u76F8\u3002`;
    card.append(title, body);
    messagesEl.append(card);
    return;
  }
  const wasNearBottom = isNearBottom();
  renderSoupGameView(messagesEl, game, state, {
    providerLabel,
    providerIconUrl,
    renderMarkdown,
    decorateRenderedMarkdown,
    createReplyActions,
    createSpectatorToggle,
    privateGameErrorSummary
  });
  maybeScrollBottom(wasNearBottom);
}
function updateStreamingBubbleInPlace(messageId, text2) {
  const row = [...messagesEl.children].find((item) => item.dataset.messageId === messageId);
  if (!row || row.dataset.messageStatus !== "streaming") return false;
  if (row.dataset.renderedText === text2) return true;
  const bubble = row.querySelector(".message-bubble-content") ?? row.querySelector(".message-bubble");
  if (!bubble) return false;
  const nearBottom = isNearBottom();
  bubble.innerHTML = renderMarkdown(text2 || "\u2026");
  decorateRenderedMarkdown(bubble);
  row.dataset.renderedText = text2;
  if (nearBottom) requestAnimationFrame(() => {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  });
  return true;
}
function renderDebateQuickSetup(session) {
  const box = document.createElement("section");
  box.className = "expert-quick-setup";
  const styleRow = document.createElement("label");
  styleRow.textContent = "\u8BA8\u8BBA\u8D5B\u5236";
  const styleSelect = document.createElement("select");
  styleSelect.className = "expert-select";
  for (const [val, text2] of [["free", "\u81EA\u7531\u5706\u684C\u63A5\u529B"], ["debate", "\u6B63\u53CD\u65B9\u8FA9\u8BBA\u8D5B"]]) {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = text2;
    styleSelect.append(opt);
  }
  styleSelect.value = session.roundtableStyle ?? "free";
  styleSelect.addEventListener("change", async () => {
    session.roundtableStyle = styleSelect.value;
    renderMode();
    await saveState2(state);
  });
  styleRow.append(styleSelect);
  box.append(styleRow);
  if (session.roundtableStyle === "debate") {
    const activeProviders = state.settings.roundtableProviders.filter((id2) => providerById[id2]?.enabled);
    for (const provider of activeProviders) {
      const row = document.createElement("label");
      row.textContent = providerLabel(provider);
      const roleSelect = document.createElement("select");
      roleSelect.className = "expert-select";
      for (const [roleVal, roleText] of [["pro", "\u6B63\u65B9\uFF08\u7ACB\u8BBA\u8FA9\u62A4\uFF09"], ["con", "\u53CD\u65B9\uFF08\u8D28\u8BE2\u6311\u523A\uFF09"], ["judge", "\u72EC\u7ACB\u88C1\u5224\uFF08\u8BC4\u8BAE\u88C1\u51B3\uFF09"]]) {
        const opt = document.createElement("option");
        opt.value = roleVal;
        opt.textContent = roleText;
        roleSelect.append(opt);
      }
      roleSelect.value = resolveDebateRole(session, provider, activeProviders);
      roleSelect.addEventListener("change", async () => {
        session.debateRoles ??= {};
        session.debateRoles[provider] = roleSelect.value;
        await saveState2(state);
      });
      row.append(roleSelect);
      box.append(row);
    }
  }
  return box;
}
function renderMessages() {
  if (state.activeMode === "werewolf") {
    renderWerewolf();
    return;
  }
  if (state.activeMode === "clocktower") {
    renderClocktower();
    return;
  }
  if (state.activeMode === "undercover") {
    renderUndercover();
    return;
  }
  if (state.activeMode === "soup") {
    renderSoup();
    return;
  }
  if (state.activeMode === "leaderboard") {
    renderLeaderboardView({
      container: messagesEl,
      state,
      filter: leaderboardFilter,
      onFilterChange: (next) => {
        leaderboardFilter = next;
        renderMessages();
      },
      providerIconUrl,
      onToast: showComposerError
    });
    return;
  }
  const session = activeSession();
  const rows = [...messagesEl.children];
  if (session.messages.length > 0 && rows.length === session.messages.length && session.messages.every((message, index) => rows[index].dataset.messageId === message.id && rows[index].dataset.messageStatus === (message.status ?? ""))) {
    for (const message of session.messages) {
      if (message.role === "assistant" && message.status === "streaming") {
        updateStreamingBubbleInPlace(message.id, liveStreamText.get(message.id) ?? message.text);
      }
    }
    return;
  }
  const wasNearBottom = isNearBottom();
  messagesEl.replaceChildren();
  if (!session.messages.length) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = session.mode === "qa" ? "\u540C\u65F6\u5411\u591A\u4E2A AI \u63D0\u95EE\uFF0C\u56DE\u590D\u6309\u6A21\u578B\u5206\u522B\u5C55\u793A\uFF1B\u5B8C\u6210\u540E\u652F\u6301\u4E00\u952E\u300C\u6C47\u603B\u7ED3\u8BBA\u300D\u6216\u300C\u533F\u540D\u76F2\u8BC4\u300D\u3002" : session.mode === "roundtable" ? session.roundtableStyle === "debate" ? "\u6B63\u53CD\u65B9\u8FA9\u8BBA\u6A21\u5F0F\uFF1A\u5404\u6A21\u578B\u6309\u6B63\u65B9\u7ACB\u8BBA\u3001\u53CD\u65B9\u8D28\u8BE2\u4E0E\u72EC\u7ACB\u88C1\u5224\u6D41\u7A0B\u4EA4\u950B\u3002" : "\u8F93\u5165\u8BAE\u9898\u5E76\u8BBE\u7F6E\u8F6E\u6570\uFF0C\u53C2\u4E0E AI \u6309\u987A\u5E8F\u9605\u8BFB\u524D\u6587\u63A5\u529B\u8BA8\u8BBA\u3002" : "\u4E3A\u5404\u6A21\u578B\u5206\u914D\u4E13\u5C5E\u4E13\u5BB6\u8EAB\u4EFD\uFF0C\u6309\u987A\u5E8F\u534F\u4F5C\u8BC4\u5BA1\u6216\u62C6\u89E3\u590D\u6742\u4EFB\u52A1\u3002";
    messagesEl.appendChild(empty);
    if (session.mode === "roundtable") {
      messagesEl.append(renderDebateQuickSetup(session));
    }
    if (session.mode === "expert") {
      const quick = document.createElement("section");
      quick.className = "expert-quick-setup";
      for (const provider of state.settings.roundtableProviders.filter((id2) => providerById[id2]?.enabled)) {
        const label = document.createElement("label");
        label.textContent = providerLabel(provider);
        label.append(createPresetSelect(state.settings.expertPresetByProvider[provider], `${providerLabel(provider)} \u4E13\u5BB6\u9884\u8BBE`, async (presetId) => {
          if (presetId) state.settings.expertPresetByProvider[provider] = presetId;
          else delete state.settings.expertPresetByProvider[provider];
          syncBlankExpertSessionAssignments();
          await saveState2(state);
        }));
        quick.append(label);
      }
      const manage = document.createElement("button");
      manage.textContent = "\u7BA1\u7406\u4E13\u5BB6\u9884\u8BBE";
      manage.className = "secondary-button";
      manage.addEventListener("click", () => {
        renderExpertPresets();
        openOverlay("expertOverlay");
      });
      quick.append(manage);
      messagesEl.append(quick);
    }
    return;
  }
  for (const message of session.messages) {
    const row = document.createElement("article");
    row.className = `message-row ${message.role}${message.kind ? " special-fullwidth" : ""}`;
    row.dataset.messageId = message.id;
    row.dataset.messageStatus = message.status ?? "";
    if (message.status !== "streaming") liveStreamText.delete(message.id);
    const displayText = message.status === "streaming" ? liveStreamText.get(message.id) ?? message.text : message.text;
    row.dataset.renderedText = displayText;
    if (message.provider) row.classList.add(providerById[message.provider].colorClass);
    const meta = document.createElement("div");
    meta.className = "message-meta";
    if (message.role === "assistant" && message.provider) {
      const icon = document.createElement("img");
      icon.className = "provider-avatar";
      icon.src = providerIconUrl(message.provider);
      icon.alt = "";
      meta.append(icon);
    }
    const author = document.createElement("span");
    author.textContent = message.role === "user" ? "\u4F60" : message.kind ? providerLabel(message.provider) : providerDisplayLabel(session, message.provider);
    meta.append(author);
    if (message.kind === "summary") {
      const tag2 = document.createElement("span");
      tag2.className = "summary-label";
      tag2.textContent = "\u6C47\u603B\u7ED3\u8BBA";
      meta.append(tag2);
    } else if (message.kind === "blind_review") {
      const tag2 = document.createElement("span");
      tag2.className = "summary-label";
      tag2.textContent = "\u533F\u540D\u76F2\u8BC4\u62A5\u544A";
      meta.append(tag2);
    }
    const bubble = document.createElement("div");
    bubble.className = "message-bubble";
    if (message.kind === "blind_review" && message.blindMapping) {
      const banner = document.createElement("div");
      banner.className = "blind-mapping-banner";
      const pairs = Object.entries(message.blindMapping).sort((a, b) => a[0].localeCompare(b[0])).map(([code, pid]) => `\u5019\u9009 ${code} = ${providerLabel(pid)}`).join(" \xB7 ");
      banner.textContent = `\u{1F3F7} \u76F2\u8BC4\u7F16\u53F7\u63ED\u6653\uFF1A${pairs}`;
      bubble.append(banner);
    }
    const contentBox = document.createElement("div");
    contentBox.className = "message-bubble-content";
    if (message.role === "assistant") {
      contentBox.innerHTML = renderMarkdown(displayText || (message.status === "pending" ? "\u2026" : ""));
      decorateRenderedMarkdown(contentBox);
    } else {
      contentBox.textContent = message.text;
    }
    bubble.append(contentBox);
    if (message.attachments?.length) {
      const files = document.createElement("div");
      files.className = "message-status";
      files.textContent = message.attachments.map((item) => `${item.kind === "image" ? "\u56FE\u7247" : "\u9644\u4EF6"}\uFF1A${item.name}`).join(" \xB7 ");
      bubble.append(files);
    }
    row.append(meta, bubble);
    if (message.role === "assistant" && message.text.trim()) row.append(createReplyActions(message.text));
    if (message.status && message.status !== "completed") {
      const status = document.createElement("div");
      status.className = `message-status ${message.status === "error" ? "error" : ""}`;
      status.textContent = message.status === "pending" ? "\u7B49\u5F85\u56DE\u590D" : message.status === "streaming" ? "\u751F\u6210\u4E2D" : message.status === "interrupted" ? "\u5DF2\u4E2D\u65AD" : message.error ?? "\u53D1\u9001\u5931\u8D25";
      row.append(status);
      if ((message.status === "error" || message.status === "interrupted") && isSequentialMode(session.mode) && session.execution?.status === "paused") {
        const expected = session.execution.providers[session.execution.providerIndex];
        if (message.provider === expected) {
          const actions = document.createElement("div");
          actions.className = "reply-actions";
          for (const [label, type] of [["\u91CD\u8BD5\u6B64\u6A21\u578B", "RESUME_SEQUENTIAL_SESSION"], ["\u8DF3\u8FC7\u6B64\u6A21\u578B", "SKIP_SEQUENTIAL_TURN"]]) {
            const button = document.createElement("button");
            button.className = "secondary-button";
            button.textContent = label;
            button.addEventListener("click", () => {
              void runtimeMessage({ type, sessionId: session.id }).catch((error) => showComposerError(error.message));
            });
            actions.append(button);
          }
          row.append(actions);
        }
      }
    }
    messagesEl.append(row);
  }
  maybeScrollBottom(wasNearBottom);
}
function renderSequentialControls() {
  const session = activeSession();
  if (!isSequentialMode(session.mode)) return;
  const rounds = Math.max(1, Math.min(99, Number(session.rounds) || 1));
  roundNumber.value = String(rounds);
  roundRange.value = String(Math.min(8, rounds));
  el("checkpointModeSelect").value = session.checkpointMode ?? "off";
  const styleWrap = el("roundtableStyleWrap");
  styleWrap.classList.toggle("hidden", session.mode !== "roundtable");
  if (session.mode === "roundtable") {
    el("roundtableStyleSelect").value = session.roundtableStyle ?? "free";
  }
  const execution = session.execution;
  roundActionButton.textContent = execution?.status === "running" ? "\u4E2D\u65AD" : execution?.status === "paused" ? "\u7EE7\u7EED" : "\u5F00\u59CB";
  roundActionButton.classList.toggle("danger", execution?.status === "running");
  if (execution?.status === "running") {
    const operation = execution.currentOperationId ? session.pendingOperations?.[execution.currentOperationId] : void 0;
    const provider = operation?.provider ?? execution.providers[execution.providerIndex];
    roundtableStatus.textContent = `${provider ? `\u6B63\u5728\u7B49\u5F85 ${providerDisplayLabel(session, provider)}` : "\u51C6\u5907\u4E2D"} \xB7 ${execution.roundIndex + 1}/${execution.targetRounds} \u8F6E`;
  } else if (execution?.status === "paused") {
    const nextProvider = execution.providers[execution.providerIndex];
    if (execution.pausedAtCheckpoint) {
      roundtableStatus.textContent = `\u23F8 \u68C0\u67E5\u70B9\u5F85\u62CD\u677F\uFF08\u4E0B\u4E00\u4F4D\uFF1A${providerDisplayLabel(session, nextProvider)}\uFF09`;
      messageInput.placeholder = "\u53EF\u9009\uFF1A\u8F93\u5165\u62CD\u677F\u610F\u89C1\u6216\u8865\u5145\u65B9\u5411\uFF0C\u70B9\u300C\u7EE7\u7EED\u300D\u63A8\u8FDB\u4E0B\u4E00\u4F4D\u2026";
    } else {
      roundtableStatus.textContent = `\u5DF2\u6682\u505C\uFF0C\u53EF\u7EE7\u7EED \xB7 ${Math.min(execution.roundIndex + 1, execution.targetRounds)}/${execution.targetRounds} \u8F6E`;
    }
  } else {
    roundtableStatus.textContent = session.mode === "roundtable" && session.roundtableStyle === "debate" ? "\u6B63\u53CD\u8FA9\u8BBA \xB7 \u5F85\u5F00\u59CB" : "\u5F85\u5F00\u59CB";
  }
}
var pendingGameLaunch;
function gameLaunchButton(mode, button, status) {
  if (pendingGameLaunch?.mode !== mode) {
    button.disabled = false;
    return false;
  }
  button.textContent = pendingGameLaunch.cancelRequested ? "\u6B63\u5728\u4E2D\u65AD\u2026" : "\u4E2D\u65AD";
  button.classList.add("danger");
  button.disabled = pendingGameLaunch.cancelRequested;
  status.textContent = pendingGameLaunch.cancelRequested ? "\u6B63\u5728\u5B89\u5168\u505C\u6B62\u5F00\u5C40\u2026" : "\u6B63\u5728\u521D\u59CB\u5316 AI \u7F51\u9875\u2026";
  return true;
}
function privateGameErrorSummary(error) {
  if (error?.includes("\u7F51\u9875\u53D1\u9001\u672A\u786E\u8BA4")) return "\u7F51\u9875\u672A\u786E\u8BA4\u53D1\u9001\uFF0C\u7B49\u5F85 180 \u79D2\u4ECD\u65E0\u56DE\u590D\u3002\u5DF2\u5B89\u5168\u6682\u505C\uFF0C\u6CA1\u6709\u91CD\u590D\u53D1\u9001\u6D88\u606F\u3002";
  if (error && /动作|格式|协议|无法结算/.test(error)) {
    return "AI \u5DF2\u8FD4\u56DE\u6587\u5B57\uFF0C\u4F46\u884C\u52A8\u683C\u5F0F\u65E0\u6CD5\u6309\u6E38\u620F\u89C4\u5219\u7ED3\u7B97\uFF1B\u5DF2\u6682\u505C\uFF0C\u8BF7\u68C0\u67E5\u6A21\u578B\u8F93\u51FA\u540E\u7EE7\u7EED\u3002";
  }
  if (error && /未确认|超时|无响应|等待|发送阶段/.test(error)) {
    return "AI \u7F51\u9875\u56DE\u590D\u672A\u80FD\u5B8C\u6210\u540E\u53F0\u786E\u8BA4\uFF1B\u5DF2\u6682\u505C\u3002";
  }
  return error || "\u540E\u53F0 AI \u64CD\u4F5C\u5F02\u5E38\uFF0C\u5DF2\u6682\u505C\u672C\u5C40\uFF1B\u8BF7\u68C0\u67E5\u6A21\u578B\u7F51\u9875\u8FDE\u63A5\u72B6\u6001\u540E\u7EE7\u7EED\u3002";
}
function renderWerewolfControls() {
  const game = activeWerewolfGame();
  const actionButton = el("werewolfActionButton");
  const status = el("werewolfStatus");
  const composer = el("composer");
  const attachButton = el("attachButton");
  const humanSend = el("werewolfHumanSendButton");
  const textTurn = humanTextTurn(game?.pendingHumanAction);
  composer.classList.toggle("hidden", !textTurn);
  composer.classList.toggle("werewolf-human-composer", textTurn);
  attachButton.classList.add("hidden");
  qaSendButton.classList.add("hidden");
  humanSend.classList.toggle("hidden", !textTurn);
  attachmentTray.classList.add("hidden");
  messageInput.placeholder = textTurn ? game?.pendingHumanAction?.kind === "last_word" ? "\u8F93\u5165\u4F60\u7684\u9057\u8A00\u2026" : game?.pendingHumanAction?.kind === "wolf_discussion" ? "\u8F93\u5165\u72FC\u4EBA\u79C1\u5BC6\u8BA8\u8BBA\u5185\u5BB9\u2026" : "\u8F93\u5165\u4F60\u7684\u516C\u5F00\u53D1\u8A00\u2026" : "\u8F93\u5165\u6D88\u606F\u2026";
  messageInput.rows = 2;
  if (gameLaunchButton("werewolf", actionButton, status)) return;
  if (!game) {
    actionButton.textContent = "\u5F00\u59CB";
    actionButton.classList.remove("danger");
    status.textContent = `${state.werewolfSetup.playerCount} \u4EBA\u5C40 \xB7 \u5F85\u5F00\u59CB`;
    return;
  }
  actionButton.textContent = game.status === "running" || game.status === "waiting_human" ? "\u4E2D\u65AD" : game.status === "paused" || game.status === "error" ? "\u7EE7\u7EED" : game.status === "ended" ? "\u65B0\u5C40" : "\u5F00\u59CB";
  actionButton.classList.toggle("danger", game.status === "running" || game.status === "waiting_human");
  status.textContent = game.status === "running" ? werewolfPhaseLabelForHuman(game) : werewolfStatusLabel(game);
}
async function handleWerewolfAction() {
  if (pendingGameLaunch?.mode === "werewolf") {
    pendingGameLaunch.cancelRequested = true;
    renderWerewolfControls();
    return;
  }
  if (pendingGameLaunch) return;
  const game = activeWerewolfGame();
  let launch;
  try {
    if (!game) {
      const setup = state.werewolfSetup;
      const needed = setup.playerCount - (setup.includeHuman ? 1 : 0);
      const providers = state.settings.werewolfProviders.filter((provider) => providerById[provider]?.enabled);
      if (providers.length < needed) return showComposerError(`\u5F53\u524D ${setup.playerCount} \u4EBA\u914D\u7F6E\u81F3\u5C11\u9700\u8981 ${needed} \u4E2A\u5DF2\u63A5\u5165 AI \u6A21\u578B`);
      const selectedProviders = providers.slice(0, needed);
      launch = { mode: "werewolf", cancelRequested: false };
      pendingGameLaunch = launch;
      renderWerewolfControls();
      await refreshProviderAvailability(selectedProviders, false);
      if (launch.cancelRequested) return;
      rejectKnownBrokenProviders(selectedProviders);
      const normalized = {
        ...setup,
        providerIds: selectedProviders,
        presetId: `werewolf-v1-${setup.playerCount}`
      };
      const response = await runtimeMessage({ type: "CREATE_WEREWOLF_GAME", setup: normalized });
      state.activeWerewolfGameId = response.gameId;
      launch.gameId = response.gameId;
      if (launch.cancelRequested) {
        await runtimeMessage({ type: "DELETE_WEREWOLF_GAME", gameId: response.gameId });
        state.activeWerewolfGameId = void 0;
        return;
      }
      await runtimeMessage({ type: "START_WEREWOLF_GAME", gameId: response.gameId });
      if (launch.cancelRequested) await runtimeMessage({ type: "INTERRUPT_WEREWOLF_GAME", gameId: response.gameId });
      return;
    }
    if (game.status === "running" || game.status === "waiting_human") {
      await runtimeMessage({ type: "INTERRUPT_WEREWOLF_GAME", gameId: game.id });
      return;
    }
    if (game.status === "paused" || game.status === "error") {
      await runtimeMessage({ type: "RESUME_WEREWOLF_GAME", gameId: game.id });
      return;
    }
    if (game.status === "ended") {
      await runtimeMessage({ type: "SET_ACTIVE_WEREWOLF_GAME" });
      state.activeWerewolfGameId = void 0;
      renderMode();
      return;
    }
    launch = { mode: "werewolf", cancelRequested: false, gameId: game.id };
    pendingGameLaunch = launch;
    renderWerewolfControls();
    await runtimeMessage({ type: "START_WEREWOLF_GAME", gameId: game.id });
    if (launch.cancelRequested) await runtimeMessage({ type: "INTERRUPT_WEREWOLF_GAME", gameId: game.id });
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  } finally {
    if (launch && pendingGameLaunch === launch) pendingGameLaunch = void 0;
    if (state.activeMode === "werewolf") renderWerewolfControls();
  }
}
async function handleWerewolfHumanTextSend() {
  const game = activeWerewolfGame();
  if (!game?.pendingHumanAction || !humanTextTurn(game.pendingHumanAction)) return;
  const text2 = messageInput.value.trim();
  if (!text2) return showComposerError("\u8BF7\u8F93\u5165\u4F60\u7684\u53D1\u8A00");
  await submitWerewolfHumanAction({ text: text2 });
}
function renderClocktowerControls() {
  const game = activeClocktowerGame();
  const actionButton = el("clocktowerActionButton");
  const status = el("clocktowerStatus");
  const composer = el("composer");
  const attachButton = el("attachButton");
  const humanSend = el("clocktowerHumanSendButton");
  const textTurn = clocktowerHumanTextTurn(game?.pendingHumanAction);
  composer.classList.toggle("hidden", !textTurn);
  composer.classList.toggle("werewolf-human-composer", textTurn);
  attachButton.classList.add("hidden");
  qaSendButton.classList.add("hidden");
  humanSend.classList.toggle("hidden", !textTurn);
  attachmentTray.classList.add("hidden");
  messageInput.rows = 2;
  messageInput.placeholder = game?.pendingHumanAction?.kind === "whisper" ? game.pendingHumanAction.metadata?.mode === "reply" ? "\u8F93\u5165\u4EC5\u5BF9\u53CC\u65B9\u53EF\u89C1\u7684\u79C1\u804A\u56DE\u590D\u2026" : "\u53EF\u9009\uFF1A\u8F93\u5165\u79C1\u804A\u5185\u5BB9\uFF08\u4EC5\u5BF9\u6307\u5B9A\u73A9\u5BB6\u53EF\u89C1\uFF09\u2026" : textTurn ? "\u8F93\u5165\u516C\u5F00\u53D1\u8A00\uFF08\u6240\u6709\u73A9\u5BB6\u53EF\u89C1\uFF09\u2026" : "\u8F93\u5165\u6D88\u606F\u2026";
  if (gameLaunchButton("clocktower", actionButton, status)) return;
  if (!game) {
    actionButton.textContent = "\u5F00\u59CB";
    actionButton.classList.remove("danger");
    status.textContent = `${state.clocktowerSetup.playerCount} \u4EBA \xB7 \u5F85\u5F00\u59CB`;
    return;
  }
  actionButton.textContent = game.status === "running" || game.status === "waiting_human" ? "\u4E2D\u65AD" : game.status === "paused" || game.status === "error" ? "\u7EE7\u7EED" : game.status === "ended" ? "\u65B0\u5C40" : "\u5F00\u59CB";
  actionButton.classList.toggle("danger", game.status === "running" || game.status === "waiting_human");
  status.textContent = clocktowerStatusLabel(game);
}
async function handleClocktowerAction() {
  if (pendingGameLaunch?.mode === "clocktower") {
    pendingGameLaunch.cancelRequested = true;
    renderClocktowerControls();
    return;
  }
  if (pendingGameLaunch) return;
  const game = activeClocktowerGame();
  let launch;
  try {
    if (!game) {
      const setup = state.clocktowerSetup;
      const needed = setup.playerCount - (setup.includeHuman ? 1 : 0);
      const providers = state.settings.clocktowerProviders.filter((provider) => providerById[provider]?.enabled);
      if (providers.length < needed) return showComposerError(`\u5F53\u524D ${setup.playerCount} \u4EBA\u914D\u7F6E\u81F3\u5C11\u9700\u8981 ${needed} \u4E2A\u5DF2\u63A5\u5165 AI \u6A21\u578B`);
      const selectedProviders = providers.slice(0, needed);
      launch = { mode: "clocktower", cancelRequested: false };
      pendingGameLaunch = launch;
      renderClocktowerControls();
      await refreshProviderAvailability(selectedProviders, false);
      if (launch.cancelRequested) return;
      rejectKnownBrokenProviders(selectedProviders);
      const normalized = { ...setup, providerIds: selectedProviders };
      const response = await runtimeMessage({ type: "CREATE_CLOCKTOWER_GAME", setup: normalized });
      state.activeClocktowerGameId = response.gameId;
      launch.gameId = response.gameId;
      if (launch.cancelRequested) {
        await runtimeMessage({ type: "DELETE_CLOCKTOWER_GAME", gameId: response.gameId });
        state.activeClocktowerGameId = void 0;
        return;
      }
      await runtimeMessage({ type: "START_CLOCKTOWER_GAME", gameId: response.gameId });
      if (launch.cancelRequested) await runtimeMessage({ type: "INTERRUPT_CLOCKTOWER_GAME", gameId: response.gameId });
      return;
    }
    if (game.status === "running" || game.status === "waiting_human") {
      await runtimeMessage({ type: "INTERRUPT_CLOCKTOWER_GAME", gameId: game.id });
      return;
    }
    if (game.status === "error" && game.phase === "setup") {
      launch = { mode: "clocktower", cancelRequested: false, gameId: game.id };
      pendingGameLaunch = launch;
      renderClocktowerControls();
      await runtimeMessage({ type: "START_CLOCKTOWER_GAME", gameId: game.id });
      if (launch.cancelRequested) await runtimeMessage({ type: "INTERRUPT_CLOCKTOWER_GAME", gameId: game.id });
      return;
    }
    if (game.status === "paused" || game.status === "error") {
      await runtimeMessage({ type: "RESUME_CLOCKTOWER_GAME", gameId: game.id });
      return;
    }
    if (game.status === "ended") {
      await runtimeMessage({ type: "SET_ACTIVE_CLOCKTOWER_GAME" });
      state.activeClocktowerGameId = void 0;
      renderMode();
      return;
    }
    launch = { mode: "clocktower", cancelRequested: false, gameId: game.id };
    pendingGameLaunch = launch;
    renderClocktowerControls();
    await runtimeMessage({ type: "START_CLOCKTOWER_GAME", gameId: game.id });
    if (launch.cancelRequested) await runtimeMessage({ type: "INTERRUPT_CLOCKTOWER_GAME", gameId: game.id });
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  } finally {
    if (launch && pendingGameLaunch === launch) pendingGameLaunch = void 0;
    if (state.activeMode === "clocktower") renderClocktowerControls();
  }
}
async function handleClocktowerHumanTextSend() {
  const game = activeClocktowerGame();
  const pending = game?.pendingHumanAction;
  if (!pending || !clocktowerHumanTextTurn(pending)) return;
  const text2 = messageInput.value.trim();
  if (!text2) return showComposerError(pending.kind === "whisper" ? "\u8BF7\u8F93\u5165\u79C1\u804A\u5185\u5BB9" : "\u8BF7\u8F93\u5165\u4F60\u7684\u53D1\u8A00");
  if (pending.kind === "whisper" && pending.expectedActions.includes("whisper")) {
    const target = clocktowerSelectedTargets[0];
    if (!target) return showComposerError("\u8BF7\u5148\u9009\u62E9\u79C1\u804A\u76EE\u6807");
    await submitClocktowerHumanAction({ text: text2, actionType: "whisper", targetSeats: [target] });
    return;
  }
  await submitClocktowerHumanAction({ text: text2 });
}
function renderUndercoverControls() {
  const game = activeUndercoverGame();
  const actionButton = el("undercoverActionButton");
  const status = el("undercoverStatus");
  const composer = el("composer");
  const humanSend = el("undercoverHumanSendButton");
  const textTurn = Boolean(game?.pendingHumanAction && !game.pendingHumanAction.expectedActions.length);
  composer.classList.toggle("hidden", !textTurn);
  composer.classList.toggle("werewolf-human-composer", textTurn);
  el("attachButton").classList.add("hidden");
  qaSendButton.classList.add("hidden");
  humanSend.classList.toggle("hidden", !textTurn);
  attachmentTray.classList.add("hidden");
  messageInput.placeholder = "\u8F93\u5165 1\u20132 \u53E5\u5BF9\u8BCD\u8BED\u7684\u63CF\u8FF0\uFF08\u5207\u52FF\u76F4\u63A5\u8BF4\u51FA\u539F\u8BCD\uFF09\u2026";
  if (gameLaunchButton("undercover", actionButton, status)) return;
  if (!game) {
    actionButton.textContent = "\u5F00\u59CB";
    actionButton.classList.remove("danger");
    status.textContent = `${state.undercoverSetup.playerCount} \u4EBA\u5C40 \xB7 \u5F85\u5F00\u59CB`;
    return;
  }
  actionButton.textContent = game.status === "running" || game.status === "waiting_human" ? "\u4E2D\u65AD" : game.status === "paused" || game.status === "error" ? "\u7EE7\u7EED" : game.status === "ended" ? "\u65B0\u5C40" : "\u5F00\u59CB";
  actionButton.classList.toggle("danger", game.status === "running" || game.status === "waiting_human");
  status.textContent = undercoverStatusLabel(game);
}
async function handleUndercoverAction() {
  if (pendingGameLaunch?.mode === "undercover") {
    pendingGameLaunch.cancelRequested = true;
    renderUndercoverControls();
    return;
  }
  if (pendingGameLaunch) return;
  const game = activeUndercoverGame();
  let launch;
  try {
    if (!game) {
      const setup = state.undercoverSetup;
      const needed = setup.playerCount - (setup.includeHuman ? 1 : 0);
      const providers = state.settings.undercoverProviders.filter((id2) => providerById[id2]?.enabled);
      if (providers.length < needed) return showComposerError(`\u5F53\u524D ${setup.playerCount} \u4EBA\u5C40\u81F3\u5C11\u9700\u8981 ${needed} \u4E2A\u53EF\u7528 AI \u6A21\u578B`);
      const selected = providers.slice(0, needed);
      launch = { mode: "undercover", cancelRequested: false };
      pendingGameLaunch = launch;
      renderUndercoverControls();
      await refreshProviderAvailability(selected, false);
      if (launch.cancelRequested) return;
      rejectKnownBrokenProviders(selected);
      const created = await runtimeMessage({
        type: "CREATE_UNDERCOVER_GAME",
        setup: { ...setup, providerIds: selected }
      });
      state.activeUndercoverGameId = created.gameId;
      launch.gameId = created.gameId;
      if (launch.cancelRequested) {
        await runtimeMessage({ type: "DELETE_UNDERCOVER_GAME", gameId: created.gameId });
        state.activeUndercoverGameId = void 0;
        return;
      }
      await runtimeMessage({ type: "START_UNDERCOVER_GAME", gameId: created.gameId });
      if (launch.cancelRequested) await runtimeMessage({ type: "INTERRUPT_UNDERCOVER_GAME", gameId: created.gameId });
      return;
    }
    if (game.status === "running" || game.status === "waiting_human") {
      await runtimeMessage({ type: "INTERRUPT_UNDERCOVER_GAME", gameId: game.id });
      return;
    }
    if (game.status === "error" && game.phase === "setup") {
      launch = { mode: "undercover", cancelRequested: false, gameId: game.id };
      pendingGameLaunch = launch;
      renderUndercoverControls();
      await runtimeMessage({ type: "START_UNDERCOVER_GAME", gameId: game.id });
      return;
    }
    if (game.status === "paused" || game.status === "error") {
      await runtimeMessage({ type: "RESUME_UNDERCOVER_GAME", gameId: game.id });
      return;
    }
    if (game.status === "ended") {
      await runtimeMessage({ type: "SET_ACTIVE_UNDERCOVER_GAME" });
      state.activeUndercoverGameId = void 0;
      renderMode();
      return;
    }
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  } finally {
    if (launch && pendingGameLaunch === launch) pendingGameLaunch = void 0;
    if (state.activeMode === "undercover") renderUndercoverControls();
  }
}
async function handleUndercoverHumanTextSend() {
  const game = activeUndercoverGame();
  if (!game?.pendingHumanAction || game.pendingHumanAction.expectedActions.length > 0) return;
  const text2 = messageInput.value.trim();
  if (!text2) return showComposerError("\u8BF7\u8F93\u5165\u4F60\u7684\u8BCD\u8BED\u63CF\u8FF0");
  forceNextScrollBottom = true;
  try {
    await runtimeMessage({ type: "SUBMIT_UNDERCOVER_HUMAN_ACTION", gameId: game.id, submission: { text: text2 } });
    clearComposer();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}
function renderSoupControls() {
  const game = activeSoupGame();
  const actionButton = el("soupActionButton");
  const status = el("soupStatus");
  const composer = el("composer");
  const sendGroup = el("soupHumanSendGroup");
  const askButton = el("soupAskButton");
  const textTurn = Boolean(game?.pendingHumanAction);
  composer.classList.toggle("hidden", !textTurn);
  composer.classList.toggle("werewolf-human-composer", textTurn);
  el("attachButton").classList.add("hidden");
  qaSendButton.classList.add("hidden");
  sendGroup.classList.toggle("hidden", !textTurn);
  askButton.classList.toggle("hidden", game?.pendingHumanAction?.kind === "final_solve");
  attachmentTray.classList.add("hidden");
  messageInput.placeholder = game?.pendingHumanAction?.kind === "final_solve" ? "\u5E38\u89C4\u63D0\u95EE\u5DF2\u7528\u5B8C\uFF0C\u8BF7\u5199\u51FA\u4F60\u8FD8\u539F\u7684\u5B8C\u6574\u6C64\u5E95\u771F\u76F8\u2026" : "\u8F93\u5165\u4E00\u4E2A\u300C\u662F/\u4E0D\u662F\u300D\u95EE\u9898\uFF0C\u6216\u5199\u5B8C\u6574\u771F\u76F8\u70B9\u300C\u7834\u6848\u300D\u2026";
  if (gameLaunchButton("soup", actionButton, status)) return;
  if (!game) {
    actionButton.textContent = "\u5F00\u59CB";
    actionButton.classList.remove("danger");
    status.textContent = `\u6C64\u4E3B ${providerLabel(state.settings.soupHostProvider)} \xB7 \u5F85\u5F00\u59CB`;
    return;
  }
  actionButton.textContent = game.status === "running" || game.status === "waiting_human" ? "\u4E2D\u65AD" : game.status === "paused" || game.status === "error" ? "\u7EE7\u7EED" : game.status === "ended" ? "\u65B0\u5C40" : "\u5F00\u59CB";
  actionButton.classList.toggle("danger", game.status === "running" || game.status === "waiting_human");
  status.textContent = soupStatusLabel(game);
}
async function handleSoupAction() {
  if (pendingGameLaunch?.mode === "soup") {
    pendingGameLaunch.cancelRequested = true;
    renderSoupControls();
    return;
  }
  if (pendingGameLaunch) return;
  const game = activeSoupGame();
  let launch;
  try {
    if (!game) {
      const setup = { ...state.soupSetup, hostProviderId: state.settings.soupHostProvider };
      const neededDet = setup.detectiveCount - (setup.includeHuman ? 1 : 0);
      const detPool = state.settings.soupProviders.filter((id2) => providerById[id2]?.enabled && id2 !== setup.hostProviderId);
      if (detPool.length < neededDet) {
        return showComposerError(`\u6D77\u9F9F\u6C64\u9700\u8981\u6C64\u4E3B\uFF08${providerLabel(setup.hostProviderId)}\uFF09\u4E4B\u5916\u81F3\u5C11 ${neededDet} \u4E2A\u4E0D\u540C\u7684\u4FA6\u63A2\u6A21\u578B`);
      }
      const selectedDet = detPool.slice(0, neededDet);
      const allProviders = [setup.hostProviderId, ...selectedDet];
      launch = { mode: "soup", cancelRequested: false };
      pendingGameLaunch = launch;
      renderSoupControls();
      await refreshProviderAvailability(allProviders, false);
      if (launch.cancelRequested) return;
      rejectKnownBrokenProviders(allProviders);
      const created = await runtimeMessage({
        type: "CREATE_SOUP_GAME",
        setup: { ...setup, detectiveProviderIds: selectedDet }
      });
      state.activeSoupGameId = created.gameId;
      launch.gameId = created.gameId;
      if (launch.cancelRequested) {
        await runtimeMessage({ type: "DELETE_SOUP_GAME", gameId: created.gameId });
        state.activeSoupGameId = void 0;
        return;
      }
      await runtimeMessage({ type: "START_SOUP_GAME", gameId: created.gameId });
      if (launch.cancelRequested) await runtimeMessage({ type: "INTERRUPT_SOUP_GAME", gameId: created.gameId });
      return;
    }
    if (game.status === "running" || game.status === "waiting_human") {
      await runtimeMessage({ type: "INTERRUPT_SOUP_GAME", gameId: game.id });
      return;
    }
    if (game.status === "error" && game.phase === "setup") {
      launch = { mode: "soup", cancelRequested: false, gameId: game.id };
      pendingGameLaunch = launch;
      renderSoupControls();
      await runtimeMessage({ type: "START_SOUP_GAME", gameId: game.id });
      return;
    }
    if (game.status === "paused" || game.status === "error") {
      await runtimeMessage({ type: "RESUME_SOUP_GAME", gameId: game.id });
      return;
    }
    if (game.status === "ended") {
      await runtimeMessage({ type: "SET_ACTIVE_SOUP_GAME" });
      state.activeSoupGameId = void 0;
      renderMode();
      return;
    }
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  } finally {
    if (launch && pendingGameLaunch === launch) pendingGameLaunch = void 0;
    if (state.activeMode === "soup") renderSoupControls();
  }
}
async function handleSoupHumanSend(isSolveAttempt) {
  const game = activeSoupGame();
  if (!game?.pendingHumanAction) return;
  const text2 = messageInput.value.trim();
  if (!text2) return showComposerError(isSolveAttempt ? "\u8BF7\u8F93\u5165\u5B8C\u6574\u7684\u6C64\u5E95\u8FD8\u539F\u5185\u5BB9" : "\u8BF7\u8F93\u5165\u4F60\u7684\u95EE\u9898");
  forceNextScrollBottom = true;
  try {
    await runtimeMessage({ type: "SUBMIT_SOUP_HUMAN_ACTION", gameId: game.id, submission: { text: text2, isSolveAttempt } });
    clearComposer();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}
function renderMode() {
  const gameFamily = isGameSubMode(state.activeMode);
  document.body.dataset.mode = state.activeMode;
  document.querySelectorAll(".mode-tab").forEach((tab) => {
    const tabMode = tab.dataset.mode;
    tab.classList.toggle("active", tabMode === "games" ? gameFamily : tabMode === state.activeMode);
  });
  const gameSubnav = el("gameSubnav");
  gameSubnav.classList.toggle("hidden", !gameFamily);
  if (gameFamily) {
    document.querySelectorAll(".game-subtab[data-game-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.gameMode === state.activeMode);
    });
  }
  const sequential = isSequentialMode(state.activeMode);
  const werewolf = state.activeMode === "werewolf";
  const clocktower = state.activeMode === "clocktower";
  const undercover = state.activeMode === "undercover";
  const soup = state.activeMode === "soup";
  const leaderboard = state.activeMode === "leaderboard";
  el("composerDock").classList.toggle("hidden", leaderboard);
  roundControls.classList.toggle("hidden", !sequential);
  el("werewolfControls").classList.toggle("hidden", !werewolf);
  el("clocktowerControls").classList.toggle("hidden", !clocktower);
  el("undercoverControls").classList.toggle("hidden", !undercover);
  el("soupControls").classList.toggle("hidden", !soup);
  qaSendButton.classList.toggle("hidden", sequential || gameFamily);
  el("werewolfHumanSendButton").classList.add("hidden");
  el("clocktowerHumanSendButton").classList.add("hidden");
  el("undercoverHumanSendButton").classList.add("hidden");
  el("soupHumanSendGroup").classList.add("hidden");
  if (!gameFamily) {
    el("composer").classList.remove("hidden", "werewolf-human-composer");
    el("attachButton").classList.remove("hidden");
    messageInput.placeholder = "\u8F93\u5165\u6D88\u606F\uFF0C\u6216\u7C98\u8D34\u56FE\u7247/\u9644\u4EF6\u2026";
  }
  el("newConversationButton").title = gameFamily ? `\u65B0${modeLabel(state.activeMode === "leaderboard" ? "werewolf" : state.activeMode)}\u5BF9\u5C40` : `\u65B0${modeLabel(state.activeMode)}\u4F1A\u8BDD`;
  renderMessages();
  if (state.activeMode === "qa") {
    const pending = Object.keys(activeSession().pendingOperations ?? {}).length > 0;
    qaSendButton.textContent = pending ? "\u4E2D\u65AD" : "\u53D1\u9001";
    qaSendButton.setAttribute("aria-label", pending ? "\u4E2D\u65AD\u672C\u8F6E AI \u5BF9\u8BDD" : "\u53D1\u9001");
    qaSendButton.classList.toggle("danger", pending);
  }
  if (sequential) renderSequentialControls();
  renderSummaryControls();
  if (werewolf) renderWerewolfControls();
  if (clocktower) renderClocktowerControls();
  if (undercover) renderUndercoverControls();
  if (soup) renderSoupControls();
}
function renderSummaryControls() {
  const controls = el("summaryControls");
  if (!isConversationMode(state.activeMode)) {
    controls.classList.add("hidden");
    return;
  }
  const session = activeSession();
  const done = session.messages.filter((message) => message.role === "assistant" && message.status === "completed" && message.text.trim() && !message.kind);
  const busy = Object.keys(session.pendingOperations ?? {}).length > 0 || session.execution?.status === "running";
  controls.classList.toggle("hidden", done.length < 2 || busy);
  if (done.length < 2 || busy) return;
  const select = el("summaryProviderSelect");
  const selected = select.value;
  const completedProviders = [...new Set(done.map((message) => message.provider).filter((id2) => Boolean(id2)))];
  const allEnabled = PROVIDERS.filter((p) => p.enabled).map((p) => p.id);
  const ordered = [...completedProviders, ...allEnabled.filter((id2) => !completedProviders.includes(id2))];
  select.replaceChildren();
  for (const provider of ordered) {
    const option = document.createElement("option");
    option.value = provider;
    option.textContent = providerLabel(provider);
    select.append(option);
  }
  if (ordered.includes(selected)) select.value = selected;
}
function renderAttachmentTray() {
  attachmentTray.replaceChildren();
  attachmentTray.classList.toggle("hidden", draftAttachments.length === 0);
  for (const attachment of draftAttachments) {
    const chip = document.createElement("div");
    chip.className = "attachment-chip";
    const name = document.createElement("span");
    name.textContent = `${attachment.kind === "image" ? "\u56FE\u7247" : "\u9644\u4EF6"} \xB7 ${attachment.name}`;
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "\xD7";
    remove.addEventListener("click", () => {
      draftAttachments = draftAttachments.filter((item) => item.id !== attachment.id);
      renderAttachmentTray();
    });
    chip.append(name, remove);
    attachmentTray.append(chip);
  }
}
async function fileToAttachment(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error ?? new Error("\u8BFB\u53D6\u6587\u4EF6\u5931\u8D25"));
    reader.readAsDataURL(file);
  });
  return {
    id: id("attachment"),
    name: file.name || "\u526A\u8D34\u677F\u56FE\u7247",
    type: file.type,
    size: file.size,
    dataUrl,
    kind: file.type.startsWith("image/") ? "image" : "attachment"
  };
}
async function addFiles(files) {
  const added = await Promise.all([...files].map(fileToAttachment));
  draftAttachments.push(...added);
  renderAttachmentTray();
}
function takeComposerPayload() {
  const text2 = messageInput.value.trim();
  if (!text2 && !draftAttachments.length) return null;
  return { text: text2, attachments: draftAttachments.map((item) => ({ ...item })) };
}
function clearComposer() {
  messageInput.value = "";
  messageInput.style.height = "";
  draftAttachments = [];
  fileInput.value = "";
  renderAttachmentTray();
}
function attachmentMetadata(payload) {
  return payload.attachments.map(({ id: id2, name, type, size, kind }) => ({ id: id2, name, type, size, kind }));
}
function compatibleAttachmentProviders(providers, payload) {
  if (!payload.attachments.length) return providers;
  const unsupported = providers.filter((provider) => payload.attachments.some((attachment) => {
    const cap = providerById[provider].capabilities;
    return attachment.kind === "image" ? !cap.images : !cap.attachments;
  }));
  if (unsupported.length) {
    const names = unsupported.map(providerLabel).join("\u3001");
    showComposerError(payload.text.trim() ? `${names} \u4E0D\u652F\u6301\u4E0A\u4F20\u672C\u6B21\u9644\u4EF6\uFF0C\u5C06\u4EC5\u6536\u5230\u6587\u5B57` : `${names} \u4E0D\u652F\u6301\u4E0A\u4F20\u672C\u6B21\u9644\u4EF6\uFF0C\u5DF2\u8DF3\u8FC7\u65E0\u6587\u5B57\u7684\u53D1\u9001`);
  }
  return payload.text.trim() ? providers : providers.filter((provider) => !unsupported.includes(provider));
}
async function runtimeMessage(message) {
  const response = await chrome.runtime.sendMessage(message);
  if (response && response.success === false) throw new Error(response.error || "\u6269\u5C55\u64CD\u4F5C\u5931\u8D25");
  return response;
}
async function refreshProviderAvailability(providers, rerenderSettings = true) {
  const unique = [...new Set(providers)].filter((provider) => providerById[provider]?.enabled);
  if (!unique.length) return;
  try {
    const response = await runtimeMessage({ type: "GET_PROVIDER_STATUS", providers: unique });
    for (const status of response.statuses ?? []) {
      providerAvailability.set(status.provider, {
        state: status.state,
        connected: status.connected,
        reason: status.reason
      });
    }
  } catch {
    for (const provider of unique) {
      if (!providerAvailability.has(provider)) providerAvailability.set(provider, { state: "unknown", connected: false, reason: "\u72B6\u6001\u68C0\u6D4B\u5931\u8D25" });
    }
  }
  if (rerenderSettings && !el("settingsOverlay").classList.contains("hidden")) renderSettings();
}
function rejectKnownBrokenProviders(providers) {
  const broken = providers.map((provider) => ({ provider, status: providerAvailability.get(provider) })).filter(({ status }) => status?.state === "error");
  if (!broken.length) return;
  const detail = broken.map(({ provider, status }) => `${providerLabel(provider)}\uFF1A${status?.reason || "\u5F53\u524D\u4E0D\u53EF\u7528"}`).join("\uFF1B");
  throw new Error(`\u4EE5\u4E0B\u6A21\u578B\u5F53\u524D\u4E0D\u53EF\u7528\uFF1A${detail}`);
}
async function handleQaSend() {
  if (Object.keys(activeSession().pendingOperations ?? {}).length) {
    try {
      await runtimeMessage({ type: "INTERRUPT_SESSION", sessionId: activeSession().id });
    } catch (error) {
      showComposerError(error instanceof Error ? error.message : String(error));
    }
    return;
  }
  const payload = takeComposerPayload();
  if (!payload) return;
  const session = activeSession();
  const selectedProviders = state.settings.qaProviders.filter((provider) => providerById[provider].enabled);
  if (!selectedProviders.length) return showComposerError("\u8BF7\u5148\u5728\u8BBE\u7F6E\u91CC\u9009\u62E9\u81F3\u5C11\u4E00\u4E2A\u5DF2\u63A5\u5165\u6A21\u578B");
  const providers = compatibleAttachmentProviders(selectedProviders, payload);
  if (!providers.length) return showComposerError("\u6240\u9009\u6A21\u578B\u65E0\u6CD5\u4E0A\u4F20\u9644\u4EF6\uFF0C\u8BF7\u66F4\u6362\u6A21\u578B\u6216\u9644\u5E26\u6587\u5B57");
  void refreshProviderAvailability(providers, false);
  session.messages.push({ id: id("msg"), role: "user", text: payload.text, attachments: attachmentMetadata(payload), createdAt: Date.now(), status: "completed" });
  if (session.title === "\u65B0\u4F1A\u8BDD") session.title = deriveTitle(payload);
  touchSession(session);
  forceNextScrollBottom = true;
  clearComposer();
  renderMessages();
  await saveState2(state);
  try {
    await runtimeMessage({ type: "START_QA_SESSION", sessionId: session.id, providers, payload });
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}
async function handleSequentialAction() {
  const session = activeSession();
  if (!isSequentialMode(session.mode)) return;
  if (session.execution?.status === "running") {
    await runtimeMessage({ type: "INTERRUPT_SESSION", sessionId: session.id }).catch((error) => showComposerError(error.message));
    return;
  }
  if (session.execution?.status === "paused") {
    const supplementalPayload = takeComposerPayload();
    try {
      forceNextScrollBottom = true;
      await runtimeMessage({
        type: "RESUME_SEQUENTIAL_SESSION",
        sessionId: session.id,
        payload: supplementalPayload ?? void 0
      });
      if (supplementalPayload) clearComposer();
    } catch (error) {
      showComposerError(error instanceof Error ? error.message : String(error));
    }
    return;
  }
  const payload = takeComposerPayload();
  if (!payload) return showComposerError("\u8BF7\u8F93\u5165\u95EE\u9898\u6216\u6DFB\u52A0\u9644\u4EF6");
  const providers = providersForMode(session.mode).filter((provider) => providerById[provider].enabled);
  if (providers.length < 2) return showComposerError(`${modeLabel(session.mode)}\u81F3\u5C11\u9009\u62E9\u4E24\u4E2A\u5DF2\u63A5\u5165\u6A21\u578B`);
  if (!compatibleAttachmentProviders(providers, payload).length) return showComposerError("\u6240\u9009\u6A21\u578B\u65E0\u6CD5\u4E0A\u4F20\u9644\u4EF6\uFF0C\u8BF7\u66F4\u6362\u6A21\u578B\u6216\u9644\u5E26\u6587\u5B57");
  void refreshProviderAvailability(providers, false);
  if (session.mode === "expert" && session.messages.length === 0) {
    session.expertAssignments = captureExpertAssignments();
    session.expertInitializedProviders = [];
  }
  session.messages.push({ id: id("msg"), role: "user", text: payload.text, attachments: attachmentMetadata(payload), createdAt: Date.now(), status: "completed" });
  if (session.title === "\u65B0\u4F1A\u8BDD") session.title = deriveTitle(payload);
  touchSession(session);
  forceNextScrollBottom = true;
  clearComposer();
  renderMessages();
  renderSequentialControls();
  await saveState2(state);
  try {
    await runtimeMessage({
      type: "START_SEQUENTIAL_SESSION",
      sessionId: session.id,
      providers,
      payload,
      targetRounds: Math.max(1, Math.min(99, session.rounds))
    });
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}
var toastTimer;
function showComposerError(text2) {
  const toast = el("toast");
  toast.textContent = text2;
  toast.classList.remove("hidden");
  if (toastTimer !== void 0) window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.classList.add("hidden");
  }, 4e3);
}
function providerOptionBase(providerId, checked) {
  const provider = providerById[providerId];
  const row = document.createElement("div");
  row.className = `provider-option ${provider.enabled ? "" : "disabled"}`;
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = checked;
  checkbox.disabled = !provider.enabled;
  const icon = document.createElement("img");
  icon.className = "provider-setting-icon";
  icon.src = providerIconUrl(providerId);
  icon.alt = "";
  const name = document.createElement("span");
  name.className = "provider-option-name";
  name.textContent = provider.label;
  const availability = providerAvailability.get(providerId);
  const statusDot = document.createElement("span");
  const statusState = availability?.state ?? "unknown";
  statusDot.className = `provider-status-dot ${statusState}`;
  const tip = availability?.reason ?? (statusState === "ready" ? "\u5DF2\u767B\u5F55\uFF0C\u53EF\u7528" : statusState === "error" ? "\u4E0D\u53EF\u7528\u6216\u672A\u767B\u5F55" : "\u672A\u68C0\u6D4B\u6216\u9875\u9762\u672A\u6253\u5F00");
  statusDot.setAttribute("aria-label", tip);
  statusDot.title = tip;
  row.append(checkbox, icon, name);
  if (provider.category === "agent") {
    const agentBadge = document.createElement("span");
    agentBadge.className = "provider-agent-badge";
    agentBadge.textContent = "Agent";
    agentBadge.title = "\u652F\u6301\u591A\u6B65\u5DE5\u5177\u8C03\u7528\u4E0E\u957F\u65F6\u4EFB\u52A1\u6267\u884C\u7684\u529E\u516C/\u667A\u80FD\u4F53\u5E73\u53F0";
    row.append(agentBadge);
  }
  row.append(statusDot);
  if (!provider.enabled) {
    const badge = document.createElement("small");
    badge.textContent = "\u5F85\u63A5\u5165";
    row.append(badge);
  }
  return { row, checkbox };
}
function summarizeProvidersBadge(list2, prefix = "") {
  const valid = list2.filter((id2) => providerById[id2]?.enabled);
  if (!valid.length) return prefix ? `${prefix} \xB7 \u672A\u9009\u6A21\u578B` : "\u672A\u9009\u6A21\u578B";
  const preview = valid.slice(0, 2).map(providerLabel).join("\u3001") + (valid.length > 2 ? ` \u7B49${valid.length}\u4E2A` : "");
  return prefix ? `${prefix} \xB7 ${preview}` : `\u5DF2\u9009 ${valid.length} \xB7 ${preview}`;
}
function updateSettingsSummaryBadges() {
  const setBadge = (idValue, text2) => {
    const node = document.getElementById(idValue);
    if (node) node.textContent = text2;
  };
  setBadge("qaSummaryBadge", summarizeProvidersBadge(state.settings.qaProviders));
  setBadge("roundtableSummaryBadge", summarizeProvidersBadge(state.settings.roundtableProviders));
  setBadge(
    "werewolfSummaryBadge",
    summarizeProvidersBadge(
      state.settings.werewolfProviders,
      `${state.werewolfSetup.playerCount}\u4EBA${state.werewolfSetup.includeHuman ? "(\u542B\u4F60)" : ""}`
    )
  );
  setBadge(
    "clocktowerSummaryBadge",
    summarizeProvidersBadge(
      state.settings.clocktowerProviders,
      `${state.clocktowerSetup.playerCount}\u4EBA${state.clocktowerSetup.includeHuman ? "(\u542B\u4F60)" : ""}`
    )
  );
  setBadge(
    "undercoverSummaryBadge",
    summarizeProvidersBadge(
      state.settings.undercoverProviders,
      `${state.undercoverSetup.playerCount}\u4EBA${state.undercoverSetup.includeHuman ? "(\u542B\u4F60)" : ""}`
    )
  );
  const hostLabel = providerLabel(state.settings.soupHostProvider);
  const detCount = state.soupSetup.detectiveCount;
  setBadge("soupSummaryBadge", `\u6C64\u4E3B ${hostLabel} \xB7 ${detCount}\u4FA6\u63A2`);
}
function renderGlobalProviderStatusStrip() {
  const strip = document.getElementById("globalProviderStatusStrip");
  if (!strip) return;
  strip.replaceChildren();
  for (const provider of PROVIDERS) {
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "provider-status-pill";
    const availability = providerAvailability.get(provider.id);
    const statusState = availability?.state ?? "unknown";
    const tip = `${provider.label}\uFF1A${availability?.reason ?? (statusState === "ready" ? "\u5DF2\u767B\u5F55\u5C31\u7EEA\uFF08\u70B9\u51FB\u5207\u6362\u81F3\u7F51\u9875\uFF09" : statusState === "error" ? "\u672A\u767B\u5F55\u6216\u4E0D\u53EF\u7528\uFF08\u70B9\u51FB\u6253\u5F00\u7F51\u9875\u767B\u5F55\uFF09" : "\u9875\u9762\u672A\u6253\u5F00\u6216\u672A\u68C0\u6D4B\uFF08\u70B9\u51FB\u6253\u5F00\u7F51\u9875\uFF09")}`;
    pill.title = tip;
    pill.setAttribute("aria-label", tip);
    const icon = document.createElement("img");
    icon.src = providerIconUrl(provider.id);
    icon.alt = "";
    const label = document.createElement("span");
    label.className = "provider-status-pill-name";
    label.textContent = provider.label;
    const dot = document.createElement("span");
    dot.className = `provider-status-dot ${statusState}`;
    pill.append(icon, label, dot);
    pill.addEventListener("click", () => {
      void runtimeMessage({ type: "OPEN_PROVIDER", provider: provider.id, focus: true }).then(() => {
        window.setTimeout(() => {
          void refreshProviderAvailability([provider.id]);
        }, 2500);
      }).catch((error) => showComposerError(error.message));
    });
    strip.append(pill);
  }
}
function createPresetSelect(selectedId, title, onChange) {
  const select = document.createElement("select");
  select.className = "expert-select";
  select.title = title;
  select.setAttribute("aria-label", title);
  const none = document.createElement("option");
  none.value = "";
  none.textContent = "\u65E0\u9884\u8BBE";
  select.append(none);
  for (const preset of state.expertPresets) {
    const option = document.createElement("option");
    option.value = preset.id;
    option.textContent = preset.name;
    select.append(option);
  }
  select.value = selectedId ?? "";
  select.addEventListener("change", () => {
    void onChange(select.value);
  });
  return select;
}
function renderOrderedProviderChecklist(containerId, getList, setList, extraControl) {
  const container = el(containerId);
  container.replaceChildren();
  const selected = getList();
  const ordered = [
    ...selected.map((pid) => providerById[pid]).filter(Boolean),
    ...PROVIDERS.filter((p) => !selected.includes(p.id))
  ];
  for (const provider of ordered) {
    const { row, checkbox } = providerOptionBase(provider.id, selected.includes(provider.id));
    checkbox.addEventListener("change", async () => {
      const next = [...getList()];
      if (checkbox.checked && !next.includes(provider.id)) next.push(provider.id);
      if (!checkbox.checked) {
        const idx = next.indexOf(provider.id);
        if (idx >= 0) next.splice(idx, 1);
      }
      await setList(next);
      updateSettingsSummaryBadges();
      renderOrderedProviderChecklist(containerId, getList, setList, extraControl);
    });
    const extra = extraControl?.(provider.id);
    if (extra) row.append(extra);
    if (provider.enabled && checkbox.checked) {
      const index = getList().indexOf(provider.id);
      const up = document.createElement("button");
      up.type = "button";
      up.className = "order-button";
      up.textContent = "\u2191";
      up.disabled = index <= 0;
      up.addEventListener("click", async () => {
        if (index <= 0) return;
        const next = [...getList()];
        [next[index - 1], next[index]] = [next[index], next[index - 1]];
        await setList(next);
        updateSettingsSummaryBadges();
        renderOrderedProviderChecklist(containerId, getList, setList, extraControl);
      });
      const down = document.createElement("button");
      down.type = "button";
      down.className = "order-button";
      down.textContent = "\u2193";
      down.disabled = index < 0 || index >= getList().length - 1;
      down.addEventListener("click", async () => {
        if (index < 0 || index >= getList().length - 1) return;
        const next = [...getList()];
        [next[index + 1], next[index]] = [next[index], next[index + 1]];
        await setList(next);
        updateSettingsSummaryBadges();
        renderOrderedProviderChecklist(containerId, getList, setList, extraControl);
      });
      row.append(up, down);
    }
    container.append(row);
  }
}
function renderQaSettings() {
  const container = el("qaProviderSettings");
  container.replaceChildren();
  for (const provider of PROVIDERS) {
    const { row, checkbox } = providerOptionBase(provider.id, state.settings.qaProviders.includes(provider.id));
    checkbox.addEventListener("change", async () => {
      const set = new Set(state.settings.qaProviders);
      checkbox.checked ? set.add(provider.id) : set.delete(provider.id);
      state.settings.qaProviders = PROVIDERS.map((item) => item.id).filter((providerId) => set.has(providerId));
      updateSettingsSummaryBadges();
      await saveState2(state);
    });
    if (provider.enabled) {
      row.append(createPresetSelect(state.settings.qaPresetByProvider[provider.id], `${provider.label} \u5BF9\u8BDD\u9884\u8BBE`, async (presetId) => {
        if (presetId) state.settings.qaPresetByProvider[provider.id] = presetId;
        else delete state.settings.qaPresetByProvider[provider.id];
        await saveState2(state);
      }));
    }
    container.append(row);
  }
}
function syncBlankExpertSessionAssignments() {
  const session = ensureActiveSession("expert");
  if (!session.messages.length) session.expertAssignments = captureExpertAssignments();
}
async function persistWerewolfSettings() {
  state.werewolfSetup.providerIds = [...state.settings.werewolfProviders];
  state.werewolfSetup.presetId = `werewolf-v1-${state.werewolfSetup.playerCount}`;
  const setupSnapshot = structuredClone(state.werewolfSetup);
  updateSettingsSummaryBadges();
  await saveState2(state);
  state.werewolfSetup = structuredClone(setupSnapshot);
  await runtimeMessage({ type: "UPDATE_WEREWOLF_SETUP", setup: setupSnapshot });
}
function populateSeatOptions(select, maxSeat, current, enabled) {
  select.replaceChildren();
  const rnd = document.createElement("option");
  rnd.value = "0";
  rnd.textContent = "\u968F\u673A";
  select.append(rnd);
  for (let s = 1; s <= maxSeat; s += 1) {
    const opt = document.createElement("option");
    opt.value = String(s);
    opt.textContent = `${s}\u53F7`;
    select.append(opt);
  }
  select.value = String(current <= maxSeat ? current : 0);
  select.disabled = !enabled;
}
function renderWerewolfSettings() {
  const countSelect = el("werewolfPlayerCount");
  const humanToggle = el("werewolfIncludeHuman");
  const humanSeat = el("werewolfHumanSeat");
  countSelect.value = String(state.werewolfSetup.playerCount);
  humanToggle.checked = state.werewolfSetup.includeHuman;
  populateSeatOptions(humanSeat, state.werewolfSetup.playerCount, state.werewolfSetup.humanSeat, state.werewolfSetup.includeHuman);
  countSelect.onchange = async () => {
    const value = Number(countSelect.value);
    state.werewolfSetup.playerCount = value;
    if (state.werewolfSetup.humanSeat > value) state.werewolfSetup.humanSeat = 0;
    await persistWerewolfSettings();
    renderWerewolfSettings();
    if (state.activeMode === "werewolf" && !activeWerewolfGame()) renderMode();
  };
  humanToggle.onchange = async () => {
    state.werewolfSetup.includeHuman = humanToggle.checked;
    if (!humanToggle.checked) state.werewolfSetup.humanSeat = 0;
    await persistWerewolfSettings();
    renderWerewolfSettings();
    if (state.activeMode === "werewolf" && !activeWerewolfGame()) renderMode();
  };
  humanSeat.onchange = async () => {
    state.werewolfSetup.humanSeat = Number(humanSeat.value);
    await persistWerewolfSettings();
  };
  renderOrderedProviderChecklist(
    "werewolfProviderSettings",
    () => state.settings.werewolfProviders,
    async (next) => {
      state.settings.werewolfProviders = next;
      await persistWerewolfSettings();
      if (state.activeMode === "werewolf" && !activeWerewolfGame()) renderMode();
    }
  );
}
async function persistClocktowerSettings() {
  state.clocktowerSetup.providerIds = [...state.settings.clocktowerProviders];
  const setupSnapshot = structuredClone(state.clocktowerSetup);
  updateSettingsSummaryBadges();
  await saveState2(state);
  state.clocktowerSetup = structuredClone(setupSnapshot);
  await runtimeMessage({ type: "UPDATE_CLOCKTOWER_SETUP", setup: setupSnapshot });
}
function renderClocktowerSettings() {
  const countSelect = el("clocktowerPlayerCount");
  const scriptSelect = el("clocktowerScript");
  const setupMode = el("clocktowerSetupMode");
  const humanToggle = el("clocktowerIncludeHuman");
  const humanSeat = el("clocktowerHumanSeat");
  countSelect.value = String(state.clocktowerSetup.playerCount);
  scriptSelect.value = state.clocktowerSetup.scriptId;
  setupMode.value = state.clocktowerSetup.setupMode;
  humanToggle.checked = state.clocktowerSetup.includeHuman;
  populateSeatOptions(humanSeat, state.clocktowerSetup.playerCount, state.clocktowerSetup.humanSeat, state.clocktowerSetup.includeHuman);
  countSelect.onchange = async () => {
    const value = Number(countSelect.value);
    state.clocktowerSetup.playerCount = value;
    if (state.clocktowerSetup.humanSeat > value) state.clocktowerSetup.humanSeat = 0;
    await persistClocktowerSettings();
    renderClocktowerSettings();
    if (state.activeMode === "clocktower" && !activeClocktowerGame()) renderMode();
  };
  setupMode.onchange = async () => {
    state.clocktowerSetup.setupMode = setupMode.value;
    await persistClocktowerSettings();
    if (state.activeMode === "clocktower" && !activeClocktowerGame()) renderMode();
  };
  humanToggle.onchange = async () => {
    state.clocktowerSetup.includeHuman = humanToggle.checked;
    if (!humanToggle.checked) state.clocktowerSetup.humanSeat = 0;
    await persistClocktowerSettings();
    renderClocktowerSettings();
    if (state.activeMode === "clocktower" && !activeClocktowerGame()) renderMode();
  };
  humanSeat.onchange = async () => {
    state.clocktowerSetup.humanSeat = Number(humanSeat.value);
    await persistClocktowerSettings();
  };
  renderOrderedProviderChecklist(
    "clocktowerProviderSettings",
    () => state.settings.clocktowerProviders,
    async (next) => {
      state.settings.clocktowerProviders = next;
      await persistClocktowerSettings();
      if (state.activeMode === "clocktower" && !activeClocktowerGame()) renderMode();
    }
  );
}
async function persistUndercoverSettings() {
  state.undercoverSetup.providerIds = [...state.settings.undercoverProviders];
  const setupSnapshot = structuredClone(state.undercoverSetup);
  updateSettingsSummaryBadges();
  await saveState2(state);
  state.undercoverSetup = structuredClone(setupSnapshot);
  await runtimeMessage({ type: "UPDATE_UNDERCOVER_SETUP", setup: setupSnapshot });
}
function renderUndercoverSettings() {
  const countSelect = el("undercoverPlayerCount");
  const ucCountSelect = el("undercoverCountSelect");
  const humanToggle = el("undercoverIncludeHuman");
  const humanSeat = el("undercoverHumanSeat");
  const customCiv = el("undercoverCustomCivilian");
  const customSpy = el("undercoverCustomSpy");
  countSelect.value = String(state.undercoverSetup.playerCount);
  ucCountSelect.value = String(state.undercoverSetup.playerCount <= 5 ? 1 : state.undercoverSetup.undercoverCount);
  ucCountSelect.disabled = state.undercoverSetup.playerCount <= 5;
  humanToggle.checked = state.undercoverSetup.includeHuman;
  customCiv.value = state.undercoverSetup.customCivilianWord ?? "";
  customSpy.value = state.undercoverSetup.customUndercoverWord ?? "";
  populateSeatOptions(humanSeat, state.undercoverSetup.playerCount, state.undercoverSetup.humanSeat, state.undercoverSetup.includeHuman);
  countSelect.onchange = async () => {
    const val = Number(countSelect.value);
    state.undercoverSetup.playerCount = val;
    if (val <= 5) state.undercoverSetup.undercoverCount = 1;
    if (state.undercoverSetup.humanSeat > val) state.undercoverSetup.humanSeat = 0;
    await persistUndercoverSettings();
    renderUndercoverSettings();
    if (state.activeMode === "undercover" && !activeUndercoverGame()) renderMode();
  };
  ucCountSelect.onchange = async () => {
    state.undercoverSetup.undercoverCount = Number(ucCountSelect.value) === 2 ? 2 : 1;
    await persistUndercoverSettings();
    if (state.activeMode === "undercover" && !activeUndercoverGame()) renderMode();
  };
  humanToggle.onchange = async () => {
    state.undercoverSetup.includeHuman = humanToggle.checked;
    if (!humanToggle.checked) state.undercoverSetup.humanSeat = 0;
    await persistUndercoverSettings();
    renderUndercoverSettings();
    if (state.activeMode === "undercover" && !activeUndercoverGame()) renderMode();
  };
  humanSeat.onchange = async () => {
    state.undercoverSetup.humanSeat = Number(humanSeat.value);
    await persistUndercoverSettings();
  };
  const saveWords = async () => {
    state.undercoverSetup.customCivilianWord = customCiv.value.trim() || void 0;
    state.undercoverSetup.customUndercoverWord = customSpy.value.trim() || void 0;
    await persistUndercoverSettings();
  };
  customCiv.onchange = saveWords;
  customSpy.onchange = saveWords;
  renderOrderedProviderChecklist(
    "undercoverProviderSettings",
    () => state.settings.undercoverProviders,
    async (next) => {
      state.settings.undercoverProviders = next;
      await persistUndercoverSettings();
      if (state.activeMode === "undercover" && !activeUndercoverGame()) renderMode();
    }
  );
}
async function persistSoupSettings() {
  state.soupSetup.hostProviderId = state.settings.soupHostProvider;
  state.soupSetup.detectiveProviderIds = [...state.settings.soupProviders];
  const setupSnapshot = structuredClone(state.soupSetup);
  updateSettingsSummaryBadges();
  await saveState2(state);
  state.soupSetup = structuredClone(setupSnapshot);
  await runtimeMessage({ type: "UPDATE_SOUP_SETUP", setup: setupSnapshot });
}
function renderSoupSettings() {
  const hostSelect = el("soupHostProviderSelect");
  const detCount = el("soupDetectiveCount");
  const puzzleSelect = el("soupPuzzleSelect");
  const maxQ = el("soupMaxQuestions");
  const humanToggle = el("soupIncludeHuman");
  const humanSeat = el("soupHumanSeat");
  const customWrap = el("soupCustomFields");
  const customSurface = el("soupCustomSurface");
  const customTruth = el("soupCustomTruth");
  hostSelect.replaceChildren();
  for (const p of PROVIDERS.filter((item) => item.enabled)) {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = p.label;
    hostSelect.append(opt);
  }
  hostSelect.value = state.settings.soupHostProvider;
  puzzleSelect.replaceChildren();
  for (const [val, label] of [
    ["ai_host", "\u{1F916} AI \u6C64\u4E3B\u73B0\u573A\u539F\u521B\u51FA\u9898\uFF08\u63A8\u8350\uFF0C\u6BCF\u5C40\u4E0D\u91CD\u6837\uFF09"],
    ["custom", "\u81EA\u5B9A\u4E49\u6C64\u9762\u4E0E\u6C64\u5E95"]
  ]) {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = label;
    puzzleSelect.append(opt);
  }
  puzzleSelect.value = state.soupSetup.puzzleId || "ai_host";
  const aiWrap = el("soupAiFields");
  const aiTheme = el("soupAiTheme");
  const aiDifficulty = el("soupAiDifficulty");
  const syncPuzzleFields = () => {
    customWrap.classList.toggle("hidden", puzzleSelect.value !== "custom");
    aiWrap.classList.toggle("hidden", puzzleSelect.value !== "ai_host");
  };
  syncPuzzleFields();
  aiTheme.value = state.soupSetup.aiPuzzleTheme ?? "";
  aiDifficulty.value = state.soupSetup.aiPuzzleDifficulty ?? "medium";
  customSurface.value = state.soupSetup.customSurface ?? "";
  customTruth.value = state.soupSetup.customTruth ?? "";
  detCount.value = String(state.soupSetup.detectiveCount);
  maxQ.value = String(state.soupSetup.maxQuestions || 8);
  humanToggle.checked = state.soupSetup.includeHuman;
  populateSeatOptions(humanSeat, state.soupSetup.detectiveCount, state.soupSetup.humanSeat, state.soupSetup.includeHuman);
  hostSelect.onchange = async () => {
    state.settings.soupHostProvider = hostSelect.value;
    await persistSoupSettings();
    if (state.activeMode === "soup" && !activeSoupGame()) renderMode();
  };
  detCount.onchange = async () => {
    const val = Number(detCount.value);
    state.soupSetup.detectiveCount = val;
    if (state.soupSetup.humanSeat > val) state.soupSetup.humanSeat = 0;
    await persistSoupSettings();
    renderSoupSettings();
    if (state.activeMode === "soup" && !activeSoupGame()) renderMode();
  };
  puzzleSelect.onchange = async () => {
    state.soupSetup.puzzleId = puzzleSelect.value;
    syncPuzzleFields();
    await persistSoupSettings();
    if (state.activeMode === "soup" && !activeSoupGame()) renderMode();
  };
  aiTheme.onchange = async () => {
    state.soupSetup.aiPuzzleTheme = aiTheme.value.trim() || void 0;
    await persistSoupSettings();
  };
  aiDifficulty.onchange = async () => {
    state.soupSetup.aiPuzzleDifficulty = aiDifficulty.value;
    await persistSoupSettings();
  };
  maxQ.onchange = async () => {
    state.soupSetup.maxQuestions = Math.max(4, Math.min(24, Number(maxQ.value) || 8));
    maxQ.value = String(state.soupSetup.maxQuestions);
    await persistSoupSettings();
    if (state.activeMode === "soup" && !activeSoupGame()) renderMode();
  };
  humanToggle.onchange = async () => {
    state.soupSetup.includeHuman = humanToggle.checked;
    if (!humanToggle.checked) state.soupSetup.humanSeat = 0;
    await persistSoupSettings();
    renderSoupSettings();
    if (state.activeMode === "soup" && !activeSoupGame()) renderMode();
  };
  humanSeat.onchange = async () => {
    state.soupSetup.humanSeat = Number(humanSeat.value);
    await persistSoupSettings();
  };
  const saveCustomSoup = async () => {
    state.soupSetup.customSurface = customSurface.value.trim() || void 0;
    state.soupSetup.customTruth = customTruth.value.trim() || void 0;
    await persistSoupSettings();
  };
  customSurface.onchange = saveCustomSoup;
  customTruth.onchange = saveCustomSoup;
  renderOrderedProviderChecklist(
    "soupProviderSettings",
    () => state.settings.soupProviders,
    async (next) => {
      state.settings.soupProviders = next;
      await persistSoupSettings();
      if (state.activeMode === "soup" && !activeSoupGame()) renderMode();
    }
  );
}
var lastRenderedSettingsKey = "";
function computeSettingsFingerprint(s) {
  return JSON.stringify([
    s.settings,
    s.werewolfSetup,
    s.clocktowerSetup,
    s.undercoverSetup,
    s.soupSetup,
    s.expertPresets
  ]);
}
function renderSettings() {
  lastRenderedSettingsKey = computeSettingsFingerprint(state);
  renderGlobalProviderStatusStrip();
  const acceleration = el("replyAccelerationMode");
  acceleration.value = state.settings.replyAccelerationMode ?? "background_pump";
  acceleration.onchange = () => {
    state.settings.replyAccelerationMode = acceleration.value;
    lastRenderedSettingsKey = computeSettingsFingerprint(state);
    void saveState2(state).catch((error) => showComposerError(error instanceof Error ? error.message : String(error)));
  };
  const godViewToggle = el("spectatorGodViewToggle");
  godViewToggle.checked = Boolean(state.settings.spectatorGodView);
  godViewToggle.onchange = () => {
    state.settings.spectatorGodView = godViewToggle.checked;
    lastRenderedSettingsKey = computeSettingsFingerprint(state);
    renderMode();
    void saveState2(state).catch((error) => showComposerError(error instanceof Error ? error.message : String(error)));
  };
  renderQaSettings();
  renderOrderedProviderChecklist(
    "roundtableProviderSettings",
    () => state.settings.roundtableProviders,
    async (next) => {
      state.settings.roundtableProviders = next;
      syncBlankExpertSessionAssignments();
      await saveState2(state);
      lastRenderedSettingsKey = computeSettingsFingerprint(state);
      if (state.activeMode === "roundtable" || state.activeMode === "expert") renderMessages();
    },
    (pid) => providerById[pid].enabled ? createPresetSelect(state.settings.expertPresetByProvider[pid], `${providerById[pid].label} \u4E13\u5BB6\u9884\u8BBE`, async (presetId) => {
      if (presetId) state.settings.expertPresetByProvider[pid] = presetId;
      else delete state.settings.expertPresetByProvider[pid];
      syncBlankExpertSessionAssignments();
      await saveState2(state);
      lastRenderedSettingsKey = computeSettingsFingerprint(state);
    }) : null
  );
  renderWerewolfSettings();
  renderClocktowerSettings();
  renderUndercoverSettings();
  renderSoupSettings();
  updateSettingsSummaryBadges();
}
function actionIconButton(icon, title) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "mini-icon-button";
  button.title = title;
  button.setAttribute("aria-label", title);
  button.innerHTML = icon;
  return button;
}
function closeExpertEditor() {
  editingExpertId = null;
  el("expertNameInput").value = "";
  el("expertPromptInput").value = "";
  el("expertPresetHint").textContent = "";
  el("expertEditor").classList.add("hidden");
}
function openExpertEditor(preset) {
  editingExpertId = preset?.id ?? null;
  el("expertNameInput").value = preset?.name ?? "";
  el("expertPromptInput").value = preset?.prompt ?? "";
  el("expertPresetHint").textContent = "";
  el("expertEditor").classList.remove("hidden");
  el("expertNameInput").focus();
}
function renderExpertPresets() {
  const list2 = el("expertPresetList");
  list2.replaceChildren();
  if (!state.expertPresets.length) {
    const empty = document.createElement("p");
    empty.className = "drawer-empty";
    empty.textContent = "\u8FD8\u6CA1\u6709\u4E13\u5BB6\u9884\u8BBE\u3002";
    list2.append(empty);
    return;
  }
  for (const preset of state.expertPresets) {
    const row = document.createElement("div");
    row.className = "expert-row";
    const name = document.createElement("span");
    name.textContent = preset.name;
    const edit2 = actionIconButton(ICON_EDIT, "\u7F16\u8F91\u4E13\u5BB6");
    edit2.addEventListener("click", () => openExpertEditor(preset));
    const remove = actionIconButton(ICON_DELETE, "\u5220\u9664\u4E13\u5BB6");
    remove.addEventListener("click", async () => {
      if (!window.confirm(`\u5220\u9664\u4E13\u5BB6\u201C${preset.name}\u201D\uFF1F\u5DF2\u6709\u5386\u53F2\u4F1A\u8BDD\u4E2D\u7684\u4E13\u5BB6\u5FEB\u7167\u4E0D\u4F1A\u53D7\u5F71\u54CD\u3002`)) return;
      state.expertPresets = state.expertPresets.filter((item) => item.id !== preset.id);
      for (const provider of PROVIDERS) {
        if (state.settings.expertPresetByProvider[provider.id] === preset.id) delete state.settings.expertPresetByProvider[provider.id];
        if (state.settings.qaPresetByProvider[provider.id] === preset.id) delete state.settings.qaPresetByProvider[provider.id];
      }
      syncBlankExpertSessionAssignments();
      await saveState2(state);
      renderExpertPresets();
      renderSettings();
      if (editingExpertId === preset.id) closeExpertEditor();
    });
    row.append(name, edit2, remove);
    list2.append(row);
  }
}
async function saveExpertPreset() {
  const name = el("expertNameInput").value.trim();
  const prompt = el("expertPromptInput").value.trim();
  const hint = el("expertPresetHint");
  if (!name || !prompt) {
    hint.textContent = "\u540D\u79F0\u548C\u9884\u8BBE\u63D0\u793A\u8BCD\u90FD\u4E0D\u80FD\u4E3A\u7A7A\u3002";
    return;
  }
  const now = Date.now();
  if (editingExpertId) {
    const preset = state.expertPresets.find((item) => item.id === editingExpertId);
    if (preset) Object.assign(preset, { name, prompt, updatedAt: now });
  } else {
    state.expertPresets.push({ id: id("expert"), name, prompt, createdAt: now, updatedAt: now });
  }
  syncBlankExpertSessionAssignments();
  await saveState2(state);
  closeExpertEditor();
  renderExpertPresets();
  renderSettings();
}
function exportExpertPresets() {
  if (!state.expertPresets.length) {
    showComposerError("\u5F53\u524D\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u4E13\u5BB6\u9884\u8BBE\u3002");
    return;
  }
  const payload = buildExpertPresetTransferFile(state.expertPresets);
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `multi-ai-roundtable-experts-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
  showComposerError(`\u5DF2\u5BFC\u51FA ${state.expertPresets.length} \u4E2A\u4E13\u5BB6\u9884\u8BBE\u3002`);
}
async function importExpertPresets(file) {
  try {
    if (file.size > 5 * 1024 * 1024) throw new Error("JSON \u6587\u4EF6\u8D85\u8FC7 5 MB\uFF0C\u5DF2\u62D2\u7EDD\u5BFC\u5165\u3002");
    const incoming = parseExpertPresetTransferFile(await file.text());
    const merged = mergeExpertPresets(state.expertPresets, incoming, Date.now(), () => id("expert"));
    state.expertPresets = merged.presets;
    syncBlankExpertSessionAssignments();
    await saveState2(state);
    closeExpertEditor();
    renderExpertPresets();
    renderSettings();
    const parts = [`\u65B0\u589E ${merged.added}`];
    if (merged.updated) parts.push(`\u66F4\u65B0 ${merged.updated}`);
    if (merged.unchanged) parts.push(`\u672A\u53D8 ${merged.unchanged}`);
    showComposerError(`\u4E13\u5BB6\u9884\u8BBE\u5BFC\u5165\u5B8C\u6210\uFF1A${parts.join("\uFF0C")}\u3002`);
  } catch (error) {
    showComposerError(error instanceof Error ? `\u5BFC\u5165\u5931\u8D25\uFF1A${error.message}` : "\u5BFC\u5165\u5931\u8D25\uFF1A\u672A\u77E5\u9519\u8BEF");
  }
}
var qiniuPresetBusy = false;
function showQiniuPresetStatus(message, error = false) {
  const status = el("qiniuPresetStatus");
  status.textContent = message;
  status.classList.toggle("error", error);
}
function updateQiniuPresetConfigState() {
  const configured = Boolean(el("qiniuEndpoint").value.trim() && el("qiniuAccessKey").value.trim() && el("qiniuSecretKey").value.trim());
  el("qiniuPresetConfigState").textContent = configured ? "\u5DF2\u914D\u7F6E" : "\u672A\u914D\u7F6E";
}
async function loadQiniuPresetFields() {
  const [local, session] = await Promise.all([
    chrome.storage.local.get(CLOUD_CONFIG_STORAGE_KEY),
    chrome.storage.session.get(CLOUD_SECRET_SESSION_KEY)
  ]);
  const data = local[CLOUD_CONFIG_STORAGE_KEY] ?? {};
  el("qiniuEndpoint").value = data.endpoint ?? "";
  el("qiniuAccessKey").value = data.accessKey ?? "";
  el("qiniuSecretKey").value = typeof session[CLOUD_SECRET_SESSION_KEY] === "string" ? session[CLOUD_SECRET_SESSION_KEY] : "";
  updateQiniuPresetConfigState();
}
async function persistQiniuPresetFields() {
  const endpoint = el("qiniuEndpoint").value.trim();
  const accessKey = el("qiniuAccessKey").value.trim();
  const secretKey = el("qiniuSecretKey").value.trim();
  parseQiniuEndpoint(endpoint);
  if (!accessKey) throw new Error("\u8BF7\u586B\u5199\u4E03\u725B\u4E91 AccessKey\u3002");
  await Promise.all([
    chrome.storage.local.set({ [CLOUD_CONFIG_STORAGE_KEY]: { endpoint, accessKey } }),
    secretKey ? chrome.storage.session.set({ [CLOUD_SECRET_SESSION_KEY]: secretKey }) : chrome.storage.session.remove(CLOUD_SECRET_SESSION_KEY)
  ]);
  updateQiniuPresetConfigState();
  return { endpoint, accessKey, secretKey };
}
function setQiniuPresetBusy(busy) {
  qiniuPresetBusy = busy;
  for (const buttonId of [
    "cloudUploadExpertsButton",
    "cloudDownloadExpertsButton",
    "qiniuSaveConfig",
    "qiniuUpload",
    "qiniuDownloadMerge",
    "qiniuDownloadReplace"
  ]) {
    el(buttonId).disabled = busy;
  }
}
async function saveQiniuPresetConfig() {
  if (qiniuPresetBusy) return;
  try {
    setQiniuPresetBusy(true);
    await persistQiniuPresetFields();
    showQiniuPresetStatus("\u4E03\u725B\u4E91\u914D\u7F6E\u5DF2\u4FDD\u5B58\u5728\u5F53\u524D\u6D4F\u89C8\u5668\u3002");
  } catch (error) {
    showQiniuPresetStatus(error instanceof Error ? error.message : "\u4FDD\u5B58\u914D\u7F6E\u5931\u8D25\u3002", true);
  } finally {
    setQiniuPresetBusy(false);
  }
}
async function runQiniuPresetAction(action) {
  if (qiniuPresetBusy) return;
  const panel = el("qiniuPresetPanel");
  const endpoint = el("qiniuEndpoint").value.trim();
  const accessKey = el("qiniuAccessKey").value.trim();
  const secretKey = el("qiniuSecretKey").value.trim();
  if (!endpoint || !accessKey || !secretKey) {
    panel.open = true;
    showQiniuPresetStatus("\u8BF7\u5148\u586B\u5199\u5B58\u50A8\u6876 HTTPS \u5730\u5740\u3001AccessKey \u548C SecretKey\u3002", true);
    return;
  }
  if (action === "upload" && !window.confirm("\u4E0A\u4F20\u5C06\u8986\u76D6\u4E91\u7AEF multi-ai-roundtable/experts.json\uFF0C\u7EE7\u7EED\u5417\uFF1F")) return;
  if (action === "replace" && !window.confirm("\u5C06\u4EE5\u4E91\u7AEF\u9884\u8BBE\u66FF\u6362\u672C\u5730\u9884\u8BBE\u5217\u8868\u3002\u4E91\u7AEF\u4E0D\u5B58\u5728\u7684\u672C\u5730\u9884\u8BBE\u4F1A\u88AB\u5220\u9664\uFF0C\u7EE7\u7EED\u5417\uFF1F")) return;
  setQiniuPresetBusy(true);
  panel.open = true;
  showQiniuPresetStatus(action === "upload" ? "\u6B63\u5728\u4E0A\u4F20\u9884\u8BBE\u2026" : "\u6B63\u5728\u4E0B\u8F7D\u9884\u8BBE\u2026");
  try {
    const config = await persistQiniuPresetFields();
    if (action === "upload") {
      const latest = await loadState();
      if (!latest.expertPresets.length) throw new Error("\u672C\u5730\u8FD8\u6CA1\u6709\u53EF\u5907\u4EFD\u7684\u9884\u8BBE\u3002");
      await uploadExpertPresetsJson(config, JSON.stringify(buildExpertPresetTransferFile(latest.expertPresets)));
      showQiniuPresetStatus(`\u5DF2\u4E0A\u4F20 ${latest.expertPresets.length} \u6761\u9884\u8BBE\uFF0C\u4E91\u7AEF\u540C\u8DEF\u5F84\u65E7\u5907\u4EFD\u5DF2\u8986\u76D6\u3002`);
      return;
    }
    const incoming = parseExpertPresetTransferFile(await downloadExpertPresetsJson(config));
    await refreshStateFromStorage();
    const merged = action === "replace" ? replaceExpertPresets(state.expertPresets, incoming, Date.now(), () => id("expert")) : mergeExpertPresets(state.expertPresets, incoming, Date.now(), () => id("expert"));
    state.expertPresets = merged.presets;
    if (action === "replace") {
      const validIds = new Set(state.expertPresets.map((preset) => preset.id));
      for (const provider of PROVIDERS) {
        if (state.settings.expertPresetByProvider[provider.id] && !validIds.has(state.settings.expertPresetByProvider[provider.id])) {
          delete state.settings.expertPresetByProvider[provider.id];
        }
        if (state.settings.qaPresetByProvider[provider.id] && !validIds.has(state.settings.qaPresetByProvider[provider.id])) {
          delete state.settings.qaPresetByProvider[provider.id];
        }
      }
    }
    syncBlankExpertSessionAssignments();
    await saveState2(state);
    closeExpertEditor();
    renderExpertPresets();
    renderSettings();
    showQiniuPresetStatus(action === "replace" ? `\u4E91\u7AEF\u66FF\u6362\u5B8C\u6210\uFF1A\u5F53\u524D ${state.expertPresets.length} \u6761\u9884\u8BBE\u3002` : `\u4E91\u7AEF\u5408\u5E76\u5B8C\u6210\uFF1A\u65B0\u589E ${merged.added}\u3001\u66F4\u65B0 ${merged.updated}\u3001\u672A\u53D8 ${merged.unchanged}\u3002`);
  } catch (error) {
    showQiniuPresetStatus(error instanceof Error ? error.message : "\u4E03\u725B\u4E91\u64CD\u4F5C\u5931\u8D25\u3002", true);
  } finally {
    setQiniuPresetBusy(false);
  }
}
function downloadMarkdown(filenameBase, markdown) {
  const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${filenameBase.replace(/[\\/:*?"<>|]/g, "_").slice(0, 48) || "export"}.md`;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function sessionMarkdown(session) {
  const lines = [
    `# ${session.title}`,
    "",
    `- \u7C7B\u578B\uFF1A${modeLabel(session.mode)}${session.mode === "roundtable" && session.roundtableStyle === "debate" ? "\uFF08\u6B63\u53CD\u8FA9\u8BBA\u8D5B\uFF09" : ""}`,
    `- \u521B\u5EFA\u65F6\u95F4\uFF1A${new Date(session.createdAt).toLocaleString()}`,
    `- \u66F4\u65B0\u65F6\u95F4\uFF1A${new Date(session.updatedAt).toLocaleString()}`
  ];
  if (session.mode === "expert") {
    const assignments = Object.entries(session.expertAssignments ?? {});
    const labels = assignments.filter(([, expert]) => expert?.name).map(([provider, expert]) => `${providerLabel(provider)}\uFF1A${expert.name}`);
    if (labels.length) lines.push(`- \u4E13\u5BB6\u914D\u7F6E\uFF1A${labels.join("\uFF1B")}`);
  }
  lines.push("", "## \u5BF9\u8BDD", "");
  for (const message of session.messages) {
    if (message.role === "system") continue;
    const tag2 = message.kind === "summary" ? "\uFF08\u6C47\u603B\u7ED3\u8BBA\uFF09" : message.kind === "blind_review" ? "\uFF08\u533F\u540D\u76F2\u8BC4\uFF09" : "";
    const author = message.role === "user" ? "\u7528\u6237" : `${providerDisplayLabel(session, message.provider)}${tag2}`;
    lines.push(`### ${author}`, "");
    if (message.kind === "blind_review" && message.blindMapping) {
      const mappingStr = Object.entries(message.blindMapping).sort((a, b) => a[0].localeCompare(b[0])).map(([k, v]) => `\u5019\u9009 ${k} = ${providerLabel(v)}`).join(" \xB7 ");
      lines.push(`> \u76F2\u8BC4\u6620\u5C04\uFF1A${mappingStr}`, "");
    }
    lines.push(message.text || (message.status === "interrupted" ? "*\u5DF2\u4E2D\u65AD*" : ""), "");
    if (message.attachments?.length) {
      lines.push(message.attachments.map((item) => `- ${item.kind === "image" ? "\u56FE\u7247" : "\u9644\u4EF6"}\uFF1A${item.name}`).join("\n"), "");
    }
    if (message.error) lines.push(`> \u9519\u8BEF\uFF1A${message.error}`, "");
  }
  return lines.join("\n").trimEnd() + "\n";
}
function werewolfGameMarkdown(game) {
  const human = werewolfHumanPlayer(game);
  const lines = [
    `# ${game.title}`,
    "",
    "- \u7C7B\u578B\uFF1A\u72FC\u4EBA\u6740",
    `- \u89C4\u5219\uFF1A${game.rulesetSnapshot.name}`,
    `- \u72B6\u6001\uFF1A${werewolfStatusLabel(game)}`,
    `- \u521B\u5EFA\u65F6\u95F4\uFF1A${new Date(game.createdAt).toLocaleString()}`
  ];
  if (human) lines.push(`- \u4F60\u7684\u5EA7\u4F4D\uFF1A${human.seat}\u53F7`, `- \u4F60\u7684\u8EAB\u4EFD\uFF1A${ROLE_LABELS[human.role]}`);
  if (game.status === "ended") {
    lines.push(`- \u83B7\u80DC\u9635\u8425\uFF1A${game.winner === "wolf" ? "\u72FC\u4EBA\u9635\u8425" : "\u597D\u4EBA\u9635\u8425"}`);
    lines.push(`- \u6700\u7EC8\u8EAB\u4EFD\uFF1A${[...game.players].sort((a, b) => a.seat - b.seat).map((player) => `${player.seat}\u53F7 ${ROLE_LABELS[player.role]}`).join("\uFF1B")}`);
  }
  lines.push("", "## \u6E38\u620F\u8BB0\u5F55", "");
  for (const event of humanVisibleEvents(game, false)) {
    if (!event.content || event.visibility.type === "system") continue;
    const author = event.authorSeat ? `${event.authorSeat}\u53F7${playerBySeatUi(game, event.authorSeat)?.controller === "human" ? " \xB7 \u4F60" : ""}` : event.visibility.type === "wolf" ? "\u72FC\u4EBA\u9891\u9053" : event.visibility.type === "private" ? "\u79C1\u5BC6\u4FE1\u606F" : "\u4E3B\u6301\u4EBA";
    lines.push(`### ${author}`, "", event.content, "");
  }
  return lines.join("\n").trimEnd() + "\n";
}
function clocktowerGameMarkdown(game) {
  const human = clocktowerHumanPlayer(game);
  const lines = [
    `# ${game.title}`,
    "",
    "- \u7C7B\u578B\uFF1A\u8FF7\u96FE\u8BAE\u4F1A",
    `- \u4EBA\u6570\uFF1A${game.rulesetSnapshot.playerCount}`,
    `- \u72B6\u6001\uFF1A${clocktowerStatusLabel(game)}`
  ];
  if (human) {
    lines.push(`- \u4F60\u7684\u5EA7\u4F4D\uFF1A${human.seat}\u53F7`, `- \u4F60\u8BA4\u77E5\u7684\u89D2\u8272\uFF1A${clocktowerRoleById[human.perceivedCharacter].name}`);
  }
  if (game.status === "ended") {
    lines.push(`- \u83B7\u80DC\u9635\u8425\uFF1A${game.winner === "good" ? "\u5584\u826F" : "\u90AA\u6076"}\uFF08${game.winnerReason ?? ""}\uFF09`);
    lines.push(`- \u6700\u7EC8\u89D2\u8272\uFF1A${[...game.players].sort((a, b) => a.seat - b.seat).map((player) => `${player.seat}\u53F7 ${clocktowerRoleById[player.trueCharacter].name}`).join("\uFF1B")}`);
  }
  lines.push("", "## \u6E38\u620F\u8BB0\u5F55", "");
  for (const event of clocktowerViewerEvents(game, false)) {
    if (!event.content || event.type === "phase") continue;
    if (game.status !== "ended" && event.visibility.type === "storyteller") continue;
    const author = event.authorSeat ? `${event.authorSeat}\u53F7` : event.visibility.type === "private" ? "\u79C1\u5BC6\u4FE1\u606F" : "\u8BF4\u4E66\u4EBA";
    lines.push(`### ${author}`, "", event.content, "");
  }
  return lines.join("\n").trimEnd() + "\n";
}
async function deleteWerewolfGame(game) {
  if (game.status === "running" || game.status === "waiting_human" || game.pendingTurn || game.pendingParallelTurns?.length) {
    showComposerError("\u8BF7\u5148\u4E2D\u65AD\u6B63\u5728\u8FD0\u884C\u7684\u72FC\u4EBA\u6740\u5BF9\u5C40");
    return;
  }
  if (!window.confirm(`\u5220\u9664\u72FC\u4EBA\u6740\u5BF9\u5C40\u201C${game.title}\u201D\uFF1F`)) return;
  try {
    await runtimeMessage({ type: "DELETE_WEREWOLF_GAME", gameId: game.id });
    await refreshStateFromStorage();
    renderHistory();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}
async function deleteClocktowerGame(game) {
  if (game.status === "running" || game.status === "waiting_human" || game.pendingTurn) {
    showComposerError("\u8BF7\u5148\u4E2D\u65AD\u6B63\u5728\u8FD0\u884C\u7684\u8FF7\u96FE\u8BAE\u4F1A\u5BF9\u5C40");
    return;
  }
  if (!window.confirm(`\u5220\u9664\u8FF7\u96FE\u8BAE\u4F1A\u5BF9\u5C40\u201C${game.title}\u201D\uFF1F`)) return;
  try {
    await runtimeMessage({ type: "DELETE_CLOCKTOWER_GAME", gameId: game.id });
    await refreshStateFromStorage();
    renderHistory();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}
async function deleteUndercoverGame(game) {
  if (game.status === "running" || game.status === "waiting_human" || game.pendingTurn) {
    showComposerError("\u8BF7\u5148\u4E2D\u65AD\u6B63\u5728\u8FD0\u884C\u7684\u8C01\u662F\u5367\u5E95\u5BF9\u5C40");
    return;
  }
  if (!window.confirm(`\u5220\u9664\u8C01\u662F\u5367\u5E95\u5BF9\u5C40\u201C${game.title}\u201D\uFF1F`)) return;
  try {
    await runtimeMessage({ type: "DELETE_UNDERCOVER_GAME", gameId: game.id });
    await refreshStateFromStorage();
    renderHistory();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}
async function deleteSoupGame(game) {
  if (game.status === "running" || game.status === "waiting_human" || game.pendingTurn) {
    showComposerError("\u8BF7\u5148\u4E2D\u65AD\u6B63\u5728\u8FD0\u884C\u7684\u6D77\u9F9F\u6C64\u5BF9\u5C40");
    return;
  }
  if (!window.confirm(`\u5220\u9664\u6D77\u9F9F\u6C64\u5BF9\u5C40\u201C${game.title}\u201D\uFF1F`)) return;
  try {
    await runtimeMessage({ type: "DELETE_SOUP_GAME", gameId: game.id });
    await refreshStateFromStorage();
    renderHistory();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}
async function deleteSession(session) {
  if (session.execution?.status === "running" || Object.keys(session.pendingOperations ?? {}).length > 0) {
    showComposerError("\u8BF7\u5148\u4E2D\u65AD\u6B63\u5728\u8FD0\u884C\u7684\u4F1A\u8BDD\u518D\u5220\u9664");
    return;
  }
  if (!window.confirm(`\u5220\u9664\u4F1A\u8BDD\u201C${session.title}\u201D\uFF1F\u6B64\u64CD\u4F5C\u53EA\u5220\u9664\u6269\u5C55\u672C\u5730\u8BB0\u5F55\u3002`)) return;
  try {
    state.conversations = state.conversations.filter((item) => item.id !== session.id);
    if (state.activeConversationIds[session.mode] === session.id) createSession(session.mode);
    await saveState2(state);
    renderHistory();
    renderMode();
  } catch (error) {
    showComposerError(error instanceof Error ? error.message : String(error));
  }
}
function appendHistoryGameSection(body, headingText, items, activeId, statusText, onSelect, onExport, onDelete) {
  const section = document.createElement("section");
  section.className = "history-section";
  const heading2 = document.createElement("h3");
  heading2.textContent = headingText;
  section.append(heading2);
  const sorted = [...items].sort((a, b) => b.updatedAt - a.updatedAt);
  if (!sorted.length) {
    const empty = document.createElement("p");
    empty.className = "history-empty";
    empty.textContent = "\u6682\u65E0\u5BF9\u5C40";
    section.append(empty);
  }
  for (const item of sorted) {
    const card = document.createElement("div");
    card.className = `history-card ${activeId === item.id ? "active" : ""}`;
    const title = document.createElement("button");
    title.type = "button";
    title.className = "history-title";
    title.textContent = `${item.title} \xB7 ${statusText(item)}`;
    title.addEventListener("click", () => {
      forceNextScrollBottom = true;
      void onSelect(item).catch((err) => showComposerError(err.message));
    });
    const expBtn = actionIconButton(ICON_EXPORT, "\u5BFC\u51FA\u4E3A Markdown");
    expBtn.addEventListener("click", () => onExport(item));
    const delBtn = actionIconButton(ICON_DELETE, "\u5220\u9664\u5BF9\u5C40");
    delBtn.addEventListener("click", () => void onDelete(item));
    card.append(title, expBtn, delBtn);
    section.append(card);
  }
  body.append(section);
}
function renderHistory() {
  const body = el("historyBody");
  body.replaceChildren();
  const modes = ["qa", "roundtable", "expert"];
  for (const mode of modes) {
    const section = document.createElement("section");
    section.className = "history-section";
    const heading2 = document.createElement("h3");
    heading2.textContent = modeLabel(mode);
    section.append(heading2);
    const sessions = [...state.conversations].filter((session) => session.mode === mode && session.messages.length).sort((a, b) => b.updatedAt - a.updatedAt);
    if (!sessions.length) {
      const empty = document.createElement("p");
      empty.className = "history-empty";
      empty.textContent = "\u6682\u65E0\u4F1A\u8BDD";
      section.append(empty);
    }
    for (const session of sessions) {
      const card = document.createElement("div");
      card.className = `history-card ${state.activeConversationIds[mode] === session.id ? "active" : ""}`;
      const title = document.createElement("button");
      title.type = "button";
      title.className = "history-title";
      title.textContent = session.title;
      title.addEventListener("click", async () => {
        state.activeMode = mode;
        state.activeConversationIds[mode] = session.id;
        forceNextScrollBottom = true;
        el("historyOverlay").classList.add("hidden");
        clearComposer();
        renderMode();
        await saveState2(state);
      });
      const exportButton = actionIconButton(ICON_EXPORT, "\u5BFC\u51FA\u4E3A Markdown");
      exportButton.addEventListener("click", () => downloadMarkdown(session.title, sessionMarkdown(session)));
      const deleteButton = actionIconButton(ICON_DELETE, "\u5220\u9664\u4F1A\u8BDD");
      deleteButton.addEventListener("click", () => void deleteSession(session));
      card.append(title, exportButton, deleteButton);
      section.append(card);
    }
    body.append(section);
  }
  appendHistoryGameSection(
    body,
    "\u72FC\u4EBA\u6740",
    state.werewolfGames,
    state.activeWerewolfGameId,
    werewolfStatusLabel,
    async (game) => {
      await runtimeMessage({ type: "SET_ACTIVE_WEREWOLF_GAME", gameId: game.id });
      state.activeMode = "werewolf";
      state.lastGameMode = "werewolf";
      state.activeWerewolfGameId = game.id;
      closeOverlay("historyOverlay");
      clearComposer();
      renderMode();
      await saveState2(state);
    },
    (game) => downloadMarkdown(game.title, werewolfGameMarkdown(game)),
    deleteWerewolfGame
  );
  appendHistoryGameSection(
    body,
    "\u8FF7\u96FE\u8BAE\u4F1A",
    state.clocktowerGames,
    state.activeClocktowerGameId,
    clocktowerStatusLabel,
    async (game) => {
      await runtimeMessage({ type: "SET_ACTIVE_CLOCKTOWER_GAME", gameId: game.id });
      state.activeMode = "clocktower";
      state.lastGameMode = "clocktower";
      state.activeClocktowerGameId = game.id;
      clocktowerSelectedTargets = [];
      closeOverlay("historyOverlay");
      clearComposer();
      renderMode();
      await saveState2(state);
    },
    (game) => downloadMarkdown(game.title, clocktowerGameMarkdown(game)),
    deleteClocktowerGame
  );
  appendHistoryGameSection(
    body,
    "\u8C01\u662F\u5367\u5E95",
    state.undercoverGames,
    state.activeUndercoverGameId,
    undercoverStatusLabel,
    async (game) => {
      await runtimeMessage({ type: "SET_ACTIVE_UNDERCOVER_GAME", gameId: game.id });
      state.activeMode = "undercover";
      state.lastGameMode = "undercover";
      state.activeUndercoverGameId = game.id;
      closeOverlay("historyOverlay");
      clearComposer();
      renderMode();
      await saveState2(state);
    },
    (game) => downloadMarkdown(game.title, undercoverGameToMarkdown(game, providerLabel)),
    deleteUndercoverGame
  );
  appendHistoryGameSection(
    body,
    "AI \u6D77\u9F9F\u6C64",
    state.soupGames,
    state.activeSoupGameId,
    soupStatusLabel,
    async (game) => {
      await runtimeMessage({ type: "SET_ACTIVE_SOUP_GAME", gameId: game.id });
      state.activeMode = "soup";
      state.lastGameMode = "soup";
      state.activeSoupGameId = game.id;
      closeOverlay("historyOverlay");
      clearComposer();
      renderMode();
      await saveState2(state);
    },
    (game) => downloadMarkdown(game.title, soupGameToMarkdown(game, providerLabel)),
    deleteSoupGame
  );
}
async function newConversation() {
  const mode = state.activeMode;
  if (mode === "leaderboard") {
    state.activeMode = "werewolf";
    state.lastGameMode = "werewolf";
    renderMode();
    await saveState2(state);
    return;
  }
  if (mode === "werewolf") {
    const game = activeWerewolfGame();
    if (game?.status === "running" || game?.status === "waiting_human") return showComposerError("\u8BF7\u5148\u4E2D\u65AD\u5F53\u524D\u72FC\u4EBA\u6740\u5BF9\u5C40\u518D\u65B0\u5F00\u4E00\u5C40");
    await runtimeMessage({ type: "SET_ACTIVE_WEREWOLF_GAME" }).catch((e) => showComposerError(e.message));
    state.activeWerewolfGameId = void 0;
    clearComposer();
    renderMode();
    return;
  }
  if (mode === "clocktower") {
    const game = activeClocktowerGame();
    if (game?.status === "running" || game?.status === "waiting_human") return showComposerError("\u8BF7\u5148\u4E2D\u65AD\u5F53\u524D\u8FF7\u96FE\u8BAE\u4F1A\u5BF9\u5C40\u518D\u65B0\u5F00\u4E00\u5C40");
    await runtimeMessage({ type: "SET_ACTIVE_CLOCKTOWER_GAME" }).catch((e) => showComposerError(e.message));
    state.activeClocktowerGameId = void 0;
    clocktowerSelectedTargets = [];
    clearComposer();
    renderMode();
    return;
  }
  if (mode === "undercover") {
    const game = activeUndercoverGame();
    if (game?.status === "running" || game?.status === "waiting_human") return showComposerError("\u8BF7\u5148\u4E2D\u65AD\u5F53\u524D\u8C01\u662F\u5367\u5E95\u5BF9\u5C40\u518D\u65B0\u5F00\u4E00\u5C40");
    await runtimeMessage({ type: "SET_ACTIVE_UNDERCOVER_GAME" }).catch((e) => showComposerError(e.message));
    state.activeUndercoverGameId = void 0;
    clearComposer();
    renderMode();
    return;
  }
  if (mode === "soup") {
    const game = activeSoupGame();
    if (game?.status === "running" || game?.status === "waiting_human") return showComposerError("\u8BF7\u5148\u4E2D\u65AD\u5F53\u524D\u6D77\u9F9F\u6C64\u5BF9\u5C40\u518D\u65B0\u5F00\u4E00\u5C40");
    await runtimeMessage({ type: "SET_ACTIVE_SOUP_GAME" }).catch((e) => showComposerError(e.message));
    state.activeSoupGameId = void 0;
    clearComposer();
    renderMode();
    return;
  }
  const current = activeSession();
  if (current.execution?.status === "running" || Object.keys(current.pendingOperations ?? {}).length > 0) {
    return showComposerError("\u8BF7\u5148\u4E2D\u65AD\u5F53\u524D\u6B63\u5728\u8FD0\u884C\u7684\u5BF9\u8BDD\u518D\u65B0\u5EFA\u4F1A\u8BDD");
  }
  createSession(mode);
  forceNextScrollBottom = true;
  clearComposer();
  renderMode();
  await saveState2(state);
}
function openOverlay(idValue) {
  el(idValue).classList.remove("hidden");
}
function closeOverlay(idValue) {
  el(idValue).classList.add("hidden");
}
function isEditingInsideOverlay(overlay) {
  const active = document.activeElement;
  if (!active || !overlay.contains(active)) return false;
  return active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement || active instanceof HTMLSelectElement;
}
function applyIncomingState(loaded) {
  state = loaded;
  uiBaseline = structuredClone(state);
  ensureActiveSession("qa");
  ensureActiveSession("roundtable");
  ensureActiveSession("expert");
  renderMode();
  const settingsOverlay = el("settingsOverlay");
  if (!settingsOverlay.classList.contains("hidden")) {
    const nextKey = computeSettingsFingerprint(state);
    if (nextKey !== lastRenderedSettingsKey && !isEditingInsideOverlay(settingsOverlay)) {
      renderSettings();
    } else {
      updateSettingsSummaryBadges();
    }
  }
  const expertOverlay = el("expertOverlay");
  if (!expertOverlay.classList.contains("hidden") && !isEditingInsideOverlay(expertOverlay)) renderExpertPresets();
  if (!el("historyOverlay").classList.contains("hidden")) renderHistory();
}
async function refreshStateFromStorage() {
  applyIncomingState(await loadState());
}
function wireOverlay(overlayId, closeButtonId) {
  const overlay = el(overlayId);
  el(closeButtonId).addEventListener("click", () => closeOverlay(overlayId));
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) closeOverlay(overlayId);
  });
}
function wireEvents() {
  document.querySelectorAll(".mode-tab").forEach((tab) => tab.addEventListener("click", async () => {
    const raw = tab.dataset.mode;
    if (raw === "games") {
      state.activeMode = state.lastGameMode ?? "werewolf";
    } else {
      state.activeMode = raw;
      if (isConversationMode(state.activeMode)) ensureActiveSession(state.activeMode);
    }
    forceNextScrollBottom = true;
    clearComposer();
    renderMode();
    await saveState2(state);
  }));
  document.querySelectorAll(".game-subtab[data-game-mode]").forEach((btn) => btn.addEventListener("click", async () => {
    const gameMode = btn.dataset.gameMode;
    state.activeMode = gameMode;
    state.lastGameMode = gameMode;
    forceNextScrollBottom = true;
    clearComposer();
    renderMode();
    await saveState2(state);
  }));
  el("newConversationButton").addEventListener("click", () => void newConversation());
  el("fullscreenButton").addEventListener("click", () => void runtimeMessage({ type: "OPEN_FULLSCREEN" }));
  el("settingsButton").addEventListener("click", () => {
    renderSettings();
    openOverlay("settingsOverlay");
    void refreshProviderAvailability(PROVIDERS.map((provider) => provider.id));
  });
  el("refreshProviderStatusButton").addEventListener("click", () => {
    const btn = el("refreshProviderStatusButton");
    btn.disabled = true;
    btn.textContent = "\u68C0\u6D4B\u4E2D\u2026";
    void refreshProviderAvailability(PROVIDERS.map((provider) => provider.id)).finally(() => {
      btn.disabled = false;
      btn.textContent = "\u5237\u65B0\u72B6\u6001";
    });
  });
  el("expertPresetButton").addEventListener("click", () => {
    renderExpertPresets();
    openOverlay("expertOverlay");
    void loadQiniuPresetFields().catch(() => showQiniuPresetStatus("\u8BFB\u53D6\u672C\u5730\u4E03\u725B\u4E91\u914D\u7F6E\u5931\u8D25\u3002", true));
  });
  el("historyButton").addEventListener("click", () => {
    renderHistory();
    openOverlay("historyOverlay");
  });
  el("clocktowerScriptButton").addEventListener("click", () => {
    renderClocktowerScript();
    openOverlay("clocktowerScriptOverlay");
  });
  wireOverlay("settingsOverlay", "closeSettingsButton");
  wireOverlay("expertOverlay", "closeExpertButton");
  wireOverlay("historyOverlay", "closeHistoryButton");
  wireOverlay("clocktowerScriptOverlay", "closeClocktowerScriptButton");
  el("newExpertButton").addEventListener("click", () => openExpertEditor());
  el("addBuiltinExpertsButton").addEventListener("click", () => {
    const present = new Set(state.expertPresets.map((preset) => preset.id));
    const added = BUILTIN_EXPERT_PRESETS.filter((preset) => !present.has(preset.id));
    state.expertPresets.push(...structuredClone(added));
    void saveState2(state).then(() => {
      renderExpertPresets();
      if (state.activeMode === "expert") renderMessages();
      showComposerError(added.length ? `\u5DF2\u6DFB\u52A0 ${added.length} \u4E2A\u4E13\u5BB6\u6A21\u677F` : "\u7CBE\u9009\u6A21\u677F\u5DF2\u5168\u90E8\u5B58\u5728");
    }).catch((error) => showComposerError(error.message));
  });
  el("saveExpertButton").addEventListener("click", () => void saveExpertPreset());
  el("cancelExpertButton").addEventListener("click", closeExpertEditor);
  const expertImportInput = el("expertImportInput");
  el("importExpertsButton").addEventListener("click", () => {
    expertImportInput.value = "";
    expertImportInput.click();
  });
  el("exportExpertsButton").addEventListener("click", exportExpertPresets);
  el("cloudUploadExpertsButton").addEventListener("click", () => void runQiniuPresetAction("upload"));
  el("cloudDownloadExpertsButton").addEventListener("click", () => void runQiniuPresetAction("merge"));
  el("qiniuSaveConfig").addEventListener("click", () => void saveQiniuPresetConfig());
  el("qiniuUpload").addEventListener("click", () => void runQiniuPresetAction("upload"));
  el("qiniuDownloadMerge").addEventListener("click", () => void runQiniuPresetAction("merge"));
  el("qiniuDownloadReplace").addEventListener("click", () => void runQiniuPresetAction("replace"));
  for (const fieldId of ["qiniuEndpoint", "qiniuAccessKey", "qiniuSecretKey"]) {
    el(fieldId).addEventListener("input", updateQiniuPresetConfigState);
  }
  expertImportInput.addEventListener("change", () => {
    const file = expertImportInput.files?.[0];
    expertImportInput.value = "";
    if (file) void importExpertPresets(file);
  });
  el("attachButton").addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => {
    if (fileInput.files) void addFiles(fileInput.files);
  });
  messageInput.addEventListener("paste", (event) => {
    const files = [...event.clipboardData?.files ?? []];
    if (files.length) void addFiles(files);
  });
  messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      if (state.activeMode === "qa") {
        event.preventDefault();
        if (!Object.keys(activeSession().pendingOperations ?? {}).length) void handleQaSend();
        return;
      }
      if (state.activeMode === "werewolf" && humanTextTurn(activeWerewolfGame()?.pendingHumanAction)) {
        event.preventDefault();
        void handleWerewolfHumanTextSend();
        return;
      }
      if (state.activeMode === "clocktower" && clocktowerHumanTextTurn(activeClocktowerGame()?.pendingHumanAction)) {
        event.preventDefault();
        void handleClocktowerHumanTextSend();
        return;
      }
      if (state.activeMode === "undercover" && activeUndercoverGame()?.pendingHumanAction && !activeUndercoverGame().pendingHumanAction.expectedActions.length) {
        event.preventDefault();
        void handleUndercoverHumanTextSend();
        return;
      }
      if (state.activeMode === "soup" && activeSoupGame()?.pendingHumanAction) {
        event.preventDefault();
        void handleSoupHumanSend(activeSoupGame()?.pendingHumanAction?.kind === "final_solve");
      }
    }
  });
  qaSendButton.addEventListener("click", () => void handleQaSend());
  roundActionButton.addEventListener("click", () => void handleSequentialAction());
  el("summaryActionButton").addEventListener("click", () => {
    if (!isConversationMode(state.activeMode)) return;
    const sessionId = activeSession().id;
    const provider = el("summaryProviderSelect").value;
    if (!providerById[provider]) return showComposerError("\u8BF7\u9009\u62E9\u8BC4\u5BA1\u6A21\u578B");
    forceNextScrollBottom = true;
    void runtimeMessage({ type: "SUMMARIZE_SESSION", sessionId, provider }).then(() => showComposerError("\u5DF2\u63D0\u4EA4\u6C47\u603B\u7ED3\u8BBA\u8BF7\u6C42")).catch((error) => showComposerError(error.message));
  });
  el("blindReviewActionButton").addEventListener("click", () => {
    if (!isConversationMode(state.activeMode)) return;
    const sessionId = activeSession().id;
    const provider = el("summaryProviderSelect").value;
    if (!providerById[provider]) return showComposerError("\u8BF7\u9009\u62E9\u76F2\u8BC4\u88C1\u5224\u6A21\u578B");
    forceNextScrollBottom = true;
    void runtimeMessage({ type: "BLIND_REVIEW_SESSION", sessionId, provider }).then(() => showComposerError("\u5DF2\u63D0\u4EA4\u533F\u540D\u76F2\u8BC4\u8BF7\u6C42\uFF08\u5019\u9009\u987A\u5E8F\u5DF2\u968F\u673A\u6253\u4E71\uFF09")).catch((error) => showComposerError(error.message));
  });
  el("werewolfActionButton").addEventListener("click", () => void handleWerewolfAction());
  el("werewolfHumanSendButton").addEventListener("click", () => void handleWerewolfHumanTextSend());
  el("clocktowerActionButton").addEventListener("click", () => void handleClocktowerAction());
  el("clocktowerHumanSendButton").addEventListener("click", () => void handleClocktowerHumanTextSend());
  el("undercoverActionButton").addEventListener("click", () => void handleUndercoverAction());
  el("undercoverHumanSendButton").addEventListener("click", () => void handleUndercoverHumanTextSend());
  el("soupActionButton").addEventListener("click", () => void handleSoupAction());
  el("soupAskButton").addEventListener("click", () => void handleSoupHumanSend(false));
  el("soupSolveButton").addEventListener("click", () => void handleSoupHumanSend(true));
  roundRange.addEventListener("input", () => {
    roundNumber.value = roundRange.value;
  });
  roundRange.addEventListener("change", () => {
    const session = activeSession();
    if (!isSequentialMode(session.mode)) return;
    session.rounds = Number(roundRange.value);
    if (session.execution) session.execution.targetRounds = session.rounds;
    touchSession(session);
    void saveState2(state);
  });
  roundNumber.addEventListener("change", () => {
    const session = activeSession();
    if (!isSequentialMode(session.mode)) return;
    const value = Math.max(1, Math.min(99, Math.trunc(Number(roundNumber.value) || 1)));
    session.rounds = value;
    if (session.execution) session.execution.targetRounds = value;
    roundNumber.value = String(value);
    roundRange.value = String(Math.min(8, value));
    touchSession(session);
    void saveState2(state);
  });
  el("checkpointModeSelect").addEventListener("change", (event) => {
    const session = activeSession();
    if (!isSequentialMode(session.mode)) return;
    session.checkpointMode = event.target.value;
    touchSession(session);
    void saveState2(state);
  });
  el("roundtableStyleSelect").addEventListener("change", (event) => {
    const session = activeSession();
    if (session.mode !== "roundtable") return;
    session.roundtableStyle = event.target.value;
    touchSession(session);
    renderMode();
    void saveState2(state);
  });
  chrome.runtime.onMessage.addListener((message) => {
    if (message?.source !== "background" || message.type !== "STREAM_DELTA") return;
    const owner = state.conversations.find((session) => session.pendingOperations?.[message.operationId]);
    const operation = owner?.pendingOperations?.[message.operationId];
    if (!owner || !operation || operation.provider !== message.provider) return;
    const text2 = typeof message.text === "string" ? message.text : "";
    liveStreamText.set(operation.messageId, text2);
    if (isActiveConversation(owner)) updateStreamingBubbleInPlace(operation.messageId, text2);
  });
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes[STORAGE_KEY]) return;
    const nextVal = changes[STORAGE_KEY].newValue;
    if (nextVal) applyIncomingState(normalizeLoadedState(nextVal));
    else void refreshStateFromStorage();
  });
}
async function init() {
  document.body.classList.toggle("standalone", new URLSearchParams(location.search).get("standalone") === "1");
  state = await loadState();
  uiBaseline = structuredClone(state);
  ensureActiveSession("qa");
  ensureActiveSession("roundtable");
  ensureActiveSession("expert");
  wireEvents();
  renderMode();
  renderSettings();
  renderExpertPresets();
  renderAttachmentTray();
  await saveState2(state);
}
void init();
/*! Bundled license information:

dompurify/dist/purify.es.mjs:
  (*! @license DOMPurify 3.4.16 | (c) Cure53 and other contributors | Released under the Apache license 2.0 and Mozilla Public License 2.0 | github.com/cure53/DOMPurify/blob/3.4.16/LICENSE *)
  (*! regenerator-runtime -- Copyright (c) 2014-present, Facebook, Inc. -- license (MIT): https://github.com/babel/babel/blob/main/packages/babel-helpers/LICENSE *)
*/
