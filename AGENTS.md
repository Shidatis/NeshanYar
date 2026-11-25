# NeshanYar

## Scope and existing code

- Implement only what the user asks for. Preserve unrelated UI and behavior.
- Before editing, read the closest working examples in this repository. Follow their file layout, component boundaries, shared primitives, and data flow.
- Keep existing shared components and utilities intact unless the requested change requires editing them.
- Add UI copy, states, actions, forms, and API calls only when the request or an existing project convention requires them.

## Guides

Read `AI_CONTEXT.md` for sales workflow changes. Use the matching skill; do not invent parallel patterns:

- Lists: `.agents/skills/dashboard-list/SKILL.md`
- Forms and API writes: `.agents/skills/dashboard-form/SKILL.md`
- Components and modals: `.agents/skills/dashboard-component/SKILL.md`

## RTL

The product UI is Persian and RTL from the root (`dir="rtl"`). When implementing from Figma, screenshots, or LTR mockups, map layout to existing RTL patterns in the repo—do not mirror or “fix” the design into LTR (`ml`/`mr`, `left`/`right`, `text-left`, row order, or sidebar/start edges). Follow neighboring screens: start/inline-start is the right side; end/inline-end is the left. Prefer logical properties and the project’s RTL utilities over physical left/right.

## Digits

Keep digits as ASCII `0-9`. Do not convert them to Persian digits (or the reverse).
