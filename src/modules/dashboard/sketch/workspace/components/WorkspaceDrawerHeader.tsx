import Button from "st/components/Button";
import { IconClose } from "icons";
import type { WorkspacePanel } from "../layout/workspaceLayout";

export const PANEL_TITLE: Record<WorkspacePanel, string> = {
  settings: "تنظیمات",
  palette: "پالت رنگ",
  layers: "لایه‌ها",
};

/** E-41-F-1: title + close button of a workspace drawer. */
const WorkspaceDrawerHeader = ({
  panel,
  onClose,
}: {
  panel: WorkspacePanel;
  onClose: () => void;
}) => (
  <div className="gap-8x p-8x border-border-subtle bg-surface-subtle flex shrink-0 flex-row items-center justify-between border-b">
    <span className="body-base text-font-default whitespace-nowrap">
      {PANEL_TITLE[panel]}
    </span>
    <Button
      color="ghost"
      variant="outlined"
      className="shadow-sm"
      size="sm"
      iconOnly
      icon={<IconClose width={20} height={20} />}
      aria-label={`بستن ${PANEL_TITLE[panel]}`}
      data-workspace-drawer-close={panel}
      onPress={onClose}
    />
  </div>
);

export default WorkspaceDrawerHeader;
