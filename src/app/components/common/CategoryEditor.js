import svg from "@/app/assets/icons/svg";
import React, { useState, useEffect, useRef, useCallback } from "react";

const CategoryEditor = ({
  className = "",
  value = [],
  onChange = () => {},
  placeholder = "Enter New Category",
}) => {
  const [filteredResults, setFilteredResults] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const toggleref = useRef(null);

  const contentTypes = ["Blog", "News", "Tutorial", "Case Study", "Guide"];

  const handleClickOutside = useCallback((event) => {
    if (toggleref.current && !toggleref.current.contains(event.target)) {
      setFilteredResults([]);
      setInputValue("");
    }
  }, []);

  useEffect(() => {
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [handleClickOutside]);

  // Handle Adding a Category
  const addCategory = () => {
    const trimmedValue = inputValue.trim();
    if (trimmedValue && !value.includes(trimmedValue)) {
      onChange([...value, trimmedValue]);
    }
    setInputValue("");
  };

  // Handle Enter Key for Adding a Category
  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addCategory();
    }
  };

  // Handle Selecting from Suggestions
  const handleAdd = (index) => {
    const trimmedValue = filteredResults[index].trim();
    if (trimmedValue && !value.includes(trimmedValue)) {
      onChange([...value, trimmedValue]);
    }
    setFilteredResults([]);
    setInputValue("");
  };

  // Handle Removing a Category
  const handleRemoveCategory = (index) => {
    const updatedCategories = value.filter((_, i) => i !== index);
    onChange(updatedCategories);
    setInputValue("");
  };

  return (
    <>
      <div className={`pxs_tag_select ${className}`}>
        {value?.map((category, index) => (
          <div className="pxs_generated_tag fs_12 fw_400" key={index}>
            {category}
            <span onClick={() => handleRemoveCategory(index)}>
              {svg.app.closeIcon}
            </span>
          </div>
        ))}
        <input
          type="text"
          placeholder={placeholder}
          value={inputValue}
          required={value.length == 0 ? true : false}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
        />
      </div>
    </>
  );
};

export default CategoryEditor;
