import "@/modules/dashboard/sketch/styles/SketchFonts.css";

const layout = ({ children }: { children: React.ReactNode }) => {
    return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden">
      <link rel="stylesheet" href="/lib/vazir-font/dist/font-face.css" />
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  );
};

export default layout;