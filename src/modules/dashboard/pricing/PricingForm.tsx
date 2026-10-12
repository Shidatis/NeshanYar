"use client";
import { useForm, useWatch } from "react-hook-form";
import RForm from "st/components/Form/RForm";
import MainInfo from "./form/components/MainInfo";
import Button from "st/components/Button";
import { PricingConfigResponse, PricingFormValues } from "./PricingForm.types";
import { useApiMutation, useApiQuery } from "st/hooks/useApi";
import { GetApi, SendApi } from "st/constants/api";
import BuildDetails from "./form/components/BuildDetails";
import MaterialCategoryReset from "@/modules/dashboard/pricing/form/modules/material/MaterialCategoryReset";
import { getMaterialDefaults } from "@/modules/dashboard/pricing/form/modules/material/Material.defaults";
import OrderDetails from "./form/components/OrderDetails";
import DesignAndDescription from "./form/components/DesignAndDescription";
import { buildPricingPayload } from "./form/Pricing.payload";


const PricingForm = () => {
    
const methods = useForm<PricingFormValues>({
    defaultValues: {
      fileAddress: null,
      description: null,
      title: "",
  
      boardType: {
        id: "Chanelium",
        label: "چنلیوم",
      },
  
      layerMode: "Double",
  
      modules: {
        material: getMaterialDefaults("Chanelium"),
      },
    },
  });
  
    const boardType = useWatch({
        control: methods.control,
        name: "boardType",
    })
    const category = boardType?.id;

    const { data } = useApiQuery<PricingConfigResponse>({
        url: GetApi.options.url,
        queryKey: GetApi.options.key,
        params: {
          category,
        },
        queryOptions: {
          enabled: !!category,
        },
      });
      const configData = data?.data;

      const currentConfig =
        configData?.selectedCategory === boardType?.id
          ? configData
          : null;

    const {mutate: createPricing} = useApiMutation({
        url: SendApi.calculatePrice,
        method: "POST",
    });
    const onSubmit = (values: PricingFormValues) => {
        const payload = buildPricingPayload(values);
        console.log("Pricing Payload:", payload);
        createPricing(payload);

    }
    return (
        <RForm methods={methods} onSubmit={onSubmit} className="p-16x flex flex-col gap-16x" >
            <MaterialCategoryReset />
            <MainInfo />
            <BuildDetails currentConfig={currentConfig} />
            {/* <Requirements /> */}
            <DesignAndDescription />
            <OrderDetails />
            <Button type="submit">ثبت استعلام قیمت</Button>
        </RForm>
    );
}

export default PricingForm;