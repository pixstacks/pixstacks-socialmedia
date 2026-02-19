"use client";

import { callApi } from "@/utils/commanService";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import svg from "@/app/assets/icons/svg";
import Skeleton from "@/app/components/common/Skeleton";

dayjs.extend(relativeTime);

const getNotificationMessage = (type) => {
  switch (type) {
    case "scheduled-post-success":
      return {
        text: "Post Published Successfully.",
        className: "success_post",
      };
    case "scheduled-post-failed":
      return { text: "Post Publication Failed.", className: "failed_post" };
    case "refresh-token-failed":
      return {
        text: "Please reconnect your account.",
        className: "inactive_account",
      };
    default:
      return { text: "Notification Received.", className: "" };
  }
};

const Page = () => {
  const [notifications, setNotifications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => setIsClient(true), []);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setIsLoading(true);
        const response = await callApi({
          method: "POST",
          url: "users/getNotification",
          data: { page: 1 },
        });

        if (response?.data) setNotifications(response.data);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  return (
    <div className="pxs_page_wrapper pxs_notifications_wrapper">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="pxs_page_title">
              <h6 className="fs_18 fw_700">Notifications</h6>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="pxs_section_box pxs_notification_box">
              <div className="row">
                <div className="col-12">
                  <div className="pxs_sec_title">
                    <h6 className="fs_16 fw_600">All Notifications</h6>
                  </div>
                </div>

                <div className="col-12">
                  {isLoading ? (
                    <ul className="pxs_notifications_list">
                      {[1, 2, 3].map((item) => (
                        <li key={item}>
                          <Skeleton className="pxs_notifications_skt" />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul className="pxs_notifications_list">
                      {notifications.length > 0 ? (
                        notifications.map((notification, index) => {
                          const post = notification?.data || {};
                          const { type, createdAt } = notification;
                          const messageInfo = getNotificationMessage(type);
                          const platform = post?.type
                            ? post.type.charAt(0).toUpperCase() +
                            post.type.slice(1)
                            : "";

                          return (
                            <li key={index}>
                              <div className="pxs_notifications_info">
                                {type !== "refresh-token-failed" ? (
                                  <div className="pxs_notifications_img">
                                    {post.thumb && <img
                                      src={post.thumb}
                                      alt={post.title || "Notification Image"}
                                    />}
                                  </div>
                                ) : (
                                  <div className="pxs_notifications_icon">
                                    {svg.app.inactive_account}
                                  </div>
                                )}

                                <div className="pxs_notification_msg">
                                  <h6 className="fs_14 fw_500">
                                    {type === "refresh-token-failed"
                                      ? post.name
                                      : post.title}
                                  </h6>
                                  <p className="fs_14 fw_400 pxs_text_full">
                                    {type === "refresh-token-failed"
                                      ? `Your ${platform} account session has expired.`
                                      : post.text || "No Description"}
                                  </p>
                                  <p
                                    className={`fs_12 fw_500 ${messageInfo.className}`}
                                  >
                                    {messageInfo.text}
                                  </p>

                                  <span className="fs_10 fw_400">
                                    {isClient && createdAt
                                      ? dayjs(createdAt).fromNow()
                                      : "-"}
                                  </span>
                                </div>
                              </div>

                              <div className="pxs_notification_btn">
                                <Link
                                  href={
                                    type === "refresh-token-failed"
                                      ? `/user/integrations?platform=${post?.type?.toLowerCase()}`
                                      : `/user/post/post-detail?id=${post._id}`
                                  }
                                  className="fs_14 fw_400"
                                >
                                  {type === "refresh-token-failed"
                                    ? "Reconnect"
                                    : "Preview"}
                                </Link>
                              </div>
                            </li>
                          );
                        })
                      ) : (
                        <li>No notifications found.</li>
                      )}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Page;
