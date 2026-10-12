"use client"
import { IconBox } from "icons";
import FormAccordion from "st/components/Accordion/FormAccordion";
import Checkbox from "st/components/Form/Checkbox";
import RField from "st/components/Form/RField";

const Requirements = () => {
    return (
        <FormAccordion title="نیازمندی‌ها" description="موارد مورد نیاز برای ساخت تابلو" icon={<IconBox width={18} height={18}  />} defaultOpen>
            <div className="flex flex-col gap-16x">
            <RField name="needPVC" label="به PVC نیاز دارم" Component={Checkbox} />
            <RField name="needCrystal" label="به کریستال نیاز دارم" Component={Checkbox} />
            <RField name="needPlexiPunch" label="به پانچ پلکسی نیاز دارید؟" Component={Checkbox} />
            <RField name="needBackLight" label="PVC بک لایت دارد" Component={Checkbox} />
            </div>
        </FormAccordion>
    );
}

export default Requirements;