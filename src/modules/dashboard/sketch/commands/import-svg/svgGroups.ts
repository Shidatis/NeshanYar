import { IDENTITY_MATRIX, type SketchItem } from "../../domain/documents";
import { createSketchId } from "../../utils/createSketchId";

export type SourceGroup = { id: string; name: string };

// Keep compositing effects atomic. Splitting a group with opacity or a mask
// would paint overlaps differently. Never split the subpaths of a single d.
export function splitSvgGroups(roots: Element[], ancestry: SourceGroup[][]) {
  const leaves: Element[] = [];
  ancestry.length = 0;
  const visit = (node: Element, parents: SourceGroup[]) => {
    if (node.localName === "g" && !node.hasAttribute("data-sketch-text-object") &&
        !["mask", "clip-path", "filter", "opacity", "mix-blend-mode", "isolation", "display", "visibility"]
          .some(key => node.hasAttribute(key)) &&
        !/opacity\s*:|mask\s*:|clip-path\s*:|filter\s*:|mix-blend-mode|isolation|display\s*:|visibility\s*:/i.test(node.getAttribute("style") ?? "")) {
      const children = Array.from(node.children).filter(el =>
        !["defs", "metadata", "title", "desc", "style"].includes(el.localName));
      if (children.length && children.every(el =>
        /^(g|path|rect|circle|ellipse|line|polygon|polyline|text|image|use)$/.test(el.localName))) {
        const group = { id: createSketchId(), name: node.id || "گروه" };
        const chain = [...parents, group];
        for (const child of children) visit(child, chain);
        return;
      }
    }
    // The mini-SVG builder retains paint and transforms but omits inherited font attributes.
    if (node.localName === "text") {
      for (const key of ["font-family", "font-size", "font-weight", "font-style", "letter-spacing", "direction", "text-anchor", "xml:lang"]) {
        if (node.hasAttribute(key)) continue;
        for (let ancestor = node.parentElement; ancestor; ancestor = ancestor.parentElement) {
          if (ancestor.hasAttribute(key)) {
            node.setAttribute(key, ancestor.getAttribute(key)!);
            break;
          }
          if (ancestor.localName === "svg") break;
        }
      }
    }
    leaves.push(node);
    ancestry.push(parents);
  };
  for (const root of roots) visit(root, []);
  return leaves;
}

// Leaf transforms already include the SVG ancestors. Native groups are
// organizational and follow their children in the document's paint order.
export function assembleSvgItems(leaves: SketchItem[], boxes: { groups?: SourceGroup[] }[]) {
  const items: SketchItem[] = [];
  leaves.forEach((leaf, i) => {
    const chain = boxes[i].groups ?? [];
    const next = boxes[i + 1]?.groups;
    items.push({ ...leaf, parentId: chain.at(-1)?.id ?? null });
    for (let j = chain.length - 1; j >= 0; j--) {
      if (next?.[j]?.id === chain[j].id) break;
      items.push({
        ...chain[j], type: "group", visible: true, parentId: chain[j - 1]?.id ?? null,
        transform: { ...IDENTITY_MATRIX },
      });
    }
  });
  return items;
}
