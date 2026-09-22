"use client";

import React, { ReactElement, ReactNode, useState } from "react";
import { Key } from "react-stately";
import { TabPanels, Tabs } from "react-aria-components";
import { Tab, TabList, TabPanel } from "./Tab";
import { cn } from "st/utils/utils";

export type RSegmentedTabItemType = {
  id: Key;
  label?: string;
  render?: ReactNode | ReactElement;
  isDisabled?: boolean;
};

export interface IRSegmentedTabs {
  items: RSegmentedTabItemType[];
  defaultValue?: Key;
  /** Controlled selected key */
  value?: Key;
  onSelectChange?: (value: Key) => void;
  ariaLabel?: string;
  className?: string;
  tabListClassName?: string;
  tabPanelClassName?: string;
}

const RSegmentedTabs: React.FC<IRSegmentedTabs> = ({
  items,
  defaultValue,
  value,
  onSelectChange,
  ariaLabel,
  className,
  tabListClassName,
  tabPanelClassName,
}) => {
  const [selectedKey, setSelectedKey] = useState<Key>(
    defaultValue ?? items[0].id,
  );

  const currentKey = value ?? selectedKey;

  const onSelectionChange = (key: Key) => {
    if (value === undefined) setSelectedKey(key);
    onSelectChange?.(key);
  };

  const hasPanels = items.some((tab) => tab.render != null);

  return (
    <Tabs
      selectedKey={currentKey}
      onSelectionChange={onSelectionChange}
      className={cn("w-full", className)}
    >
      <TabList
        aria-label={ariaLabel}
        className={cn(
          "bg-surface-default rounded-16r p-8x gap-8x sm:gap-16x flex w-full flex-col sm:flex-row",
          tabListClassName,
        )}
      >
        {items.map((tab) => (
          <Tab
            key={"header" + String(tab.id)}
            id={tab.id}
            disabled={tab.isDisabled}
            variant="segmented"
            className="flex-1 select-none"
          >
            {tab.label ?? tab.id}
          </Tab>
        ))}
      </TabList>
      {hasPanels ? (
        <TabPanels>
          {items.map((tab) => (
            <TabPanel
              key={"children" + String(tab.id)}
              id={tab.id}
              className={tabPanelClassName}
            >
              {tab.render}
            </TabPanel>
          ))}
        </TabPanels>
      ) : null}
    </Tabs>
  );
};

export default RSegmentedTabs;
