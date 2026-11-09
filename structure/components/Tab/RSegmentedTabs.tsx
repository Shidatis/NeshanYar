"use client";

import React, { ReactElement, ReactNode, useState } from "react";
import { Key } from "react-stately";
import { SelectionIndicator, TabPanels, Tabs } from "react-aria-components";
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
  tabClassName?: string;
  indicator?: boolean;
  indicatorClassName?: string;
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
  tabClassName,
  indicator = false,
  indicatorClassName,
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

  // if (!hasPanels) {
  //   return (
  //     <div
  //       role="group"
  //       aria-label={ariaLabel}
  //       className={cn(
  //         "bg-surface-default rounded-16r p-8x gap-8x sm:gap-16x flex w-full flex-col sm:flex-row",
  //         className,
  //         tabListClassName,
  //       )}
  //     >
  //       {items.map((tab) => {
  //         const isSelected = currentKey === tab.id;

  //         return (
  //           <button
  //             key={String(tab.id)}
  //             type="button"
  //             aria-pressed={isSelected}
  //             disabled={tab.isDisabled}
  //             data-selected={isSelected || undefined}
  //             onClick={() => onSelectionChange(tab.id)}
  //             className={cn(
  //               // Reset the native button chrome so the segment keeps its look.
  //               "body-base focus-ring m-0 appearance-none border-0 bg-transparent font-[inherit] text-[inherit]",
  //               "p-8x flex cursor-pointer items-center justify-center transition-colors duration-300 ease-in-out outline-none",
  //               "rounded-8r flex-1 border border-transparent select-none",
  //               "disabled:cursor-not-allowed disabled:opacity-40",
  //               // The selected surface lives on the button itself, so the label
  //               // keeps a real background behind it for contrast checking.
  //               indicator
  //                 ? isSelected && indicatorClassName
  //                 : "data-[selected=true]:bg-surface-brandMuted data-[selected=true]:border-border-brand data-[selected=true]:shadow-sm",
  //               tabClassName,
  //             )}
  //           >
  //             <span className="body-base relative z-10">
  //               {tab.label ?? tab.id}
  //             </span>
  //           </button>
  //         );
  //       })}
  //     </div>
  //   );
  // }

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
            className={cn(
              "flex-1 select-none",
              // The indicator is the selected surface; the tab itself stays clear
              indicator &&
                "relative isolate data-[selected=true]:border-transparent data-[selected=true]:bg-transparent data-[selected=true]:shadow-none",
              tabClassName,
            )}
          >
            {indicator ? (
              <SelectionIndicator
                className={cn(
                  "rounded-8r border-border-brand bg-surface-brandMuted pointer-events-none absolute inset-0 -z-1 border shadow-sm transition-[translate] duration-300 ease-out motion-reduce:transition-none",
                  indicatorClassName,
                )}
              />
            ) : null}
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
