import { Sheet } from "st/components/Modal/Sheet/Sheet";
import { LeftSheet } from "st/components/Modal/Sheet/LeftSheet";
import Button from "st/components/Button";
import type { SketchSession } from "@/modules/dashboard/sketch/application/editor/SketchSession";
import type { SketchDocument } from "@/modules/dashboard/sketch/domain/documents";
import SketchLayers from "@/modules/dashboard/sketch/workspace/layers/SketchLayers";
import SketchSettings from "@/modules/dashboard/sketch/workspace/canvasRight/settings/SketchSettings";
import SketchColorPalette from "@/modules/dashboard/sketch/workspace/canvasRight/SketchColorPaletter";
import { COLORS } from "@/constants/constants";
import type { WorkspacePanel } from "../layout/workspaceLayout";
import WorkspaceDrawerHeader, { PANEL_TITLE } from "./WorkspaceDrawerHeader";
import PlanLockCapture from "@/modules/dashboard/subscription/PlanLockCapture";

/** E-41-F-1: open buttons for the panels that are not in the layout. */
export const WorkspacePanelBar = ({
  onPageSetup,
  drawerPanels,
  drawerPanel,
  setOpenPanel,
}: {
  onPageSetup?: () => void;
  drawerPanels: readonly WorkspacePanel[];
  drawerPanel: WorkspacePanel | null;
  setOpenPanel: (panel: WorkspacePanel) => void;
}) => (
  <div
    data-workspace-panel-bar=""
    className="gap-8x px-8x py-8x border-border-subtle bg-surface-subtle flex shrink-0 flex-row items-center overflow-x-auto border-b"
  >
    {drawerPanels.map((panel) => (
      <Button
        key={panel}
        color="ghost"
        variant="outlined"
        size="sm"
        data-workspace-panel-open={panel}
        aria-haspopup="dialog"
        aria-expanded={drawerPanel === panel}
        className="shrink-0 shadow-sm"
        onPress={() => setOpenPanel(panel)}
      >
        {PANEL_TITLE[panel]}
      </Button>
    ))}
    {drawerPanels.includes("layers") && onPageSetup && (
      <Button color="ghost" variant="outlined" size="sm" className="shrink-0 shadow-sm"
        aria-haspopup="dialog" onPress={onPageSetup}>
        ابعاد زمینه
      </Button>
    )}
  </div>
);

/** E-41-F-1 drawers: the same components, mounted only while open. */
const WorkspaceDrawers = ({
  session,
  drawerPanel,
  drawerOpenChange,
  closeDrawer,
  settingsPreviewDocument,
  onCommitText,
  onDuplicate,
  onUngroup,
  onDelete,
  onClear,
  readOnly = false,
}: {
  session: SketchSession;
  drawerPanel: WorkspacePanel | null;
  drawerOpenChange: (open: boolean) => void;
  closeDrawer: () => void;
  settingsPreviewDocument: SketchDocument | null;
  onCommitText: () => void;
  onDuplicate: () => void;
  onUngroup?: (id: string) => void;
  onDelete: () => void;
  onClear: () => void;
  readOnly?: boolean;
}) => (
  <>
    <Sheet
      isOpen={drawerPanel === "settings"}
      onOpenChange={drawerOpenChange}
      isDismissable
      SheetName={PANEL_TITLE.settings}
      sheetClassName="w-[328px]! max-w-[100vw]! overflow-hidden"
      dialogClassName="flex flex-col"
    >
      <WorkspaceDrawerHeader panel="settings" onClose={closeDrawer} />
      <PlanLockCapture
        locked={readOnly}
        feature="design"
        className="flex min-h-0 flex-1 *:w-full!"
      >
        <SketchSettings
          session={session}
          previewDocument={settingsPreviewDocument}
          onCommitText={onCommitText}
          onActionComplete={closeDrawer}
        />
      </PlanLockCapture>
    </Sheet>
    <Sheet
      isOpen={drawerPanel === "palette"}
      onOpenChange={drawerOpenChange}
      isDismissable
      SheetName={PANEL_TITLE.palette}
      sheetClassName="w-auto! max-w-[100vw]!"
      dialogClassName="flex flex-col"
    >
      <WorkspaceDrawerHeader panel="palette" onClose={closeDrawer} />
      <div className="flex min-h-0 flex-1 justify-start">
        <PlanLockCapture locked={readOnly} feature="design">
          <SketchColorPalette session={session} colors={COLORS} />
        </PlanLockCapture>
      </div>
    </Sheet>
    <LeftSheet
      isOpen={drawerPanel === "layers"}
      onOpenChange={drawerOpenChange}
      isDismissable
      modalName={PANEL_TITLE.layers}
      modalClassName="p-0! w-[300px]! max-w-[100vw]!"
      dialogClassName="gap-0!"
    >
      <WorkspaceDrawerHeader panel="layers" onClose={closeDrawer} />
      <div className="flex min-h-0 flex-1 *:w-full!">
        <SketchLayers
          session={session}
          onDuplicate={onDuplicate}
          onUngroup={onUngroup}
          onDelete={onDelete}
          onClear={onClear}
          readOnly={readOnly}
        />
      </div>
    </LeftSheet>
  </>
);

export default WorkspaceDrawers;
