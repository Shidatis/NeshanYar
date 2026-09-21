export const BRAND_KEY = "neshanyar-brand";

/** Runs before paint so the saved brand applies without a color flash. */
export const brandInitScript = `try{var b=localStorage.getItem("${BRAND_KEY}");document.documentElement.setAttribute("data-brand",b==="crm"||b==="shidatis"?b:"shidatis")}catch(e){document.documentElement.setAttribute("data-brand","shidatis")}`;
