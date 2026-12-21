---
name: dashboard-list
description: Build dashboard list pages using ListContainer.
---

<!-- نقشهٔ مرجع طلایی -->
| Need | Canonical file |
| --- | --- |
| Route + `ListContainer` page | `app/dashboard/customers/page.tsx` |
| Feature shell (header, sticky Add, KPIs) | `src/modules/dashboard/customers/Customers.tsx` (accounting: `AccountingParties.tsx` / `AccountingUsers.tsx`) |
| Standard search + dropdown + sort | `src/components/ListFiltersToolbar.tsx` via `src/modules/accounting/AccountingUserFilters.tsx` |
| Toolbar with several dropdowns | `src/modules/dashboard/tickets/TicketsList.tsx`, `src/modules/dashboard/sms-panel/SmsCampaigns.tsx` |
| Tag / tab filters | `src/modules/dashboard/customers/CustomerFilters.tsx`, `OpportunityFilters.tsx` |
| Table + desktop `عملیات` + mobile footer | `TableMenuAction` from `@/components/TableMenuAction` — refs: `PerformaInvoicesTable.tsx`, `CustomerTable.tsx`, `AccountingPartiesTable.tsx` |
| Empty state (no rows, no filters) | `TicketsList.tsx`, `SmsCampaigns.tsx` |

<!-- محدودهٔ درخواست و الگوهای موجود -->
- If anything is ambiguous, ask first — do not invent UI or details that are not in the request or an existing example.
- Before editing, read the golden-map files above that match the request. Follow their route and component boundaries.
- Use API-backed `ListContainer` and `TableResponsive`. Send search, filters, sort, and pagination through the API. If the API lacks a requested capability (e.g. exclude return invoices from the list), **ask / report the gap** — do not invent client-side row filters, wrap list context to drop items, or guess query params. Do not use `TableResponsiveOffline` or local filtering, sorting, or pagination.
- Keep the page limited to the requested columns, filters, and KPIs. Always include row actions by default (see below); the user will remove them if that list should have none. Use the shared table defaults for loading, errors, and empty results. Add explanatory text, selection prompts, or custom states only when requested or required by the existing flow.
- A request for an Add button alone covers the button and its placement. Add a form, modal, or API call only when the request includes that workflow.
- For scoped edits to an existing list, preserve the rest of the page and its shared components.
- When a list/header button or row action opens a modal, use `useModalRef` + `useModalController` (`st/hooks/ModalRef`) — not `useState` for `isOpen`. Follow `.agents/skills/dashboard-component/SKILL.md`.

<!-- کپی نکن -->
Do not copy these for new list filter/toolbar layout (legacy hand-rolled widths/breakpoints):

- `src/modules/admin/blog/list/AdminBlogFilter.tsx` — custom only for the `ComboboxData` piece; do not reuse its search `max-w`
- `src/modules/admin/tickets/AdminTicketFilters.tsx` — Tag layout only as a tag-filter reference, not for dropdown toolbars
- `src/modules/admin/users/AdminUserFilter.tsx` and other older admin `*Filter.tsx` files with one-off `min-w` / `max-w`

For proforma-style custom sort (newest / amount), follow `PerformaInvoicesFilter.tsx` which already uses `ListFiltersToolbar` with `sort` / `onSortChange`.

<!-- مسیر، داده و فیلتر -->
Follow `app/dashboard/customers/page.tsx`. Set route metadata and wrap the feature component in `ListContainer` from `st/components/ListContainer` using the resource URL and query key from `GetApi`. Connect filters via `useListContainer`. Set `urlFilterKeys` and `urlFilterPrefix` when filters should persist in the URL. `ListContainer` owns fetching and pagination and resets to page one on filter changes.

<!-- نوار فیلتر (سرچ / کمبو / سورت) -->
For search + dropdown filters + sort, use `ListFiltersToolbar` and `createListFilter` from `src/components/ListFiltersToolbar.tsx`. Do not hand-roll `SearchBar` / `FilterDropDown` / `SortToggle` layout, widths, or breakpoints. The toolbar measures its own width: search and every dropdown share one wrapping group and the same 14rem minimum, so any count wraps as a whole control. Each dropdown caps at 20rem; search takes the remaining space. Sort sits on the opposite side, aligned to the first row, once the toolbar is at least 40rem; otherwise every control is full-width stacked.

Pass `searchPlaceholder`, `filters` (via `createListFilter`), and `sortFilterKey` when the API uses `sort` instead of `sortDir`. For non-default sort options (e.g. newest / amount), pass `sortItems`, `sortLabels`, plus controlled `sort` and `onSortChange`. Title strings for `createListFilter` should include the clear/all label, e.g. `نقش کاربر: همه نقش‌ها`.

Use a custom filter layout only for Tag/tab filters or non-standard controls (e.g. async `ComboboxData`). Even then, do not invent one-off `max-w` / `min-w` on search or combos when `ListFiltersToolbar` can cover the search/sort parts.

<!-- هدر و دکمهٔ افزودن در موبایل -->
Place the icon and title on the right of the RTL desktop header. When requested, place the primary Add button on the left and pin it in a sticky top bar on mobile. If the request includes an Add workflow, use the same handler in both layouts. Follow the header and the mobile-only sticky bar in `src/modules/dashboard/customers/Customers.tsx` (or accounting: `AccountingParties.tsx` / `AccountingUsers.tsx`). Sticky Add and body are **siblings**, each with mobile `p-16x` — do not nest sticky inside a padded shell with `-m-16x`. Accounting bodies use `md:p-0` so `DashboardMainArea`’s `md:p-16x` is not doubled. Place requested KPIs and filters below the header, followed by the results.

<!-- جدول دسکتاپ، کارت موبایل و عملیات ردیف -->
Define desktop columns and a mobile card layout that share the same list data and pagination.

Omit row-selection controls shown in mockups, including checkboxes and Select buttons, unless the user requests a selection workflow.

**Dates and numbers in list cells:** use the column/summary format options (`hasDateFormatter`, optional `hasTime`, and `hasSeparator`) from `Column` / `MobileCardConfig` instead of per-file helpers (`formatDate`, `formatAmount`, `toJalali` in `render`, `formatNumber` wrappers). Use `hasDateFormatter` for date fields and `hasSeparator` for numeric fields (e.g. amounts); they are mutually exclusive on one field. Add a custom `render` only when the cell needs extra markup (badge, link, unit suffix such as `ریال`) that the options cannot express. Reference: `field: "dueDate", hasDateFormatter: true` in `AccountingFundChequesTable.tsx`.

By default, every list gets row actions on both desktop and mobile—even when the request does not mention actions.

**Desktop must use `TableMenuAction`** (`@/components/TableMenuAction`): last column `field: "ac"`, `title: "عملیات"`, `render` returns `<TableMenuAction items={...} ariaLabel="..." />`. Do not replace it with a lone icon `Button`, plain `ActionMenu`, or custom kebab. Share one `rowActions(row)` (or equivalent) so desktop menu items and mobile footer buttons stay in sync. Mobile: the same actions in `mobile.footer` as a button stack (`PerformaInvoicesTable` / `CustomerTable` / `AccountingPartiesTable`). Wire placeholders when concrete handlers are not specified yet; do not omit the column or footer. Only skip actions if the user explicitly says the list has none.

When rows have a detail page, use `TableResponsive`'s `onRowClick` to open it. Keep menu actions independent of row navigation. Use `useApiMutation` with `invalidateQueries` targeting the affected list key when actions mutate data. Preserve specialized views such as the sales opportunity board.

<!-- چک‌لیست entی (قبل از اتمام کار لیست) -->
Confirm all of the following:

1. Filters use `ListFiltersToolbar` (or an allowed Tag/`ComboboxData` exception)—no new hand-rolled search/combo widths.
2. Desktop `عملیات` uses `TableMenuAction` (`field: "ac"`); mobile `footer` mirrors the same actions (unless the user forbade actions).
3. Search, filters, sort, and pagination go through the API / `ListContainer`—no local list filtering.
4. Digits stay ASCII `0-9`—do not convert them to Persian digits.
5. No copy from the Do-not-copy filter files above for toolbar layout.
