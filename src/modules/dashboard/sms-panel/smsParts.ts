/** پسوند لغو پیامک تبلیغاتی؛ در شمارش نویسه‌ها حساب می‌شود. */
export const SMS_CANCEL_SUFFIX = "لغو11";

/** پیام فارسی تا این تعداد نویسه یک بخش است. */
export const SMS_SINGLE_PART_LIMIT = 70;

/** در پیام چندبخشی، هر بخش این تعداد نویسه جا می‌گیرد. */
export const SMS_MULTI_PART_SIZE = 67;

const withCancelSuffix = (message: string) =>
  message.includes(SMS_CANCEL_SUFFIX)
    ? message
    : `${message}${SMS_CANCEL_SUFFIX}`;

/**
 * تعداد بخش پیامک برای متن داده‌شده.
 * فاصله، خط جدید و `لغو11` جزو نویسه‌ها هستند.
 * طول با واحدهای UTF-16 شمرده می‌شود (همان واحد UCS-2 پیامک).
 */
export function countSmsParts(message: string): number {
  if (!message) return 0;

  const length = withCancelSuffix(message).length;
  if (length <= SMS_SINGLE_PART_LIMIT) return 1;
  return Math.ceil(length / SMS_MULTI_PART_SIZE);
}

/** Parts per recipient when the API total divides evenly; otherwise null. */
export function partsPerRecipient(
  totalParts?: number | null,
  recipientCount?: number | null,
) {
  if (totalParts == null || !recipientCount) return null;
  if (totalParts % recipientCount !== 0) return null;
  return totalParts / recipientCount;
}
