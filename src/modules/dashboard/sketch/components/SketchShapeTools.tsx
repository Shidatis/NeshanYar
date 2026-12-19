"use client";
import type { SvgIcon } from "st/icons/icon.types";
import {
  predefinedShapeLabels,
  predefinedShapePath,
  type PredefinedShapeId,
} from "../tools/predefinedShapes";
import { useState } from "react";
import {
  IconAltArrowDown,
  IconEllipse,
  IconEllipsePill,
  IconPolygon,
  IconRectangle,
  IconStar,
  IconText,
  IconTriangle,
} from "icons";
import Button from "st/components/Button";
import ActionMenu from "st/components/ActionMenu";
import type { SketchToolbarToolId } from "../SketchToolbar";
import styles from "../SketchResponsiveControls.module.css";

const presetIcon = (id: PredefinedShapeId) =>
  function PresetIcon(props: SvgIcon) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        {...props}
      >
        <path d={predefinedShapePath(id, 20, 20)} transform="translate(2 2)" />
      </svg>
    );
  };
const presets = {
  roundedRectangle: {
    label: predefinedShapeLabels.roundedRectangle,
    icon: presetIcon("roundedRectangle"),
  },
  diamond: {
    label: predefinedShapeLabels.diamond,
    icon: presetIcon("diamond"),
  },
  hexagon: {
    label: predefinedShapeLabels.hexagon,
    icon: presetIcon("hexagon"),
  },
  octagon: {
    label: predefinedShapeLabels.octagon,
    icon: presetIcon("octagon"),
  },
  arrow: { label: predefinedShapeLabels.arrow, icon: presetIcon("arrow") },
  doubleArrow: {
    label: predefinedShapeLabels.doubleArrow,
    icon: presetIcon("doubleArrow"),
  },
  bentArrow: {
    label: predefinedShapeLabels.bentArrow,
    icon: presetIcon("bentArrow"),
  },
};

const shapes = {
  ...presets,
  text: { label: "متن", icon: IconText },
  rectangle: { label: "مستطیل", icon: IconRectangle },
  circle: { label: "دایره", icon: IconEllipse },
  ellipse: { label: "بیضی", icon: IconEllipsePill },
  triangle: { label: "مثلث", icon: IconTriangle },
  pentagon: { label: "5ضلعی", icon: IconPolygon },
  star: { label: "ستاره", icon: IconStar },
};
type ShapeId = keyof typeof shapes;
const families: { label: string; ids: ShapeId[] }[] = [
  { label: "متن", ids: ["text"] },
  { label: "چهارضلعی‌ها", ids: ["rectangle", "roundedRectangle", "diamond"] },
  { label: "دایره‌ای‌ها", ids: ["circle", "ellipse"] },
  { label: "چندضلعی‌ها", ids: ["triangle", "pentagon", "hexagon", "octagon"] },
  { label: "فلش‌ها", ids: ["arrow", "doubleArrow", "bentArrow"] },
  { label: "ستاره و نشان", ids: ["star"] },
];

function ShapeFamily({
  family,
  activeToolId,
  onToolChange,
  readOnly = false,
}: {
  family: (typeof families)[number];
  activeToolId: string;
  onToolChange: (id: SketchToolbarToolId) => void;
  readOnly?: boolean;
}) {
  const [lastUsed, setLastUsed] = useState(family.ids[0]);
  const active = family.ids.find((id) => id === activeToolId);
  const current = active ?? lastUsed;
  const { label, icon: Icon } = shapes[current];
  const showLabel = current === "text";
  const choose = (id: ShapeId) => {
    setLastUsed(id);
    onToolChange(id);
  };
  const mainButton = showLabel ? (
    <Button
      className={`${styles.toolButton} shadow-sm`}
      data-tool-id={current}
      aria-label={label}
      title={label}
      color={active ? "primary" : "ghost"}
      variant="outlined"
      iconRight={<Icon width={24} height={24} />}
      aria-pressed={!!active}
      planLocked={readOnly}
      planFeature="design"
      onPress={() => choose(current)}
    >
      <span className={styles.toolLabel}>{label}</span>
    </Button>
  ) : (
    <Button
      className={`${family.ids.length > 1 ? styles.familyMain : styles.toolButton} shadow-sm`}
      data-tool-id={current}
      aria-label={label}
      title={label}
      color={active ? "primary" : "ghost"}
      variant="outlined"
      icon={<Icon width={24} height={24} />}
      iconOnly
      aria-pressed={!!active}
      planLocked={readOnly}
      planFeature="design"
      onPress={() => choose(current)}
    />
  );
  if (family.ids.length === 1) return mainButton;
  return (
    <div role="group" aria-label={family.label} className={styles.shapeFamily}>
      {mainButton}
      <ActionMenu
        ariaLabel={family.label}
        className="[&_svg]:size-6 [&_svg]:shrink-0"
        items={family.ids.map((id) => ({
          id,
          label: shapes[id].label,
          icon: shapes[id].icon,
          planLocked: readOnly,
          planFeature: "design",
          onAction: () => choose(id),
        }))}
        trigger={
          <Button
            className={`${styles.familyArrow} shadow-sm`}
            color={active ? "primary" : "ghost"}
            variant="outlined"
            icon={<IconAltArrowDown width={14} height={14} />}
            iconOnly
            planLocked={readOnly}
      planFeature="design"
            aria-label={`انتخاب از ${family.label}`}
            title={family.label}
          ></Button>
        }
      />
    </div>
  );
}

export default function SketchShapeTools({
  activeToolId,
  onToolChange,
  readOnly = false,
}: {
  activeToolId: string;
  onToolChange: (id: SketchToolbarToolId) => void;
  readOnly?: boolean;
}) {
  return (
    <>
      {families.map((family) => (
        <ShapeFamily
          key={family.label}
          family={family}
          activeToolId={activeToolId}
          onToolChange={onToolChange}
          readOnly={readOnly}
        />
      ))}
    </>
  );
}
