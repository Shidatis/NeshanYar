import { describe, expect, it, vi } from "vitest";
import { shouldSelectAllCanvasItems } from "./selectAllShortcut";
import { selectAllCanvasItems } from "../canvasSelection";
import type { SketchDocument } from "../../../domain/documents";
import { rectangleDefinition } from "../../../items/rectangle/definition";
const key = { key: "a", code: "KeyA", ctrlKey: true, metaKey: false, altKey: false, shiftKey: false, repeat: false, defaultPrevented: false, isComposing: false, target: null };
describe("Select all shortcut", () => {
  it("supports Ctrl+A, Cmd+A and Persian keyboard layout", () => {
    expect(shouldSelectAllCanvasItems(key, null, true, false)).toBe(true);
    expect(shouldSelectAllCanvasItems({...key,ctrlKey:false,metaKey:true}, null, true, false)).toBe(true);
    expect(shouldSelectAllCanvasItems({...key,key:"ش"}, null, true, false)).toBe(true);
  });
  it("does not intercept outside Sketch or during gestures", () => {
    expect(shouldSelectAllCanvasItems(key,null,false,false)).toBe(false);
    expect(shouldSelectAllCanvasItems(key,null,true,true)).toBe(false);
  });
  it.each(["input","textarea","[role=\"dialog\"]","[contenteditable=\"plaintext-only\"]"])("preserves native selection in %s", selector => {
    const element={closest:(query:string)=>query.split(',').some(s=>s.trim()===selector)?{}:null};
    expect(shouldSelectAllCanvasItems({...key,target:element as unknown as EventTarget},null,true,false)).toBe(false);
    expect(shouldSelectAllCanvasItems(key,element,true,false)).toBe(false);
  });
  it("rejects modified or already handled events",()=>{
    for(const patch of [{ctrlKey:false},{altKey:true},{shiftKey:true},{defaultPrevented:true},{isComposing:true},{key:'b',code:'KeyB'}])
      expect(shouldSelectAllCanvasItems({...key,...patch},null,true,false)).toBe(false);
  });
  it("includes off-page objects and excludes hidden objects and group children",()=>{
    const make=(id:string)=>rectangleDefinition.create({id,center:{x:-100,y:-100}});
    const document={items:[make('outside'),{...make('hidden'),visible:false},{...make('child'),parentId:'group'}]} as SketchDocument;
    const selectItems=vi.fn();selectAllCanvasItems(document,{selectItems,clearSelection:vi.fn()});
    expect(selectItems).toHaveBeenCalledWith(['outside'],'replace');
  });
});
