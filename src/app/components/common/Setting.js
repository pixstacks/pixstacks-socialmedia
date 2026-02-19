"use client";
import React, { useState } from "react";
import CustomSelect from "./CustomSelect";
import countries from "@/app/assets/data/countries";
import Loader from "./Loader";

const Setting = ({
  userData,
  setUserData,
  profilePic,
  loading,
  isUploading,
  handleProfileUpload,
  handleSubmit,
}) => {
  const [showPassword, setShowPassword] = useState({
    password: false,
    confirmPassword: false,
  });

  const togglePasswordVisibility = (field) => {
    setShowPassword((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  return (
    <div className="pxs_section_box pxs_user_setting_box">
      <form
        className="row"
        onSubmit={(e) => {
          e.preventDefault();
          handleSubmit();
        }}
      >
        {loading && <Loader />}
        <div className="col-12">
          <div className="pxs_setting_header">
            <div className="pxs_setting_user">
              <img src={profilePic || "/images/user_img.svg"} alt="User" />
              <p className="fs_16 fw_700">{userData.name || "User Name"}</p>
            </div>
            <input
              type="file"
              name="profileImage"
              id="userupdate"
              accept="image/*"
              onChange={(e) => handleProfileUpload(e.target.files[0])}
              style={{ display: "none" }}
            />
            <label
              htmlFor={!isUploading ? "userupdate" : undefined}
              className={`pxs_btn btn_white fs_14 fw_600 ${
                isUploading ? "disabled" : ""
              }`}
              style={{ cursor: isUploading ? "not-allowed" : "pointer" }}
            >
              {isUploading ? "Uploading..." : "Edit Profile"}
            </label>
          </div>
        </div>

        <div className="col-12">
          <div className="pxs_userSetting_inputs">
            <div className="row">
              {/* Basic Details */}
              <div className="col-12">
                <div className="pxs_userSetting_title">
                  <h6 className="fs_16 fw_700">Basic Details</h6>
                </div>
              </div>

              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label className="fs_14 fw_600">Full Name</label>
                  <input
                    type="text"
                    value={userData.name}
                    placeholder="Full Name"
                    className="fs_14 fw_400"
                    onChange={(e) =>
                      setUserData({ ...userData, name: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label className="fs_14 fw_600">Email Address</label>
                  <input
                    type="email"
                    value={userData.email}
                    placeholder="Enter Your Email"
                    className="fs_14 fw_400"
                    disabled
                  />
                </div>
              </div>

              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label className="fs_14 fw_600">Phone</label>
                  <input
                    type="tel"
                    value={userData.mobile}
                    placeholder="Enter Your Phone"
                    className="fs_14 fw_400"
                    onChange={(e) =>
                      setUserData({ ...userData, mobile: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label className="fs_14 fw_600">Country</label>
                  <CustomSelect
                    options={countries.map((country) => ({
                      value: country.name,
                      label: country.name,
                    }))}
                    value={
                      userData.country
                        ? { label: userData.country, value: userData.country }
                        : null
                    }
                    onChange={(selectedOption) =>
                      setUserData({
                        ...userData,
                        country: selectedOption.value,
                      })
                    }
                  />
                </div>
              </div>

              {/* Change Password */}
              <div className="col-12">
                <div className="pxs_userSetting_title">
                  <h6 className="fs_16 fw_700">Change Password</h6>
                </div>
              </div>

              {/* Password */}
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label className="fs_14 fw_600">Password</label>
                  <span>
                    <input
                      type={showPassword.password ? "text" : "password"}
                      value={userData.password}
                      placeholder="Enter Your Password"
                      className="fs_14 fw_400"
                      onChange={(e) =>
                        setUserData({ ...userData, password: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      className="pxs_input_icon"
                      onClick={() => togglePasswordVisibility("password")}
                    >
                      <img
                        src={`/images/${
                          showPassword.password ? "auth_pass1" : "auth_pass"
                        }.svg`}
                        alt="toggle"
                      />
                    </button>
                  </span>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label className="fs_14 fw_600">Confirm Password</label>
                  <span>
                    <input
                      type={showPassword.confirmPassword ? "text" : "password"}
                      value={userData.confirmPassword}
                      placeholder="Confirm Your Password"
                      className="fs_14 fw_400"
                      onChange={(e) =>
                        setUserData({
                          ...userData,
                          confirmPassword: e.target.value,
                        })
                      }
                    />
                    <button
                      type="button"
                      className="pxs_input_icon"
                      onClick={() =>
                        togglePasswordVisibility("confirmPassword")
                      }
                    >
                      <img
                        src={`/images/${
                          showPassword.confirmPassword
                            ? "auth_pass1"
                            : "auth_pass"
                        }.svg`}
                        alt="toggle"
                      />
                    </button>
                  </span>
                </div>
              </div>

              {/* Submit Button */}
              <div className="col-12">
                <div className="pxs_userSetting_btn">
                  <button type="submit" className="pxs_btn fs_14 fw_400">
                    Update Profile
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Setting;
