"use client";

import type { DashboardResponse } from "@/modules/dashboard/home/dashboard.types";
import {
  unwrapSalesOpList,
  type SalesOpAction,
  type SalesOpListResponse,
} from "@/modules/dashboard/opportunity/opportunity.types";
import {
  IconAdd,
  IconArrowLeft,
  IconCalendar,
  IconClockCircle,
  IconClose,
  IconHome,
  IconMagnifer,
  IconTarget,
  IconUsersGroupTwoRounded,
} from "icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
} from "react";
import { ResponsiveModal } from "st/components/Modal/ResponsiveModal";
import Spinner from "st/components/Spinner";
import { UserNavConfig } from "st/constants/Sidebar";
import { GetApi } from "st/constants/api";
import { AllTab, type TabKey } from "st/constants/tabular";
import { useApiQuery } from "st/hooks/useApi";
import type { SvgIcon } from "st/icons/icon.types";
import { useUserStore } from "st/store/user";
import { filterNavByAccess, getNavLink } from "st/utils/navigation";
import { formatNumber } from "st/utils/parser";
import { cn } from "st/utils/utils";
import { filterReportAssistantNav } from "@/modules/dashboard/subscription/filterReportAssistantNav";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";
import { useReportAssistantAccess } from "@/modules/dashboard/subscription/useReportAssistantAccess";
import { useNotifyPlanLock } from "@/modules/dashboard/subscription/planLockNotice";
import {
  matchesSearch,
  normalizeSearch,
  clearRecents,
  isSameOriginHref,
  readRecentItems,
  removeRecent,
  saveRecentItem,
  type PaletteItemKind,
  type PaletteRecentItem,
} from "./paletteUtils";
import { Kbd } from "./Kbd";
import { isModified } from "./paletteHotkey";
import { useCommandPaletteStore } from "./useCommandPaletteStore";

const MIN_REMOTE_SEARCH = 2;
/** Inside the customers / opportunities tab one letter is enough. */
const MIN_SCOPED_SEARCH = 1;
const SEARCH_DEBOUNCE_MS = 250;
const REMOTE_LIMIT = 5;
const SCOPED_LIMIT = 10;
const FOLLOW_UP_LIMIT = 5;
const RECENT_ID_PREFIX = "recent:";
/** Customers list syncs its filters with the URL under the `f_` prefix. */
const CUSTOMERS_SEARCH_PARAM = "f_search";

type PaletteIcon = ComponentType<SvgIcon>;

type PaletteItem = PaletteRecentItem & { icon: PaletteIcon };

type PaletteSection = {
  id: string;
  title: string;
  items: PaletteItem[];
  status?: "loading" | "error";
};

type ChipTone = PaletteItemKind | "recent";

type PaletteScope =
  "all" | "pages" | "customers" | "opportunities" | "followUps";

/** One tint per result type so rows are recognisable at a glance. */
const CHIP_TONES: Record<ChipTone, string> = {
  page: "bg-surface-subtle text-font-neutralDark",
  action: "bg-surface-accentSubtle text-font-accent",
  customer: "bg-surface-infoSubtle text-font-info",
  opportunity: "bg-surface-successSubtle text-font-success",
  followUp: "bg-surface-warningSubtle text-font-warning",
  viewAll: "bg-surface-subtle text-font-neutral",
  recent: "bg-surface-secondarySubtle text-font-secondary",
};

/** Section id → tone and header icon, so headers carry their type's colour. */
const SECTION_STYLES: Record<string, { tone: ChipTone; icon: PaletteIcon }> = {
  recent: { tone: "recent", icon: IconClockCircle },
  followUps: { tone: "followUp", icon: IconCalendar },
  actions: { tone: "action", icon: IconAdd },
  pages: { tone: "page", icon: IconHome },
  customers: { tone: "customer", icon: IconUsersGroupTwoRounded },
  opportunities: { tone: "opportunity", icon: IconTarget },
};

const SECTION_LABEL_TONES: Partial<Record<ChipTone, string>> = {
  recent: "text-font-secondary",
  followUp: "text-font-warning",
  action: "text-font-accent",
  page: "text-font-neutralDark",
  customer: "text-font-info",
  opportunity: "text-font-success",
};

/** «مشاهده همه» rows: a light tint of their section, a deeper one when active. */
const VIEW_ALL_TONES: Partial<
  Record<ChipTone, { idle: string; active: string }>
> = {
  customer: {
    idle: "bg-surface-infoSubtle text-font-info",
    active: "bg-surface-infoMuted text-font-info border-border-info",
  },
  opportunity: {
    idle: "bg-surface-successSubtle text-font-success",
    active: "bg-surface-successMuted text-font-success border-border-success",
  },
};

const VIEW_ALL_FALLBACK = {
  idle: "bg-surface-subtle text-font-neutralDark",
  active: "bg-surface-muted text-font-default border-border-strong",
};

const SCOPE_TABS: {
  id: PaletteScope;
  label: string;
  icon: PaletteIcon;
  activeClassName: string;
}[] = [
  {
    id: "all",
    label: "همه",
    icon: IconMagnifer,
    activeClassName: "bg-surface-brandSubtle text-font-brand",
  },

  {
    id: "customers",
    label: "مشتری‌ها",
    icon: IconUsersGroupTwoRounded,
    activeClassName: CHIP_TONES.customer,
  },
  {
    id: "opportunities",
    label: "فرصت‌های فروش",
    icon: IconTarget,
    activeClassName: CHIP_TONES.opportunity,
  },
  {
    id: "followUps",
    label: "پیگیری‌ها",
    icon: IconCalendar,
    activeClassName: CHIP_TONES.followUp,
  },
  {
    id: "pages",
    label: "صفحه‌ها",
    icon: IconHome,
    activeClassName: CHIP_TONES.page,
  },
];

type CustomerHit = {
  id: string;
  fullName: string;
  primaryPhone?: string;
};

type CustomerListResponse = {
  data?: CustomerHit[] | { items?: CustomerHit[] };
};

const unwrapCustomers = (response?: CustomerListResponse): CustomerHit[] => {
  const data = response?.data;
  const items = Array.isArray(data) ? data : data?.items;
  return Array.isArray(items) ? items : [];
};

/** GET /actions?search= item: a follow-up plus its customer. */
type ActionHit = SalesOpAction & {
  customerId?: string | null;
  customerName?: string | null;
};

type ActionPage = { total?: number; page?: number; items?: ActionHit[] };

/** `{ total, page, limit, items }`, with or without the `data` wrapper. */
type ActionSearchResponse = ActionPage & { data?: ActionPage | ActionHit[] };

const unwrapActions = (response?: ActionSearchResponse): ActionHit[] => {
  const data = response?.data;
  const items = Array.isArray(data) ? data : (data?.items ?? response?.items);
  return Array.isArray(items) ? items : [];
};

const QUICK_ACTIONS: { access: TabKey; label: string; href: string }[] = [
  {
    access: "customers",
    label: "ثبت مشتری جدید",
    href: `${AllTab.customers.link}?new=1`,
  },
  {
    access: "Opportunity",
    label: "ثبت فرصت فروش جدید",
    href: `${AllTab.Opportunity.link}?new=1`,
  },
  {
    access: "performaInvoices",
    label: "صدور پیش‌فاکتور",
    href: AllTab.performaInvoicesForm.link,
  },
];

/** Result rows only; the «مشاهده همه» row isn't a result. */
const countOf = (section: PaletteSection) =>
  section.items.filter((item) => item.kind !== "viewAll").length;

function useNavEntries() {
  const user = useUserStore((state) => state.user);
  const { canAccess } = useReportAssistantAccess();

  return useMemo(() => {
    const keys = new Set<TabKey>();
    const pages: PaletteItem[] = [];

    const navItems = filterReportAssistantNav(UserNavConfig, canAccess);
    filterNavByAccess(navItems, AllTab, user).forEach((item) => {
      [item.key, ...(item.children ?? [])].forEach((key) => {
        keys.add(key);
        const href = getNavLink(key);
        if (!href) return;
        pages.push({
          id: `page:${key}`,
          kind: "page",
          label: AllTab[key].label,
          href,
          icon: item.icon ?? IconArrowLeft,
        });
      });
    });

    return { keys, pages };
  }, [canAccess, user]);
}

const PaletteContent = ({ onClose }: { onClose: () => void }) => {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus the combobox on open (instead of autoFocus); the Dialog keeps focus inside.
  useEffect(() => {
    inputRef.current?.focus();
  }, []);
  const user = useUserStore((state) => state.user);
  const { canOperate } = usePlanAccess();
  const canWriteCrm = canOperate("crm");
  const notifyPlanLock = useNotifyPlanLock();
  // Recents are per user and workspace; nothing is read or saved without a user.
  const recentScope = user
    ? `${user.id}:${user.activeWorkspace?.id ?? "none"}`
    : null;

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [scope, setScope] = useState<PaletteScope>("all");
  const [recentState, setRecentState] = useState(() => ({
    scope: recentScope,
    items: recentScope ? readRecentItems(recentScope) : [],
  }));
  // Scope changed (user loaded or workspace switched): re-read during render.
  if (recentState.scope !== recentScope) {
    setRecentState({
      scope: recentScope,
      items: recentScope ? readRecentItems(recentScope) : [],
    });
  }
  const recentItems = recentState.items;
  const setRecentItems = (items: PaletteRecentItem[]) =>
    setRecentState({ scope: recentScope, items });

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedQuery(query),
      SEARCH_DEBOUNCE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [query]);

  const term = normalizeSearch(query);
  const remoteTerm = normalizeSearch(debouncedQuery);
  const isScoped = scope !== "all";
  const minRemoteSearch = isScoped ? MIN_SCOPED_SEARCH : MIN_REMOTE_SEARCH;
  const remoteLimit = isScoped ? SCOPED_LIMIT : REMOTE_LIMIT;
  const showRemote = term.length >= minRemoteSearch;
  const canFetchRemote = remoteTerm.length >= minRemoteSearch;
  const isDebouncing = term !== remoteTerm;
  const inScope = (target: PaletteScope) => scope === "all" || scope === target;

  const { keys, pages } = useNavEntries();
  const { canAccess: canAccessReportAssistant } = useReportAssistantAccess();
  const canSeeCustomers = keys.has("customers");
  const canSeeOpportunities = keys.has("Opportunity");
  const wantsCustomers = canSeeCustomers && inScope("customers");
  const wantsOpportunities = canSeeOpportunities && inScope("opportunities");
  const wantsFollowUps = canSeeOpportunities && inScope("followUps");

  const tabs = SCOPE_TABS.filter(
    (tab) =>
      (tab.id !== "customers" || canSeeCustomers) &&
      ((tab.id !== "opportunities" && tab.id !== "followUps") ||
        canSeeOpportunities),
  );

  const customersQuery = useApiQuery<CustomerListResponse>({
    url: GetApi.customers.url,
    queryKey: [...GetApi.customers.key, "command-palette"],
    params: { search: remoteTerm, limit: remoteLimit },
    queryOptions: { enabled: wantsCustomers && canFetchRemote },
    hasToast: false,
  });

  const opportunitiesQuery = useApiQuery<SalesOpListResponse>({
    url: GetApi.salesOp.url,
    queryKey: [...GetApi.salesOp.key, "command-palette"],
    params: { search: remoteTerm },
    queryOptions: { enabled: wantsOpportunities && canFetchRemote },
    hasToast: false,
  });

  const actionsQuery = useApiQuery<ActionSearchResponse>({
    url: GetApi.actions.url,
    queryKey: [...GetApi.actions.key, "command-palette"],
    params: { search: remoteTerm, limit: remoteLimit },
    queryOptions: { enabled: wantsFollowUps && canFetchRemote },
    hasToast: false,
  });

  // No term yet: today's follow-ups. Same key as the home page's useDashboard,
  // so an opened palette reuses its cache.
  const dashboardQuery = useApiQuery<DashboardResponse>({
    url: GetApi.dashboard.url,
    queryKey: GetApi.dashboard.key,
    queryOptions: { enabled: wantsFollowUps && !term },
    hasToast: false,
  });
  const todayTasks = dashboardQuery.data?.data.todayTasks;

  // Plain render-time build; the React Compiler memoises it.
  const { sections, counts } = (() => {
    const remoteStatus = (isError: boolean, isFetching: boolean) =>
      isError ? "error" : isFetching || isDebouncing ? "loading" : undefined;

    const actions: PaletteItem[] = QUICK_ACTIONS.filter(
      (action) =>
        keys.has(action.access) && matchesSearch(term, action.label),
    ).map((action) => ({
      id: `action:${action.href}`,
      kind: "action",
      label: action.label,
      href: action.href,
      icon: IconAdd,
    }));

    const matchedPages = pages.filter((page) =>
      matchesSearch(term, page.label),
    );

    // Without a term: today's follow-ups from the dashboard.
    const todayList = wantsFollowUps && !term ? (todayTasks ?? []) : [];
    const todayFollowUps: PaletteItem[] = (
      isScoped ? todayList : todayList.slice(0, FOLLOW_UP_LIMIT)
    ).map((task) => ({
      id: `followUp:${task.id}`,
      kind: "followUp",
      label: task.title,
      description: [task.salesOpportunityTitle, task.customerName]
        .filter(Boolean)
        .join(" · "),
      href: AllTab.opportunityActionDetail.link(
        task.salesOpportunityId,
        task.id,
      ),
      icon: IconCalendar,
    }));

    const result: PaletteSection[] = [];
    const tabCounts: Partial<Record<PaletteScope, number>> = {};
    const push = (section: PaletteSection) => {
      if (section.items.length || section.status) result.push(section);
    };
    // With a term: server search over all follow-ups (GET /actions?search=).
    const actionHits = unwrapActions(actionsQuery.data)
      .filter((action) => action.salesOpportunityId)
      .slice(0, remoteLimit);
    const searchedFollowUps: PaletteItem[] = actionHits.map((action) => ({
      id: `followUp:${action.id}`,
      kind: "followUp",
      label: action.title,
      description: [action.salesOpportunityTitle, action.customerName]
        .filter(Boolean)
        .join(" · "),
      href: AllTab.opportunityActionDetail.link(
        action.salesOpportunityId ?? "",
        action.id,
      ),
      icon: IconCalendar,
    }));

    const followUpsSection = (): PaletteSection =>
      term
        ? {
            id: "followUps",
            title: "پیگیری‌ها",
            items: showRemote && wantsFollowUps ? searchedFollowUps : [],
            status:
              showRemote && wantsFollowUps
                ? remoteStatus(actionsQuery.isError, actionsQuery.isFetching)
                : undefined,
          }
        : {
            id: "followUps",
            title: "پیگیری‌های امروز",
            items: todayFollowUps,
            status: dashboardQuery.isError
              ? "error"
              : dashboardQuery.isLoading
                ? "loading"
                : undefined,
          };

    if (term) {
      tabCounts.pages = matchedPages.length + actions.length;
      if (showRemote && wantsFollowUps && actionsQuery.data && !isDebouncing)
        tabCounts.followUps = actionHits.length;
    }

    if (!term && !isScoped) {
      push({
        id: "recent",
        title: "اخیر",
        items: recentItems
          .filter(
            (item) =>
              canAccessReportAssistant ||
              !item.href.startsWith("/dashboard/report-assistant"),
          )
          .map((item) => ({
            ...item,
            id: `${RECENT_ID_PREFIX}${item.id}`,
            icon: IconClockCircle,
          })),
      });
      push(followUpsSection());
      push({ id: "actions", title: "دسترسی سریع", items: actions });
      push({ id: "pages", title: "صفحات", items: matchedPages });
      return { sections: result, counts: tabCounts };
    }

    if (!isScoped || scope === "pages") {
      push({ id: "pages", title: "صفحات", items: matchedPages });
      push({ id: "actions", title: "دسترسی سریع", items: actions });
    }

    if (showRemote && wantsCustomers) {
      const hits = unwrapCustomers(customersQuery.data).slice(0, remoteLimit);
      if (customersQuery.data && !isDebouncing)
        tabCounts.customers = hits.length;
      const items: PaletteItem[] = hits.map((customer) => ({
        id: `customer:${customer.id}`,
        kind: "customer",
        label: customer.fullName || "—",
        description: customer.primaryPhone,
        href: `${AllTab.customers.link}/${customer.id}`,
        icon: IconUsersGroupTwoRounded,
      }));
      if (hits.length) {
        items.push({
          id: "viewAll:customers",
          kind: "viewAll",
          label: "مشاهده همه",
          href: `${AllTab.customers.link}?${CUSTOMERS_SEARCH_PARAM}=${encodeURIComponent(remoteTerm)}`,
          icon: IconMagnifer,
        });
      }
      push({
        id: "customers",
        title: "مشتریان",
        items,
        status: remoteStatus(customersQuery.isError, customersQuery.isFetching),
      });
    }

    if (showRemote && wantsOpportunities) {
      const hits = (unwrapSalesOpList(opportunitiesQuery.data)?.columns ?? [])
        .flatMap((column) => column.items)
        .slice(0, remoteLimit);
      if (opportunitiesQuery.data && !isDebouncing) {
        tabCounts.opportunities = hits.length;
      }
      const items: PaletteItem[] = hits.map((opportunity) => ({
        id: `opportunity:${opportunity.id}`,
        kind: "opportunity",
        label: opportunity.title,
        description: opportunity.customerName ?? undefined,
        href: AllTab.opportunityDetail.link(opportunity.id),
        icon: IconTarget,
      }));
      if (hits.length) {
        items.push({
          id: "viewAll:opportunities",
          kind: "viewAll",
          label: "مشاهده همه",
          href: `${AllTab.Opportunity.link}?search=${encodeURIComponent(remoteTerm)}`,
          icon: IconMagnifer,
        });
      }
      push({
        id: "opportunities",
        title: "فرصت‌های فروش",
        items,
        status: remoteStatus(
          opportunitiesQuery.isError,
          opportunitiesQuery.isFetching,
        ),
      });
    }

    if (!isScoped || scope === "followUps") push(followUpsSection());
    return { sections: result, counts: tabCounts };
  })();

  const flatItems = sections.flatMap((section) => section.items);
  const active = flatItems.length
    ? Math.min(activeIndex, flatItems.length - 1)
    : -1;
  const optionId = (item: PaletteItem) => `${listId}-${item.id}`;
  const activeOptionId = active >= 0 ? optionId(flatItems[active]) : undefined;
  const isRemoteScope = scope === "customers" || scope === "opportunities";
  const showTypeHint = isRemoteScope && !term;
  const isEmpty =
    (Boolean(term) || (isScoped && !isRemoteScope)) &&
    !flatItems.length &&
    !sections.some((section) => section.status);
  const tabId = (id: PaletteScope) => `${listId}-tab-${id}`;
  const sectionLabelId = (id: string) => `${listId}-section-${id}`;
  const activeTab = tabs.find((tab) => tab.id === scope) ?? tabs[0];

  const selectScope = (next: PaletteScope) => {
    setScope(next);
    setActiveIndex(0);
  };

  useEffect(() => {
    document
      .getElementById(tabId(scope))
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope]);

  useEffect(() => {
    if (activeOptionId) {
      document
        .getElementById(activeOptionId)
        ?.scrollIntoView({ block: "nearest" });
    }
  }, [activeOptionId]);

  const remember = ({ id, kind, label, description, href }: PaletteItem) => {
    if (kind === "viewAll" || !recentScope) return;
    saveRecentItem(recentScope, {
      id: id.startsWith(RECENT_ID_PREFIX)
        ? id.slice(RECENT_ID_PREFIX.length)
        : id,
      kind,
      label,
      // Customer descriptions are phone numbers: don't persist them.
      description: kind === "customer" ? undefined : description,
      href,
    });
  };

  const isRecentItem = (item?: PaletteItem) =>
    Boolean(item?.id.startsWith(RECENT_ID_PREFIX));
  const activeIsRecent = isRecentItem(flatItems[active]);

  const removeRecentItem = (item: PaletteItem) => {
    const index = flatItems.indexOf(item);
    if (!recentScope) return;
    setRecentItems(removeRecent(recentScope, item.href));
    // Keep the highlight on the same visual row (or the one that moved into it).
    if (index >= 0 && index < active) setActiveIndex(active - 1);
  };

  const clearRecentItems = () => {
    if (recentScope) clearRecents(recentScope);
    setRecentItems([]);
    setActiveIndex(0);
  };

  const openItem = (item: PaletteItem, inNewTab: boolean) => {
    if (!isSameOriginHref(item.href)) return;
    if (item.kind === "action" && !canWriteCrm) {
      notifyPlanLock?.("crm");
      return;
    }
    remember(item);
    onClose();
    if (inNewTab) window.open(item.href, "_blank", "noopener,noreferrer");
    else router.push(item.href);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;

    if (event.key === "Tab" && !event.altKey && !isModified(event)) {
      event.preventDefault();
      const current = tabs.findIndex((tab) => tab.id === scope);
      const step = event.shiftKey ? -1 : 1;
      selectScope(tabs[(current + step + tabs.length) % tabs.length].id);
      return;
    }

    if (!flatItems.length) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActiveIndex((active + step + flatItems.length) % flatItems.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      openItem(flatItems[active], isModified(event));
    } else if (
      activeIsRecent &&
      (event.key === "Delete" || (event.key === "Backspace" && event.shiftKey))
    ) {
      event.preventDefault();
      removeRecentItem(flatItems[active]);
    }
  };

  return (
    <>
      <div className="border-border-subtle focus-within:border-border-brand bg-surface-defaultWhite rounded-8r gap-8x px-12x flex h-13 shrink-0 items-center border transition-colors">
        <IconMagnifer className="text-font-brand size-6 shrink-0" />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            isScoped
              ? `جستجو در ${activeTab.label} ...`
              : "جستجو مشتری، فرصت فروش، صفحه و ..."
          }
          role="combobox"
          aria-label="جستجوی سریع"
          aria-expanded
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          className="body-base text-font-default placeholder:text-font-neutral min-w-0 flex-1 bg-transparent outline-none"
        />
        <Kbd className="hidden md:inline-flex">Esc</Kbd>
      </div>

      <div
        role="tablist"
        aria-label="دسته‌بندی جستجو"
        className="gap-4x flex shrink-0 [scrollbar-width:none] overflow-x-auto"
      >
        {tabs.map((tab) => {
          const isSelected = tab.id === scope;
          const Icon = tab.icon;
          const count = counts[tab.id];

          return (
            <button
              key={tab.id}
              id={tabId(tab.id)}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={listId}
              tabIndex={-1}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => selectScope(tab.id)}
              className={cn(
                "body-xs rounded-8r gap-4x px-8x flex h-8 shrink-0 cursor-pointer items-center border transition-colors",
                isSelected
                  ? cn("border-transparent", tab.activeClassName)
                  : "border-border-subtle text-font-neutral hover:border-border-strong",
              )}
            >
              {isSelected ? <Icon className="size-4 shrink-0" /> : null}
              {tab.label}
              {count !== undefined ? (
                <span className="opacity-70">{formatNumber(count)}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div
        id={listId}
        role="listbox"
        aria-label="نتایج جستجو"
        className="gap-12x flex flex-col md:max-h-[min(60vh,28rem)] md:overflow-y-auto"
      >
        {sections.map((section) => {
          const sectionStyle = SECTION_STYLES[section.id];
          const sectionTone = sectionStyle?.tone ?? "page";
          const SectionIcon = sectionStyle?.icon ?? IconMagnifer;
          const viewAllTone = VIEW_ALL_TONES[sectionTone] ?? VIEW_ALL_FALLBACK;

          return (
            <div
              key={section.id}
              role="group"
              aria-labelledby={sectionLabelId(section.id)}
              className="gap-4x border-border-subtle not-first:pt-12x flex flex-col not-first:border-t"
            >
              {/* Sticky header: not an option; only «پاک کردن همه» is interactive. */}
              <div className="bg-surface-subtle rounded-8r gap-8x px-8x py-4x sticky top-0 z-1 flex items-center select-none">
                <span
                  aria-hidden
                  className={cn(
                    "rounded-6r flex size-5 shrink-0 items-center justify-center",
                    CHIP_TONES[sectionTone],
                  )}
                >
                  <SectionIcon className="size-3.5" />
                </span>
                <span
                  id={sectionLabelId(section.id)}
                  className={cn("body-Bxs", SECTION_LABEL_TONES[sectionTone])}
                >
                  {section.title}
                </span>
                {countOf(section) ? (
                  <span
                    aria-hidden
                    className="body-xs text-font-neutral bg-surface-defaultWhite rounded-6r px-4x ms-auto"
                  >
                    {formatNumber(countOf(section))}
                  </span>
                ) : null}
                {section.id === "recent" ? (
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-label="پاک کردن همه اخیرها"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={clearRecentItems}
                    className="body-xs text-font-neutral hover:text-font-error cursor-pointer transition-colors"
                  >
                    پاک کردن همه
                  </button>
                ) : null}
              </div>
              {section.items.map((item) => {
                const index = flatItems.indexOf(item);
                const isActive = index === active;
                const Icon = item.icon;
                const tone: ChipTone = item.id.startsWith(RECENT_ID_PREFIX)
                  ? "recent"
                  : item.kind;

                if (item.kind === "viewAll") {
                  return (
                    <Link
                      key={item.id}
                      id={optionId(item)}
                      href={item.href}
                      role="option"
                      aria-selected={isActive}
                      tabIndex={-1}
                      onMouseMove={() => setActiveIndex(index)}
                      onClick={(event) => {
                        if (!isModified(event) && !event.shiftKey) onClose();
                      }}
                      className={cn(
                        "rounded-8r gap-8x px-12x py-8x mt-4x flex items-center justify-center border transition-colors",
                        isActive
                          ? viewAllTone.active
                          : cn("border-transparent", viewAllTone.idle),
                      )}
                    >
                      <span className="body-Mbase truncate">
                        {item.label} {section.title}
                      </span>
                      <IconArrowLeft className="size-4 shrink-0" />
                    </Link>
                  );
                }

                const isRecent = isRecentItem(item);

                const row = (
                  <Link
                    key={item.id}
                    id={optionId(item)}
                    href={item.href}
                    role="option"
                    aria-selected={isActive}
                    tabIndex={-1}
                    onMouseMove={() => setActiveIndex(index)}
                    onClick={(event) => {
                      if (item.kind === "action" && !canWriteCrm) {
                        event.preventDefault();
                        notifyPlanLock?.("crm");
                        return;
                      }
                      remember(item);
                      if (!isModified(event) && !event.shiftKey) onClose();
                    }}
                    className={cn(
                      "rounded-8r gap-12x p-8x before:bg-border-brand before:inset-y-8x relative flex min-w-0 items-center before:absolute before:start-0 before:w-1 before:rounded-full before:opacity-0 before:transition-opacity",
                      isRecent && "pe-10",
                      isActive
                        ? "bg-surface-brandSubtle text-font-brand before:opacity-100"
                        : "text-font-default",
                    )}
                  >
                    <span
                      className={cn(
                        "rounded-8r flex size-8 shrink-0 items-center justify-center",
                        CHIP_TONES[tone],
                      )}
                    >
                      <Icon className="size-4.5" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="body-base truncate">{item.label}</span>
                      {item.description ? (
                        <span className="body-xs text-font-neutral truncate">
                          {item.description}
                        </span>
                      ) : null}
                    </span>
                  </Link>
                );

                if (!isRecent) return row;

                // The × sits beside the link (not inside it), so it never navigates.
                return (
                  <div key={item.id} className="group relative">
                    {row}
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={`حذف ${item.label} از اخیرها`}
                      onMouseDown={(event) => event.preventDefault()}
                      onMouseMove={() => setActiveIndex(index)}
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        removeRecentItem(item);
                      }}
                      className={cn(
                        "rounded-6r text-font-neutral hover:bg-surface-errorSubtle hover:text-font-error end-8x absolute top-1/2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center transition",
                        isActive
                          ? "md:opacity-100"
                          : "md:opacity-0 md:group-hover:opacity-100",
                      )}
                    >
                      <IconClose className="size-4" />
                    </button>
                  </div>
                );
              })}
              {section.status === "loading" ? (
                <span className="body-xs text-font-neutral gap-8x px-8x flex items-center">
                  <Spinner className="size-4" />
                  در حال جستجو…
                </span>
              ) : null}
              {section.status === "error" ? (
                <span className="body-xs text-font-error px-8x">
                  دریافت نتایج با خطا مواجه شد.
                </span>
              ) : null}
            </div>
          );
        })}
        {showTypeHint ? (
          <p className="body-base text-font-neutral py-24x text-center">
            برای جستجو در {activeTab.label} تایپ کنید
          </p>
        ) : null}
        {isEmpty ? (
          <p className="body-base text-font-neutral py-24x text-center">
            نتیجه‌ای یافت نشد
          </p>
        ) : null}
      </div>

      <div className="border-border-subtle body-xs text-font-neutral gap-16x pt-12x hidden flex-wrap items-center border-t md:flex">
        <span className="gap-4x flex items-center">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          جابه‌جایی
        </span>
        <span className="gap-4x flex items-center">
          <Kbd>Enter</Kbd>
          باز کردن
        </span>
        <span className="gap-4x flex items-center">
          <Kbd>Tab</Kbd>
          تغییر دسته
        </span>
        <span className="gap-4x flex items-center">
          <Kbd>Ctrl</Kbd>
          <Kbd>Enter</Kbd>
          تب جدید
        </span>
        <span className="gap-4x flex items-center">
          <Kbd>Esc</Kbd>
          بستن
        </span>
        {activeIsRecent ? (
          <span className="gap-4x flex items-center">
            <Kbd>Del</Kbd>
            حذف از اخیرها
          </span>
        ) : null}
      </div>
    </>
  );
};

const CommandPalette = () => {
  const isOpen = useCommandPaletteStore((state) => state.isOpen);
  const setOpen = useCommandPaletteStore((state) => state.setOpen);

  return (
    <ResponsiveModal
      isOpen={isOpen}
      onOpenChange={setOpen}
      modalName="جستجوی سریع"
      dialogClassName="gap-12x"
      desktopModalClassName="max-w-140 p-16x"
    >
      <PaletteContent onClose={() => setOpen(false)} />
    </ResponsiveModal>
  );
};

export default CommandPalette;
