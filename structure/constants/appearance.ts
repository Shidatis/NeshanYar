import { BRANDS, BRAND_KEY, DEFAULT_BRAND, type BrandId } from "./brand";
import {
  DEFAULT_THEME,
  THEME_BROWSER_COLORS,
  THEME_KEY,
  THEMES,
  type ThemeId,
} from "./theme";

export const PUBLIC_THEME: ThemeId = DEFAULT_THEME;
export const PUBLIC_BRAND: BrandId = DEFAULT_BRAND;

/** Dashboard and admin keep the saved theme and brand. */
export function isPrivateAppearancePath(pathname: string) {
  const path = pathname.split("?")[0]?.split("#")[0] || "/";
  return (
    path === "/dashboard" ||
    path.startsWith("/dashboard/") ||
    path === "/accounting" ||
    path.startsWith("/accounting/") ||
    path === "/admin" ||
    path.startsWith("/admin/")
  );
}

const readExpr = (key: string) => {
  const name = JSON.stringify(key);
  return `(function(){var c=document.cookie.match(new RegExp("(?:^|; )"+${name}+"=([^;]*)"));var fromCookie="";if(c){try{fromCookie=decodeURIComponent(c[1])}catch(e){fromCookie=c[1]}}var fromStore="";try{fromStore=localStorage.getItem(${name})||""}catch(e){}return fromStore||fromCookie})()`;
};

/** Blocking head script. Updates attributes only and does not write storage. */
export const APPEARANCE_BOOT_SCRIPT = `(function(){
var themes=${JSON.stringify(THEMES)};
var brands=${JSON.stringify(BRANDS)};
var colors=${JSON.stringify(THEME_BROWSER_COLORS)};
var path=location.pathname||"/";
var priv=path==="/dashboard"||path.indexOf("/dashboard/")===0||path==="/accounting"||path.indexOf("/accounting/")===0||path==="/admin"||path.indexOf("/admin/")===0;
var theme=${JSON.stringify(PUBLIC_THEME)};
var brand=${JSON.stringify(PUBLIC_BRAND)};
if(priv){
var savedTheme=${readExpr(THEME_KEY)};
var savedBrand=${readExpr(BRAND_KEY)};
if(themes.indexOf(savedTheme)>=0)theme=savedTheme;
if(brands.indexOf(savedBrand)>=0)brand=savedBrand;
}
var root=document.documentElement;
root.setAttribute("data-theme",theme);
root.setAttribute("data-brand",brand);
var meta=document.querySelector('meta[name="theme-color"]');
if(meta)meta.setAttribute("content",colors[theme]||colors.light);
})();`;
