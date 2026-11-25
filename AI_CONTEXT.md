# Sign-maker dashboard

<!-- مسیر فعلی فروش -->
Sign makers register a customer, create a sales opportunity for that customer, then prepare and price a pro forma invoice. This describes the business flow. Check the feature code before assuming a required API relationship.

<!-- ایده‌های آینده -->
A won opportunity may later lead to a project, production or installation. These are possible future stages. Implement them only when requested.

<!-- نقشهٔ کد -->
Next.js routes live in app/. Dashboard features live in src/modules/dashboard/. Shared infrastructure lives in structure/. Imports use @/ for src/ and st/ for structure/. The interface is Persian and RTL from the root; treat Figma/screenshots as RTL references and do not mirror them to LTR.
