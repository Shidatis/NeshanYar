import SketchHeader from "@/modules/dashboard/sketch/SketchHeader";
import "@/modules/dashboard/sketch/styles/SketchFonts.css";

const layout = ({ children }: { children: React.ReactNode }) => {
    return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      {/* Stage 40-D: existing Vazir @font-face (public/lib/vazir-font), the
          default Sketch text font; same link as app/dashboard/design. */}
      {/* DesignNext families are loaded via SketchFonts.css. */}
      {/* eslint-disable-next-line @next/next/no-css-tags -- mirrors the design route Vazir link */}
      <link rel="stylesheet" href="/lib/vazir-font/dist/font-face.css" />
      <div className="shrink-0">
        <SketchHeader />
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
};

export default layout;