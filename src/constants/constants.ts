import { ComboOption } from "st/components/Form/Combobox/Combobox";

export const PERSON_TYPE_ITEMS: ComboOption[] = [
  {
    id: "individual",
    label: "حقیقی",
  },
  {
    id: "legal",
    label: "حقوقی",
  },
];
export const BACK_LIGHT_MARGIN_ITEMS: ComboOption[] = [
  {
    id: 1,
    label: "0",
  },
  {
    id: 2,
    label: "1",
  },
  {
    id: 3,
    label: "1.5",
  },
  {
    id: 4,
    label: "2",
  },
];
export const FONT_SIZES = [
  6, 7, 8, 9, 10, 11, 12, 14, 16, 18, 24, 36, 48, 64, 72, 96, 100, 120, 150,
  200,
];
export const STROKE_SIZES = [
  0.1, 0.5, 0.75, 1, 1.5, 2, 3, 4, 8, 10, 12, 16, 20, 24, 32, 36, 40,
];
export const COLORS = [
  "#f81c99",
  "#ca1261",
  "#d4000f",
  "#e42307",
  "#db9c03",
  "#d0b20f",
  "#098a4d",
  "#20c25d",
  "#48a1ce",
  "#3e3890",
  "#3e160e",

  "#252a2e",
  "#b6bac3",
  "#6e1a56",
  "#b3b2b3",
  "#3b4043",

  "#98a2aa",
  "#efeff1",
  "#e3ded8",
  "#fff",
  "#151714",
  "#111",
  "#b2000c",
  "#207f33",
  "#3d56a0",

  "#8e8f93",
  "#b2977c",
  "#bfaa99",
  "#a4908c",
];
export const STROKE_TYPES: ComboOption[] = [
  {
    id: "miter",
    label: "تیز",
  },
  {
    id: "round",
    label: "منحنی",
  },
  {
    id: "bevel",
    label: "مورب",
  },
];
export const STROKE_POSITIONS: ComboOption[] = [
  {
    id: "outside",
    label: "بیرون",
  },
  {
    id: "inside",
    label: "درون",
  },
];

export const SKETCH_UNITS: ComboOption[] = [
  {
    id: "mm",
    label: "میلیمتر (mm)",
  },
  {
    id: "cm",
    label: "سانتیمتر (cm)",
  },
  // {
  //   id: "in",
  //   label: "اینچ (in)",
  // },
];

export const LOAN_STEPS: { id: string; label: string; description: string }[] =
  [
    {
      id: "authentication",
      label: "احراز هویت",
      description: "تایید کدملی و شماره تماس",
    },
    {
      id: "plan",
      label: "انتخاب طرح",
      description: "محاسبه اقساط",
    },
    {
      id: "personal-information",
      label: "اطلاعات فردی",
      description: "مشخصات و آدرس",
    },
    {
      id: "documents",
      label: "مدارک",
      description: "بارگذاری فایل‌ها",
    },
    {
      id: "credit-verification",
      label: "اعتبارسنجی",
      description: "بررسی بانک",
    },
  ];
export const PLAN_CODES = [
  {
    id: "free",
    label: "رایگان",
  },
  {
    id: "basic",
    label: "پایه",
  },
  {
    id: "advanced",
    label: "پیشرفته",
  },
  {
    id: "professional",
    label: "حرفه‌ای",
  },
];
