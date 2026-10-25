"use client";
import { useSketchStore } from "./store/Sketch.store";
import { IconDownload, IconEllipse, IconEllipsePill, IconPolygon, IconRectangle, IconStar, IconText, IconTriangle, IconUndoLeft, IconUndoRight } from "icons";
import Button from "st/components/Button";

const SketchToolbar = () => {
    const setActiveTool = useSketchStore(
        (state) => state.setActiveTool
      );
    return (
        <div className="p-16x flex items-center justify-between gap-16x  bg-surface-defaultWhite border border-border-subtle">
            <div className="flex flex-row items-center gap-8x w-full">
                <Button color="ghost" size="lg" iconRight={<IconText width={24} height={24}   />} onPress={()=>setActiveTool("text")}>متن</Button>
                <Button color="ghost" size="lg" iconRight={<IconRectangle width={24} height={24} />} onPress={() => setActiveTool("rectangle")}>مستطیل</Button>
                <Button color="ghost" size="lg" iconRight={<IconEllipse width={24} height={24}  />} onPress={() => setActiveTool("circle")}>دایره</Button>
                <Button color="ghost" size="lg" iconLeft={<IconEllipsePill width={24} height={24}  />} onPress={() => setActiveTool("ellipse")}>بیضی</Button>
                <Button color="ghost" size="lg" iconRight={<IconTriangle width={24} height={24}  />} onPress={() => setActiveTool("triangle")}>مثلث</Button>
                <Button color="ghost" size="lg" iconRight={<IconPolygon width={24} height={24}  />} onPress={() => setActiveTool("polygon")}>5ضلعی</Button>
                <Button color="ghost" size="lg" iconRight={<IconStar width={24} height={24}  />} onPress={() => setActiveTool("star")}>ستاره</Button>
            </div>
            <div className="flex flex-row items-center gap-8x shrink-0">
                <Button color="ghost" size="lg" iconRight={<IconUndoRight width={24} height={24}  />}>بازانجام</Button>
                <Button color="ghost" size="lg" iconLeft={<IconUndoLeft width={24} height={24}  />}>بازگردانی</Button>
            </div>
            <Button size="lg" iconRight={<IconDownload width={24} height={24} className="shrink-0"  />} className="shrink-0">خروجی گرفتن</Button>
        </div>
    );
}

export default SketchToolbar;