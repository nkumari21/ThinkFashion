import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import DashSidebar from "../components/admin/DashSidebar";
import DashProfile from "../components/admin/DashProfile";
import DashClientOrder from "../components/admin/DashClientOrder";

const Dashboard = () => {
  const location = useLocation();
  const [tab, setTab] = useState("profile");
  const { currentUser } = useSelector((state) => state.user);

  useEffect(() => {
    const tabFromUrl = new URLSearchParams(location.search).get("tab");
    setTab(tabFromUrl || "profile");
  }, [location.search]);

  const firstName = (currentUser?.fullName || currentUser?.username || "").split(" ")[0];

  return (
    <div className="min-h-screen bg-white px-4 pb-20 pt-[9rem] dark:bg-gray-950 sm:px-6 md:pt-28">
      <div className="mx-auto max-w-6xl">
        <div className="border-b border-gray-200 pb-6 dark:border-gray-800">
          <p className="eyebrow">My account</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink dark:text-white sm:text-4xl">
            {firstName ? `Hello, ${firstName}` : "Your account"}
          </h1>
        </div>
        <div className="mt-6 flex flex-col gap-6 md:mt-8 md:flex-row md:gap-10">
          <div className="md:w-60 md:shrink-0">
            <div className="md:sticky md:top-24">
              <DashSidebar tab={tab} />
            </div>
          </div>
          <div className="min-w-0 flex-1">
            {tab === "profile" && <DashProfile />}
            {tab !== "profile" && <DashClientOrder />}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
