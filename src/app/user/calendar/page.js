"use client";

import React, { useEffect, useState } from "react";
import MonthCalendar from "@/app/components/user/MonthCalendar";
import ListViewCalendar from "@/app/components/user/ListViewCalendar";
import Tabs from "@/app/components/common/Tabs";
import { callApi } from "@/utils/commanService";
import dayjs from "dayjs";
import useStore from "@/store/useStore";
import Loader from "@/app/components/common/Loader";

const Calendar = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};

  const [isLoader, setIsLoader] = useState(true);
  const [isFatching, setIsFatching] = useState(false);
  const [activeKey, setActiveKey] = useState("calendarView");
  const [scheduledPosts, setScheduledPosts] = useState([]);
  const [currentDate, setCurrentDate] = useState(dayjs());
  const [selectedStatus, setSelectedStatus] = useState(null);

  const getAllPost = async () => {
    setIsFatching(true);
    try {
      const today = currentDate.format("YYYY-MM-DD");
      const monthStart = currentDate.startOf("month").format("ddd MMM DD YYYY");

      const requestData = {
        ...(activeKey === "listView" ? { date: today } : { month: monthStart }),
        status: selectedStatus?.value || null,
      };

      const response = await callApi({
        method: "post",
        url: "users/getCalendarPost",
        data: requestData,
      });

      if (response.data) {
        setScheduledPosts(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    } finally {
      setIsFatching(false);
      setIsLoader(false);
    }
  };

  useEffect(() => {
    getAllPost();
  }, [activeKey, currentDate, selectedStatus]);

  const handleTabClick = (tab) => {
    setActiveKey(tab.key);
  };

  const tabs = [
    {
      key: "calendarView",
      title: words["Calendar View Post"] || "Calendar View Post",
      content: (
        <MonthCalendar
          scheduledPosts={scheduledPosts}
          setCurrentDate={setCurrentDate}
          isLoading={isFatching}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
        />
      ),
    },
    {
      key: "listView",
      title: words["List View Post"] || "List View Post",
      content: (
        <ListViewCalendar
          scheduledPosts={scheduledPosts}
          currentDate={currentDate}
          setCurrentDate={setCurrentDate}
          isLoading={isFatching}
          selectedStatus={selectedStatus}
          setSelectedStatus={setSelectedStatus}
          words={words}
        />
      ),
    },
  ];

  if (isLoader) return <Loader />;

  return (
    <div className="pxs_page_wrapper pxs_calendar_wrapper">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <Tabs
              tabs={tabs}
              tabClass="pxs_calendar_tab"
              activeKey={activeKey}
              onTabClick={handleTabClick}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
