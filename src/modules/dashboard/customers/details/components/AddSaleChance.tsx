"use client";

import { IconAdd, IconClose } from "icons";
import { useState } from "react";
import Button from "st/components/Button";
import RForm from "st/components/Form/RForm";
import { ResponsiveModal } from "st/components/Modal";
import { useMediaQuery } from "st/hooks/useMediaQuery";
import { useForm } from "react-hook-form";
import RField from "st/components/Form/RField";
// import ComboboxData from "st/components/Form/ComboboxData";
import TextInput from "st/components/Form/TextInput";
import TextAreaInput from "st/components/Form/TextAreaInput";
const AddSaleChance = () => {
    const isMobile = useMediaQuery("(max-width: 640px)");
    const [isOpen, setIsOpen] = useState(false);
    const handleToggle = () => {
        setIsOpen(!isOpen);
    }
    const methods = useForm();
    return (
        <>
            <Button size="lg" onPress={handleToggle} iconLeft={!isMobile ? <IconAdd /> : undefined}>ایجاد فرصت فروش جدید</Button>
            <ResponsiveModal sheetBreakpoints={["xs", "sm"]} isOpen={isOpen} onOpenChange={handleToggle} modalClassName="max-w-xl!">
                <RForm className="flex flex-col gap-24x items-start" methods={methods} onSubmit={() => {}}>
                    <div className="flex flex-col items-start md:flex-row md:items-center justify-between pb-12x w-full md:pb-0">
                        <div className="flex flex-col gap-16x md:gap-2x">
                            <h6 className="heading-b6 text-font-default">افزودن فرصت فروش</h6>
                            <p className="body-base text-font-neutral">
                            پرونده مشتری را در چند قدم کوتاه ثبت کنید
                            </p>
                        </div>
                        <Button size="md" shape="rounded" color="ghost" className="hidden md:block" onPress={handleToggle} icon={<IconClose width={20} height={20} />} iconOnly/>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-16x w-full">
                        {/* <RField
                        name="customerName"
                        label="انتخاب مشتری"
                        Component={ComboboxData}
                        placeholder="مشتری را انتخاب کنید"
                        isDisabled
                        /> */}
                        <RField
                        name="chanceName"
                        label="نام فرصت"
                        Component={TextInput}
                        placeholder="مثلا فروشگاه آرین"
                        />
                        <RField
                        name="chanceValue"
                        label="ارزش تقریبی پروژه"
                        Component={TextInput}
                        placeholder="مثلا 100000000"
                        Left={<p className="body-base text-font-neutral">تومان</p>}
                        number
                        hasSeparator
                        className="md:col-span-2"
                        />
                        {/* <RField
                        name="Assignee"
                        label="مسئول پرونده"
                        Component={ComboboxData}
                        placeholder="مسئول پرونده را انتخاب کنید"
                        className="md:col-span-2"
                        isDisabled
                        /> */}
                        <RField
                        name="chanceDescription"
                        label="توضیح کوتاه (اختیاری)"
                        Component={TextAreaInput}
                        rows={4}
                        placeholder="هرگونه توضیح اضافه در ارتباط با این فرصت فروش را اینجا وارد کنید."
                        className="md:col-span-2"
                        />
                    </div>
                    <div className="grid gap-16x pt-12x border-t border-border-subtle border-dashed w-full md:grid-cols-2">
                        <Button size="lg" color="primary" type="submit" className="md:order-2">ثبت فرصت فروش</Button>
                        <Button size="lg" color="ghost" onPress={()=>{handleToggle();methods.reset();}}>لغو و بازگشت</Button>
                    </div>
                </RForm>
            </ResponsiveModal>
        </>

    );
}

export default AddSaleChance;