"use client";
import React, { useEffect, useState } from "react";
import svg from "@/app/assets/icons/svg";
import Tabs from "@/app/components/common/Tabs";
import Setting from "@/app/components/common/Setting";
import UserBill from "@/app/components/user/UserBill";
import UserSubscription from "@/app/components/user/UserSubscription";
import { callApi, toast } from "@/utils/commanService";

const UserSetting = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [state, setState] = useState({ page: 1, rowsPerPage: 10, total: 0 });
  const [billingData, setBillingData] = useState([]);
  const [isLoading, setLoading] = useState(false);
  const [planData, setPlanData] = useState([]);
  const [currentPlan, setcurrentPlan] = useState(null);
  const [fetching, setFetching] = useState(false);
  const [profilePic, setProfilePic] = useState(null);
  const [togglePassword, setTogglePassword] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    mobile: "",
    country: "",
    profile_image: "",
    subscriptionStatus: "",
    planDetails: {},
    planId: "",
    password: "",
    confirmPassword: "",
  });

  // Load user data and plans on mount
  useEffect(() => {
    getUser();
    fetchPlans();
  }, []);
  const getUser = async () => {
    setLoading(true);
    try {
      const resp = await callApi({ method: "get", url: "users/getUserData" });
      const data = resp.data;
      const updatedData = {
        ...userData,
        id: data?._id || "",
        name: data?.name || "",
        email: data.email || "",
        mobile: data.mobile || "",
        country: data.country || "",
        profile_image: data.profile_image
          ? process.env.NEXT_PUBLIC_S3_PATH + data.profile_image
          : "",
        subscriptionStatus: data.subscriptionStatus || "",
        planDetails: data.planDetails || null,
        planId: data.planId || "",
      };
      setUserData((prev) => ({ ...prev, ...updatedData }));
      setProfilePic(updatedData.profile_image || "/images/user_img.svg");
      if (updatedData.planId) {
        fetchCurrentPlan(updatedData.planId);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
      toast("Error fetching user data.", false);
    } finally {
      setLoading(false);
    }
  };

  const fetchCurrentPlan = async (planId) => {
    if (!planId) return;
    setFetching(true);
    try {
      const response = await callApi({
        url: `admin/getActivePlans?target=${planId}`,
        method: "GET",
      });
      const planData = response.data?.[0] || null;
      setcurrentPlan(planData);
    } catch (error) {
      console.error("Error fetching plan:", error);
      toast("Failed to fetch plan", false);
    } finally {
      setFetching(false);
    }
  };

  const fetchPlans = async () => {
    setFetching(true);
    try {
      const response = await callApi({
        url: `admin/getActivePlans`,
        method: "GET",
      });
      setPlanData(response.data || []);
    } catch (error) {
      toast("Failed to fetch plans", false);
    } finally {
      setFetching(false);
    }
  };
  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const resp = await callApi({
        method: "get",
        url: `admin/getUserInvoiceList?page=${state.page}&limit=${state.rowsPerPage}&keyword=${searchTerm}`,
      });
      const { data, total } = resp;
      setBillingData(
        data.map((item, index) => ({
          sno: (state.page - 1) * state.rowsPerPage + index + 1,
          transaction: item.transactionId,
          plan: item.planDetails.name,
          purchaseDate: item.planDetails.purchaseDate,
          expDate: item.planDetails.expDate,
          amount: `$${item.planDetails.price}`,
          invoiceData: item,
        }))
      );
      setState((prev) => ({ ...prev, total }));
    } catch (error) {
      console.error("Error fetching invoice data:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchInvoices();
  }, [state.page, state.rowsPerPage, searchTerm]);
  const handleProfileUpload = async (file) => {
    if (!file || !["image/jpeg", "image/png"].includes(file.type)) {
      toast("Please upload a PNG or JPEG file.", false);
      return;
    }

    const imageUrl = URL.createObjectURL(file);
    setProfilePic(imageUrl);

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
        const profileImageUrl =
          process.env.NEXT_PUBLIC_S3_PATH + response.data.profile_image;
        setUserData((prev) => ({ ...prev, profile_image: profileImageUrl }));
        toast("Profile image updated successfully.", true);
      }
    } catch (error) {
      console.error("Error uploading profile image:", error);
      toast("Error uploading profile image.", false);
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
    setLoading(true);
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
      toast("Error updating profile.", false);
    } finally {
      setLoading(false);
    }
  };
  const handlePasswordToggle = () => setTogglePassword((prev) => !prev);
  const tabsData = [
    {
      key: "Profile",
      title: (
        <>
          {svg.app.navUser}
          <span className="fs_15 fw_400">Profile</span>
          <p className="pxs_tt">Profile</p>
        </>
      ),
      content: (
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
      ),
    }, {
      key: "Subscription",
      title: (
        <>
          {svg.app.sidebarPlan}
          <span className="fs_15 fw_400">Subscription</span>
          <p className="pxs_tt">Subscription</p>
        </>
      ),
      content: (
        <UserSubscription
          data={currentPlan}
          planData={planData}
          fetching={fetching}
          userData={userData}
        />
      ),
    },
    {
      key: "Billing",
      title: (
        <>
          {svg.app.sidebarTransactions}
          <span className="fs_15 fw_400">Billing</span>
          <p className="pxs_tt">Billing</p>
        </>
      ),
      content: (
        <UserBill
          data={billingData}
          state={state}
          setState={setState}
          isLoading={isLoading}
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
        />
      ),
    },

  ];

  return (
    <div className="pxs_page_wrapper pxs_userSetting_wrapper">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <Tabs
              tabs={tabsData}
              tabClass="pxs_userSetting_tab"
              onTabClick={(i) => setActiveTab(i)}
              activeKey={tabsData[activeTab]?.key}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserSetting;
