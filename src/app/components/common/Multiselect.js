import React, { useState, useRef, useEffect } from "react";
import PropTypes from "prop-types";

const Multiselect = ({
  items = [],
  selectedItems = [],
  onSelect,
  onRemove,
  placeholder = "Search...",
  className = "",
  dropdownClassName = "",
  getAccounts,
  setstate,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // console.log({ items });
  const filteredItems = items.filter(
    (item) => !selectedItems.some((selected) => selected._id === item._id)
  );

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  // console.log("selectedItems", { selectedItems });

  return (
    <div className={`ia_multiselect ${className}`}>
      {/* Search and selected items input */}
      <div className="ia_multiselect_input" ref={dropdownRef}>
        <div className="ia_multiSelected_area">
          {selectedItems.map((item, index) => (
            <div className="ia_multiSelected_option" key={index + 1}>
              <img
                src={
                  item?.data?.profile_picture_url ||
                  "https://placehold.co/36x36"
                }
                alt={item?.data?.username || "Account"}
              />
              <span>{item?.data?.username || "Unnamed Account"}</span>
              <button onClick={() => onRemove(item._id)}>×</button>
            </div>
          ))}
          <input
            type="text"
            placeholder={placeholder}
            value={searchTerm}
            onFocus={() => setIsDropdownOpen(true)}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        {/* Dropdown options */}
        {isDropdownOpen && (
          <div
            id="insDropDown"
            onScroll={getAccounts}
            className={`ia_dropdown ${dropdownClassName}`}
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              width: "100%",
              backgroundColor: "#fff",
              border: "1px solid #ddd",
              borderRadius: "5px",
              maxHeight: "200px",
              overflowY: "auto",
              zIndex: 10,
              marginTop: "5px",
            }}
          >
            {filteredItems.length > 0 ? (
              filteredItems.map((item, index) => (
                <div
                  key={index + 1}
                  onClick={() => {
                    onSelect(item);
                    setSearchTerm("");
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "10px",
                    borderBottom: "1px solid #f0f0f0",
                    cursor: "pointer",
                  }}
                >
                  <img
                    src={item?.data?.profile_picture_url}
                    alt={item?.username}
                    style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "50%",
                      marginRight: "10px",
                    }}
                  />
                  <span>{item?.data?.username}</span>
                </div>
              ))
            ) : (
              <p
                style={{ padding: "10px", textAlign: "center", color: "#999" }}
              >
                No items found
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Multiselect;
