import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { Matrix2D, Point, SketchDocument } from "./domain/documents";
import { SKETCH_SCHEMA_VERSION, applyDocumentChange } from "./domain/documents";
import { documentToScreen, screenToDocument } from "./application/viewport/viewport";
import { createSketchSession } from "./application/editor/SketchSession";
import { clientPointToDocument, getDocumentUnitsPerCssPixel } from "./workspace/canvas/pointerCoordinates";
import SelectionBoundsOverlay from "./workspace/canvas/overlays/SelectionBoundsOverlay";
import { getHandleDocumentSize } from "./workspace/canvas/overlays/handleScreenGeometry";
import { createShapeDrawPointerController } from "./application/interactions/draw/shapeDrawPointer";
import { createMoveSelectionPointerController } from "./application/interactions/move/moveSelectionPointer";
import { createMarqueePointerController } from "./application/interactions/marquee/marqueePointer";
import { createRotationPointerController } from "./application/interactions/rotation/rotationPointer";
import { beginCornerResizeDrag, getCornerResizeDragChange } from "./application/interactions/resize/cornerResizeDrag";
import { rectangleTool } from "./tools/rectangle";
import { rectangleDefinition } from "./items/rectangle/definition";
import { textDefinition } from "./items/text/definition";
import { resolveTextEditCommit, resolveTextCreate } from "./application/interactions/text/textEditing";
import { transformPoint } from "./domain/transform/matrix";
import SketchCanvas from "./workspace/canvas/render/SketchCanvas";

function svg(matrix: Matrix2D): SVGSVGElement {
  return { getScreenCTM: () => matrix } as unknown as SVGSVGElement;
}
function document(): SketchDocument {
  return { id: "coordinates", name: "Coordinates", schemaVersion: SKETCH_SCHEMA_VERSION,
    page: { width: 800, height: 600 }, displayUnit: "mm", customFonts: [],
    items: [
      rectangleDefinition.create({ id: "a", center: { x: -200, y: -200 }, size: { width: 100, height: 80 } }),
      rectangleDefinition.create({ id: "b", center: { x: -50, y: -200 }, size: { width: 100, height: 80 } }),
    ] };
}
describe.each([0.5, 1, 2, 4])("E-41-B-2 zoom %s", (zoom) => {
  const viewport = { zoom, offsetX: -173, offsetY: 217 };
  const matrix = { a: zoom, b: 0, c: 0, d: zoom, e: viewport.offsetX + 80, f: viewport.offsetY + 120 };
  const element = svg(matrix);
  const pointer = (point: Point) => clientPointToDocument(element, transformPoint(matrix, point))!;
  const units = getDocumentUnitsPerCssPixel(element)!;

  it.each([{ x: -150, y: -100 }, { x: 0, y: 0 }, { x: 950, y: 700 }])("round trips document %o through client and viewport coordinates", (point) => {
    for (const offset of [-300, 250]) {
      const view = { zoom, offsetX: offset, offsetY: -offset };
      const screen = documentToScreen(view, point);
      const ctm = { a: zoom, b: 0, c: 0, d: zoom, e: offset + 80, f: -offset + 120 };
      expect(clientPointToDocument(svg(ctm), { x: screen.x + 80, y: screen.y + 120 })).toEqual(point);
      expect(screenToDocument(view, screen)).toEqual(point);
    }
    expect(pointer(point)).toEqual(point);
    expect(units).toBe(1 / zoom);
  });

  it("keeps handles at eight pixels and rotation anchors on document bounds", () => {
    const bounds = { x: -150, y: 100, width: 120, height: 80 };
    expect(getHandleDocumentSize(8, zoom) * zoom).toBe(8);
    const html = renderToStaticMarkup(<SelectionBoundsOverlay bounds={bounds} screenScale={zoom} />);
    const handle = html.match(/<rect[^>]*data-resize-handle="top-left"[^>]*>/)?.[0];
    expect(handle).toContain('width="' + 8 / zoom + '"');
    expect(handle).toContain('x="' + (-150 - 4 / zoom) + '"');
    expect(html).toContain('data-selection-bounds="true"');
    const rotation = renderToStaticMarkup(<SelectionBoundsOverlay bounds={bounds} screenScale={zoom} mode="rotate" />);
    expect(rotation).toContain('translate(-150 100) rotate(0) scale(' + 1 / zoom + ')');
    expect(rotation).toContain('translate(-30 180) rotate(180) scale(' + 1 / zoom + ')');
  });

  it("keeps Draw and Move click thresholds at four CSS pixels", () => {
    const doc = document();
    const start = pointer({ x: -400, y: -400 });
    for (const travel of [3.9, 4.1]) {
      const end = pointer({ x: start.x + travel * units, y: start.y });
      const draw = createShapeDrawPointerController();
      draw.start(doc, rectangleTool, start, 1, "new", {
        dragThreshold: 4 * units, clickSize: { width: 240 * units, height: 150 * units },
      });
      const drawn = draw.finish(1, end)?.change.add?.[0]?.item;
      if (travel < 4) {
        expect(drawn?.type).toBe("rectangle");
        if (drawn?.type !== "rectangle") throw new Error("Expected rectangle");
        expect(drawn.size.width * zoom).toBe(240);
        expect(drawn.size.height * zoom).toBe(150);
      }
      const move = createMoveSelectionPointerController();
      move.start(doc, ["a", "b"], start, 1, 4 * units);
      expect(move.finish(1, end)?.didDrag).toBe(travel >= 4);
    }
  });

  it("draws, selects multiple objects and moves them in document space", () => {
    const doc = document();
    const draw = createShapeDrawPointerController();
    draw.start(doc, rectangleTool, pointer({x:-500,y:-500}),1,"new",{dragThreshold:4*units});
    const drawn = draw.finish(1,pointer({x:-400,y:-420}))?.change.add?.[0]?.item;
    expect(drawn?.transform.e).toBe(-500);
    expect(drawn?.transform.f).toBe(-500);
    if (drawn?.type !== "rectangle") throw new Error("Expected rectangle");
    expect(drawn.size).toEqual({width:100,height:80});
    const marquee = createMarqueePointerController();
    expect(marquee.start(doc,pointer({x:-400,y:-400}),1,false,false,{dragThreshold:4*units})).toBe(true);
    const ids = marquee.finish(1,pointer({x:100,y:-100}))!.ids;
    expect(ids).toEqual(["a","b"]);
    const move = createMoveSelectionPointerController();
    move.start(doc,ids,pointer({x:-200,y:-200}),1,4*units);
    const moved=applyDocumentChange(doc,move.finish(1,pointer({x:-150,y:-180}))!.change!);
    expect(moved.items[0].transform.e).toBe(doc.items[0].transform.e+50);
    expect(moved.items[1].transform.f).toBe(doc.items[1].transform.f+20);
  });

  it("resizes and rotates outside the page using converted pointers", () => {
    const doc = document();
    const resize = beginCornerResizeDrag(doc,["a","b"],"bottom-right")!;
    const bounds=resize.initialBounds;
    const change=getCornerResizeDragChange(resize,pointer({x:bounds.x+bounds.width+40,y:bounds.y+bounds.height+30}),{lockAspectRatio:false});
    expect(change?.update).toHaveLength(2);
    const center={x:bounds.x+bounds.width/2,y:bounds.y+bounds.height/2};
    const rotate=createRotationPointerController();
    expect(rotate.start(doc,["a","b"],pointer({x:center.x+100,y:center.y}),1)).toBe(true);
    const rotated=applyDocumentChange(doc,rotate.finish(1,pointer({x:center.x,y:center.y+100}))!);
    expect(rotated.items[0].transform.a).toBeCloseTo(0);
    expect(Math.abs(rotated.items[0].transform.b)).toBeCloseTo(1);
  });

  it("creates and edits outside text while preserving E-40 text decisions", () => {
    const session=createSketchSession(document());
    const start=pointer({x:-150,y:-100});
    expect(resolveTextCreate(start,pointer({x:start.x+3*units,y:start.y}),units).kind).toBe("artistic");
    expect(resolveTextCreate(start,pointer({x:start.x+100,y:start.y+80}),units).kind).toBe("paragraph");
    const text=textDefinition.create({id:"text",center:start});
    session.textEdit.begin(text,null);
    const create=resolveTextEditCommit(session.textEdit.end(),session.documentStore.getState().getDocument())!;
    session.documentStore.getState().applyChange(create.change);
    session.textEdit.begin(text,text.id);
    session.textEdit.update({...text,text:"متن ویرایش‌شده"});
    const edit=resolveTextEditCommit(session.textEdit.end(),session.documentStore.getState().getDocument())!;
    session.documentStore.getState().applyChange(edit.change);
    expect(session.documentStore.getState().getDocument().items.at(-1)?.transform).toEqual(text.transform);
  });

  it("preserves zoom, center, document geometry and history after viewport resize", () => {
    const initial=document(),session=createSketchSession(initial);
    session.updateCanvasSize({width:1200,height:900});
    session.viewportStore.zoomAt(zoom,{x:100,y:200});
    const before=session.viewportStore.getState();
    const center=screenToDocument(before,{x:600,y:450});
    session.updateCanvasSize({width:1000,height:700});
    const after=session.viewportStore.getState();
    expect(after.zoom).toBe(zoom);
    expect(screenToDocument(after,{x:500,y:350})).toEqual(center);
    const ctm={a:zoom,b:0,c:0,d:zoom,e:after.offsetX,f:after.offsetY};
    expect(clientPointToDocument(svg(ctm),{x:500,y:350})).toEqual(center);
    expect(session.documentStore.getState().getDocument()).toBe(initial);
    expect(session.documentStore.getState().history.past).toHaveLength(0);
  });
});
describe("E-41-B-2 nonuniform screen transforms", () => {
  it.each([
    {a:2,b:0,c:0,d:0.5,e:100,f:-100},
    {a:1,b:0,c:0.5,d:1,e:-20,f:30},
  ])("uses the full inverse for pointer conversion and rejects scalar distances %o",matrix=>{
    const point={x:-150,y:100};
    expect(clientPointToDocument(svg(matrix),transformPoint(matrix,point))).toEqual(point);
    expect(getDocumentUnitsPerCssPixel(svg(matrix))).toBeNull();
  });
  it("accepts uniform rotated or reflected transforms",()=>{
    expect(getDocumentUnitsPerCssPixel(svg({a:0,b:2,c:-2,d:0,e:0,f:0}))).toBe(0.5);
    expect(getDocumentUnitsPerCssPixel(svg({a:-2,b:0,c:0,d:2,e:0,f:0}))).toBe(0.5);
  });
  it("keeps SVG scaling uniform even while a resize measurement is pending",()=>{
    const html=renderToStaticMarkup(<SketchCanvas document={document()} />);
    expect(html).toContain('preserveAspectRatio="xMinYMin meet"');
    // SVG meet chooses the same scale for both axes when CSS/viewBox ratios differ.
    const pendingScale=Math.min(1000/1200,700/900);
    expect(getDocumentUnitsPerCssPixel(svg({a:pendingScale,b:0,c:0,d:pendingScale,e:0,f:0}))).toBeCloseTo(1/pendingScale);
  });
});
