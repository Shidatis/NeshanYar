import SketchHeader from "@/modules/dashboard/sketch/SketchHeader";

const layout = ({ children }: { children: React.ReactNode }) => {
    return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <div className="shrink-0">
        <SketchHeader />
      </div>
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
};

export default layout;