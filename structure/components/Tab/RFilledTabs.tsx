"use client";

import React, { type ReactElement, type ReactNode, useState } from "react";
import type { Key } from "react-stately";
import { TabPanels, Tabs } from "react-aria-components";
import { Tab, TabList, TabPanel } from "./Tab";
import { cn } from "st/utils/utils";

export type RFilledTabItemType = {
  id: Key;
  label?: string;
  hint?: string;
  render?: ReactNode | ReactElement;
  isDisabled?: boolean;
};

export interface IRFilledTabs {
  items: RFilledTabItemType[];
  defaultValue?: Key;
  value?: Key;
  onSelectChange?: (value: Key) => void;
  ariaLabel?: string;
  className?: string;
  tabListClassName?: string;
  tabPanelClassName?: string;
  tabClassName?: string;
}

const RFilledTabs: React.FC<IRFilledTabs> = ({
  items,
  defaultValue,
  value,
  onSelectChange,
  ariaLabel,
  className,
  tabListClassName,
  tabPanelClassName,
  tabClassName,
}) => {
  const [selectedKey, setSelectedKey] = useState<Key>(
    defaultValue ?? items[0]?.id,
  );

  const currentKey = value ?? selectedKey;
  const hasPanels = items.some((tab) => tab.render != null);

  const onSelectionChange = (key: Key) => {
    if (value === undefined) setSelectedKey(key);
    onSelectChange?.(key);
  };

  return (
    <Tabs
      selectedKey={currentKey}
      onSelectionChange={onSelectionChange}
      className={cn("w-full", className)}
    >
      <TabList
        aria-label={ariaLabel}
        className={cn(
          "bg-surface-default rounded-16r gap-8x flex w-full flex-col p-8",
          tabListClassName,
        )}
      >
        {items.map((tab) => {
          const isSelected = String(currentKey) === String(tab.id);

          return (
            <Tab
              key={"header" + String(tab.id)}
              id={tab.id}
              disabled={tab.isDisabled}
              variant="filled"
              className={cn(
                "rounded-12r h-auto justify-start px-16x py-12x text-start whitespace-normal",
                tabClassName,
              )}
            >
              <span className="gap-2x flex min-w-0 flex-col items-start">
                <span>{tab.label ?? tab.id}</span>
                {tab.hint ? (
                  <span
                    className={cn(
                      "body-xs",
                      isSelected ? "text-white/80" : "text-font-neutral",
                    )}
                  >
                    {tab.hint}
                  </span>
                ) : null}
              </span>
            </Tab>
          );
        })}
      </TabList>
      {hasPanels ? (
        <TabPanels className="min-w-0 w-full flex-1">
          {items.map((tab) => (
            <TabPanel
              key={"children" + String(tab.id)}
              id={tab.id}
              className={cn("min-w-0 w-full", tabPanelClassName)}
            >
              {tab.render}
            </TabPanel>
          ))}
        </TabPanels>
      ) : null}
    </Tabs>
  );
};

export default RFilledTabs;
