import { ListContainer } from "st/components/ListContainer";
import { Column, TableResponsive } from "st/components/Table";

const CustomerOrders = () => {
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
      title: "اقدام بعدی",
    },
    {
      field: "caseOfficer",
      title: "مسئول پرونده",
    },
    {
      field: "ac",
      title: "عملیات",
    },
  ];

  return (
    <ListContainer url="" queryKey={["xsds"]}>
      <TableResponsive columns={columns} />
    </ListContainer>
  );
};

export default CustomerOrders;
