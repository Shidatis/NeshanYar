# NeshanYar

## Scope and existing code

- Implement only what the user asks for. Preserve unrelated UI and behavior.
- Before editing, read the closest working examples in this repository. Follow their file layout, component boundaries, shared primitives, and data flow.
- Keep existing shared components and utilities intact unless the requested change requires editing them.
- Add UI copy, states, actions, forms, and API calls only when the request or an existing project convention requires them.

## Forms, DTO, screenshots — ask, do not guess

- Do not invent fields, enums, labels, validations, or API body keys.
- When a screenshot/UI and a DTO/API differ (missing field, extra field, rename, unclear mapping), ask the user before implementing. Do not guess or “fill the gap.”
- Implement only fields the user confirmed (UI + DTO + answers). Optional DTO fields omitted from the UI stay omitted unless the user asks for them.

## No dirty workarounds

- If it is unclear whether the backend already enforces a rule (e.g. which rows appear in a list), **ask** — do not invent client-side filters, context wrappers, or assumed query params to fake it.
- Do not locally filter/sort/paginate `ListContainer` API data to compensate for a missing or unknown API capability. Report the gap instead.
- Temporary “until backend…” hacks are not allowed unless the user explicitly approves that exception.

## Code quality

- Prefer straightforward code with clear names and explicit data flow. Reuse existing components and utilities when they fit.
- Avoid brittle shortcuts that bypass shared behavior, rely on incidental details, or add a one-off exception without a feature requirement.
- If existing patterns cannot meet the requirement and a separate structure is needed, explain the gap and ask the user before implementing that structure.

## Guides

Read `AI_CONTEXT.md` for sales workflow changes. Read `docs/accounting.md` for accounting domain logic (invoices, inventory, treasury, journal). After meaningful accounting logic changes, update that doc’s Changelog and the relevant section. For dashboard or accounting writes, read `docs/plan-access.md`. Use the matching skill; do not invent parallel patterns:

- Lists: `.agents/skills/dashboard-list/SKILL.md`
- Forms and API writes: `.agents/skills/dashboard-form/SKILL.md`
- Components and modals: `.agents/skills/dashboard-component/SKILL.md`

## Modals

- Open/close feature modals with `useModalRef` + `useModalController` from `st/hooks/ModalRef`. Pass data via `ref.current.open(payload)`. Do not use `useState` for modal `isOpen` when a button/list action opens the modal.

## Styling

reference `docs\style.md` for detailed Styling

## Number

- Keep digits as ASCII `0-9`. Do not convert them to Persian digits (or the reverse).

## Plan access

reference `docs\plan-access.md` for detailed Plan access

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
