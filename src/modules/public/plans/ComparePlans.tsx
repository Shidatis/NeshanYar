import SectionTitle from "@/components/SectionTitle";
import { IconArrowLeft, IconCheck, IconExpressionlessCircle } from "icons";
import Link from "next/link";
import Button from "st/components/Button";
import { AllTab } from "st/constants/tabular";

const PLANS = ["شروع", "حرفه‌ای"] as const;

// true = included (check); a string is shown as-is (e.g. "ندارد")
const FEATURES: {
  title: string;
  values: readonly [boolean | string, boolean | string];
}[] = [
  { title: "مدیریت مشتریان", values: [true, true] },
  { title: "مدیریت فرصت‌های فروش", values: [true, true] },
  { title: "مدیریت پروژه‌ها", values: [true, true] },
  { title: "گزارش‌های مدیریتی", values: ["ندارد", true] },
  { title: "تعداد کاربران", values: [true, true] },
  { title: "امکانات اختصاصی", values: ["ندارد", true] },
  { title: "پشتیبانی", values: ["حرفه‌ای", true] },
];

const ComparePlans = () => {
  return (
    <section className="bg-surface-default py-48x lg:py-64x">
      <div className="home-section-x gap-40x flex flex-col lg:flex-row">
        <div className="gap-40x flex basis-1/3 flex-col">
          <div className="gap-24x flex flex-col">
            <p className="heading-b6 text-font-brand">مقایسه</p>
            <SectionTitle>تفاوت پلن‌ها در یک نگاه</SectionTitle>
            <p className="body-base">
              امکانات هر اشتراک را کنار هم ببین و بر اساس نیاز واقعی کسب‌وکارت
              تصمیم بگیر.
            </p>
          </div>
          <div className="quote-box w-full md:max-lg:max-w-[340px]">
            <div className="quote-lift rounded-12r from-primary-500 to-primary-900 px-16x py-32x gap-16x flex h-[250px] w-full flex-col justify-center bg-linear-to-br shadow-xl">
              <IconExpressionlessCircle className="quote-wink text-white" />
              <p className="heading-b5 text-white">
                <span className="quote-part">
                  مدیریت منظم‌تر کسب‌وکارت را از همین‌جا شروع کن!
                </span>
                <span className="quote-part [--quote-delay:120ms] ">
                  پلنی را انتخاب کن که با نیاز امروز کارگاهت هماهنگ است؛ هر زمان
                  هم سؤالی درباره اشتراک‌ها داشتی، می‌توانی با تیم تابلویار در
                  ارتباط باشی.
                </span>
              </p>
              <Link href={AllTab.buySubscription.link} className="self-end">
                <Button
                  shape="rounded"
                  iconLeft={
                    <IconArrowLeft width={20} height={20} className="rotate-90" />
                  }
                >
                  خرید اشتراک
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="rounded-16r border-border-brandSubtle bg-surface-defaultWhite w-full flex-1 self-start overflow-hidden border">
          <table className="w-full border-collapse text-start">
            <thead className="bg-primary-50">
              <tr>
                <th
                  scope="col"
                  className="body-base text-font-default px-12x md:px-16x py-12x text-start font-normal"
                >
                  امکانات
                </th>
                {PLANS.map((plan) => (
                  <th
                    key={plan}
                    scope="col"
                    className="body-base text-font-default px-12x md:px-16x py-12x border-border-brandSubtle border-s text-start font-normal"
                  >
                    {plan}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-border-subtle border-border-brandSubtle divide-y border-t">
              {FEATURES.map((feature) => (
                <tr key={feature.title}>
                  <th
                    scope="row"
                    className="heading-b6 text-font-default px-12x md:px-16x py-12x text-start"
                  >
                    {feature.title}
                  </th>
                  {feature.values.map((value, ix) => (
                    <td
                      key={PLANS[ix]}
                      className="heading-6 px-12x md:px-16x py-12x border-border-brandSubtle border-s"
                    >
                      {value === true ? (
                        <>
                          <IconCheck
                            width={18}
                            height={18}
                            aria-hidden
                            className="text-font-brand"
                          />
                          <span className="sr-only">دارد</span>
                        </>
                      ) : (
                        value
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};

export default ComparePlans;
