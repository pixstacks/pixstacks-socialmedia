"use client";
import React, { useState, useEffect } from "react";
import Setting from "@/app/components/common/Setting";
import { callApi, toast } from "@/utils/commanService";

const AdminSetting = () => {
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    mobile: "",
    country: "",
    profile_image: "",
    password: "",
    confirmPassword: "",
  });

  const [profilePic, setProfilePic] = useState(null);
  const [togglePassword, setTogglePassword] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    getUser();
  }, []);

  const getUser = async () => {
    setIsLoading(true);
    try {
      const resp = await callApi({ method: "get", url: "users/getUserData" });
      const data = resp.data;

      const profileImageUrl = data.profile_image
        ? process.env.NEXT_PUBLIC_S3_PATH + data.profile_image
        : "/images/user_img.svg";

      setUserData({
        name: data?.name || "",
        email: data.email || "",
        mobile: data.mobile || "",
        country: data.country || "",
        profile_image: profileImageUrl,
        password: "",
        confirmPassword: "",
      });

      setProfilePic(profileImageUrl);
    } catch (error) {
      console.error("Error fetching user data:", error);
      toast("Error fetching user data.", false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfileUpload = async (file) => {
    if (!file || !["image/jpeg", "image/png"].includes(file.type)) {
      toast("Please upload a PNG or JPEG file.", false);
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setProfilePic(previewUrl);

    const formData = new FormData();
    formData.append("file", file);
    setIsUploading(true);

    try {
      const response = await callApi({
        method: "POST",
        url: "users/uploadProfile",
        data: formData,
        isFormdata: true,
        isSuccessToast: true,
      });

      if (response?.data?.profile_image) {
        const imageUrl = process.env.NEXT_PUBLIC_S3_PATH + response.data.profile_image;
        setUserData((prev) => ({ ...prev, profile_image: imageUrl }));
        toast("Profile image updated successfully.", true);
      }
    } catch (error) {
      console.error("Error uploading profile image:", error);
      toast("There was an error uploading the profile image.", false);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async () => {
    const {
      name,
      email,
      mobile,
      country,
      profile_image,
      password,
      confirmPassword,
    } = userData;

    if (password && password !== confirmPassword) {
      toast("Passwords do not match.", false);
      return;
    }

    const updatedData = {
      name,
      email,
      mobile,
      country,
      profile_image,
      password,
    };
    setIsLoading(true);

    try {
      const response = await callApi({
        method: "POST",
        url: "users/updateDetail",
        data: updatedData,
      });

      if (response?.data) {
        toast("Profile updated successfully.", true);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      toast("There was an error updating your profile.", false);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordToggle = () => {
    setTogglePassword((prev) => !prev);
  };

  return (
    <div className="pxs_page_wrapper pxs_userSetting_wrapper">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <Setting
              userData={userData}
              setUserData={setUserData}
              profilePic={profilePic}
              togglePassword={togglePassword}
              loading={isLoading}
              isUploading={isUploading}
              handleProfileUpload={handleProfileUpload}
              handleSubmit={handleSubmit}
              handlePasswordToggle={handlePasswordToggle}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSetting;
