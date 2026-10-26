import SketchLayers from "./layers/SketchLayers";
import SketchCanvas from "./canvas/SketchCanvas";
import SketchSettings from "./settings/SketchSettings";
import SketchCanvasTest from "./SketchCanvasTest";

const SketchWorkspace = () => {
  return (
    <section
      dir="rtl"
      className="flex h-full min-h-0 min-w-0 flex-1 overflow-hidden"
    >
      {/* پنل تنظیمات - سمت راست */}
      {/* <aside className="flex w-[290px] shrink-0 flex-col"> */}
        <SketchSettings />
      {/* </aside> */}

      {/* محیط طراحی - وسط */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <SketchCanvasTest />
      </div>

      {/* پنل لایه‌ها - سمت چپ */}
      <aside className="flex w-[280px] shrink-0 flex-col">
        <SketchLayers />
      </aside>
    </section>
  );
};

export default SketchWorkspace;