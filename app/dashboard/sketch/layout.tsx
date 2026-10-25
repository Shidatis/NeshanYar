import SketchHeader from "@/modules/dashboard/sketch/SketchHeader";

const layout = ({ children }: { children: React.ReactNode }) => {
    return (
        <div>
            <SketchHeader />
            {children}
        </div>
    );
}

export default layout;