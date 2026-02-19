"use client";
import React, { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import Link from "next/link";
import Cookies from "js-cookie";
import svg from "../../assets/icons/svg";
import useStore from "@/store/useStore";
import Loader from "./Loader";
import { callApi } from "@/utils/commanService";

dayjs.extend(relativeTime);

const Header = ({ via = "User" }) => {
  const { userdata, selectedLang, update } = useStore();
  const words = selectedLang?.words || {};

  const router = useRouter();
  const currentUrl = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSubmenuOpen, setIsSubmenuOpen] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    fetchNotifications();
  }, []);

  const notificationRef = useRef(null);
  const profileRef = useRef(null);
  const menuRef = useRef(null);
  const submenuRefs = {
    create: useRef(null),
    settings: useRef(null),
  };


  const toggleNotification = () => setIsNotificationOpen((prev) => !prev);
  const toggleProfile = () => setIsProfileOpen((prev) => !prev);
  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const toggleSubMenu = (type) =>
    setIsSubmenuOpen((prev) => (prev === type ? null : type));

  const handleClickOutside = (event) => {
    if (menuRef.current && !menuRef.current.contains(event.target)) {
      setIsMenuOpen(false);
    }
    if (
      !Object.entries(submenuRefs).some(([_, ref]) =>
        ref.current?.contains(event.target)
      )
    ) {
      setIsSubmenuOpen(null);
    }
    if (profileRef.current && !profileRef.current.contains(event.target)) {
      setIsProfileOpen(false);
    }
    if (
      notificationRef.current &&
      !notificationRef.current.contains(event.target)
    ) {
      setIsNotificationOpen(false);
    }
  };

  useEffect(() => {
    document.body.classList.toggle("menu-open", isMenuOpen);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.body.classList.remove("menu-open");
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  const handleLinkClick = () => {
    setIsSubmenuOpen(null);
    setIsMenuOpen(false);
  };

  const fetchNotifications = async () => {
    try {
      const response = await callApi({
        method: "POST",
        url: "users/getNotification",
        data: { page: 1, limit: 5 },
      });

      if (response.status === 1) {
        const formatted = response.data.map((item) => {
          let message = "";
          let notiClass = "";
          let postDate = item.updatedAt || item.createdAt || null;
          let title = "";
          switch (item.type) {
            case "scheduled-post-success":
              message = "Post Published Successfully.";
              title = item.data?.title;
              notiClass = "success_post";
              break;
            case "scheduled-post-failed":
              message = "Post Publication Failed.";
              title = item.data?.title;
              notiClass = "failed_post";
              break;
            case "refresh-token-failed":
              message = "Reconnect your account.";
              title = item.data?.type + " - " + item.data?.name;
              notiClass = "inactive_account";
              break;
            default:
              message = "You have a new notification.";
              notiClass = "success_post";
              break;
          }
          return {
            message,
            notiClass,
            title,
            postDate,
          };
        });

        setNotifications(formatted);
      } else {
        console.error("Failed to fetch notifications:", response.message);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error.message);
    }
  };
  const logout = async () => {
    Cookies.remove("authToken");
    Cookies.remove("userRole");
    Cookies.remove("editorAccess");
    update("userdata", {});
    update("activeElement", { id: "", element: "" });
    update("activetab", "pencil");
    update("categoriesData", []);
    update("calendarDate", null);
    update("selectedPosts", []);
    update("selectedPostsType", "");
    setIsLoading(true);
    router.push("/");
    return null;
  };

  if (isLoading) return <Loader />;
  if (currentUrl.includes("/design/") ||
    currentUrl.includes("/template/")) {
    return null;
  }
  return (
    <div className="pxs_header_wrapper">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="pxs_header_content">
              <div className="pxs_header_logo">
                <Link
                  href={
                    via === "User"
                      ? "/user/dashboard"
                      : "/admin/dashboard"
                  }
                  className="pxs_logo"
                >
                  <img
                    src={"/images/logo.png"}
                    alt="logo"
                  />
                </Link>
              </div>
              {via === "User" && (
                <ul className="pxs_header_nav" ref={menuRef}>
                  <div className="pxs_res_logo">
                    <img src="/images/logo.png" alt="logo" />
                  </div>
                  <li>
                    <Link
                      href="/user/dashboard"
                      className={`fs_15 fw_400 ${currentUrl.startsWith("/user/dashboard") ? "active" : ""
                        }`}
                    >
                      {svg.app.headerDashboard}
                      {words["Dashboard"] || "Dashboard"}
                    </Link>
                  </li>
                  <li className="pxs_header_submenu" ref={submenuRefs.create}>
                    <a
                      className="fs_15 fw_400"
                      onClick={() => toggleSubMenu("create")}
                    >
                      <span>
                        {svg.app.headerCreate}
                        {words["Create"] || "Create"}
                      </span>
                      {svg.app.ddArrow}
                    </a>
                    <ul className={isSubmenuOpen === "create" ? "open" : ""}>
                      <li>
                        <Link
                          href="/user/create-post"
                          onClick={handleLinkClick}
                          className={`fs_15 fw_400 ${currentUrl.startsWith("/user/create-post")
                            ? "active"
                            : ""
                            }`}
                        >
                          {svg.app.headerSingle}
                          {words["Single Post"] || "Single Post"}
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/user/bulk-post"
                          onClick={handleLinkClick}
                          className={`fs_15 fw_400 ${currentUrl.startsWith("/user/bulk-post")
                            ? "active"
                            : ""
                            }`}
                        >
                          {svg.app.headerBulk}
                          {words["Bulk Post"] || "Bulk Post"}
                        </Link>
                      </li>
                    </ul>
                  </li>
                  {[
                    {
                      href: "/user/post",
                      icon: svg.app.headerPost,
                      label: words["All Posts"] || "All Posts",
                    },
                    {
                      href: "/user/calendar",
                      icon: svg.app.headerCalendar,
                      label: words["Calendar"] || "Calendar",
                    },
                    {
                      href: "/user/designs",
                      icon: svg.app.headerImgCreator,
                      label: words["Designs"] || "Designs",
                    },
                    {
                      href: "/user/templates",
                      icon: svg.app.headerTemplates,
                      label: words["Templates"] || "Templates",
                    },
                    {
                      href: "/user/draft",
                      icon: svg.app.headerDraft,
                      label: words["Draft"] || "Draft",
                    },
                  ].map(({ href, icon, label }) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className={`fs_15 fw_400 ${currentUrl.startsWith(href) ? "active" : ""
                          }`}
                      >
                        {icon} {label}
                      </Link>
                    </li>
                  ))}
                  <li className="pxs_header_submenu" ref={submenuRefs.settings}>
                    <a
                      className="fs_15 fw_400"
                      onClick={() => toggleSubMenu("more")}
                    >
                      <span>
                        {svg.app.headermore}
                        {words["More"] || "More"}
                      </span>
                      {svg.app.ddArrow}
                    </a>
                    <ul className={isSubmenuOpen === "more" ? "open" : ""}>
                      <li>
                        <Link
                          href="/user/integrations"
                          onClick={handleLinkClick}
                          className={`fs_15 fw_400 ${currentUrl.startsWith("/user/integrations")
                            ? "active"
                            : ""
                            }`}
                        >
                          {svg.app.headerIntegrations}
                          {words["Integrations"] || "Integrations"}
                        </Link>
                      </li>
                      <li>
                        <Link
                          href="/user/predefine-content"
                          onClick={handleLinkClick}
                          className={`fs_15 fw_400 ${currentUrl.startsWith("/user/predefine-content")
                            ? "active"
                            : ""
                            }`}
                        >
                          {svg.app.sidebarContent}
                          {words["Predefine Content"] || "Predefine Content"}
                        </Link>
                      </li>
                      {/* */}
                    </ul>
                  </li>
                </ul>
              )}

              <div className="pxs_header_settings">
                {userdata.role === "User" && (
                  <div
                    className="pxs_header_notification"
                    ref={notificationRef}
                  >
                    <button onClick={toggleNotification}>
                      {svg.app.headerNoti}
                    </button>
                    <ul
                      className={`pxs_notification_dd ${isNotificationOpen ? "open" : ""
                        }`}
                    >
                      <div className="pxs_notification_header">
                        <h6 className="fs_16 fw_700">Notifications</h6>
                        <Link
                          className="fs_12 fw_500"
                          href="/user/notifications"
                        >
                          {words["See All"] || "See All"}
                        </Link>
                      </div>
                      {notifications.length === 0 ? (
                        <li>
                          <p className="fs_12 fw_400">
                            No notifications found.
                          </p>
                        </li>
                      ) : (
                        notifications.map((note, index) => (
                          <li key={index}>
                            <div className="pxs_notification_icon">
                              <span className={note.notiClass}>
                                {svg.app[note.notiClass]}
                              </span>
                            </div>
                            <div className="pxs_notification_msg">
                              <h6 className="fs_14 fw_500">{note.title}</h6>
                              <p className={`fs_12 fw_500 ${note.notiClass}`}>
                                {note.message}
                              </p>
                              <span className="fs_10 fw_400">
                                {note.postDate && isClient
                                  ? dayjs(note.postDate).fromNow()
                                  : "–"}
                              </span>
                            </div>
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                )}
                <div className="pxs_header_pofile" ref={profileRef}>
                  <a onClick={toggleProfile}>
                    <p className="fs_16 fw_500">
                      {userdata.name
                        ? userdata.name.charAt(0).toUpperCase()
                        : "?"}
                    </p>
                    <span>{svg.app.ddArrow}</span>
                  </a>
                  <ul
                    className={`pxs_profile_dd ${isProfileOpen ? "open" : ""}`}
                  >
                    <li>
                      <Link
                        href={
                          userdata.role === "User"
                            ? "/user/setting"
                            : "/admin/setting"
                        }
                        onClick={() => {
                          setIsProfileOpen(false);
                        }}
                        className="fs_15 fw_400"
                      >
                        <span>{svg.app.navUser}</span>
                        {words["Profile"] || "Profile"}
                      </Link>
                    </li>
                    <li>
                      <a className="fs_15 fw_400" onClick={logout}>
                        <span>{svg.app.logoutBtn}</span>
                        {words["Logout"] || "Logout"}
                      </a>
                    </li>
                  </ul>
                </div>
                {userdata.role === "User" && (
                  <a className="pxs_toggle_btn" onClick={toggleMenu}>
                    {svg.app.toggleBtn}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
