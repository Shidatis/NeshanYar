import { IconDatabase } from "icons";
import FormAccordion from "st/components/Accordion/FormAccordion";
import Combobox from "st/components/Form/Combobox/Combobox";
import ComboboxData from "st/components/Form/ComboboxData";
import RField from "st/components/Form/RField";
import TextInput from "st/components/Form/TextInput";
import { GetApi } from "st/constants/api";
import { validators } from "st/constants/validators";

const MainInfo = () => {
    return (
        <FormAccordion
            title="اطلاعات اصلی"
            description="مشخصات پایه تابلو"
            icon={<IconDatabase width={20} height={20} />}
            defaultOpen
        >
            <div className="grid grid-cols-1 gap-24x md:grid-cols-2">
            <RField
                name="title"
                label="عنوان پیش‌فاکتور"
                Component={TextInput}
                placeholder="مثال: پیش‌فاکتور شرکت آریا"
                size="sm"
                // validate={validators.required}
            />
                <ComboboxData
                    url={GetApi.options.url}
                    datakey="data.categories"
                    id="value"
                    // params={{category: useWatch({name: "boardType"})?.id || ""}}
                    queryKey={GetApi.options.key}
                    fetchFirst
                >
                    <RField
                        name="boardType"
                        label="نوع تابلو"
                        Component={Combobox}
                        placeholder="انتخاب نوع تابلو"
                        canSearch
                        validate={validators.required}
                        size="sm"
                    />
                </ComboboxData>
            </div>
        </FormAccordion>
    );
}

export default MainInfo;