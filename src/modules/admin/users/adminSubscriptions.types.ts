/** Guessed row shape until admin subscriptions list API is ready. */
export type AdminSubscriptionStatus =
  | "active"
  | "expired"
  | "pending"
  | "due"
  | "unknown";

export type AdminSubscriptionRow = {
  id: string;
  /** مرکز / نام تابلوسازی */
  companyName?: string | null;
  /** مالک */
  ownerName?: string | null;
  ownerPhone?: string | null;
  /** کاربر مرتبط برای جزئیات / تمدید */
  userId?: string | null;
  /** مثلاً «۱ ماه» یا عنوان پلن */
  planLabel?: string | null;
  months?: number | null;
  amountToman?: number | null;
  startsAt?: string | null;
  endsAt?: string | null;
  status: AdminSubscriptionStatus;
};
