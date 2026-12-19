import type { ActionMenuItem } from "st/components/ActionMenu";
import type { PlanFeatureKey } from "./planAccess";

export const lockWriteActions = (
  items: ActionMenuItem[],
  locked: boolean,
  viewIds: readonly string[],
  planFeature: PlanFeatureKey,
): ActionMenuItem[] =>
  locked
    ? items.map((item) =>
        viewIds.includes(item.id)
          ? item
          : { ...item, planLocked: true, planFeature },
      )
    : items;
