import localFont from "next/font/local";

export {};

export const shabnam = localFont({
  src: [
    { path: "../fonts/shabnam/Shabnam-FD.woff2", weight: "400" },
    { path: "../fonts/shabnam/Shabnam-Bold-FD.woff2", weight: "600" },
  ],
  variable: "--font-shabnam",
  display: "swap",
});

export const iransans = localFont({
  src: [
    { path: "../fonts/iransans/IRANSansXFaNum-Light.woff2", weight: "300" },
    { path: "../fonts/iransans/IRANSansXFaNum-Regular.woff2", weight: "400" },
    { path: "../fonts/iransans/IRANSansXFaNum-Medium.woff2", weight: "500" },
    { path: "../fonts/iransans/IRANSansXFaNum-Bold.woff2", weight: "600" },
  ],
  variable: "--font-iransans",
  display: "swap",
});

export const kahroba = localFont({
  src: [
    { path: "../fonts/kahroba/Kahroba-FD-M-LC.woff2", weight: "500" },
    { path: "../fonts/kahroba/Kahroba-FD-B-LC.woff2", weight: "700" },
    { path: "../fonts/kahroba/Kahroba-FD-BL-LC.woff2", weight: "900" },
  ],
  variable: "--font-kahroba-vf",
  display: "swap",
});
