import { BRANDS, BRAND_KEY, DEFAULT_BRAND, type BrandId } from "./brand";
import {
  DEFAULT_THEME,
  THEME_BROWSER_COLORS,
  THEME_KEY,
  THEMES,
  type ThemeId,
} from "./theme";
import {
  CONTRASTS,
  CONTRAST_KEY,
  DEFAULT_CONTRAST,
} from "./contrast";
import {
  DEFAULT_ZOOM,
  ZOOM_KEY,
  ZOOM_MAX,
  ZOOM_MIN,
  ZOOM_STEP,
} from "./zoom";

export const PUBLIC_THEME: ThemeId = DEFAULT_THEME;
export const PUBLIC_BRAND: BrandId = DEFAULT_BRAND;
export const PUBLIC_ZOOM = DEFAULT_ZOOM;
export const PUBLIC_CONTRAST = DEFAULT_CONTRAST;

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
var contrasts=${JSON.stringify(CONTRASTS)};
var zoom=${PUBLIC_ZOOM};
var zoomMin=${ZOOM_MIN};
var zoomMax=${ZOOM_MAX};
var zoomStep=${ZOOM_STEP};
var contrast=${JSON.stringify(PUBLIC_CONTRAST)};
if(priv){
var savedTheme=${readExpr(THEME_KEY)};
var savedBrand=${readExpr(BRAND_KEY)};
var savedZoom=${readExpr(ZOOM_KEY)};
var savedContrast=${readExpr(CONTRAST_KEY)};
if(themes.indexOf(savedTheme)>=0)theme=savedTheme;
if(brands.indexOf(savedBrand)>=0)brand=savedBrand;
if(contrasts.indexOf(savedContrast)>=0)contrast=savedContrast;
if(savedZoom!==""){
var z=Number(savedZoom);
if(isFinite(z)&&z!==0){
z=Math.round(z/zoomStep)*zoomStep;
if(z<zoomMin)z=zoomMin;
if(z>zoomMax)z=zoomMax;
zoom=z;
}
}
}
var root=document.documentElement;
root.setAttribute("data-theme",theme);
root.setAttribute("data-brand",brand);
if(priv){
root.setAttribute("data-zoom",String(zoom));
root.style.setProperty("--ui-zoom",String(zoom/100));
root.setAttribute("data-contrast",contrast);
}else{
root.removeAttribute("data-zoom");
root.style.removeProperty("--ui-zoom");
root.removeAttribute("data-contrast");
}
var meta=document.querySelector('meta[name="theme-color"]');
if(meta)meta.setAttribute("content",colors[theme]||colors.light);
})();`;
