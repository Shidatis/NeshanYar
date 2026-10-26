"use client";
import { SketchItem } from "@/modules/dashboard/sketch/store/Sketch.types";
import { useSketchStore } from "@/modules/dashboard/sketch/store/Sketch.store";
import { IconEllipse, IconEllipsePill, IconLinkRoundAngle, IconPolygon, IconRectangle, IconStar, IconText, IconTriangle, IconUpload } from "icons";
import TextInput from "st/components/Form/TextInput";
import FontSizeCombobox from "st/components/Form/Combobox/FontSizeCombobox";
import FontFamilyCombobox from "st/components/Form/Combobox/components/FontFamilyCombobox";
import Button from "st/components/Button";

type Props = {
  item?: SketchItem;
};

const SketchLayerSettings = ({item}:Props) => {
    const updateItem = useSketchStore(state => state.updateItem);
    const setTextPreview = useSketchStore(state => state.setTextPreview);
    const updateLayerName =(name:string) =>{
        updateItem(item.id,(current)=>({
            ...current,
            name,
        }));
    };
    const updateText =(text:string) =>{
        if(!item) return;
        updateItem(item.id,(current)=>({
            ...current,
            text,
        }));
    };
    const updateTextFontFamily = (
        fontFamily: string | undefined
      ) => {
        if (!item || item.type !== "text") return;
      
        updateItem(item.id, (current) =>
          current.type === "text"
            ? { ...current, fontFamily }
            : current
        );
      };
      
      const updateTextFontSize = (
        fontSize: number | undefined
      ) => {
        if (!item || item.type !== "text") return;
      
        updateItem(item.id, (current) =>
          current.type === "text"
            ? { ...current, fontSize }
            : current
        );
      };
    let elementType = "";
    let elementIcon = undefined;
    switch (item.type){
        case "circle":
            elementType = "دایره";
            elementIcon = <IconEllipse width={24} height={24} />
            break;
        case "ellipse":
            elementType = "بیضی";
            elementIcon = <IconEllipsePill width={24} height={24}/>
            break;
        case "polygon":
            elementType= "5ضلعی";
            elementIcon = <IconPolygon width={24} height={24}/>
            break;
        case "rectangle":
            elementType = "مستطیل";
            elementIcon = <IconRectangle width={24} height={24}/>
            break;
        case "star":
            elementType = "ستاره";
            elementIcon = <IconStar width={24} height={24}/>
            break;
        case "text":
            elementType = "متن";
            elementIcon = <IconText width={24} height={24}/>
            break;
            case "triangle":
                elementType = "مثلث";
                elementIcon = <IconTriangle width={24} height={24}/>
                break;
            default:
                elementType = "متن";
                elementIcon = <IconText width={24} height={24}/>
    }


    return (
        <div className="border-y border-border-subtle">
            <div className="py-12x px-16x flex flex-row items-center gap-8x bg-surface-default">
                <div className="bg-surface-defaultWhite rounded-8r border border-border-subtle px-12x w-fit h-[44px] flex items-center justify-center text-font-default">
                    {elementIcon}
                </div>
                <div className="flex flex-col">
                    <h6 className="heading-6">
                        ویژگی‌های {elementType}
                    </h6>
                    {item.type === "text" && 
                        <p className="body-base text-font-neutral">
                            {item.text}
                        </p> 
                    }
                </div>
            </div>
            <div className="grid grid-cols-2 gap-16x p-16x">
                <TextInput
                    label="نام لایه"
                    placeholder="نام لایه را وارد کنید"
                    value={item.name ?? ""}
                    onChange={(value) =>
                        updateLayerName(  value ?? "" )
                    }
                    className="col-span-2"
                />
                {item.type === "text" && 
                    <div className="grid grid-cols-2 col-span-2  gap-16x">
                        <TextInput
                            label="متن"
                            placeholder="متن را وارد کنید"
                            value={item?.text ?? ""}
                            onChange={(value) =>
                                updateText(value ?? "")
                            }
                            className="col-span-2"
                        />
                        <FontFamilyCombobox
                            label="فونت"
                            placeholder="انتخاب فونت"
                            value={item.fontFamily ?? null}
                            onChange={(fontFamily) => {
                                updateTextFontFamily(fontFamily ?? undefined);
                                setTextPreview(null);
                            }}
                            onPreview={(fontFamily) => {
                                setTextPreview(
                                fontFamily !== null
                                    ? { itemId: item.id, fontFamily }
                                    : null
                                );
                            }}
                        />
                        <FontSizeCombobox
                            value={item.fontSize ?? null}
                            onPreview={(fontSize) => {
                                setTextPreview(
                                fontSize !== null
                                    ? { itemId: item.id, fontSize }
                                    : null
                                );
                            }}
                            onChange={(fontSize) => {
                                updateTextFontSize(fontSize ?? undefined);
                                setTextPreview(null);
                            }}
                        />
                        <Button variant="outlined" size="lg" iconLeft={<IconUpload />} className="col-span-2">بارگذاری فونت دلخواه</Button>
                        <div className="flex flex-col gap-8x col-span-2">
                            <Button size="lg" iconLeft={<IconLinkRoundAngle width={24} height={24} viewBox="0 0 24 24"/>}>تبدیل به منحنی</Button>
                            <p className="caption-sm text-font-neutral">
                                بعد از تبدیل، فونت و ویرایش متن در دسترس نیست.
                            </p>
                        </div>
                    </div>   
                }
            </div>
        </div>
    );
}

export default SketchLayerSettings;