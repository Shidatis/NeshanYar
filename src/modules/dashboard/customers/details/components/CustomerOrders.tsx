import ChangeNextAction from "@/components/modals/ChangeNextAction/ChangeNextAction";
import ChangeOrderStatus from "@/components/modals/ChangeOrderStatus/ChangeOrderStatus";
import TableMenuAction from "@/components/TableMenuAction";
import { useRef } from "react";
import { ListContainer } from "st/components/ListContainer";
import { ConfirmationModal, ConfirmationModalRef } from "st/components/Modal";
import { Column, TableResponsive } from "st/components/Table";
import { useModalRef } from "st/hooks/ModalRef";

const CustomerOrders = () => {
  const endOrderRef = useRef<ConfirmationModalRef>(null);
  const changeNextActionRef = useModalRef();
  const changeOrderStatusRef = useModalRef();

  const columns: Column<any>[] = [
    {
      field: "project",
      title: "پروژه",
    },
    {
      field: "startDate",
      title: "تاریخ شروع",
    },
    {
      field: "endDate",
      title: "تاریخ پایین",
    },
    {
      field: "ProjectProgress",
      title: "پیشرفت پروژه",
    },
    {
      field: "nextAction",
      title: "پیگیری بعدی",
    },
    {
      field: "caseOfficer",
      title: "مسئول پرونده",
    },
    {
      field: "ac",
      title: "عملیات",
      render: () => (
        <TableMenuAction
          items={[
            {
              id: "view-edit",
              label: "مشاهده/ویرایش سفارش",
            },
            {
              id: "change-order-status",
              label: "تغییر وضعیت سفارش",
            },
            {
              id: "change-next-action",
              label: "تغییر پیگیری بعدی",
            },
            {
              id: "end-order",
              label: "پایان دادن سفارش",
              tone: "danger",
            },
          ]}
          ariaLabel="customer-order-action"
        />
      ),
    },
  ];

  return (
    <ListContainer url="" queryKey={["xsds"]}>
      <TableResponsive columns={columns} />
      <ConfirmationModal
        ref={endOrderRef}
        title={`شما در حال پایان داده به سفارش (x) هستید.`}
        description="پس از پایان سفارش، امکان ویرایش برخی اطلاعات وجود نخواهد داشت."
        confirmButtonText="تایید"
        handleSubmit={() => {}}
      />
      <ChangeNextAction ref={changeNextActionRef} />
      <ChangeOrderStatus ref={changeOrderStatusRef} />
    </ListContainer>
  );
};

export default CustomerOrders;
