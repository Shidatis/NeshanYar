---
name: dashboard-form
description: Build application forms and connect API mutations in NeshanYar.
---

<!-- ثبت فرم و تازه‌سازی داده‌ها -->
Use RForm and RField from st/components/Form. For writes, use useApiMutation from st/hooks/useApi. Supply invalidateQueries with the existing keys for affected lists and any affected detail queries. Find the keys at the corresponding read sites.

After a successful page-form submission, normally navigate to the entity list. Preserve an explicitly requested destination or an established modal flow. Keep the form open on failure.

Reference: src/modules/admin/blog/detail/AdminBlogForm.tsx.
