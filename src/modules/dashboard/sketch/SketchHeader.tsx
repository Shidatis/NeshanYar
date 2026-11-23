"use client";

import { IconArrowLeft, IconRulerCrossPen } from "icons";
import { useRouter } from "next/navigation";
import Button from "st/components/Button";

const SketchHeader = () => {
    const router=useRouter();
    return (
        <div className="py-12x px-16x flex items-center justify-between gap-24x  bg-surface-subtle">
            <div className="flex flex-row items-center gap-8x text-font-brand shrink-0">
                <IconRulerCrossPen width={24} height={24} color="" />
                <h6 className="heading-6">استودیو طراحی<br/>تابلویار</h6>
            </div>
            <div className="flex flex-row items-center gap-8x w-full">
                <p className="bg-surface-defaultWhite p-8x rounded-8r border border-border-subtle body-base text-font-neutral">طرح تابلو — شیداتیس</p>
                <div className="w-[10px] h-[10px] rounded-full bg-success-500"></div>
                <p className="body-base text-font-success">ذخیره شد</p>
            </div>
            <Button color="ghost" size="lg" iconLeft={<IconArrowLeft className="shrink-0" />} onClick={()=>router.push("/dashboard")}>داشبورد تابلویار</Button>
        </div>
    );
}


export default SketchHeader;