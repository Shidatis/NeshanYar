"use client";

import ProactiveUsersFilters from "./ProactiveUsersFilters";
import ProactiveUsersTable from "./ProactiveUsersTable";

const ProactiveUsers = () => {
  return (
    <div className="p-16x gap-16x grid">
      <div className="gap-4x flex flex-col">
        <h1 className="heading-b5 text-font-default">کاربران</h1>
        <p className="body-base text-font-neutral">
          فعالیت‌ها و وضعیت رسیدگی هر تابلوساز را یکجا بررسی کنید.
        </p>
      </div>

      <ProactiveUsersFilters />
      <ProactiveUsersTable />
    </div>
  );
};

export default ProactiveUsers;
