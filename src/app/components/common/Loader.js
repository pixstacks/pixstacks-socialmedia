"use client";
import React from "react";
const Loader = () => {
  return (
    <div className="loader">

      <img
        src={"/images/logo.png"}
        alt="logo"
      />
      <div className="spinner">
        <div className="ball"></div>
        <div className="ball"></div>
        <div className="ball"></div>
      </div>
    </div>
  );
};

export default Loader;
