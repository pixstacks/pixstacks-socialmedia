import React, { useState, useCallback, useEffect } from "react";

const Tab = ({ title, active, onClick }) => {
  return (
    <li role="presentation">
      <button
        type="button"
        className={`pxs_tab_link ${active ? "active" : ""}`}
        onClick={onClick}
        role="tab"
        aria-selected={active}
      >
        {title}
      </button>
    </li>
  );
};

const TabContent = ({ content, active }) => {
  return (
    <div
      className={`pxs_tab_content ${active ? "active" : ""}`}
      role="tabpanel"
      hidden={!active}
    >
      {content}
    </div>
  );
};

const Tabs = ({ tabs, tabClass, onTabClick, activeKey }) => {
  const [activeTab, setActiveTab] = useState(0);

  useEffect(() => {
    if (!activeKey) return;
    let tabIndex = tabs.findIndex((item) => item?.key == activeKey);
    // console.log("tabIndex",tabIndex);
    setActiveTab(tabIndex);
  }, [activeKey]);

  const handleTabClick = useCallback(
    (index) => {
      setActiveTab(index);
      if (onTabClick) {
        onTabClick(tabs[index]);
      }
    },
    [onTabClick, tabs]
  );

  return (
    <div className={tabClass}>
      <ul className="pxs_tab_nav" role="tablist">
        {tabs.map((tab, index) => (
          <Tab
            key={index}
            title={tab.title}
            active={activeTab === index}
            onClick={() => handleTabClick(index)}
          />
        ))}
      </ul>
      {tabs.map((tab, index) => (
        <TabContent
          key={index}
          content={tab.content}
          active={activeTab === index}
        />
      ))}
    </div>
  );
};

export default Tabs;
