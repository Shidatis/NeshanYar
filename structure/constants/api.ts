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

  // Dashboard
  createCustomer: "/customers",
  customerEd: (id: string) => `/customers/${id}`,

  // Workspaces
  /** POST — body: `{ name, invites: [{ phone, role }] }` */
  createWorkspace: "/workspaces",
  /** POST */
  selectWorkspace: (workspaceId: string) => `/workspaces/${workspaceId}/select`,
  /** POST — update workspace, body: `{ name }`. */
  editWorkspace: (workspaceId: string) => `/workspaces/${workspaceId}`,
  /** DELETE — permanently delete a workspace (managers only, "حذف میزکار"). */
  deleteWorkspace: (workspaceId: string) => `/workspaces/${workspaceId}`,
  /** POST — leave a workspace ("ترک میزکار", non-managers). */
  leaveWorkspace: (workspaceId: string) => `/workspaces/${workspaceId}/leave`,
  /** POST — body: `{ phone, role }` */
  workSpaceInvitation: (workspaceId: string) =>
    `/workspaces/${workspaceId}/invitations`,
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
} as const;

type GetApiItem<TKey extends string = string> = {
  url: string | ((id: number | string) => string);
  key: readonly TKey[] | ((id: number | string) => readonly TKey[]);
};

export const GetApi = {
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
  customersSummary: {
    url: "/customers/summary",
    key: ["/customers/summary"],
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
} as const satisfies Record<string, GetApiItem>;
