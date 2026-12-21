import type {
  MetalsBreakdown,
  PricingModuleKey,
  PricingResult,
} from "./PricingResult.types";

export type PricingInputRow = { label: string; value: string };

export type PricingInputSection = {
  title: string;
  rows: PricingInputRow[];
};

/** What PricingResultModal can show. Missing calculate-only fields stay absent. */
export type PricingResultView = {
  id?: string;
  categoryDisplayName: string;
  layerModeDisplayName: string;
  modules: Partial<Record<PricingModuleKey, number>>;
  grandTotal: number;
  nesting?: PricingResult["nesting"];
  feeTraces?: PricingResult["feeTraces"];
  frontSmdCount?: number | null;
  backSmdCount?: number | null;
  metalsBreakdown?: MetalsBreakdown;
  calculationInputSections?: PricingInputSection[];
};

export type ProformaItemPricing = {
  priceCalculationId?: string;
  calculationInput?: unknown;
  calculationSnapshot?: unknown;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNesting = (value: unknown): value is PricingResult["nesting"] =>
  isRecord(value) && isRecord(value.areas) && isRecord(value.requestBody);

const isSnapshot = (
  value: unknown,
): value is {
  id?: unknown;
  categoryDisplayName: string;
  layerModeDisplayName: string;
  grandTotal: number;
  modules: Record<string, unknown>;
  nesting?: unknown;
  feeTraces?: unknown;
  frontSmdCount?: unknown;
  backSmdCount?: unknown;
} =>
  isRecord(value) &&
  typeof value.grandTotal === "number" &&
  Number.isFinite(value.grandTotal) &&
  isRecord(value.modules) &&
  typeof value.categoryDisplayName === "string" &&
  typeof value.layerModeDisplayName === "string";

const addRow = (rows: PricingInputRow[], label: string, value: unknown) => {
  if (value == null || value === "") return;
  if (typeof value === "number" && Number.isFinite(value)) {
    rows.push({ label, value: String(value) });
    return;
  }
  if (typeof value === "boolean") {
    rows.push({ label, value: value ? "بله" : "خیر" });
    return;
  }
  if (typeof value === "string") rows.push({ label, value });
};

const section = (
  title: string,
  rows: PricingInputRow[],
): PricingInputSection[] => (rows.length ? [{ title, rows }] : []);

/** Rows taken only from values that are actually present on calculationInput. */
export const calculationInputSections = (
  input: unknown,
): PricingInputSection[] => {
  if (!isRecord(input)) return [];

  const sections: PricingInputSection[] = [];

  const specs: PricingInputRow[] = [];
  addRow(specs, "آدرس فایل", input.fileAddress);
  sections.push(...section("مشخصات ورودی", specs));

  const layerRows = (layer: unknown, punchLabel: string) => {
    const rows: PricingInputRow[] = [];
    if (!isRecord(layer)) return rows;
    const material = isRecord(layer.material) ? layer.material : null;
    addRow(rows, "متریال", material?.materialName);
    addRow(rows, "برند", material?.brandName);
    addRow(rows, "ضخامت", material?.materialThickness);
    addRow(rows, "خش", layer.khash);
    addRow(rows, punchLabel, layer.enablePunch);
    return rows;
  };

  sections.push(
    ...section("لایه اول", layerRows(input.layer1, "پانچ لایه اول")),
  );
  sections.push(
    ...section("لایه دوم", layerRows(input.layer2, "پانچ لایه دوم")),
  );

  const edgeRows: PricingInputRow[] = [];
  if (isRecord(input.edge)) {
    const property = isRecord(input.edge.property) ? input.edge.property : null;
    addRow(edgeRows, "برند لبه", property?.brandName);
    addRow(edgeRows, "اندازه لبه", property?.edgeSize);
    addRow(edgeRows, "ضخامت لبه", property?.edgeThickness);
    addRow(edgeRows, "رنگ دوم لبه", property?.edgeColor2);
    addRow(edgeRows, "مدل اجرای لبه", property?.implementationModel);
    addRow(edgeRows, "پانچ لبه", input.edge.enablePunch);
  }
  sections.push(...section("لبه", edgeRows));

  const woodRows: PricingInputRow[] = [];
  if (isRecord(input.wood))
    addRow(woodRows, "ضخامت چوب", input.wood.materialThickness);
  sections.push(...section("چوب", woodRows));

  const pvcRows: PricingInputRow[] = [];
  if (isRecord(input.pvc)) {
    addRow(pvcRows, "PVC", input.pvc.enabled);
    addRow(pvcRows, "خش PVC", input.pvc.khash);
    const backlight = isRecord(input.pvc.backlight)
      ? input.pvc.backlight
      : null;
    addRow(pvcRows, "نور پشت PVC", backlight?.enabled);
    const nesting = isRecord(input.pvc.nesting) ? input.pvc.nesting : null;
    addRow(pvcRows, "حاشیه PVC", nesting?.margin);
  }
  sections.push(...section("PVC", pvcRows));

  const smdRows: PricingInputRow[] = [];
  if (isRecord(input.smd)) {
    addRow(smdRows, "SMD جلو", input.smd.enableFront);
    addRow(smdRows, "SMD پشت", input.smd.enableBack);
    const front = isRecord(input.smd.front) ? input.smd.front : null;
    const back = isRecord(input.smd.back) ? input.smd.back : null;
    addRow(smdRows, "برند SMD جلو", front?.brandName);
    addRow(smdRows, "برند SMD پشت", back?.brandName);
  }
  sections.push(...section("SMD", smdRows));

  const doughyRows: PricingInputRow[] = [];
  if (isRecord(input.doughy)) {
    addRow(doughyRows, "دوغی", input.doughy.enabled);
    addRow(doughyRows, "حاشیه دوغی", input.doughy.margin);
  }
  sections.push(...section("دوغی", doughyRows));

  const plasticRows: PricingInputRow[] = [];
  if (isRecord(input.metalPlastic)) {
    addRow(plasticRows, "پلاستیک فلز", input.metalPlastic.enabled);
    addRow(
      plasticRows,
      "اندازه لبه پلاستیک",
      input.metalPlastic.plasticEdgeSize,
    );
  }
  sections.push(...section("پلاستیک فلز", plasticRows));

  const ringRows: PricingInputRow[] = [];
  if (isRecord(input.doubleEdgeRing)) {
    addRow(ringRows, "رینگ دو لبه", input.doubleEdgeRing.enabled);
    addRow(ringRows, "اندازه رینگ", input.doubleEdgeRing.edgeSize);
  }
  sections.push(...section("رینگ دو لبه", ringRows));

  return sections;
};

const modulesFrom = (
  value: Record<string, unknown>,
): Partial<Record<PricingModuleKey, number>> => {
  const modules: Partial<Record<PricingModuleKey, number>> = {};
  for (const [key, amount] of Object.entries(value)) {
    if (typeof amount === "number" && Number.isFinite(amount)) {
      modules[key as PricingModuleKey] = amount;
    }
  }
  return modules;
};

const METALS_BREAKDOWN_KEYS = [
  "baseCost",
  "doughyCost",
  "assemblyCost",
  "metalPlasticCost",
  "doubleEdgeRingCost",
] as const satisfies readonly (keyof MetalsBreakdown)[];

const metalsBreakdownFrom = (value: unknown): MetalsBreakdown | undefined => {
  if (!isRecord(value)) return undefined;
  const breakdown: Partial<MetalsBreakdown> = {};
  for (const key of METALS_BREAKDOWN_KEYS) {
    const amount = value[key];
    if (typeof amount !== "number" || !Number.isFinite(amount)) return undefined;
    breakdown[key] = amount;
  }
  return breakdown as MetalsBreakdown;
};

const toViewFromSnapshot = (
  snapshot: {
    id?: unknown;
    categoryDisplayName: string;
    layerModeDisplayName: string;
    grandTotal: number;
    modules: Record<string, unknown>;
    nesting?: unknown;
    feeTraces?: unknown;
    frontSmdCount?: unknown;
    backSmdCount?: unknown;
    metalsBreakdown?: unknown;
  },
  extras?: { id?: string; input?: unknown },
): PricingResultView => {
  const view: PricingResultView = {
    categoryDisplayName: snapshot.categoryDisplayName,
    layerModeDisplayName: snapshot.layerModeDisplayName,
    grandTotal: snapshot.grandTotal,
    modules: modulesFrom(snapshot.modules),
  };

  if (typeof snapshot.id === "string" && snapshot.id) view.id = snapshot.id;
  else if (extras?.id) view.id = extras.id;

  if (isNesting(snapshot.nesting)) view.nesting = snapshot.nesting;
  if (Array.isArray(snapshot.feeTraces)) {
    view.feeTraces = snapshot.feeTraces as PricingResult["feeTraces"];
  }
  const metalsBreakdown = metalsBreakdownFrom(snapshot.metalsBreakdown);
  if (metalsBreakdown) view.metalsBreakdown = metalsBreakdown;
  const smdCount = (value: unknown): number | null | undefined => {
    if (typeof value === "number") return value;
    if (value === null) return null;
    return undefined;
  };
  if ("frontSmdCount" in snapshot) {
    const count = smdCount(snapshot.frontSmdCount);
    if (count !== undefined) view.frontSmdCount = count;
  }
  if ("backSmdCount" in snapshot) {
    const count = smdCount(snapshot.backSmdCount);
    if (count !== undefined) view.backSmdCount = count;
  }

  const calculationInputSectionsResult = calculationInputSections(
    extras?.input,
  );
  if (calculationInputSectionsResult.length) {
    view.calculationInputSections = calculationInputSectionsResult;
  }

  return view;
};

/** Builds the modal view from a calculate result or a proforma item already in memory. */
export const toPricingResultView = (
  source: unknown,
): PricingResultView | null => {
  if (!isRecord(source)) return null;

  if ("calculationSnapshot" in source) {
    if (!isSnapshot(source.calculationSnapshot)) return null;
    const id =
      typeof source.priceCalculationId === "string"
        ? source.priceCalculationId
        : undefined;
    return toViewFromSnapshot(source.calculationSnapshot, {
      id,
      input: source.calculationInput,
    });
  }

  if (isSnapshot(source)) return toViewFromSnapshot(source);

  if (isSnapshot(source.data)) return toViewFromSnapshot(source.data);

  return null;
};

export const readProformaItemPricing = (item: {
  priceCalculationId?: string | null;
  calculationInput?: unknown;
  calculationSnapshot?: unknown;
}): ProformaItemPricing => ({
  priceCalculationId: item.priceCalculationId ?? undefined,
  calculationInput: item.calculationInput,
  calculationSnapshot: item.calculationSnapshot,
});

export const canShowProductPricing = (item: {
  kind?: string | null;
  productTypeId?: string | null;
  priceCalculationId?: string | null;
  calculationInput?: unknown;
  calculationSnapshot?: unknown;
}) =>
  (item.kind === "product" || item.productTypeId === "product") &&
  toPricingResultView(item) != null;
