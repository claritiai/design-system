// A product's SVG drawing made safe to put in the page: what it may hold is named here and everything else is left out,
// so what is not known about is not let through. It may come from a file a person can write, and it goes into a signed-in
// page. The markup is written out here from the parsed tree, never passed on: a comment, a processing instruction or a
// name in other letters reads differently as XML and as the HTML it is inserted as.

/** What is read of a parsed node (a DOM Node is one). */
export type SvgNode = {
  nodeType: number; nodeName: string; nodeValue: string | null; namespaceURI?: string | null;
  childNodes: ArrayLike<SvgNode>; attributes?: ArrayLike<{ name: string; value: string }>;
};

const SVG = 'http://www.w3.org/2000/svg';
/** Shapes, words and what paints them: nothing that holds HTML (foreignObject, desc, title), links, loads, moves or runs. */
const ELEMENTS = new Set(['g', 'defs', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'text', 'tspan',
  'pattern', 'clipPath', 'linearGradient', 'radialGradient', 'stop', 'marker']);
/** Where things are and how they are painted: no style or class, which could lay the drawing over the page around it. */
const ATTRIBUTES = new Set(['id', 'data-part', 'd', 'points', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'dx', 'dy',
  'fx', 'fy', 'width', 'height', 'offset', 'viewBox', 'preserveAspectRatio', 'transform', 'gradientTransform', 'patternTransform',
  'gradientUnits', 'patternUnits', 'patternContentUnits', 'clipPathUnits', 'spreadMethod', 'markerUnits', 'markerWidth',
  'markerHeight', 'refX', 'refY', 'orient', 'fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity',
  'stroke-dasharray', 'stroke-dashoffset', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'vector-effect', 'opacity',
  'stop-color', 'stop-opacity', 'clip-path', 'clip-rule', 'marker-start', 'marker-mid', 'marker-end', 'font-family', 'font-size',
  'font-weight', 'font-style', 'text-anchor', 'dominant-baseline', 'letter-spacing', 'textLength', 'lengthAdjust', 'xml:space']);
const TRANSFORMS = new Set(['transform', 'gradientTransform', 'patternTransform']);
const LOCAL_URL = /^\s*url\(\s*(['"]?)#[\w.:-]+\1\s*\)\s*$/i;
const COLOUR = /^\s*(?:rgb|hsl)a?\([\d\s.,%/]+\)\s*$/i;

/** A value that reaches nothing outside the drawing. Paint attributes are read as CSS, so a backslash (an escape: `u\72l(`
 *  is `url(`) is refused, and a function is one of the drawing's own ids, a colour or, on a transform, its numbers. */
function ownValue(name: string, value: string): boolean {
  if (value.includes('\\')) return false;
  if (!value.includes('(')) return true;
  return TRANSFORMS.has(name) ? /^[\w\s.,()+-]*$/.test(value) : LOCAL_URL.test(value) || COLOUR.test(value);
}

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function write(node: SvgNode, root: boolean): string {
  if (node.nodeType === 3 || node.nodeType === 4) return escape(node.nodeValue ?? '');
  if (node.nodeType !== 1 || node.namespaceURI !== SVG || !(root ? node.nodeName === 'svg' : ELEMENTS.has(node.nodeName))) return '';
  const kept = Array.from(node.attributes ?? []).filter(a => ATTRIBUTES.has(a.name) && ownValue(a.name, a.value)
    && !(root && (a.name === 'width' || a.name === 'height')));      // the page gives the drawing its size
  return `<${node.nodeName}${root ? ` xmlns="${SVG}"` : ''}${kept.map(a => ` ${a.name}="${escape(a.value)}"`).join('')}>`
    + `${Array.from(node.childNodes).map(n => write(n, false)).join('')}</${node.nodeName}>`;
}

/** The parsed drawing's markup with only what is named above, or '' where it is no SVG. */
export const quietSvgTree = (root: SvgNode | null): string => (root ? write(root, true) : '');

/** The product's SVG as markup that runs nothing, loads nothing and stays in its box; '' where it is no SVG, and where
 *  nothing parses it (on a server). */
export function quietSvg(markup: string): string {
  if (typeof DOMParser === 'undefined' || !markup) return '';
  const doc = new DOMParser().parseFromString(markup, 'image/svg+xml');
  return doc.getElementsByTagName('parsererror').length ? '' : quietSvgTree(doc.documentElement);
}
