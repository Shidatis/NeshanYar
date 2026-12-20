"use client";

import Badge from "st/components/Badge";
import Checkbox from "st/components/Form/Checkbox";
import Toggle from "st/components/Form/Toggle";
import { Column, MobileCardConfig, TableResponsive } from "st/components/Table";
import { GetApi, SendApi } from "st/constants/api";
import { useApiMutation } from "st/hooks/useApi";
import type {
  ProactiveRuleItem,
  ProactiveRuleKind,
  ProactiveRulePatchBody,
} from "./proactiveSupport.types";

type Props = {
  kind: ProactiveRuleKind;
};

const text = (value: unknown) =>
  typeof value === "string" && value.trim() ? value : "—";

const ProactiveManageTable = ({ kind }: Props) => {
  const { mutate: patchRule, isPending } = useApiMutation<
    unknown,
    ProactiveRulePatchBody
  >({
    url: "",
    method: "PATCH",
    invalidateQueries: [GetApi.adminProactiveSupportRules.key],
  });

  const saveRule = (
    row: ProactiveRuleItem,
    next: Partial<ProactiveRulePatchBody>,
  ) => {
    patchRule(
      {
        enabled: next.enabled ?? row.enabled,
        priority: next.priority ?? row.priority,
      },
      SendApi.adminProactiveSupportRule(kind, row.code),
    );
  };

  const priorityControl = (row: ProactiveRuleItem) => (
    <div className="gap-8x flex items-center">
      <Checkbox
        value={row.priority === "urgent"}
        isDisabled={isPending}
        onChange={(checked) =>
          saveRule(row, { priority: checked ? "urgent" : "normal" })
        }
      />
      {row.priority === "urgent" ? (
        <Badge color="accent" variant="outlined" size="sm">
          {row.priorityLabel || "فوری"}
        </Badge>
      ) : (
        <span className="body-base text-font-neutral">
          {row.priorityLabel || "عادی"}
        </span>
      )}
    </div>
  );

  const statusControl = (row: ProactiveRuleItem) => (
    <Toggle
      value={row.enabled}
      isDisabled={isPending}
      shape="rounded"
      activeText="فعال"
      inactiveText="غیرفعال"
      onChange={(enabled) => saveRule(row, { enabled })}
      aria-label="وضعیت"
    />
  );

  const mobileCard: MobileCardConfig<ProactiveRuleItem> = {
    title: {
      field: "title",
      render: ({ value }) => (
        <span className="text-font-brand">{text(value)}</span>
      ),
    },
    subtitle: {
      field: "groupTitle",
      label: "نوع",
      render: ({ value }) => text(value),
    },
    summary: [
      {
        field: "priority",
        label: "اولویت",
        render: ({ rowData }) => priorityControl(rowData),
      },
      {
        field: "enabled",
        label: "وضعیت",
        render: ({ rowData }) => statusControl(rowData),
      },
    ],
  };

  const columns: Column<ProactiveRuleItem>[] = [
    {
      field: "title",
      title: kind === "signal" ? "عنوان سیگنال" : "عنوان خطا",
      render: ({ value }) => (
        <span className="body-base text-font-brand">{text(value)}</span>
      ),
    },
    {
      field: "groupTitle",
      title: "نوع",
      render: ({ value }) => text(value),
    },
    {
      field: "priority",
      title: "اولویت",
      render: ({ rowData }) => priorityControl(rowData),
    },
    {
      field: "enabled",
      title: "وضعیت",
      render: ({ rowData }) => statusControl(rowData),
    },
  ];

  return (
    <TableResponsive columns={columns} mobile={mobileCard} rowKey="code" />
  );
};

export default ProactiveManageTable;
