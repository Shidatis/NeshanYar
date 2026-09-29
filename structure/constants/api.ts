export const SendApi = {
  registerOtp: `/auth/register/otp`,
  registerVerify: "/auth/register/verify",
  loginOtp: "/auth/login/otp",
  loginVerify: "/auth/login/verify",
  loginPassword: "/auth/login/password",
  forgetPasswordOtp: "/auth/password/forgot/otp",
  verifyPasswordOtp: "/auth/password/forgot/verify",
  resetForgetPassword: "/auth/password/forgot/reset",
  logout: "/auth/logout",
} as const;

type GetApiItem<TKey extends string = string> = {
  url: string | ((id: number | string) => string);
  key: readonly TKey[] | ((id: number | string) => readonly TKey[]);
};

export const GetApi = {} as const satisfies Record<string, GetApiItem>;
