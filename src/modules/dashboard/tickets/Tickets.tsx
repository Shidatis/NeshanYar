import { IconCallChatRounded } from "icons";
import CreateTicketButton from "./CreateTicketButton";
import TicketsList from "./TicketsList";
import TicketsStats from "./TicketsStats";

const Tickets = () => (
  <div className="gap-16x p-16x grid min-w-0">
    <div className="gap-16x flex flex-col md:flex-row md:items-start md:justify-between">
      <div className="gap-8x flex flex-col">
        <div className="gap-8x flex items-center">
          <IconCallChatRounded className="text-font-brand shrink-0" />
          <h5 className="heading-b5">تیکت‌ها</h5>
        </div>
        <p className="body-base">
          درخواست‌ها، مشکلات یا بازخوردهای خود را ثبت کنید تا تیم پشتیبانی
          تابلویار شما را راهنمایی کند.
        </p>
      </div>
      <CreateTicketButton />
    </div>
    <TicketsStats />
    <TicketsList />
  </div>
);

export default Tickets;
