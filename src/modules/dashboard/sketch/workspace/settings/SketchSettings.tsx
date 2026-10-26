"use client";
import RTabs from "st/components/Tab/RTabs";
import { useSketchStore } from "../../store/Sketch.store";
import Button from "st/components/Button";
import { IconRefresh } from "icons";
import DesignTab from "./tabs/DesignTab";

const SketchSettings = () => {

    const items = useSketchStore(state => state.items);
    
    const selectedIds = useSketchStore(
        (state) => state.selectedIds
    )
    const selectedItem = 
        selectedIds.length === 1 
        ? items.find((item) => item.id === selectedIds[0])
        : undefined;
        const resetSelectedItem = useSketchStore(
            (state) => state.resetSelectedItem
    );
    const tabs = [
        {
            id:"design",
            label:"طراحی",
            render:<DesignTab selectedItem={selectedItem}/>
        },
        {
            id:"arrange",
            label:"چیدمان",
            render:<div>Arrange</div>
        }
    ]

    return (
        <aside
            dir="rtl"
            className="flex h-full min-h-0 w-[328px] shrink-0 flex-col overflow-hidden bg-surface-defaultWhite border-l border-border-subtle"
        >
            <div className="flex shrink-0 flex-row items-center justify-between gap-16x border-b bg-surface-inverse p-16x">
                <h6 className="heading-b6 text-font-inverse">تنظیمات</h6>
                <Button 
                    color="ghost" 
                    iconOnly 
                    icon={<IconRefresh width={20} height={20}/>} 
                    className="shrink-0"
                    isDisabled={selectedIds.length !== 1}
                    onPress={resetSelectedItem}
                    />
            </div>
            <div className="overflow-y-auto scrollbar-none">
                <RTabs
                    items={tabs}
                    defaultValue={"design"}
                    ariaLabel="تنظیمات"
                    variant="filled"
                    tabListClassName="grid grid-cols-2 p-8x gap-8x border border-border-subtle"
                />
            </div>
        </aside>
    );
}

export default SketchSettings;