// import ActiveProjects from "./ActiveProjects";
import ActiveProjects from "./ActiveProjects";
import AttentionNeeded from "./AttentionNeeded";
import DashboardChatFooter from "./DashboardChatFooter";
import NoSubscriptionAlert from "./NoSubscriptionAlert";
import Overview from "./Overview";
import QuickAccess from "./QuickAccess";
import RecentActivities from "./RecentActivities";
import TodayWork from "./TodayWork";

const UserDashboard = () => {
  return (
    <div className="flex flex-col">
      <NoSubscriptionAlert />
      <div className="dashboard-grid md:gap-16x grid grid-cols-1 items-stretch md:grid-cols-2 lg:grid-cols-6">
        <TodayWork />
        <div className="lg:gap-16x contents lg:col-span-6 lg:grid lg:grid-cols-[minmax(max-content,1fr)_minmax(0,2fr)]">
          <QuickAccess />
          <Overview />
        </div>
        {/* <ActiveProjects /> */}
        <AttentionNeeded />
        <RecentActivities />
      </div>
      <DashboardChatFooter />
    </div>
  );
};

export default UserDashboard;
