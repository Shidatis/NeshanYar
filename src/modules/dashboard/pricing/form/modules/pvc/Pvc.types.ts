
export type PvcFormValues = {
    needPVC: boolean;
    brandName: string | null;
    thickness: string | null;
    backLightMargin: {
        id: number;
        label: string;
    } | null;
  };
  
  export type PvcOptions = {
    brandNames: string[];
    materialThicknesses: number[];
  };
  