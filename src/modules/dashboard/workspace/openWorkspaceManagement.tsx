import { openChildLayerPage } from "st/components/DashboardChildLayer";
import { useDashboardChildLayerStore } from "st/store/dashboardChildLayer";
import WorkspaceManagement from "./WorkspaceManagement";

const LAYER_ID = "workspace-management";

/** Opens the workspace-management child layer (modal on desktop, in-shell on mobile). */
export function openWorkspaceManagement() {
  useDashboardChildLayerStore.getState().clear();
  openChildLayerPage({
    id: LAYER_ID,
    size: "md",
    title: "مدیریت میزکارها",
    render: ({ closeAll }) => <WorkspaceManagement onClose={closeAll} />,
  });
}
