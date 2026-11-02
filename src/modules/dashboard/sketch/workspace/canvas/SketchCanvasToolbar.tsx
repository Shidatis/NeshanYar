"use client";

import { SKETCH_UNITS } from "@/constants/constants";
import { IconCursor, IconFolderOpen, IconHandShake, IconImport, IconRuler } from "icons";
import Combobox from "st/components/Form/Combobox/Combobox";
import RTabs from "st/components/Tab/RTabs";
import { useSketchStore } from "../../store/Sketch.store";
import { SketchUnit } from "../../store/Sketch.types";

const toolbarTabs = [
    {
        id:"choose",
        label:"انتخاب",
        icon:<IconCursor/>,
        render:<></>
    },
    {
        id:"hand",
        label:"دست",
        icon:<IconHandShake color=""/>,
        render:<></>
    },
    {
        id:"ruler",
        label:"خط‌کش",
        icon:<IconRuler/>,
        render:<></>
    },
    {
        id:"svg",
        label:"svg",
        icon:<IconImport/>,
        render:<></>
    },
    {
        id:"open",
        label:"بازکردن",
        icon:<IconFolderOpen/>,
        render:<></>
    }
]
const paperTabs = [
    {
        id:"landscape",
        label:"طولی",
        render:<></>
    },
    {
        id:"portrait",
        label:"عرضی",
        render:<></>
    }
]

const SketchCanvasToolbar = () => {
    const unit = useSketchStore(
        (state) => state.unit
    );
    const setUnit = useSketchStore(
        (state) => state.setUnit
    );
    return (
        <div className="flex flex-row items-center justify-center gap-16x px-16x py-16x bg-surface-default sticky top-0 z-10  w-full">
            <RTabs 
                items={toolbarTabs}
                variant="filled"
                shape="default"
                defaultValue={"choose"}
                tabListClassName="flex flex-row items-center gap-8x p-8x rounded-12r bg-surface-defaultWhite border border-border-subtle"
                onSelectChange={()=>{}}
            />
            <div className="flex flex-row items-center gap-8x p-8x rounded-12r bg-surface-defaultWhite border border-border-subtle">
                <RTabs 
                    items={paperTabs}
                    variant="filled"
                    shape="default"
                    defaultValue={"choose"}
                    // tabListClassName="flex flex-row items-center gap-8x p-8x rounded-12r bg-surface-defaultWhite border border-border-subtle"
                    onSelectChange={()=>{}}
                />
                <Combobox
                    items={SKETCH_UNITS}
                    placeholder="انتخاب واحد: mm"
                    className="w-[150px]"
                    value={{id:unit,label:unit}}
                    onChange={(item) => {
                        setUnit(item.id as SketchUnit);
                    }}
                />
            </div>
        </div>
    );
}

export default SketchCanvasToolbar;