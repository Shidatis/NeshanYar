"use client";

import { IconAltArrowDown } from "icons";
import { useMemo } from "react";
import ActionMenu, { type ActionMenuItem } from "st/components/ActionMenu";
import Button from "st/components/Button";
import { cn } from "st/utils/utils";
import type { AdminUserWorkspaceSummary } from "./userDetails.types";

type Props = {
  workspaces: AdminUserWorkspaceSummary[];
  selectedWorkspaceId: string;
  onSelect: (workspaceId: string) => void;
  className?: string;
};

const AdminUserWorkspaceMenu = ({
  workspaces,
  selectedWorkspaceId,
  onSelect,
  className,
}: Props) => {
  const selectedWorkspaceName =
    workspaces.find((workspace) => workspace.id === selectedWorkspaceId)
      ?.name ?? "—";

  const items = useMemo<ActionMenuItem[]>(
    () =>
      workspaces.map((workspace) => ({
        id: workspace.id,
        label: workspace.name,
        onAction: () => onSelect(workspace.id),
      })),
    [workspaces, onSelect],
  );

  return (
    <ActionMenu
      ariaLabel="منوی میزکار"
      matchTriggerWidth
      trigger={
        <Button
          color="secondary"
          className={cn("shrink-0 whitespace-nowrap", className)}
          variant="outlined"
          isDisabled={!workspaces.length}
          iconLeft={<IconAltArrowDown />}
        >
          {`میزکار ( ${selectedWorkspaceName} )`}
        </Button>
      }
      items={items}
    />
  );
};

export default AdminUserWorkspaceMenu;
