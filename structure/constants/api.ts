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
} as const satisfies Record<string, GetApiItem>;
