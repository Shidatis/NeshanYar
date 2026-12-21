# Plan access

Read this before adding or changing dashboard or accounting writes.

- Pages stay visible for every plan. Do not hide menu items or redirect because a feature is missing.
- Resolve write access with `usePlanAccess` / `canOperate(feature)` from `src/modules/dashboard/subscription/`. Source of truth is `GET /subscription/current` (`planCode`, `endsAt`) plus the static `PLANS` table in `src/modules/public/home/pricing/plans.ts`. Do not invent entitlement fields from the API.
- Free (`planCode === "free"`), missing subscription, unknown `planCode`, unloaded subscription, or expired `endsAt`: every page is viewable; create, edit, delete, and other data operations stay locked.
- Paid active plans (`basic` / `advanced` / `professional`): a feature is operable when `plans.ts` is `true` or quota text. `"-"` means that module is view-only.
- Do not count or lock quotas on the client. The backend owns quotas.
- Do not add trial-specific gating. Leave existing trial banners unchanged unless asked.
- While view-only, keep these usable: buy/upgrade/renew subscription and wallet (keep `canAccessWallet`), settings/profile, support tickets, help, and logout.
- Gate writes with locked appearance (`Button` `planLocked`, row actions `planLocked`, form submits). Lists stay API-backed.
- A locked write keeps the disabled look. Clicking or otherwise attempting it shows a warning toast and does not run the write. Do not add a new plan-access banner.
- Until subscription is loaded, keep writes locked without a no-access toast.
- Free, missing, unknown, or expired subscription toast: `اشتراک فعلی شما اجازه ایجاد و ویرایش را نمی‌دهد.`
- Paid plan with that module `"-"` toast: `این امکان در اشتراک فعلی شما فعال نیست.`
- Accounting writes use `useAccountingWrite()`.
