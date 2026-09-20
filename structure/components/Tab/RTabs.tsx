"use client";
import React, { ReactElement, ReactNode, useState } from "react";
import { Key } from "react-stately";
import { TabPanels, Tabs } from "react-aria-components";
import { Tab, TabList, TabPanel } from "./Tab";

export type RtabItemType = {
  id: Key;
  label?: string;
  render: ReactNode | ReactElement;
  isDisabled?: boolean;
};

export interface IRTabs {
  items: RtabItemType[];
  defaultValue?: Key;
  onSelectChange?: (value: Key) => void;
  ariaLabel?: string;
  className?: string;
  tabListClassName?: string;
  tabPanelClassName?: string;
}

const RTabs: React.FC<IRTabs> = ({
  items,
  defaultValue,
  onSelectChange,
  ariaLabel,
}) => {
  const hash = items?.find((it) => it.id === window.location.hash)?.id;

  const [selectedKey, onKeyChange] = useState<Key>(
    defaultValue ?? hash ?? items[0].id,
  );

  const onSelectionChange = (key) => {
    onKeyChange(key);
    onSelectChange?.(key);
  };
  return (
    <Tabs
      selectedKey={selectedKey}
      onSelectionChange={onSelectionChange}
      className="overflow-hidden"
    >
      <TabList
        aria-label={ariaLabel}
        className="rounded-4 bg-primary-soft tab-list gap-2x flex overflow-x-auto overflow-y-hidden"
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((tab) => (
          <Tab
            key={"header" + tab.id}
            id={tab.id}
            disabled={tab.isDisabled}
            variant="underlined"
            className="h-11 min-w-fit select-none"
          >
            {tab.label ?? tab.id}
          </Tab>
        ))}
      </TabList>
      <TabPanels>
        {items.map((tab) => (
          <TabPanel key={"children" + tab.id} id={tab.id}>
            {tab.render}
          </TabPanel>
        ))}
      </TabPanels>
    </Tabs>
  );
};

export default RTabs;
