import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import { MIN_ZOOM, MAX_ZOOM, ZOOM_FACTOR, screenToDocument } from "../../application/viewport/viewport";
import { createSketchSession } from "../../application/editor/SketchSession";
import { rectangleDefinition } from "../../items/rectangle/definition";
import type { SketchDocument } from "../../domain/documents";
import CanvasFooter from "./CanvasFooter";
type Props = { children?: ReactNode; onPress?: () => void; isDisabled?: boolean; 'aria-label'?: string };
const capture=vi.hoisted(()=>({buttons:[] as Props[]}));
vi.mock('st/components/Button',()=>({default:(props:Props)=>{capture.buttons.push(props);return <button disabled={props.isDisabled} aria-label={props['aria-label']}>{props.children}</button>}}));
function render(zoomPercent:number,onZoomChange: (value: number) => void = vi.fn()) {capture.buttons=[];const html=renderToStaticMarkup(<CanvasFooter zoomPercent={zoomPercent} onZoomChange={onZoomChange}/>);return {html,minus:capture.buttons[0],plus:capture.buttons[1]};}
describe('Footer Zoom integration',()=>{
 const document:SketchDocument={id:'footer',schemaVersion:1,name:'Footer',displayUnit:'mm',page:{width:800,height:600},customFonts:[],items:[rectangleDefinition.create({id:'outside',center:{x:-150,y:100}})]};
 it('changes zoom multiplicatively around canvas center without document/history changes',()=>{
  const session=createSketchSession(document);session.updateCanvasSize({width:1200,height:900});const anchor={x:600,y:450};session.viewportStore.zoomAt(1,anchor);const center=screenToDocument(session.viewportStore.getState(),anchor);
  for(const direction of ['plus','plus','minus'] as const){const before=session.viewportStore.getState().zoom;const ui=render(before*100,p=>session.viewportStore.zoomAt(p/100,anchor));ui[direction].onPress!();expect(session.viewportStore.getState().zoom).toBeCloseTo(direction==='plus'?before*ZOOM_FACTOR:before/ZOOM_FACTOR);const after=screenToDocument(session.viewportStore.getState(),anchor);expect(after.x).toBeCloseTo(center.x,10);expect(after.y).toBeCloseTo(center.y,10);}
  expect(session.documentStore.getState().getDocument()).toBe(document);expect(session.documentStore.getState().history.past).toEqual([]);
 });
 it('reflects programmatic zoom in button states without percentage or StepperInput',()=>{
  const low=render(MIN_ZOOM*100);expect(low.minus.isDisabled).toBe(true);expect(low.plus.isDisabled).toBe(false);const high=render(MAX_ZOOM*100);expect(high.plus.isDisabled).toBe(true);expect(high.minus.isDisabled).toBe(false);expect(high.html).not.toContain('%');expect(high.html).not.toContain('<input');
 });
 it.each([null,undefined,NaN,Infinity,-Infinity,0,-10])('rejects invalid value %s',value=>{
  const onChange=vi.fn();const ui=render(value as number,onChange);
  // Undefined intentionally uses the component default of 100%.
  if(value===undefined){expect(ui.plus.isDisabled).toBe(false);return;}
  expect(ui.plus.isDisabled).toBe(true);expect(ui.minus.isDisabled).toBe(true);ui.plus.onPress!();ui.minus.onPress!();expect(onChange).not.toHaveBeenCalled();
 });
 it.each([['minus',MIN_ZOOM*100*1.1,MIN_ZOOM*100],['plus',MAX_ZOOM*100/1.1,MAX_ZOOM*100]] as const)('clamps %s at the engine boundary',(direction,value,expected)=>{const onChange=vi.fn();render(value,onChange)[direction].onPress!();expect(onChange).toHaveBeenCalledWith(expected)});
});
