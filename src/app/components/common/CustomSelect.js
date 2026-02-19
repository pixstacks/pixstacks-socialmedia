import useStore from "@/store/useStore";
import React, { useState, useEffect, useRef } from "react";

const CustomSelect = ({
  options,
  value,
  onChange,
  Addclass = "",
  placeholder = "Select an option",
  enableSearch = true,
  disabled = false,
}) => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const [searchTerm, setSearchTerm] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [filteredOptions, setFilteredOptions] = useState(options);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setFilteredOptions(
      options.filter((option) =>
        option.label.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
  }, [searchTerm, options]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div
      className={`pxs_custom_select ${Addclass}`}
      ref={dropdownRef}
      style={{
        pointerEvents: disabled ? "none" : "auto",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      <div className="pxs_search_select" onClick={() => setIsOpen(!isOpen)}>
        <span className={value?.label ? "" : "disabled"}>
          {value?.label || placeholder}
        </span>
        <img
          src="/images/ddArrow.svg"
          alt="Dropdown Arrow"
          className="dropdown-icon"
        />
      </div>

      {isOpen && (
        <div className="pxs_select_dropdown">
          {enableSearch && (
            <input
              type="text"
              className="pxs_search_input"
              placeholder={words["Search Here...."] || "Search Here...."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          )}
          <ul>
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <li
                  key={index}
                  onClick={() => {
                    onChange(option);
                    setIsOpen(false);
                  }}
                >
                  {option.label}
                </li>
              ))
            ) : (
              <li className="no-options">No results found</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default CustomSelect;
