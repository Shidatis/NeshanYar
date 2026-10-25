"use client";

import { useEffect } from "react";
import SketchToolbar from "./SketchToolbar";
import SketchWorkspace from "./workspace/SketchWorkspace";
import { useSketchStore } from "./store/Sketch.store";
import { SketchItem } from "./store/Sketch.types";



const SketchPage = () => {
    useEffect(() => {
        const store = useSketchStore.getState();
    
        // جلوگیری از مقداردهی مجدد Store
        if (store.items.length > 0) return;
    
        const testItems: SketchItem[] = store.items;
        store.setSelectedIds(testItems.map((item) => item.id));
      }, []);
    return (
        <div className="flex h-full min-h-0 w-full flex-col overflow-hidden">

            {/* نوار ابزار اصلی */}
            <div className="min-w-0 shrink-0 overflow-x-auto">
                <SketchToolbar />
            </div>

            {/* محیط اصلی طراحی */}
            <div className="flex min-h-0 min-w-0 flex-1 overflow-hidden">
                <SketchWorkspace />
            </div>

        </div>
    );
}

export default SketchPage;