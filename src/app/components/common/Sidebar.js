"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import svg from "../../assets/icons/svg";
import useStore from "@/store/useStore";
import { callApi } from "@/utils/commanService";
import Skeleton from "./Skeleton";

const Sidebar = ({ via = "User" }) => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const currentUrl = usePathname();
  const menuRef = useRef(null);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(null);
  const [socialAccounts, setSocialAccounts] = useState([]);
  const [bgColors, setBgColors] = useState([]);
  const [isFetching, setIsFetching] = useState(false);
  const [showMorePlatforms, setShowMorePlatforms] = useState(false);

  const handleClickOutside = (event) => {
    if (menuRef.current && !menuRef.current.contains(event.target)) {
      setIsSidebarOpen(false);
    }
  };

  useEffect(() => {
    document.body.classList.toggle("sidebar-open", isSidebarOpen);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.body.classList.remove("sidebar-open");
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isSidebarOpen]);

  const generateRandomColors = useCallback(() => {
    return Array.from(
      { length: 10 },
      () => `#${Math.floor(Math.random() * 16777215).toString(16)}`
    );
  }, []);

  const handleSidebarToggle = () => {
    setIsSidebarOpen((prev) => !prev);
  };

  const handleProfileToggle = (index) => {
    setIsProfileOpen((prev) => (prev === index ? null : index));
  };

  const handleShowMorePlatforms = () => {
    setShowMorePlatforms((prev) => !prev);
  };

  useEffect(() => {
    if (via == "User") getSocialAccounts();
  }, []);

  const getSocialAccounts = async () => {
    setIsFetching(true);
    try {
      const resp = await callApi({
        method: "GET",
        url: "users/getSocialAccount",
        data: { action: "getSocial" },
      });

      if (resp.status) {
        setSocialAccounts(resp.data || []);
        setBgColors(generateRandomColors());
      }
    } catch (error) {
      console.error("Error fetching social accounts:", error);
    } finally {
      setIsFetching(false);
    }
  };

  const targetParh = [
    "/user/create-post",
    "/user/bulk-post",
    "/user/draft/bulk-post",
  ];

  const openInNewTab = targetParh.includes(currentUrl);
  if (currentUrl.includes("/design/") ||
    currentUrl.includes("/template/")) {
    return null;
  }
  return (
    <div className="pxs_sidebar_wrapper" ref={menuRef}>
      {via === "User" ? (
        <div className="pxs_sidebar_inner">
          <div className="pxs_sidebar_title">
            <h6 className="fs_14 fw_600">
              {words["Connected Social Accounts"] ||
                "Connected Social Accounts"}
            </h6>
          </div>
          {isFetching ? (
            <Skeleton className="pxs_sidebar_acc_skt" />
          ) : (
            socialAccounts.map((account, index) => {
              const isOpen = isProfileOpen === index;
              let varType =
                account.type == "facebook"
                  ? "facebookPages"
                  : account.type == "pinterest"
                    ? "boards"
                    : "pages";
              const renderList = (items) => (
                <ul className={`pxs_conn_page_list ${isOpen ? "open" : ""}`}>
                  {items?.map((item, itemIndex) => (
                    <li key={itemIndex}>
                      <span
                        style={{
                          backgroundColor:
                            bgColors[itemIndex % bgColors.length],
                        }}
                        className="fs_12 fw_600"
                      >
                        {item.name.charAt(0)}
                      </span>
                      <p className="fs_12 fw_500">{item.name}</p>
                    </li>
                  ))}
                </ul>
              );
              return (
                <div key={index} className="pxs_sidebar_conAcc">
                  <div className="pxs_connected_acc">
                    <div className="pxs_connected_info">
                      <img
                        alt="user"
                        src={account.data?.profile_image || "https://placehold.co/36x36"}
                        onError={(e) => {
                          e.currentTarget.src = "https://placehold.co/36x36";
                        }}
                      />
                      <div className="pxs_sidebar_user">
                        <h6 className="fs_14 fw_500">{account.data?.name}</h6>
                        <span className={`pxs_platform ${account.type}Color`}>
                          {account.type}
                        </span>
                      </div>
                    </div>
                    {(account.type === "facebook" ||
                      account.type === "pinterest" ||
                      account.type === "linkedin") && (
                        <button
                          onClick={() => handleProfileToggle(index)}
                          className={isOpen ? "open" : ""}
                        >
                          {" "}
                          {svg.app.ddArrow}{" "}
                        </button>
                      )}
                  </div>
                  {renderList(account.data[varType])}
                </div>
              );
            })
          )}
          <ul className="pxs_sidebar_social_list">
            {[
              { name: "Facebook", platform: "facebook" },
              { name: "Instagram", platform: "instagram" },
              { name: "LinkedIn", platform: "linkedin" },
              { name: "YouTube", platform: "youtube" },
              ...(showMorePlatforms
                ? [
                  { name: "Pinterest", platform: "pinterest" },
                  { name: "Reddit", platform: "reddit" },
                ]
                : []),
            ].map(({ name, platform }) => (
              <li key={platform}>
                <div className="pxs_sidebar_social_platform">
                  <span className={`${platform}Bg`}>{svg.app[platform]}</span>
                  <p className="fs_14 fw_400">{words[name] || name}</p>
                </div>
                <Link
                  href={`/user/integrations?platform=${platform}`}
                  target={openInNewTab ? "_blank" : undefined}
                  rel={openInNewTab ? "noopener noreferrer" : undefined}
                  className="fs_12 fw_600"
                >
                  {svg.app.plus} {words["Add"] || "Add"}
                </Link>
              </li>
            ))}
          </ul>

          <div className="pxs_sidebar_btn">
            <button
              className="pxs_btn fs_14 fw_500"
              onClick={handleShowMorePlatforms}
            >
              {showMorePlatforms
                ? words["Show Less"] || "Show Less"
                : words["Show More Platform"] || "Show More Platform"}
            </button>
          </div>

          <div className="pxs_sidebar_title">
            <h6 className="fs_14 fw_600">
              {words["Explore PixaScheduler"] || "Explore PixaScheduler"}
            </h6>
          </div>

          <div className="pxs_sidebar_explore_btns">
            {[
              // {
              //   text: words["Verify your email"] || "Verify your email",
              //   link: "/",
              // },
              {
                text:
                  words["Connect Social Accounts"] || "Connect Social Accounts",
                link: "/user/integrations",
              },
              {
                text: words["Create Post"] || "Create Post",
                link: "/user/create-post",
              },
            ].map(({ text, link }, idx) => (
              <Link key={idx} href={link} className={idx === 0 ? "active" : ""}>
                <p className="fs_12 fw_500">
                  {svg.app.check} {text}
                </p>
                <span>{svg.app.ddArrow}</span>
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="pxs_sidebar_inner">
          <ul className="pxs_sidebar_nav">
            {[
              {
                href: "/admin/dashboard",
                icon: svg.app.headerDashboard,
                label: words["Dashboard"] || "Dashboard",
              },
              {
                href: "/admin/users",
                icon: svg.app.sidebarUser,
                label: words["Users"] || "Users",
              },
              {
                href: "/admin/templates",
                icon: svg.app.headerPost,
                label: words["Templates"] || "Templates",
              },
              // {
              //   href: "/admin/categories",
              //   icon: svg.app.sidebarCategories,
              //   label: words["Categories"] || "Categories",
              // },
              {
                href: "/admin/assets",
                icon: svg.app.sidebarAssets,
                label: words["Assets Management"] || "Assets Management",
              },
              {
                href: "/admin/subscription",
                icon: svg.app.sidebarPlan,
                label: words["Subscription Plan"] || "Subscription Plan",
              },
              // {
              //   href: "/admin/coupons",
              //   icon: svg.app.sidebarCoupons,
              //   label: words["Coupons"] || "Coupons",
              // },
              {
                href: "/admin/subscribers",
                icon: svg.app.sidebarSubscriber,
                label: words["Subscribers"] || "Subscribers",
              },
              {
                href: "/admin/transactions",
                icon: svg.app.sidebarTransactions,
                label: words["Transactions"] || "Transactions",
              },
              {
                href: "/admin/integrations",
                icon: svg.app.sidebarSettings,
                label:
                  words["Settings & Integrations"] || "Settings & Integrations",
              },
              {
                href: "/admin/predefine-content",
                icon: svg.app.sidebarContent,
                label: words["Predefine Content"] || "Predefine Content",
              },
              // {
              //   href: "/admin/website-settings",
              //   icon: svg.app.sidebarWebsite,
              //   label: words["Website Settings"] || "Website Settings",
              // },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`fs_15 fw_400 ${currentUrl.startsWith(item.href) ? "active" : ""
                    }`}
                >
                  {item.icon} {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="pxs_sidebar_copyright">
        <h6 className="fs_12 fw_400">
          Made with ❤️ by PixaLab
          <br />
          Powered by PixelNX.
        </h6>
      </div>
      <button className="pxs_sidebar_toggle" onClick={handleSidebarToggle}>
        {svg.app.ddArrow}
      </button>
    </div>
  );
};

export default Sidebar;
