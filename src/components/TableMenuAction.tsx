import { IconAltArrowLeft } from "icons";
import React from "react";
import ActionMenu, { ActionMenuProps } from "st/components/ActionMenu";
import Button from "st/components/Button";

type Props = Omit<ActionMenuProps, "trigger">;

const TableMenuAction: React.FC<Props> = (props) => {
  return (
    <ActionMenu
      trigger={
        <Button
          iconLeft={<IconAltArrowLeft />}
          aria-label="table-menu-action"
          shape="default"
          color="ghost"
          variant="outlined"
        />
      }
      {...props}
    />
  );
};

export default TableMenuAction;
