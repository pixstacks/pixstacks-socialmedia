import React, { useState, useEffect } from "react";
import svg from "../../assets/icons/svg";
import Skeleton from "../common/Skeleton";

const SelectAccounts = ({
  platform,
  socialAccounts = [],
  onSelect,
  isLoading,
  selectedAccounts = {},
  postIndex = 1,
  singleSelect = false,
}) => {
  const [selectedItems, setSelectedItems] = useState([]);
  const [showListState, setShowListState] = useState({});
  const [bgColor, setBgColor] = useState({});

  const getRandomColor = () => {
    const letters = "0123456789ABCDEF";
    return "#" + Array.from({ length: 6 })
      .map(() => letters[Math.floor(Math.random() * 16)])
      .join("");
  };

  // Initialize background colors and dropdown states
  useEffect(() => {
    const bgColors = {};
    const defaultListState = {};

    (socialAccounts ?? []).forEach((item) => {
      const { facebookPages, boards, pages, subreddits } = item.data ?? {};

      const groups = [facebookPages, boards, pages, subreddits].filter(Array.isArray);
      if (groups.length > 0) {
        bgColors[item._id] = groups[0].map(getRandomColor);
        defaultListState[item._id] = true;
      }
    });

    setBgColor(bgColors);
    setShowListState(defaultListState);
  }, [socialAccounts]);

  // Sync selected accounts
  useEffect(() => {
    if (selectedAccounts && platform) {
      const newSelected = selectedAccounts[platform] || [];
      setSelectedItems((prev) =>
        JSON.stringify(prev) === JSON.stringify(newSelected) ? prev : newSelected
      );
    }
  }, [selectedAccounts, platform]);

  const handleSelect = (id, parentId = null) => {
    let updatedItems;
    if (singleSelect) {
      updatedItems = parentId ? [{ parentId, ids: [id] }] : [id];
    } else {
      updatedItems = [...selectedItems];
      if (parentId) {
        const existing = updatedItems.find((p) => p.parentId === parentId);
        if (existing) {
          const isSelected = existing.ids.includes(id);
          existing.ids = isSelected
            ? existing.ids.filter((item) => item !== id)
            : [...existing.ids, id];

          if (existing.ids.length === 0) {
            updatedItems = updatedItems.filter((p) => p.parentId !== parentId);
          }
        } else {
          updatedItems.push({ parentId, ids: [id] });
        }
      } else {
        updatedItems = updatedItems.includes(id)
          ? updatedItems.filter((item) => item !== id)
          : [...updatedItems, id];
      }
    }

    setSelectedItems(updatedItems);
    onSelect?.(platform, updatedItems);
  };

  const toggleList = (id) => {
    setShowListState((prev) => ({ ...prev, [id]: !prev[id] }));
  };
  // 🔹 Generic renderer for lists (Facebook Pages, Pinterest Boards, LinkedIn Pages, Subreddits)
  const renderList = (items, parentId, type) => (
    <div className="pxs_selectPage_list">
      {items.map((child, i) => {
        const bgcolor = bgColor[parentId]?.[i] || "#000000";
        const label = child.name || "Unnamed";
        return (
          <div
            key={child.id}
            className={`pxs_selectPage_item ${singleSelect ? "pxs_type_radio" : ""}`}
          >
            <div className="pxs_selectPage_name">
              <span className="fs_14 fw_500" style={{ backgroundColor: bgcolor }}>
                {label.charAt(0)}
              </span>
              <p className="fs_14 fw_500">{label}</p>
            </div>

            <input
              type="checkbox"
              id={`${child.id}-${postIndex}`}
              checked={selectedItems.some(
                (p) => p.parentId === parentId && p.ids.includes(child.id)
              )}
              onChange={() => handleSelect(child.id, parentId)}
            />
            <label htmlFor={`${child.id}-${postIndex}`} />
          </div>
        );
      })}
    </div>
  );

  return (
    <>
      {(socialAccounts ?? [])
        .filter((item) => item.type === platform)
        .map((item) => {
          const { facebookPages = [], boards = [], pages = [], subreddits = [] } =
            item.data ?? {};
          const hasChildren =
            item.type === "facebook" ||
            item.type === "pinterest" ||
            item.type === "linkedin" ||
            item.type === "reddit";
          return (
            <div key={item._id} className="pxs_selectAcc_post_box">
              {isLoading ? (
                <Skeleton className="pxs_create_acc_skt" />
              ) : (
                <div className="pxs_selectAcc_header">
                  <div className="pxs_selectAcc_profile">
                    <img
                      src={item.data?.profile_image || "https://placehold.co/36x36"}
                      alt={item.data?.name}
                    />
                    <h6 className="fs_14 fw_600">{item.data?.name}</h6>
                  </div>

                  <div
                    className={`pxs_selectAcc_btns ${singleSelect ? "pxs_type_radio" : ""
                      }`}
                  >
                    {hasChildren ? (
                      <button
                        className={`dropdown_action ${showListState[item._id] ? "active" : ""
                          }`}
                        onClick={() => toggleList(item._id)}
                      >
                        {svg.app.ddArrow}
                      </button>
                    ) : (
                      <>
                        <input
                          type="checkbox"
                          id={`${item._id}-${postIndex}`}
                          checked={selectedItems.includes(item._id)}
                          onChange={() => handleSelect(item._id)}
                        />
                        <label htmlFor={`${item._id}-${postIndex}`} />
                      </>
                    )}
                  </div>
                </div>
              )}

              {item.type === "facebook" &&
                showListState[item._id] &&
                renderList(facebookPages, item._id, "facebook")}

              {item.type === "pinterest" &&
                showListState[item._id] &&
                renderList(boards, item._id, "pinterest")}

              {item.type === "linkedin" &&
                showListState[item._id] &&
                renderList(pages, item._id, "linkedin")}

              {item.type === "reddit" &&
                showListState[item._id] &&
                renderList(subreddits, item._id, "reddit")}
            </div>
          );
        })}
    </>
  );
};

export default SelectAccounts;
