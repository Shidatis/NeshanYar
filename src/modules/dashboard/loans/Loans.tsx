"use client";
import Button from "st/components/Button";
import LoansKPI from "./LoansKPI";
import { IconAdd, IconWalletMoney } from "icons";
import LoansFilters from "./LoansFilters";
import LoansTable from "./LoansTable";
import { useRouter } from "next/navigation";
import { usePlanAccess } from "@/modules/dashboard/subscription/usePlanAccess";

const Loans = () => {
  const router = useRouter();
  const { canOperate } = usePlanAccess();
  const canWriteLoans = canOperate("loans");
  return (
    <div className="gap-16x  flex flex-col">
      <div className="gap-16x flex flex-col md:flex-row-reverse md:items-center md:justify-between">
        <div className="p-16x shadow-bDefault2 md:shadow-none">
          <Button
            iconLeft={<IconAdd width={24} height={24} />}
            onPress={() => router.push("/dashboard/loans/new")}
            className="w-full"
            planLocked={!canWriteLoans} planFeature="loans"
          >
            اعطای وام جدید
          </Button>
        </div>
        <div className="gap-8x px-16x flex flex-col">
          <div className="gap-8x flex flex-row items-center">
            <IconWalletMoney />
            <h5 className="heading-b5">وام و تسهیلات</h5>
          </div>
          <p className="body-base">
            مدیریت مشتریان و پیگیری مراحل هر پرونده وام.
          </p>
        </div>
      </div>
      <LoansKPI />
      <LoansFilters />
      <LoansTable />
    </div>
  );
};

export default Loans;
