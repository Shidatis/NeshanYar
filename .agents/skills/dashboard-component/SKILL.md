---
name: dashboard-component
description: Build dashboard UI with project primitives, including modals and ComboBoxes inside modals.
---

<!-- زیرساخت مشترک -->

Check structure/components for reusable primitives and inspect their callers. Use st/components imports. Keep feature-specific presentation beside its dashboard module. Preserve Persian labels and RTL layout. If the user shares Figma or a screenshot, implement it as RTL like the rest of the app—do not reverse the composition into LTR.

<!-- مدال: هدر، فوتر، عرض، کمبو -->

For feature modals (`ResponsiveModal` / form modals), always use `ModalHeader` and `ModalFooter` from `@/components/modals/ModalHeader` and `@/components/modals/ModalFooter`. Do not hand-roll modal title/close or cancel/submit rows. Pass `onOpenChange` into both; set `submitButtonText` (and `isPending` when submitting) on the footer. Reference: `src/components/modals/ChangeOrderStatus/ChangeOrderStatus.tsx` and `src/modules/dashboard/tickets/CreateTicketModal.tsx`. Keep using `ConfirmationModal` from `st/components/Modal` for destructive confirm flows—that component owns its own chrome.

Use `max-w-[600px]` as the default modal width. Always pass the `portal` prop to any ComboBox rendered inside a modal.
