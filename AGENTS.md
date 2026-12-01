# NeshanYar

## Scope and existing code

- Implement only what the user asks for. Preserve unrelated UI and behavior.
- Before editing, read the closest working examples in this repository. Follow their file layout, component boundaries, shared primitives, and data flow.
- Keep existing shared components and utilities intact unless the requested change requires editing them.
- Add UI copy, states, actions, forms, and API calls only when the request or an existing project convention requires them.

## Forms, DTO, and screenshots

- Do not invent fields, enums, labels, validations, or API body keys.
- When a screenshot/UI and a DTO/API differ (missing field, extra field, rename, unclear mapping), ask the user before implementing. Do not guess or “fill the gap.”
- Implement only fields the user confirmed (UI + DTO + answers). Optional DTO fields omitted from the UI stay omitted unless the user asks for them.

## Code quality

- Prefer straightforward code with clear names and explicit data flow. Reuse existing components and utilities when they fit.
- Avoid brittle shortcuts that bypass shared behavior, rely on incidental details, or add a one-off exception without a feature requirement.
- If existing patterns cannot meet the requirement and a separate structure is needed, explain the gap and ask the user before implementing that structure.

## Guides

Read `AI_CONTEXT.md` for sales workflow changes. Use the matching skill; do not invent parallel patterns:

- Lists: `.agents/skills/dashboard-list/SKILL.md`
- Forms and API writes: `.agents/skills/dashboard-form/SKILL.md`
- Components and modals: `.agents/skills/dashboard-component/SKILL.md`

## Modals

- Open/close feature modals with `useModalRef` + `useModalController` from `st/hooks/ModalRef`. Pass data via `ref.current.open(payload)`. Do not use `useState` for modal `isOpen` when a button/list action opens the modal.

## Styling

reference `docs\style.md` for detailed Styling

## Number

- Keep digits as ASCII `0-9`. Do not convert them to Persian digits (or the reverse).
