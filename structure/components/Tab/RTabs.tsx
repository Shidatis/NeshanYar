"use client";
import React, {
  ReactElement,
  ReactNode,
  useState,
  useSyncExternalStore,
} from "react";
import { Key } from "react-stately";
import { TabPanels, Tabs } from "react-aria-components";
import { Tab, TabList, TabPanel } from "./Tab";
import { cn } from "st/utils/utils";

// Location hash as an external store: "" on the server and during hydration,
// the real hash after mount and on every hashchange.
const subscribeHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
const getHash = () => window.location.hash;
const getServerHash = () => "";

export type RtabItemType = {
  id: Key;
  label?: string;
  render: ReactNode | ReactElement;
  isDisabled?: boolean;
  icon?: ReactNode;
};

export interface IRTabs {
  items: RtabItemType[];
  value?: Key;
  defaultValue?: Key;
  onSelectChange?: (value: Key) => void;
  ariaLabel?: string;
  className?: string;
  tabListClassName?: string;
  tabPanelClassName?: string;
  shape?: "rounded" | "default";
  variant?: "filled" | "underlined" | "outlined";
}

const RTabs: React.FC<IRTabs> = ({
  items,
  defaultValue,
  value,
  onSelectChange,
  ariaLabel,
  variant = "outlined",
  tabListClassName,
  shape = "default",
  tabPanelClassName,
}) => {
  const locationHash = useSyncExternalStore(
    subscribeHash,
    getHash,
    getServerHash,
  );
  const hash = items?.find((it) => it.id === locationHash)?.id;

  // Until the user picks a tab, follow defaultValue → matching hash → first item.
  const [pickedKey, onKeyChange] = useState<Key | undefined>(undefined);
  const selectedKey = value ?? pickedKey ?? defaultValue ?? hash ?? items?.[0]?.id;

  const onSelectionChange = (key) => {
    if (value === undefined) onKeyChange(key);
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
        className={cn("rounded-4 tab-list gap-2x flex overflow-x-auto overflow-y-hidden",tabListClassName)}
        style={{ scrollbarWidth: "none" }}
      >
        {items.map((tab) => (
          <Tab
          key={"header" + tab.id}
          id={tab.id}
          disabled={tab.isDisabled}
          variant={variant}
          shape={shape}
          className="h-11 min-w-fit select-none"
        >
          <span className="flex items-center justify-center gap-8x">
            {tab.icon && (
              <span className="flex shrink-0 items-center justify-center">
                {tab.icon}
              </span>
            )}
        
            <span>{tab.label ?? tab.id}</span>
          </span>
        </Tab>
        ))}
      </TabList>
      <TabPanels className={tabPanelClassName}>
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
