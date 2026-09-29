"use client";

import React, {
  ReactElement,
  ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Key } from "react-stately";
import { TabPanels, Tabs } from "react-aria-components";
import { Tab, TabList, TabPanel } from "./Tab";
import { cn } from "st/utils/utils";

export type RUnderlineTabItemType = {
  id: Key;
  label?: string;
  render?: ReactNode | ReactElement;
  isDisabled?: boolean;
};

export interface IRUnderlineTabs {
  items: RUnderlineTabItemType[];
  defaultValue?: Key;
  value?: Key;
  onSelectChange?: (value: Key) => void;
  ariaLabel?: string;
  className?: string;
  tabListClassName?: string;
  tabPanelClassName?: string;
}

const TAB_MIN_WIDTH = 100;

/** Same as max(minWidth, content): floor at TAB_MIN_WIDTH, never shrink below the label. */
const underlineTabStyle = {
  flexGrow: 1,
  flexShrink: 0,
  flexBasis: "auto",
  minWidth: TAB_MIN_WIDTH,
} as const;

const RUnderlineTabs: React.FC<IRUnderlineTabs> = ({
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
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState({ left: 0, width: 0 });
  const [canSlide, setCanSlide] = useState(false);

  const onSelectionChange = (key: Key) => {
    if (value === undefined) setSelectedKey(key);
    onSelectChange?.(key);
  };

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const measure = () => {
      const selected = list.querySelector<HTMLElement>(
        '[role="tab"][data-selected="true"]',
      );
      if (!selected) return;
      setIndicator({
        left: selected.offsetLeft,
        width: selected.offsetWidth,
      });
    };

    measure();
    const frame = requestAnimationFrame(() => setCanSlide(true));
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    list
      .querySelectorAll('[role="tab"]')
      .forEach((tab) => observer.observe(tab));

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [currentKey, items]);

  const hasPanels = items.some((tab) => tab.render != null);

  return (
    <Tabs
      selectedKey={currentKey}
      onSelectionChange={onSelectionChange}
      className={cn("w-full min-w-0 max-w-full", className)}
    >
      <div
        ref={listRef}
        className="no-scrollbar relative w-full overflow-x-auto"
      >
        <TabList
          aria-label={ariaLabel}
          className={cn("flex w-full items-center", tabListClassName)}
        >
          {items.map((tab) => (
            <Tab
              key={"header" + String(tab.id)}
              id={tab.id}
              disabled={tab.isDisabled}
              variant="underlineBar"
              className="select-none"
              style={underlineTabStyle}
            >
              {tab.label ?? tab.id}
            </Tab>
          ))}
        </TabList>
        <span
          aria-hidden
          className={cn(
            "bg-border-brand pointer-events-none absolute bottom-0 z-[1] h-[2.5px]",
            canSlide &&
              "transition-[left,width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          )}
          style={{ left: indicator.left, width: indicator.width }}
        />
      </div>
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

export default RUnderlineTabs;
