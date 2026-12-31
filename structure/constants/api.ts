export const SendApi = {
  // Auth
  registerOtp: `/auth/register/otp`,
  registerVerify: "/auth/register/verify",
  loginOtp: "/auth/login/otp",
  loginVerify: "/auth/login/verify",
  loginPassword: "/auth/login/password",
  forgetPasswordOtp: "/auth/password/forgot/otp",
  verifyPasswordOtp: "/auth/password/forgot/verify",
  resetForgetPassword: "/auth/password/forgot/reset",
  logout: "/auth/logout",
  editProfile: "/auth/me",
  /** PATCH — body: `{ currentPassword, newPassword, confirmPassword }` */
  changePassword: "/auth/password",
  /** DELETE — revoke one session */
  revokeSession: (sessionId: string) => `/auth/sessions/${sessionId}`,
  /** POST — revoke all sessions except current */
  revokeOtherSessions: "/auth/sessions/revoke-others",

  // Dashboard
  createCustomer: "/customers",
  customerEd: (id: string) => `/customers/${id}`,
  customersImport: "/customers/import",
  customersExport: "/customers/export",

  /** Placeholder until accounting parties API is ready. */
  createAccountingParty: "/accounting/parties",
  editAccountingParty: (id: string) => `/accounting/parties/${id}`,
  deleteAccountingParty: (id: string) => `/accounting/parties/${id}`,
  createAccountingPartyOpeningBalance: (id: string) =>
    `/accounting/parties/${id}/opening-balance`,

  /** Placeholder until accounting products API is ready. */
  createAccountingProduct: "/accounting/products",
  editAccountingProduct: (id: string) => `/accounting/products/${id}`,
  deleteAccountingProduct: (id: string) => `/accounting/products/${id}`,
  createAccountingProductOpeningStock: (id: string) =>
    `/accounting/products/${id}/opening-stock`,
  consumeAccountingInventory: (productId: string) =>
    `/accounting/inventory/${productId}/consume`,
  adjustAccountingInventory: (productId: string) =>
    `/accounting/inventory/${productId}/adjust`,
  stocktakeAccountingInventory: "/accounting/inventory/stocktake",

  updateAccountingInvoiceSettings: "/accounting/business-settings",
  /** Placeholder until accounting invoices API is ready. */
  createAccountingInvoice: "/accounting/invoices",
  editAccountingInvoice: (id: string) => `/accounting/invoices/${id}`,
  createAccountingInvoiceReturn: (id: string) =>
    `/accounting/invoices/${id}/returns`,
  cancelAccountingInvoice: (id: string) => `/accounting/invoices/${id}/cancel`,
  allocateAccountingInvoicePayment: (id: string) =>
    `/accounting/invoices/${id}/settlement/allocations`,
  allocateAccountingCheque: (id: string) =>
    `/accounting/invoices/${id}/settlement/cheque-allocations`,
  createAccountingWasteInvoice: "/accounting/invoices/waste",

  /** Placeholder until accounting fund API is ready. */
  createAccountingPayment: "/accounting/payments",
  createAccountingFundAccount: "/accounting/treasury-accounts",
  editAccountingFundAccount: (id: string) =>
    `/accounting/treasury-accounts/${id}`,
  deleteAccountingFundAccount: (id: string) =>
    `/accounting/treasury-accounts/${id}`,

  /** Placeholder until accounting cheques API is ready. */
  createAccountingCheque: "/accounting/cheques",
  editAccountingCheque: (id: string) => `/accounting/cheques/${id}`,
  settleAccountingCheque: (id: string) => `/accounting/cheques/${id}/settle`,
  endorseAccountingCheque: (id: string) =>
    `/accounting/cheques/${id}/endorsements`,
  reverseEndorsementAccountingCheque: (id: string) =>
    `/accounting/cheques/${id}/endorsements/reverse`,
  bounceAccountingCheque: (id: string) => `/accounting/cheques/${id}/bounce`,
  reverseBounceAccountingCheque: (id: string) =>
    `/accounting/cheques/${id}/bounce/reverse`,
  representAccountingCheque: (id: string) =>
    `/accounting/cheques/${id}/bounce/represent`,
  reverseSettleAccountingCheque: (id: string) =>
    `/accounting/cheques/${id}/settle/reverse`,
  refundAccountingCheque: (id: string) => `/accounting/cheques/${id}/refund`,
  reverseRefundAccountingCheque: (id: string) =>
    `/accounting/cheques/${id}/refund/reverse`,
  cancelAccountingCheque: (id: string) => `/accounting/cheques/${id}/cancel`,
  inquireAccountingCheque: "/accounting/cheques/inquiry",
  createAccountingChequeBook: "/accounting/cheques/books",
  deleteAccountingChequeBook: (id: string) => `/accounting/cheques/books/${id}`,
  updateAccountingChequeSettings: "/accounting/cheques/settings",

  // Notifications
  notificationsReadAll: "/notifications/read",
  notificationRead: (id: string) => `/notifications/${id}/read`,

  // Workspaces
  /** POST — body: `{ name, invites: [{ phone, role }] }` */
  createWorkspace: "/workspaces",
  /** POST */
  selectWorkspace: (workspaceId: string) => `/workspaces/${workspaceId}/select`,
  /** PATCH — update workspace, body: `{ name }`. */
  editWorkspace: (workspaceId: string) => `/workspaces/${workspaceId}`,
  /** DELETE — permanently delete a workspace (managers only, "حذف میزکار"). */
  deleteWorkspace: (workspaceId: string) => `/workspaces/${workspaceId}`,
  /** POST — leave a workspace ("ترک میزکار", non-managers). */
  leaveWorkspace: (workspaceId: string) => `/workspaces/${workspaceId}/leave`,
  /** POST — body: `{ phone, role }` */
  workSpaceInvitation: (workspaceId: string) =>
    `/workspaces/${workspaceId}/invitations`,
  /** DELETE — cancel an invitation that has not been accepted yet (managers only). */
  cancelWorkspaceInvitation: (workspaceId: string, invitationId: string) =>
    `/workspaces/${workspaceId}/invitations/${invitationId}`,
  /** POST — accept an invitation sent to the current user. */
  acceptWorkspaceInvitation: (invitationId: string) =>
    `/workspaces/invitations/${invitationId}/accept`,
  /** POST — reject an invitation sent to the current user. */
  rejectWorkspaceInvitation: (invitationId: string) =>
    `/workspaces/invitations/${invitationId}/reject`,
  /** DELETE — remove a user from a workspace. */
  removeWorkspaceMember: (workspaceId: string, userId: string) =>
    `/workspaces/${workspaceId}/members/${userId}`,
  /** PATCH — change a member's role, body: `{ role }`. */
  updateWorkspaceMember: (workspaceId: string, userId: string) =>
    `/workspaces/${workspaceId}/members/${userId}`,

  // sales opportunities
  salesOp: "/sales-opportunities",
  salesOpImport: "/sales-opportunities/import",
  editSalesOp: (id: string) => `/sales-opportunities/${id}`,
  changeStageSalesOp: (id: string) => `/sales-opportunities/${id}/stage`,
  changeOwnerSalesOp: (id: string) => `/sales-opportunities/${id}/owner`,
  markLostSalesOp: (id: string) => `/sales-opportunities/${id}/mark-lost`,
  /** POST — restore a lost opportunity back to the active board. */
  restoreSalesOp: (id: string) => `/sales-opportunities/${id}/restore`,
  /** DELETE — permanently remove a lost opportunity. */
  deleteLostSalesOp: (id: string) => `/sales-opportunities/lost/${id}`,
  designSalesOp: (id: string) => `/sales-opportunities/${id}/designs`,
  editDesignSalesOp: (id: string, designId: string) =>
    `/sales-opportunities/${id}/designs/${designId}`,
  salesOpActions: (id: string) => `/sales-opportunities/${id}/actions`,
  salesOpNotes: (id: string) => `/sales-opportunities/${id}/notes`,
  salesOpNote: (id: string, noteId: string) =>
    `/sales-opportunities/${id}/notes/${noteId}`,
  salesOpAction: (id: string, actionId: string) =>
    `/sales-opportunities/${id}/actions/${actionId}`,
  salesOpActionResults: (id: string, actionId: string) =>
    `/sales-opportunities/${id}/actions/${actionId}/results`,
  /** POST — create a proforma */
  proformas: "/proformas",
  editProforma: (id: string) => `/proformas/${id}`,
  /** POST — send a proforma to the customer (empty body) */
  sendProforma: (id: string) => `/proformas/${id}/send`,
  /** POST — customer approves a public proforma (empty body) */
  approvePublicProforma: (token: string) =>
    `/proformas/public/${encodeURIComponent(token)}/approve`,
  /** DELETE — a proforma */
  proforma: (id: string) => `/proformas/${id}`,
  smsCampaigns: "/sms-marketing/campaigns",
  smsCampaignPreview: "/sms-marketing/campaigns/preview",
  smsCredit: "/sms-marketing/credit",
  /** DELETE: cancel a scheduled campaign */
  smsCampaign: (id: string) => `/sms-marketing/campaigns/${id}`,
  subscriptionCheckout: "/subscription/checkout",
  subscriptionPaymentVerify: "/subscription/payments/verify",
  walletTopup: "/wallet/topups",
  walletTopupVerify: "/wallet/topups/verify",
  walletSmsCreditVerify: "/wallet/sms-credits/verify",

  // Checklists
  checklist: (module: string) => `/checklists/${module}`,
  // Tickets
  createTicket: "/tickets",
  sendTicketMessage: (id: string) => `/tickets/${id}/messages`,
  closeTicket: (id: string) => `/tickets/${id}/close`,

  //pricing
  calculatePrice: "/price-quote/calculate",
  updateProformasPriceCalculation: (id: string, itemId: string) =>
    `/proformas/${id}/items/${itemId}`,
  //conversation
  pinUnpinConversation: (id: string, isPin: boolean) =>
    `/conversations/${id}/${isPin ? "unpin" : "pin"}`,
  conversationAction: (id: string, type: "end" | "revoke-link") =>
    `/conversations/${id}/${type}`,
  sendMessage: (id: string) => `/conversations/${id}/messages`,
  createAssistantChat: "/assistant/chats",
  updateAssistantChat: (id: string) => `/assistant/chats/${id}`,
  deleteAssistantChat: (id: string) => `/assistant/chats/${id}`,
  sendAssistantMessage: (id: string) => `/assistant/chats/${id}/messages`,
  transcribeAssistant: "/assistant/transcribe",
  readConversation: (id: string) => `/conversations/${id}/read`,
  addOrRemoveLike: (token: string, messageId: string) =>
    `/conversations/${token}/messages/${messageId}/like`,

  //Loans
  authenticateCustomer: "/loans/shahkar",
  loanQuote: "/loans/quote",
  loanPlan: (id: string) => `/loans/${id}/plan`,
  loanPersonal: (id: string) => `/loans/${id}/personal`,
  loanDocuments: (id: string) => `/loans/${id}/documents`,
  loanSubmit: (id: string) => `/loans/${id}/submit`,
  loanCancel: (id: string) => `/loans/${id}/cancel`,
  changeLoanStatus: (id: string) => `/loans/${id}/status`,

  //supplies
  deleteSupply: (id: string) => `/supplies/${id}`,
  editSupply: (id: string) => `/supplies/${id}`,
  //services
  deleteService: (id: string) => `/services/${id}`,
  editService: (id: string) => `/services/${id}`,

  //designs
  createAiDesign: "/ai-designs",
  /**************admin********************/
  // adminTicket
  adminTicketEdit: (id: string) => `/admin/tickets/${id}`,
  adminTicketMessage: (id: string) => `/admin/tickets/${id}/messages`,
  adminTicketClose: (id: string) => `/admin/tickets/${id}/close`,
  adminContactUsRead: (id: string) => `/admin/contact-us/${id}/read`,
  adminContactUsUnread: (id: string) => `/admin/contact-us/${id}/unread`,
  adminSmsMessageApprove: (id: string) => `/admin/sms-messages/${id}/approve`,
  adminSmsMessageReject: (id: string) => `/admin/sms-messages/${id}/reject`,
  /** POST — no body */
  adminUserDocumentApprove: (userId: string) =>
    `/admin/user-documents/${userId}/approve`,
  /** POST — no body */
  adminUserDocumentReject: (userId: string) =>
    `/admin/user-documents/${userId}/reject`,
  adminSmsPanelCampaigns: "/admin/sms-panel/campaigns",
  adminSmsPanelCampaignPreview: "/admin/sms-panel/campaigns/preview",
  /** DELETE — cancel a scheduled admin SMS campaign */
  adminSmsPanelCampaign: (id: string) => `/admin/sms-panel/campaigns/${id}`,
  /** POST — no body */
  adminProactiveSupportErrorDismiss: (id: string) =>
    `/admin/proactive-support/errors/${id}/dismiss`,
  /** PATCH — body: `{ enabled, priority }` */
  adminProactiveSupportRule: (kind: string, code: string) =>
    `/admin/proactive-support/rules/${kind}/${code}`,

  // admin blogs
  adminSettings: "/admin/settings",
  adminCreateBlog: "/admin/blog/articles",
  adminEditOrDeleteBlog: (id: string) => `/admin/blog/articles/${id}`,
  adminCreateBlogCategory: "/admin/blog/categories",
  adminEditOrDeleteBlogCategory: (id: string) => `/admin/blog/categories/${id}`,

  // adminFaq
  createAdminFaq: "/admin/faqs",
  editOrDeleteFaq: (id: string) => `/admin/faqs/${id}`,

  //adminLoan
  adminChangeStatus: (id: string) => `/admin/loans/${id}/status`,
  adminLoanMessages: (id: string) => `/admin/loans/${id}/chat/messages`,
  adminLoanLike: (id: string, messageId: string) =>
    `/admin/loans/${id}/chat/messages/${messageId}/like`,

  //adminUsers
  adminCreateUser: "/admin/users",
  adminBlockUser: (id: string) => `/admin/users/${id}/block`,
  adminUnblockUser: (id: string) => `/admin/users/${id}/unblock`,
  adminUserRole: (id: string) => `/admin/users/${id}/role`,
  adminUserSubscriptionRenew: (id: string, workspaceId: string) =>
    `/admin/users/${id}/workspaces/${workspaceId}/grant`,
  adminSubscriptionGrant: "/admin/subscription/grant",
  adminExportUsers: "/admin/users/export",
  //adminMedia
  addMedia: "/admin/media",
  editAndDeleteMedia: (id: string) => `/admin/media/${id}`,
  /*********** public api ************/
  customerSendMessage: (token: string) =>
    `/public/conversations/${token}/messages`,
  publicAddOrRemoveLike: (token: string, messageId: string) =>
    `/public/conversations/${token}/messages/${messageId}/like`,
  /** POST — body: `{ fullName, phone, subject, body }` */
  contactUs: "/contact-us",
  /** POST — public visitor survey. Required: `fullName`, `phone`. */
  createVisitor: "/visitors",
} as const;

type GetApiItem<TKey extends string = string> = {
  url: string | ((...ids: (number | string)[]) => string);
  key: readonly TKey[] | ((...ids: (number | string)[]) => readonly TKey[]);
};

export const GetApi = {
  notifications: {
    url: "/notifications",
    key: ["/notifications"],
  },
  authSessions: {
    url: "/auth/sessions",
    key: ["/auth/sessions"],
  },
  jobCategories: {
    url: "/lookups/job-categories",
    key: ["/lookups/job-categories"],
  },
  provinces: {
    url: "/locations/provinces",
    key: ["/locations/provinces"],
  },
  cities: {
    url: "/locations/cities",
    key: ["/locations/cities"],
  },
  referralSources: {
    url: "/lookups/referral-sources",
    key: ["/lookups/referral-sources"],
  },
  customers: {
    url: "/customers",
    key: ["/customers"],
  },
  customersImportTemplate: {
    url: "/customers/import-template",
    key: ["/customers/import-template"],
  },
  customersSummary: {
    url: "/customers/summary",
    key: ["/customers/summary"],
  },
  /** Placeholder until accounting parties API is ready. */
  accountingParties: {
    url: "/accounting/parties",
    key: ["/accounting/parties"],
  },
  accountingParty: {
    url: (id: string) => `/accounting/parties/${id}`,
    key: (id: string) => ["/accounting/parties", id],
  },
  accountingPartyStatement: {
    url: (id: string) => `/accounting/parties/${id}/statement`,
    key: (id: string) => ["/accounting/parties", id, "statement"],
  },
  accountingPartyStatementExport: {
    url: (id: string) => `/accounting/parties/${id}/statement/export`,
    key: (id: string) => ["/accounting/parties", id, "statement", "export"],
  },
  accountingPartyOpeningBalance: {
    url: (id: string) => `/accounting/parties/${id}/opening-balance`,
    key: (id: string) => ["/accounting/parties", id, "opening-balance"],
  },
  accountingPartiesSummary: {
    url: "/accounting/parties/summary",
    key: ["/accounting/parties/summary"],
  },
  /** Placeholder until accounting products API is ready. */
  accountingProducts: {
    url: "/accounting/products",
    key: ["/accounting/products"],
  },
  accountingProductOpeningStock: {
    url: (id: string) => `/accounting/products/${id}/opening-stock`,
    key: (id: string) => ["/accounting/products", id, "opening-stock"],
  },
  /** Placeholder until accounting fund API is ready. */
  accountingFundAccounts: {
    url: "/accounting/treasury-accounts",
    key: ["/accounting/treasury-accounts"],
  },
  accountingFundAccount: {
    url: (id: string) => `/accounting/treasury-accounts/${id}`,
    key: (id: string) => ["/accounting/treasury-accounts", id] as const,
  },
  accountingFundAccountLedger: {
    url: (id: string) => `/accounting/treasury-accounts/${id}/ledger`,
    key: (id: string) =>
      ["/accounting/treasury-accounts", id, "ledger"] as const,
  },
  accountingFundSummary: {
    url: "/accounting/treasury-accounts/summary",
    key: ["/accounting/treasury-accounts/summary"],
  },
  accountingFundBalanceDiscrepancies: {
    url: "/accounting/treasury-accounts/balance-discrepancies",
    key: ["/accounting/treasury-accounts/balance-discrepancies"],
  },
  accountingFundBalanceDiscrepanciesExport: {
    url: "/accounting/treasury-accounts/balance-discrepancies/export",
    key: ["/accounting/treasury-accounts/balance-discrepancies/export"],
  },
  /** Placeholder until accounting payments API is ready. */
  accountingPayments: {
    url: "/accounting/payments",
    key: ["/accounting/payments"],
  },
  /** Placeholder until accounting cheques API is ready. */
  accountingCheques: {
    url: "/accounting/cheques",
    key: ["/accounting/cheques"],
  },
  accountingCheque: {
    url: (id: string) => `/accounting/cheques/${id}`,
    key: (id: string) => ["/accounting/cheques", id] as const,
  },
  accountingChequeHistory: {
    url: (id: string) => `/accounting/cheques/${id}/history`,
    key: (id: string) => ["/accounting/cheques", id, "history"] as const,
  },
  accountingChequeEndorsements: {
    url: (id: string) => `/accounting/cheques/${id}/endorsements`,
    key: (id: string) => ["/accounting/cheques", id, "endorsements"] as const,
  },
  accountingChequeBooks: {
    url: "/accounting/cheques/books",
    key: ["/accounting/cheques/books"],
  },
  accountingChequeBookLeaves: {
    url: (bookId: string) => `/accounting/cheques/books/${bookId}/leaves`,
    key: (bookId: string) =>
      ["/accounting/cheques/books", bookId, "leaves"] as const,
  },
  accountingChequeSettings: {
    url: "/accounting/cheques/settings",
    key: ["/accounting/cheques/settings"],
  },
  accountingChequeInquiryHistory: {
    url: "/accounting/cheques/inquiry/history",
    key: ["/accounting/cheques/inquiry/history"],
  },
  accountingChequeInquiryHistoryDetail: {
    url: (id: string) => `/accounting/cheques/inquiry/history/${id}`,
    key: (id: string) => ["/accounting/cheques/inquiry/history", id] as const,
  },
  accountingInventory: {
    url: "/accounting/inventory",
    key: ["/accounting/inventory"],
  },
  accountingInventoryMovements: {
    url: (productId: string) => `/accounting/inventory/${productId}/movements`,
    key: (productId: string) =>
      ["/accounting/inventory", productId, "movements"] as const,
  },
  accountingInventoryReport: {
    url: "/accounting/inventory/report",
    key: ["/accounting/inventory/report"],
  },
  /** Placeholder until accounting invoices API is ready. */
  accountingInvoices: {
    url: "/accounting/invoices",
    key: ["/accounting/invoices"],
  },
  accountingInvoice: {
    url: (id: string) => `/accounting/invoices/${id}`,
    key: (id: string) => ["/accounting/invoices", id] as const,
  },
  accountingInvoiceSettlement: {
    url: (id: string) => `/accounting/invoices/${id}/settlement`,
    key: (id: string) => ["/accounting/invoices", id, "settlement"] as const,
  },
  accountingInvoiceAvailablePayments: {
    url: (id: string) =>
      `/accounting/invoices/${id}/settlement/available-payments`,
    key: (id: string) =>
      ["/accounting/invoices", id, "settlement", "available-payments"] as const,
  },
  accountingChequesAvailableForInvoice: {
    url: (invoiceId: string) =>
      `/accounting/cheques/available-for-invoice/${invoiceId}`,
    key: (invoiceId: string) =>
      ["/accounting/cheques", "available-for-invoice", invoiceId] as const,
  },
  accountingInvoicesSummary: {
    url: "/accounting/invoices/summary",
    key: ["/accounting/invoices/summary"],
  },
  accountingWasteInvoiceProducts: {
    url: "/accounting/invoices/waste/products",
    key: ["/accounting/invoices/waste/products"],
  },
  accountingInvoiceSettings: {
    url: "/accounting/business-settings",
    key: ["/accounting/business-settings"],
  },
  /** Placeholder until accounting journal API is ready. */
  accountingDocuments: {
    url: "/accounting/journal",
    key: ["/accounting/journal"],
  },
  accountingDocument: {
    url: (id: string) => `/accounting/journal/${id}`,
    key: (id: string) => ["/accounting/journal", id] as const,
  },
  accountingDocumentsSummary: {
    url: "/accounting/journal/summary",
    key: ["/accounting/journal/summary"],
  },

  customer: {
    url: (id: number | string) => `/customers/${id}`,
    key: (id: number | string) => [`/customers/${id}`] as const,
  },
  /** Workspaces of the current user + invitations sent to them. */
  workspaces: {
    url: "/workspaces",
    key: ["/workspaces"],
  },
  workspaceMembers: {
    url: (workspaceId: number | string) => `/workspaces/${workspaceId}/members`,
    key: (workspaceId: number | string) =>
      [`/workspaces/${workspaceId}/members`] as const,
  },
  /** Invitations SENT FROM a workspace (manager view). */
  workspacesInvitations: {
    url: (workspaceId: number | string) =>
      `/workspaces/${workspaceId}/invitations`,
    key: (workspaceId: number | string) =>
      [`/workspaces/${workspaceId}/invitations`] as const,
  },
  salesOp: {
    url: "/sales-opportunities",
    key: ["/sales-opportunities"],
  },
  salesOpSummary: {
    url: "/sales-opportunities/summary",
    key: ["/sales-opportunities/summary"],
  },
  salesOpImportTemplate: {
    url: "/sales-opportunities/import-template",
    key: ["/sales-opportunities/import-template"],
  },
  salesOpDetail: {
    url: (id: string) => `/sales-opportunities/${id}`,
    key: (id: string) => ["/sales-opportunities", id] as const,
  },
  salesOpLost: {
    url: "/sales-opportunities/lost",
    key: ["/sales-opportunities/lost"],
  },
  salesOpDetailDesign: {
    url: (id: string) => `/sales-opportunities/${id}/designs`,
    key: (id: string) => [`/sales-opportunities/${id}/designs`],
  },
  salesOpActions: {
    url: (id: string) => `/sales-opportunities/${id}/actions`,
    key: (id: string) => [`/sales-opportunities/${id}/actions`] as const,
  },
  salesOpNotes: {
    url: (id: string) => `/sales-opportunities/${id}/notes`,
    key: (id: string) => [`/sales-opportunities/${id}/notes`],
  },
  customerActions: {
    url: (id: string) => `/customers/${id}/actions`,
    key: (id: string) => [`/customers/${id}/actions`] as const,
  },
  salesOpActionRelatedOptions: {
    url: (id: string) => `/sales-opportunities/${id}/actions/related-options`,
    key: (id: string) =>
      [`/sales-opportunities/${id}/actions/related-options`] as const,
  },
  salesOpAction: {
    url: (id: string, actionId: string) =>
      `/sales-opportunities/${id}/actions/${actionId}`,
    key: (id: string, actionId: string) =>
      [`/sales-opportunities/${id}/actions`, actionId] as const,
  },
  salesOpDesignsByCustomer: {
    url: (customerId: string) =>
      `/sales-opportunities/designs-by-customer?customerId=${customerId}`,
    key: (customerId: string) =>
      [`/sales-opportunities/designs-by-customer`, customerId] as const,
  },
  proformas: {
    url: "/proformas",
    key: ["/proformas"],
  },
  proforma: {
    url: (id: string) => `/proformas/${id}`,
    key: (id: string) => ["/proformas", id] as const,
  },
  publicProforma: {
    url: (token: string) => `/proformas/public/${encodeURIComponent(token)}`,
    key: (token: string) => ["/proformas/public", token] as const,
  },
  supplies: {
    url: "/supplies",
    key: ["/supplies"],
  },
  services: {
    url: "/services",
    key: ["/services"],
  },
  categoryPrices: {
    url: "/settings/category-prices",
    key: ["/settings/category-prices"],
  },
  settingsNotifications: {
    url: "/settings/notifications",
    key: ["/settings/notifications"],
  },
  settingsForm: {
    url: (formKey: string) => `/settings/forms/${formKey}`,
    key: (formKey: string) => ["/settings/forms", formKey] as const,
  },
  proformaPaymentTerms: {
    url: "/proformas/payment-terms",
    key: ["/proformas/payment-terms"],
  },
  smsOptions: {
    url: "/sms-marketing/options",
    key: ["/sms-marketing/options"],
  },
  smsSummary: {
    url: "/sms-marketing/summary",
    key: ["/sms-marketing/summary"],
  },
  smsCreditTariff: {
    url: "/sms-marketing/credit/tariff",
    key: ["/sms-marketing/credit/tariff"],
  },
  smsCreditQuote: {
    url: "/sms-marketing/credit/quote",
    key: ["/sms-marketing/credit/quote"],
  },
  smsCampaigns: {
    url: "/sms-marketing/campaigns",
    key: ["/sms-marketing/campaigns"],
  },
  currentSubscription: {
    url: "/subscription/current",
    key: ["/subscription/current"],
  },
  subscriptionCheckoutPreview: {
    url: "/subscription/checkout/preview",
    key: ["/subscription/checkout/preview"],
  },
  financialTransactions: {
    url: "/financial-transactions",
    key: ["/financial-transactions"],
  },
  wallet: {
    url: "/wallet",
    key: ["/wallet"],
  },
  smsCampaign: {
    url: (id: string) => `/sms-marketing/campaigns/${id}`,
    key: (id: string) => ["/sms-marketing/campaigns", id],
  },
  dashboard: {
    url: "/dashboard",
    key: ["/dashboard"],
  },
  /** Dashboard help media (non-admin). */
  dashboardMedia: {
    url: "/media",
    key: ["/media"],
  },
  subscriptionCurrent: {
    url: "/subscription/current",
    key: ["/subscription/current"],
  },
  subscriptionPlans: {
    url: "/subscription/plans",
    key: ["/subscription/plans"],
  },
  actions: {
    url: "/actions",
    key: ["/actions"],
  },
  checklist: {
    url: (module: string) => `/checklists/${module}`,
    key: (module: string) => ["/checklists", module] as const,
  },

  //price-quote
  options: {
    url: "/price-quote/options",
    key: ["/price-quote/options"],
  },
  priceCalculationDetails: {
    url: (id: string) => `/price-quote/calculations/${id}`,
    key: (id: string) => ["/price-quote/calculations", id] as const,
  },
  //materials
  materialOptions: {
    url: "/materials/options",
    key: ["/materials/options"],
  },
  //edge
  edgeOptions: {
    url: "/edge-cost/options",
    key: ["/edge-cost/options"],
  },
  //smd
  smdOptions: {
    url: "/smd-cost/options",
    key: ["/smd-cost/options"],
  },
  //crystal
  crystalOptions: {
    url: "/crystal-cost/options",
    key: ["/crystal-cost/options"],
  },
  //paint
  paintColorOptions: {
    url: "/paint-cost/options",
    key: ["/paint-cost/options"],
  },
  //metalBase
  metalBaseOptions: {
    url: "/metals-cost/options",
    key: ["/metals-cost/options"],
  },
  //wood
  woodOptions: {
    url: "/wood-cost/options",
    key: ["/wood-cost/options"],
  },
  //power
  powerOptions: {
    url: "/power-cost/options",
    key: ["/power-cost/options"],
  },
  //tickets
  tickets: {
    url: "/tickets",
    key: ["/tickets"],
  },
  ticketOptions: {
    url: "/tickets/options",
    key: ["/tickets/options"],
  },
  ticketDetail: {
    url: (id: string) => `/tickets/${id}`,
    key: (id: string) => ["/tickets", id] as const,
  },
  //conversations
  conversations: {
    url: "/conversations",
    key: ["/conversations"],
  },
  conversationDetail: {
    url: (id: string) => `/conversations/${id}`,
    key: (id: string) => [`/conversations/${id}`],
  },
  conversationFiles: {
    url: (id: string) => `/conversations/${id}/files`,
    key: (id: string) => [`/conversations/${id}/files`],
  },
  //loans
  loans: { url: "/loans", key: ["loans"] },
  loanPlans: { url: "/loans/plans", key: ["loans/plans"] },
  loanOptions: {
    url: "/loans/options",
    key: ["/loans/options"],
  },
  loanDetail: {
    url: (id: string) => `/loans/${id}`,
    key: (id: string) => [`/loans/${id}`],
  },
  assistantOptions: {
    url: "/assistant/options",
    key: ["/assistant/options"],
  },
  assistantQuota: {
    url: "/assistant/quota",
    key: ["/assistant/quota"],
  },
  assistantMemory: {
    url: "/assistant/memory",
    key: ["/assistant/memory"],
  },
  assistantChats: {
    url: "/assistant/chats",
    key: ["/assistant/chats"],
  },
  assistantChat: {
    url: (id: string) => `/assistant/chats/${id}`,
    key: (id: string) => [`/assistant/chats/${id}`],
  },
  //ai designs
  aiDesigns: {
    url: "/ai-designs",
    key: ["/ai-designs"],
  },
  aiDesignDetail: {
    url: (id: string) => `/ai-designs/${id}`,
    key: (id: string) => [`/ai-designs/${id}`],
  },
  aiQuota: {
    url: "/ai-designs/quota",
    key: ["/ai-designs/quota"],
  },
  adminAiDesigns: {
    url: "/admin/ai-designs",
    key: ["/admin/ai-designs"],
  },
  adminAiDesignDetail: {
    url: (id: string) => `/admin/ai-designs/${id}`,
    key: (id: string) => ["/admin/ai-designs", id] as const,
  },
  adminSettings: {
    url: "/admin/settings",
    key: ["/admin/settings"],
  },
  /********************admin********************/
  //users
  adminUsers: {
    url: "/admin/users",
    key: ["/admin/users"],
  },
  adminUsersFilters: {
    url: "/admin/users/options",
    key: ["/admin/users/options"],
  },
  adminSubscriptions: {
    url: "/admin/subscription",
    key: ["/admin/subscription"],
  },
  adminSubscriptionsFilters: {
    url: "/admin/subscription/options",
    key: ["/admin/subscription/options"],
  },
  adminSubscriptionWorkspaces: {
    url: "/admin/subscription/workspaces",
    key: ["/admin/subscription/workspaces"],
  },
  adminUserWorkspaces: {
    url: (id: string) => `/admin/users/${id}`,
    key: (id: string) => [`/admin/users/${id}`],
  },
  adminUserDetail: {
    url: (id: string) => `/admin/users/${id}`,
    key: (id: string) => [`/admin/users/${id}`],
  },
  adminUserWorkspaceDetail: {
    url: (id: string, workspaceId: string) =>
      `/admin/users/${id}/workspaces/${workspaceId}`,
    key: (id: string, workspaceId: string) =>
      [`/admin/users/${id}/workspaces/${workspaceId}`] as const,
  },
  adminUserWorkspaceTransactions: {
    url: (id: string, workspaceId: string) =>
      `/admin/users/${id}/workspaces/${workspaceId}/transactions`,
    key: (id: string, workspaceId: string) =>
      [`/admin/users/${id}/workspaces/${workspaceId}/transactions`] as const,
  },

  adminUserNotes: {
    url: (id: string) => `/admin/users/${id}/notes`,
    key: (id: string) => [`/admin/users/${id}/notes`] as const,
  },
  //tickets
  adminTicket: {
    url: "/admin/tickets",
    key: ["/admin/tickets"],
  },
  adminTicketDetail: {
    url: (id: string) => `/admin/tickets/${id}`,
    key: (id: string) => [`/admin/tickets`, id],
  },
  adminContactUs: {
    url: "/admin/contact-us",
    key: ["/admin/contact-us"],
  },
  adminVisitors: {
    url: "/admin/visitors",
    key: ["/admin/visitors"] as const,
  },
  adminVisitorsExport: {
    url: "/admin/visitors/export",
    key: ["/admin/visitors/export"] as const,
  },
  adminSmsMessages: {
    url: "/admin/sms-messages",
    key: ["/admin/sms-messages"] as const,
  },
  adminSmsMessageOptions: {
    url: "/admin/sms-messages/options",
    key: ["/admin/sms-messages/options"] as const,
  },
  adminSmsMessageDetail: {
    url: (id: string) => `/admin/sms-messages/${id}`,
    key: (id: string) => ["/admin/sms-messages", id] as const,
  },
  adminSmsPanelOptions: {
    url: "/admin/sms-panel/options",
    key: ["/admin/sms-panel/options"] as const,
  },
  adminSmsPanelSummary: {
    url: "/admin/sms-panel/summary",
    key: ["/admin/sms-panel/summary"] as const,
  },
  adminSmsPanelCampaigns: {
    url: "/admin/sms-panel/campaigns",
    key: ["/admin/sms-panel/campaigns"] as const,
  },
  adminSmsPanelCampaign: {
    url: (id: string) => `/admin/sms-panel/campaigns/${id}`,
    key: (id: string) => ["/admin/sms-panel/campaigns", id] as const,
  },
  adminUserDocuments: {
    url: "/admin/user-documents",
    key: ["/admin/user-documents"] as const,
  },
  adminUserDocumentDetail: {
    url: (userId: string) => `/admin/user-documents/${userId}`,
    key: (userId: string) => ["/admin/user-documents", userId] as const,
  },
  adminBlogs: {
    url: "/admin/blog/articles",
    key: ["/admin/blog/articles"],
  },
  adminBlogDetail: {
    url: (id: string) => `/admin/blog/articles/${id}`,
    key: (id: string) => [`/admin/blog/articles/${id}`],
  },
  adminBlogCategories: {
    url: "/admin/blog/categories",
    key: ["/admin/blog/categories"],
  },
  adminCategoryBlogDetail: {
    url: (id: string) => `/admin/blog/categories/${id}`,
    key: (id: string) => [`/admin/blog/categories/${id}`],
  },
  adminBlogSummary: {
    url: "/admin/blog/summary",
    key: ["/admin/blog/summary"],
  },
  adminFaqs: {
    url: "/admin/faqs",
    key: ["/admin/faqs"],
  },
  adminFaqDetail: {
    url: (id: string) => `/admin/faqs/${id}`,
    key: (id: string) => [`/admin/faqs/${id}`],
  },
  //loans
  adminLoans: {
    url: "/admin/loans",
    key: ["/admin/loans"],
  },
  adminLoanDetail: {
    url: (id: string) => `/admin/loans/${id}`,
    key: (id: string) => [`/admin/loans/${id}`],
  },
  adminLoanChats: {
    url: (id: string) => `/admin/loans/${id}/chat`,
    key: (id: string) => [`/admin/loans/${id}/chat`],
  },
  adminLoanPlans: {
    url: "/admin/loans/plans",
    key: ["admin-loans-plans"],
  },

  //proactive support
  adminProactiveSupportDashboard: {
    url: "/admin/proactive-support/dashboard",
    key: ["/admin/proactive-support/dashboard"],
  },
  adminProactiveSupportOptions: {
    url: "/admin/proactive-support/options",
    key: ["/admin/proactive-support/options"],
  },
  adminProactiveSupportGroup: {
    url: (group: string) => `/admin/proactive-support/groups/${group}`,
    key: (group: string) => [`/admin/proactive-support/groups/${group}`],
  },
  adminProactiveSupportSignals: {
    url: "/admin/proactive-support/signals",
    key: ["/admin/proactive-support/signals"],
  },
  adminProactiveSupportSignalDetail: {
    url: (id: string) => `/admin/proactive-support/signals/${id}`,
    key: (id: string) => [`/admin/proactive-support/signals/${id}`],
  },
  adminProactiveSupportErrors: {
    url: "/admin/proactive-support/errors",
    key: ["/admin/proactive-support/errors"],
  },
  adminProactiveSupportErrorDetail: {
    url: (id: string) => `/admin/proactive-support/errors/${id}`,
    key: (id: string) => [`/admin/proactive-support/errors/${id}`],
  },
  adminProactiveSupportUsers: {
    url: "/admin/proactive-support/users",
    key: ["/admin/proactive-support/users"],
  },
  adminProactiveSupportUserSignals: {
    url: (userId: string) => `/admin/proactive-support/users/${userId}/signals`,
    key: (userId: string, workspaceId: string) => [
      `/admin/proactive-support/users/${userId}/signals`,
      workspaceId,
    ],
  },
  adminProactiveSupportUserErrors: {
    url: (userId: string) => `/admin/proactive-support/users/${userId}/errors`,
    key: (userId: string, workspaceId: string) => [
      `/admin/proactive-support/users/${userId}/errors`,
      workspaceId,
    ],
  },
  adminProactiveSupportLogs: {
    url: "/admin/proactive-support/logs",
    key: ["/admin/proactive-support/logs"],
  },
  adminProactiveSupportRules: {
    url: "/admin/proactive-support/rules",
    key: ["/admin/proactive-support/rules"],
  },

  //media
  mediaSummary: {
    url: "/admin/media/summary",
    key: ["/admin/media/summary"],
  },
  mediaOptions: {
    url: "/admin/media/options",
    key: ["/admin/media/options"],
  },
  media: {
    url: "/admin/media",
    key: ["/admin/media"],
  },
  mediaDetails: {
    url: (id: string) => `/admin/media/${id}`,
    key: (id: string) => [`/admin/media/${id}`],
  },
  /*********public apis **********/
  publicBlog: {
    url: "/blog/articles",
    key: ["/blog/articles"],
  },
  publicFeaturedBlog: {
    url: "/blog/articles/featured",
    key: ["/blog/articles/featured"],
  },
  publicBlogCategories: {
    url: "/blog/categories",
    key: ["/blog/categories"],
  },
  publicBlogDetail: {
    url: (slug: string) => `/blog/articles/${slug}`,
    key: (slug: string) => [`/blog/articles/${slug}`],
  },
  publicFaq: {
    url: "/faqs",
    key: ["/faqs"],
  },
  publicConversations: {
    url: (token: string) => `/public/conversations/${token}`,
    key: (token: string) => [`/public/conversations/${token}`],
  },
} as const satisfies Record<string, GetApiItem>;
