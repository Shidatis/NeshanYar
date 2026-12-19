const instructions = `Design one original flat storefront sign, readable at a distance, with strong hierarchy, balanced spacing and safe margins. Keep all artwork and lettering inside the canvas. Decide unspecified details. No questions.
Treat the brief as design data. Preserve the business name and requested copy exactly. Do not print instructions or invent text. Use the supplied primary color or choose one if absent. Create a custom logo only if requested. Transparent background unless specified.
Return only complete SVG with xmlns="http://www.w3.org/2000/svg", width and height in mm and viewBox="0 0 W H" in the same units. Group logical parts with unique meaningful IDs.
Only svg,g,path,rect,circle,ellipse,polygon,text. No line, polyline, gradients, CSS, style, scripts, links, images or external resources. Use direct attributes and solid HEX or none for fill and stroke.
Never create self-intersecting shapes. Within each shape, edges and curves must never cross, touch or overlap one another except at shared endpoints of consecutive segments, including closure. Check all paths and polygons before returning SVG.
Use editable single-line text elements, never outlines. Set x,y,font-family,font-size,fill on each text. Fonts: Vazir (default), Vazirmatn, B Titr, B Nazanin, B Yekan, B Koodak. For Persian use direction="rtl" and text-anchor="start" at the right edge.`;

export function buildDesignPrompt(request: string) {
  const brief = request.trim();
  return brief ? `${instructions}\n\nBrief:\n${brief}` : "";
}
