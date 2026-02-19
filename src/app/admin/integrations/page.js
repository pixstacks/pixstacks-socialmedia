"use client";

import React, { useEffect, useState } from "react";
import svg from "@/app/assets/icons/svg";
import Tabs from "@/app/components/common/Tabs";
import useStore from "@/store/useStore";

import PaymentIntegrationTab from "@/app/components/admin/paymentPlatforms/PaymentIntegrationTab";
import SmtpIntegrationTab from "@/app/components/admin/SmtpIntegrationTab";
import ApiIntegrationTab from "@/app/components/admin/ApiIntegrationTab";
import Loader from "@/app/components/common/Loader";
import FreeUserSignUp from "@/app/components/admin/FreeUserSignUp";

const IntegrationsAndSettings = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};

  const [isLoader, setIsLoader] = useState(true);
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoader(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const createTabTitle = (icon, labelKey) => (
    <>
      {icon}
      <span className="fs_15 fw_400">{words[labelKey] || labelKey}</span>
      <p className="pxs_tt">{words[labelKey] || labelKey}</p>
    </>
  );

  const tabsData = [
    {
      key: "payment",
      title: createTabTitle(svg.app.sidebarPlan, "Payment Integration"),
      content: <PaymentIntegrationTab words={words} />,
    },
    {
      key: "smtp",
      title: createTabTitle(svg.app.smtpSetting, "SMTP Settings"),
      content: <SmtpIntegrationTab words={words} />,
    },
    {
      key: "api",
      title: createTabTitle(svg.app.apiSetting, "API Settings"),
      content: <ApiIntegrationTab words={words} />,
    },
    {
      key: "signup",
      title: createTabTitle(svg.app.navUser, "Free User Sign Up"),
      content: <FreeUserSignUp words={words} />,
    },
  ];

  const handleTabClick = (index) => {
    if (index >= 0 && index < tabsData.length) {
      setActiveTab(index);
    }
  };

  if (isLoader) return <Loader />;

  return (
    <div className="pxs_page_wrapper pxs_paySetting_wrapper">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="pxs_page_title">
              <h6 className="fs_18 fw_700">
                {words["Settings & Integrations"] || "Settings & Integrations"}
              </h6>
            </div>
          </div>
          <div className="col-12">
            <div className="pxs_section_box pxs_paySetting_box">
              <div className="row">
                <div className="col-xxl-12">
                  <Tabs
                    tabs={tabsData}
                    tabClass="pxs_paySetting_tab"
                    onTabClick={handleTabClick}
                    activeKey={tabsData[activeTab]?.key}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntegrationsAndSettings;
