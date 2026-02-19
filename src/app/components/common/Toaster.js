"use client";

import React, { useEffect } from "react";
import svg from "../../assets/icons/svg";
import useStore from "@/store/useStore";
const Toaster = () => {
  const { toast, selectedLang } = useStore();
  const words = selectedLang?.words || {};

  useEffect(() => {
    if (toast.open) {
      const timer = setTimeout(() => {
        useStore.getState().update("toast", {
          open: false,
          status: false,
          message: "",
        });
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);
  return (
    <>
      {toast.open && (
        <div
          className={`pxs_toster_wrap open ${toast.status ? "success" : "error"
            }`}
        >
          <div className="pxs_toster_img">
            <img
              src={toast.status ? "/images/success.svg" : "/images/error.svg"}
              alt="toast"
            />
          </div>
          <div className="pxs_toster_msg">
            <span className="fs_16 fw_700">
              {toast.status
                ? words["Success"] || "Success"
                : words["Error"] || "Error"}
            </span>
            <p className="fs_12 fw_400">{toast.message}</p>
          </div>
          <button
            className="pxs_toster_close"
            onClick={() =>
              useStore.getState().update("toast", {
                open: false,
                status: false,
                message: "",
              })
            }
          >
            {svg.app.closeIcon}
          </button>
        </div>
      )}
    </>
  );
};

export default Toaster;
