"use client";

import { useRouter } from "next/navigation";
import { IconArrowLeft } from "icons";
import Button from "st/components/Button";

export default function HeroActions() {
  const { push } = useRouter();

  return (
    <div className="gap-8x flex w-full flex-col items-stretch sm:flex-row sm:items-center">
      <Button
        shape="rounded"
        size="lg"
        className="motion fast w-full ease-in-out hover:scale-106 sm:w-auto "
        onPress={() => push("/sign-up")}
      >
        شروع استفاده از تابلویار
      </Button>

      <Button
        variant="outlined"
        color="ghost"
        shape="rounded"
        size="lg"
        className="motion fast w-full ease-in-out hover:scale-106 sm:w-auto "
        iconLeft={<IconArrowLeft />}
        onPress={() => push("/features")}
      >
        مشاهده امکانات تابلویار
      </Button>
    </div>
  );
}
