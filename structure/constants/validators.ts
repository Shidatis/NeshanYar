type RequiredMarked<T> = T & { isRequiredValidator: true };

const markRequired = <T extends (...args: never[]) => unknown>(
  fn: T,
): RequiredMarked<T> => Object.assign(fn, { isRequiredValidator: true as const });

export const validators = {
  required: markRequired((value: any) => {
    const hasValue =
      value !== undefined &&
      value !== null &&
      value !== "" &&
      value !== false &&
      (!Array.isArray(value) || value.length > 0);

    if (!hasValue) return "این فیلد نمیتواند خالی باشد";
  }),
  required2: (fieldName: string, isCustomMessage?: boolean) =>
    markRequired((value: any) => {
      const hasValue =
        value !== undefined &&
        value !== null &&
        value !== "" &&
        value !== false &&
        (!Array.isArray(value) || value.length > 0);
      if (!hasValue) {
        if (isCustomMessage) return fieldName;
        return `${fieldName} نمی‌تواند خالی باشد`;
      }
      return undefined;
    }),

  email: (v: any) => {
    if (!v) return;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(v)) return "ایمیل نامعتبر است";
  },

  mobileNumber: (number?: string) => {
    if (!number) return;
    let isValid = true;
    if (number.length !== 11) isValid = false;
    if (number.slice(0, 2) !== "09") isValid = false;

    if (isValid) return;
    return "شماره تلفن معتبر نمیباشد";
  },
  shopPhoneNumber: (number?: string) => {
    if (!number) return;
    // تلفن ثابت ایران: ۱۱ رقم، با ۰ شروع شود و موبایل (۰۹) نباشد
    const isValid = /^0[1-8]\d{9}$/.test(String(number));
    if (isValid) return;
    return "شماره تلفن ثابت معتبر نمی‌باشد";
  },

  password: (password?: string) => {
    if (!password) return;
    if (password.length < 6) return "حداقل کارکتر رمز باید 6 رقم باشه";
  },
  confirmPassword: (
    confirmPasswordValue: string,
    values: { password?: string },
  ) => {
    if (!confirmPasswordValue) return;
    if (confirmPasswordValue !== values.password) return "رمز ها یکسان نیستند";
  },

  RangeDate: (value: any) => {
    const hasValue = Array.isArray(value) && value.length == 2;
    if (!hasValue) return "تاریخ شروع و پایان نمیتواند خالی باشد";
  },
  minChar: (minChar: number) => {
    return (values: any) => {
      if (values?.length < minChar) return `حداقل باید ${minChar} کارکتر باشد`;
    };
  },
  maxChar: (maxChar: number) => {
    return (values: any) => {
      if (values?.length > maxChar)
        return `حداکثر باید ${maxChar} کاراکتر باشد`;
    };
  },
  isLower: (topNumber: string | number, field: string) => {
    return (value: number | string) => {
      if (Number(value) > Number(topNumber)) {
        return `مقدار وارد شده باید از ${field} کمتر باشد`;
      }
    };
  },
  validSheba: (sheba: number | string) => {
    if (!sheba) return;
    if (String(sheba).length !== 26) return "شماره شبا باید 26 رقم باشد";
  },
  hexColor: (color: string) => {
    if (!color) return;
    const hexPattern = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;
    const isValid = hexPattern.test(color);

    if (!isValid) return "کد رنگی نامعتبر است";
  },
  galleryImageLength: (maxLength: number) => {
    // console.log(maxLength);
    return (values: any) => {
      if (values?.length > maxLength)
        return `حداکثر باید ${maxLength} تصویر باشد`;
    };
  },
  nationalCode: (value: string) => {
    if (!value) {
      return undefined;
    }

    if (!/^\d{10}$/.test(value)) {
      return "کد ملی باید ۱۰ رقم باشد";
    }

    if (/^(\d)\1{9}$/.test(value)) {
      return "کد ملی معتبر نیست";
    }

    const check = Number(value[9]);
    const sum = value
      .split("")
      .slice(0, 9)
      .reduce((total, digit, index) => total + Number(digit) * (10 - index), 0);

    const remainder = sum % 11;

    const isValid =
      (remainder < 2 && check === remainder) ||
      (remainder >= 2 && check === 11 - remainder);

    if (!isValid) {
      return "کد ملی معتبر نیست";
    }

    return undefined;
  },
  fullName: (value) => {
    if (!value) return;

    const trimmed = String(value).trim();

    if (trimmed.length === 0) return;

    // بررسی حداقل دو کلمه (نام و فامیل)
    const words = trimmed.split(/\s+/);
    if (words.length < 2)
      return "نام و نام خانوادگی باید حداقل شامل یک نام و یک فامیلی باشد";

    // بررسی کاراکترهای مجاز (فقط حروف فارسی و انگلیسی)
    const validPattern =
      /^[\u0600-\u06FF\uFB8A\u067E\u0686\u06AF\u06A9\u06CC\u0041-\u005A\u0061-\u007A\s]+$/;
    if (!validPattern.test(trimmed))
      return "فقط حروف فارسی یا انگلیسی مجاز است";

    // بررسی حداقل طول هر کلمه (۲ حرف)
    for (const word of words) {
      if (word.length < 2) return `"${word}" حداقل باید ۲ حرف داشته باشد`;
    }

    // بررسی حداکثر طول کل
    if (trimmed.length > 50)
      return "نام و نام خانوادگی نمی‌تواند بیشتر از ۵۰ کاراکتر باشد";
  },
  postalCode: (v?: string) => {
    if (!v) return;
    const cleanCode = v.replace(/[\s\-]/g, "");
    if (!/^\d{10}$/.test(cleanCode)) return "کد پستی باید ۱۰ رقم باشد";
    if (/^(\d)\1{9}$/.test(cleanCode)) return "کد پستی نامعتبر است";
    return;
  },
  slug: (v?: string) => {
    if (!v) return;
    const slug = String(v).trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/i.test(slug)) {
      return "نامک باید فقط شامل حروف لاتین، اعداد و خط تیره باشد و با حرف یا عدد شروع و پایان یابد";
    }
    return;
  },
  maxWords: (maxWords: number) => {
    return (value: string) => {
      const words = value.split(/\s+/);
      if (words.length > maxWords) return `حداکثر باید ${maxWords} کلمه باشد`;
    };
  },
  url: (v?: string) => {
    if (!v) return;
    const urlRegex =
      /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/;
    if (!urlRegex.test(v)) return "آدرس اینترنتی نامعتبر است";
    return;
  },
  dividesInstallmentCount: (
    step: unknown,
    values?: { installmentCount?: unknown; numberOfInstallments?: unknown },
  ) => {
    if (step == null || step === "") return;
    const interval = Number(step);
    const countRaw = values?.installmentCount ?? values?.numberOfInstallments;
    const count = Number(
      countRaw && typeof countRaw === "object" && "id" in countRaw
        ? (countRaw as { id: string | number }).id
        : countRaw,
    );
    if (!interval || !count) return;
    if (count % interval !== 0) {
      return "فاصله اقساط باید مقسوم‌علیه تعداد اقساط باشد";
    }
  },
  amountInRange: (min: number, max: number) => {
    return (value: unknown) => {
      if (value == null || value === "") return;

      const amount = Number(value);
      if (Number.isNaN(amount)) return "مبلغ نامعتبر است";

      if (amount < min) {
        return `مبلغ وام باید بین ${min.toLocaleString("en-US")} تومان و ${max.toLocaleString("en-US")} تومان باشد`;
      }
      if (amount > max) {
        return `مبلغ وام باید بین ${min.toLocaleString("en-US")} تومان و ${max.toLocaleString("en-US")} تومان باشد`;
      }
    };
  },
  installmentIntervalInRange: (min?: number, max?: number) => {
    return (value: unknown) => {
      if (value == null || value === "" || min == null || max == null) return;

      const interval = Number(value);
      if (Number.isNaN(interval)) return "فاصله اقساط نامعتبر است";

      if (interval < min || interval > max) {
        return `فاصله اقساط باید بین ${min} تا ${max} ماه باشد`;
      }
    };
  },
};
