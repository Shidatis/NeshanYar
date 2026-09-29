import React from "react";
import ActiveProjects from "./ActiveProjects";
import AttentionNeeded from "./AttentionNeeded";
import Overview from "./Overview";
import QuickAccess from "./QuickAccess";
import RecentActivities from "./RecentActivities";
import TodayWork from "./TodayWork";

const UserDashboard = () => {
  return (
    <div className="dashboard-grid md:gap-16x grid grid-cols-1 items-stretch md:grid-cols-2">
      <TodayWork state="hasData" />
      <Overview state="hasData" />
      <QuickAccess />
      <ActiveProjects state="hasData" />
      <AttentionNeeded state="hasData" />
      <RecentActivities />
    </div>
  );
};

export default UserDashboard;
