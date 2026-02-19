'use client';

import React, { useEffect } from "react";
import svg from "../../assets/icons/svg";
import useStore from "@/store/useStore";

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  newClass = "",
  slug = "item",
  isDeleteModal = false,
  onDeleteConfirm = () => { },
  type = "script", // "script" or "css",
  closeIcon = true,
  isHeader = true,
}) => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Toggle body scroll lock
  useEffect(() => {
    if (isOpen) document.body.classList.add("modal-open");
    else document.body.classList.remove("modal-open");
  }, [isOpen]);

  const content = (
    <div
      className={`pxs_modal_overlay`}
      onClick={onClose}
      style={{ display: isOpen ? "block" : "none" }}
    >
      <div className="pxs_modal_box" onClick={(e) => e.stopPropagation()}>
        <div className={`pxs_modal_container ${newClass}`}>
          {isHeader && (
            <div className="pxs_modal_header">
              {closeIcon && (
                <button className="pxs_modal_close" onClick={onClose}>
                  {svg.app.closeIcon}
                </button>
              )}
              {title && !isDeleteModal && (
                <h6 className="fs_16 fw_700">{title}</h6>
              )}
            </div>
          )}

          <div className="pxs_modal_content">
            {isDeleteModal ? (
              <div className="pxs_delModal_body">
                <div className="pxs_delModal_img">
                  <img src="/images/delete.svg" alt="Delete" />
                </div>
                <h4 className="fs_16 fw_700">
                  {words["Confirm Delete"] || "Confirm Delete"}
                </h4>
                <p className="fs_14 fw_400">
                  {words[
                    `Do you want to delete this ${slug}? Once you do it will be permanently delete.`
                  ] || `Do you want to delete this ${slug}? Once you do it will be permanently delete.`}
                </p>
                <div className="pxs_modal_actions">
                  <button className="pxs_btn btn_gray" onClick={onClose}>
                    {words["Cancel"] || "Cancel"}
                  </button>
                  <button
                    className="pxs_btn btn_red"
                    onClick={() => {
                      onDeleteConfirm();
                      onClose();
                    }}
                  >
                    {words["Yes, Delete"] || "Yes, Delete"}
                  </button>
                </div>
              </div>
            ) : (
              children
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // script mode: only render if open
  if (type === "script" && !isOpen) return null;
  return content
};

export default Modal;
