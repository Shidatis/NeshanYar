import Link from "next/link";
import { IconArrowLeft } from "icons";
import Button from "st/components/Button";
import { AUTH_CONFIG } from "st/constants/auth";
import { AllTab } from "st/constants/tabular";

export default function HeroActions() {
  const startHref = AUTH_CONFIG.signupEnabled
    ? AllTab.signUp.link
    : AllTab.login.link;

  return (
    <div className="gap-8x flex w-full flex-col items-stretch sm:flex-row sm:items-center">
      <Link href={startHref} className="w-full sm:w-auto">
        <Button
          shape="rounded"
          size="lg"
          className="motion fast w-full ease-in-out hover:scale-106"
        >
          شروع استفاده از تابلویار
        </Button>
      </Link>

      <Link href={AllTab.features.link} className="w-full sm:w-auto">
        <Button
          variant="outlined"
          color="ghost"
          shape="rounded"
          size="lg"
          className="motion fast w-full ease-in-out hover:scale-106"
          iconLeft={<IconArrowLeft />}
        >
          مشاهده امکانات تابلویار
        </Button>
      </Link>
    </div>
  );
}
