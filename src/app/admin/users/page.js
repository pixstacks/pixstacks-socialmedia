"use client";
import React, { useEffect, useState } from "react";
import svg from "@/app/assets/icons/svg";
import { callApi, toast } from "@/utils/commanService";
import CustomSelect from "@/app/components/common/CustomSelect";
import Modal from "@/app/components/common/Modal";
import Table from "@/app/components/common/Table";
import useStore from "@/store/useStore";
import Loader from "@/app/components/common/Loader";
import UserBill from "@/app/components/user/UserBill";

const UserList = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_PATH;

  const [plan, setPlan] = useState([]);
  const [isLoader, setLoader] = useState(true);
  const [loading, setLoading] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [tableData, setTableData] = useState([]);
  const [isFatching, setisFatching] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [modalType, setModalType] = useState(null);
  const [inputType, setInputType] = useState("password");
  const [billingData, setBillingData] = useState([]);

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    password: "",
    status: "",
    role: "User",
    planId: "",
    sendMail: false,
  });

  const [state, setState] = useState({
    rowsPerPage: 10,
    total: 0,
    page: 1,
  });
  const [invoiceState, setInvoiceState] = useState({
    rowsPerPage: 10,
    total: 0,
    page: 1,
  });

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 700);
    return () => clearTimeout(handler);
  }, [searchTerm]);

  useEffect(() => {
    fetchUsers();
  }, [state.page, state.rowsPerPage, debouncedSearchTerm]);

  useEffect(() => {
    fetchPlanList();
  }, []);

  const fetchUsers = async () => {
    setisFatching(true);
    try {
      const response = await callApi({
        method: "GET",
        url: `admin/getUsersList?page=${state.page}&limit=${state.rowsPerPage}&keyword=${debouncedSearchTerm}`,
      });
      if (response.status === 1 && Array.isArray(response.data)) {
        setTableData(response.data);
        setState((prev) => ({ ...prev, total: response.totalRecords }));
      } else {
        setTableData([]);
      }
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setisFatching(false);
      setLoader(false);
    }
  };

  const fetchPlanList = async () => {
    try {
      const response = await callApi({
        method: "GET",
        url: "admin/getPlanList",
        isFatching: true,
      });

      if (response.status === 1) {
        const planOptions = response.data.map((plan) => ({
          label: plan?.name,
          value: plan._id,
        }));
        setPlan(planOptions);
      }
    } catch (error) {
      console.error("Error fetching plan:", error);
    }
  };

  const handleTableRow = (selectedOption) => {
    setState((prev) => ({
      ...prev,
      rowsPerPage: selectedOption.value,
      page: 1,
    }));
  };

  const handlePageChange = (newPage) => {
    if (newPage !== state.page) {
      setState((prev) => ({
        ...prev,
        page: newPage,
      }));
    }
  };

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setState((prev) => ({ ...prev, page: 1 }));
  };

  const updateUserStatus = async (userId, newStatus) => {
    try {
      const response = await callApi({
        method: "POST",
        url: "admin/updateUserStatus",
        data: { userid: userId, status: newStatus ? 1 : 0 },
      });
      if (response.status) {
        toast("User status updated successfully", true);
      } else {
        toast("Failed to update user status", false);
      }
    } catch (error) {
      console.error("Error updating user status:", error);
      toast("An error occurred while updating user status", false);
    }
  };

  const changeUserStatus = (_id, isActive) => {
    const updatedData = tableData.map((user) =>
      user._id === _id ? { ...user, status: isActive ? 1 : 0 } : user
    );
    setTableData(updatedData);
    const user = tableData.find((user) => user._id === _id);
    updateUserStatus(user._id, isActive);
  };
  const [userSelectedPlan, setUserSelectedPlan] = useState();
  const handleEditUser = (row) => {
    // console.log("Edit User", row);
    setUserData({
      name: row.name,
      email: row.email,
      password: "",
      status: row.status,
      role: row.role,
      planId: row.planId,
      sendMail: false,
      _id: row._id,
      profile_image: row.profile_image,
      updateTimePeriod: false,
    });
    setUserSelectedPlan(row.planId);
    setModalType("edit");
    setIsModalOpen(true);
  };
  const [invoiceTarget, setInvoiceTarget] = useState();
  const handleViewUser = (row) => {
    let userData = { ...row };
    setInvoiceTarget(userData._id);
    userData.planName =
      plan.find((d) => d.value === row.planId)?.label || "Free Plan";
    let renewDate = row.planDetails?.renewalDate;
    if (!renewDate) {
      userData.showStatus = "Not found.";
    } else {
      renewDate = new Date(renewDate);
      let todayDate = new Date();
      if (todayDate < renewDate) {
        userData.subscriptionStatus !== "Cancelled"
          ? (userData.showStatus = "Active")
          : (statusLabel = "Cancelled");
      } else {
        if (userData.subscriptionStatus == "Cancelled")
          userData.showStatus = "Cancelled";
        else userData.showStatus = "Expired";
      }
    }
    setUserData(userData);
    setModalType("view");
    setIsModalOpen(true);
  };

  const handleAddUser = () => {
    setUserData({
      name: "",
      email: "",
      password: "",
      status: "",
      role: "User",
      planId: "",
      sendMail: false,
    });
    setModalType("add");
    setIsModalOpen(true);
  };

  const handleDeleteUser = (row) => {
    setSelectedUserId(row._id);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSelectedUserId(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedUserId(null);
    setUserData({
      name: "",
      email: "",
      password: "",
      status: "",
      role: "User",
      planId: "",
      sendMail: false,
    });
  };

  const onDeleteConfirm = async () => {
    try {
      const response = await callApi({
        method: "DELETE",
        url: `admin/deleteUser?target=${selectedUserId}`,
      });
      if (response.status === 1) {
        toast("User deleted successfully", true);
        closeDeleteModal();
        fetchUsers();
        setTableData((prevData) =>
          prevData.filter((user) => user._id !== selectedUserId)
        );
        setState((prevState) => ({
          ...prevState,
          total: prevState.total - 1,
        }));
      } else {
        toast(response.message || "Failed to delete user", false);
      }
    } catch (error) {
      console.error("Delete operation failed", error);
      toast("Something went wrong while deleting the user.", false);
    }
  };

  const CreateProfile = async () => {
    try {
      const isEdit = modalType === "edit";
      // Validations
      const name = userData?.name?.trim();
      const email = userData?.email?.trim();
      const password = userData?.password;
      const planId = userData?.planId;
      if (!name) return toast("Name is required.", false);
      if (!email) return toast("Email is required.", false);
      const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
      if (!emailRegex.test(email))
        return toast("Email should be valid.", false);
      if (!isEdit && !password) return toast("Password is required.", false);
      const payload = {
        name,
        email,
        sendMail: userData?.sendMail || false,
        status: userData?.status === "Active" || userData?.status === 1 ? 1 : 0,
      };
      if (!isEdit || userSelectedPlan !== planId) {
        payload.planId = planId;
      }
      if (isEdit) {
        payload.updateTimePeriod = userData?.updateTimePeriod || false;
      }
      if (password) payload.password = password;
      if (isEdit) payload.id = userData._id;
      setLoading("create-update");
      // API Call
      const response = await callApi({
        method: "POST",
        url: "admin/addUpdateUser",
        data: payload,
      });
      setLoading("");
      if (response.status === 1) {
        toast(
          isEdit ? "User updated successfully" : "User created successfully",
          true
        );
        if (isEdit && userData._id) {
          setTableData((prev) =>
            prev.map((d) =>
              d._id === userData._id
                ? {
                  ...d,
                  name: name,
                  email,
                  role: payload.role,
                  status: payload.status === 1 ? "Active" : "Inactive",
                  planId: payload.planId,
                }
                : d
            )
          );
        } else {
          fetchUsers();
        }
        closeModal();
      } else {
        const msg = response.message?.toLowerCase() || "";
        if (msg.includes("email is already exist")) {
          toast("This email is already registered.", false);
        } else {
          toast(response.message || "Something went wrong.", false);
        }
      }
    } catch (error) {
      console.error("Error creating/updating profile:", error);
      toast("Something went wrong!", false);
      setLoading("");
    }
  };

  const fetchInvoices = async () => {
    setLoading(true);
    try {
      const resp = await callApi({
        method: "get",
        url: `admin/getUserInvoiceList?page=${state.page}&limit=${state.rowsPerPage}&keyword=${searchTerm}&target=${invoiceTarget}`,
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
      setInvoiceState((prev) => ({ ...prev, total }));
    } catch (error) {
      console.error("Error fetching invoice data:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (invoiceTarget) {
      fetchInvoices();
    }
  }, [invoiceState.page, invoiceState.rowsPerPage, invoiceTarget]);

  const columns = [
    {
      header: words["S.No."] || "S.No.",
      accessor: "sno",
      className: "sno",
      render: (value, row, index) => (
        <span className="fs_14">{(state.page - 1) * 10 + index + 1}</span>
      ),
    },
    {
      header: words["User Name"] || "User Name",
      accessor: "name",
      className: "username",
    },
    {
      header: words["Email"] || "Email",
      accessor: "email",
      className: "email",
    },
    {
      header: words["Registered Date"] || "Registered Date",
      accessor: "registeredDate",
      className: "registered-date",
      render: (value, row) => {
        const date = row?.createdAt ? new Date(row.createdAt) : null;
        return (
          <span className="fs_14">
            {date ? date.toLocaleDateString() : "N/A"}
          </span>
        );
      },
    },
    {
      header: words["Created Form"] || "Created Form",
      accessor: "from",
      className: "registered-date",
      render: (value, row) => {
        return (
          row.from || "signup"
        );
      },
    },
    {
      header: words["Account Status"] || "Account Status",
      accessor: "status",
      className: "status",
      render: (value, row) => (
        <>
          <input
            id={`user_status_${row._id}`}
            type="checkbox"
            checked={row.status}
            onChange={(e) => changeUserStatus(row._id, e.target.checked)}
          />
          <label htmlFor={`user_status_${row._id}`} className="switch">
            <span className="slider round"></span>
          </label>
        </>
      ),
    },
    {
      header: words["Subscription Status"] || "Subscription Status",
      accessor: "subscription",
      className: "subscription",
      render: (value, row) => {
        let statusLabel = "Not found.";
        const renewDate = row?.planDetails?.renewalDate;
        if (renewDate) {
          const renewalDate = new Date(renewDate);
          const today = new Date();
          if (today < renewalDate) {
            statusLabel =
              row.subscriptionStatus !== "Cancelled" ? "Active" : "Cancelled";
          } else {
            statusLabel =
              row.subscriptionStatus === "Cancelled" ? "Cancelled" : "Expired";
          }
        }

        return (
          <div className="pxs_userView_status">
            <p className={`fs_14 fw_500 ${statusLabel}`}>{statusLabel}</p>
          </div>
        );
      },
    },

    {
      header: words["Actions"] || "Actions",
      accessor: "action",
      className: "action",
      render: (value, row) => (
        <>
          <button onClick={() => handleEditUser(row)}>
            {svg.app.editPen}
            <p className="pxs_tt">{words["Edit User"] || "Edit User"}</p>
          </button>
          <button onClick={() => handleViewUser(row)}>
            {svg.app.vieweye}
            <p className="pxs_tt">{words["User Details"] || "User Details"}</p>
          </button>
          <button onClick={() => handleDeleteUser(row)}>
            {svg.app.delete}
            <p className="pxs_tt">{words["Delete"] || "Delete"}</p>
          </button>
        </>
      ),
    },
  ];

  const generateStrongPassword = () => {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const specialChars = "!@#$%^&*()_+";
    const allChars = uppercase + lowercase + numbers + specialChars;
    let password =
      uppercase[Math.floor(Math.random() * uppercase.length)] +
      lowercase[Math.floor(Math.random() * lowercase.length)] +
      numbers[Math.floor(Math.random() * numbers.length)] +
      specialChars[Math.floor(Math.random() * specialChars.length)];
    for (let i = 4; i < 12; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    password = password
      .split("")
      .sort(() => 0.5 - Math.random())
      .join("");

    setUserData((prev) => ({ ...prev, password }));
    setInputType("text");
  };

  if (isLoader) return <Loader />;
  return (
    <>
      <div className="pxs_page_wrapper pxs_userlist_wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_page_title">
                <h6 className="fs_18 fw_700">
                  {words["User’s List"] || "User’s List"}
                </h6>
                <div className="pxs_page_title_inner">
                  <div className="pxs_main_input pxs_row_select">
                    <span className="fs_14 fw_400">
                      {words["Rows Per Page"] || "Rows Per Page"}
                    </span>
                    <CustomSelect
                      options={[
                        { label: "10", value: 10 },
                        { label: "20", value: 20 },
                        { label: "50", value: 50 },
                        { label: "100", value: 100 },
                      ]}
                      value={{
                        label: state.rowsPerPage.toString(),
                        value: state.rowsPerPage,
                      }}
                      onChange={handleTableRow}
                      placeholder={words["Rows Per Page"] || "Rows Per Page"}
                      enableSearch={false}
                    />
                  </div>
                  <div className="pxs_main_input">
                    <input
                      className="fs_14 fw_400"
                      type="text"
                      placeholder={
                        words["Search Here...."] || "Search Here...."
                      }
                      value={searchTerm}
                      onChange={handleSearchChange}
                    />
                    <span className="pxs_search">{svg.app.search}</span>
                  </div>
                  <button
                    className="pxs_btn fs_14 fw_400"
                    onClick={handleAddUser}
                  >
                    <span>{svg.app.plus}</span>
                    {words["Create New User"] || "Create New User"}
                  </button>
                </div>
              </div>
            </div>
            <div className="col-12">
              <Table
                newClass="pxs_userlist_table"
                columns={columns}
                data={tableData}
                state={state}
                setstate={setState}
                onPageChange={handlePageChange}
                totalPages={Math.ceil(state.total / state.rowsPerPage)}
                isLoading={isFatching}
              />
            </div>
          </div>
        </div>
      </div>
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={
          modalType === "edit"
            ? words["Edit User"] || "Edit User"
            : modalType === "add"
              ? words["Add New User"] || "Add New User"
              : words["User Details"] || "User Details"
        }
        newClass={
          modalType === "edit" || modalType === "add"
            ? "pxs_userAdd_modal"
            : "pxs_userView_modal"
        }
      >
        {modalType === "add" || modalType === "edit" ? (
          <div className="row">
            <div className="col-md-6">
              <div className="pxs_main_input">
                <label htmlFor="" className="fs_14 fw_600">
                  {words["Full Name"] || "Full Name"}{" "}
                  <span className="pxs_required">*</span>
                </label>
                <input
                  className="fs_14 fw_400"
                  type="text"
                  value={userData?.name || ""}
                  placeholder={words["Enter name"] || "Enter name"}
                  onChange={(e) =>
                    setUserData({ ...userData, name: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="pxs_main_input">
                <label htmlFor="" className="fs_14 fw_600">
                  {words["Email Address"] || "Email Address"}{" "}
                  <span className="pxs_required">*</span>
                </label>
                <input
                  className="fs_14 fw_400"
                  type="email"
                  value={userData?.email || ""}
                  disabled={modalType == "edit"}
                  placeholder={words["Enter email"] || "Enter email"}
                  onChange={(e) =>
                    setUserData({ ...userData, email: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="col-md-6">
              <div className="pxs_main_input">
                <label className="fs_14 fw_600">
                  {words["Password"] || "Password"}{" "}
                  {modalType !== "edit" && (
                    <span className="pxs_required">*</span>
                  )}
                </label>
                <input
                  className="fs_14 fw_400"
                  type={inputType}
                  value={userData?.password || ""}
                  placeholder={
                    words["Enter / Generate password"] ||
                    "Enter / Generate password"
                  }
                  onChange={(e) =>
                    setUserData({ ...userData, password: e.target.value })
                  }
                />
                <button
                  type="button"
                  className="pxs_genrate_pass"
                  onClick={generateStrongPassword}
                >
                  {svg.app.regenerate}
                </button>
              </div>
            </div>
            <div className="col-md-6">
              <div className="pxs_main_input">
                <label htmlFor="" className="fs_14 fw_600">
                  {words["Select Plan"] || "Select Plan"}{" "}
                  <span className="pxs_required">*</span>
                </label>
                <CustomSelect
                  options={plan}
                  placeholder={words["Select Plan"] || "Select Plan"}
                  value={plan.find(
                    (option) => option.value === userData?.planId
                  )}
                  onChange={(option) =>
                    setUserData({ ...userData, planId: option?.value })
                  }
                />
              </div>
            </div>
            {modalType !== "edit" ? (
              <div className="col-md-6">
                <div className="pxs_main_input pxs_email_check">
                  <input
                    id="sendmail"
                    type="checkbox"
                    checked={userData?.sendMail || false}
                    onChange={(e) =>
                      setUserData({ ...userData, sendMail: e.target.checked })
                    }
                  />
                  <label htmlFor="sendmail" className="fs_14 fw_600">
                    {words["Send mail to user"] || "Send mail to user"}
                  </label>
                </div>
              </div>
            ) : (
              <div className="col-md-6">
                <div className="pxs_main_input pxs_email_check">
                  <input
                    id="timeperiod"
                    type="checkbox"
                    checked={userData?.updateTimePeriod || false}
                    onChange={(e) =>
                      setUserData({
                        ...userData,
                        updateTimePeriod: e.target.checked,
                      })
                    }
                  />
                  <label htmlFor="timeperiod" className="fs_14 fw_600">
                    {words["Renew time period"] || "Renew time period"}
                  </label>
                </div>
              </div>
            )}
            <div className="col-12">
              <div className="pxs_userAdd_btn">
                <button
                  disabled={loading === "create-update"}
                  className="pxs_btn fs_14 fw_500"
                  onClick={CreateProfile}
                >
                  {modalType === "edit"
                    ? loading !== "create-update"
                      ? words["Update Profile"] || "Update Profile"
                      : "Updating..."
                    : loading !== "create-update"
                      ? words["Create Profile"] || "Create Profile"
                      : "Creating..."}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="row">
            <div className="col-12">
              <div className="pxs_userView_modal_body">
                <div className="pxs_userView_info">
                  <img
                    src={
                      userData?.profile_image
                        ? S3_ENDPOINT + userData.profile_image
                        : "/images/user_img.svg"
                    }
                    alt="User"
                  />
                  <h6 className="fs_14 fw_700">
                    {words["Plan Name"] || "Plan Name"} :{" "}
                    <span className="fw_400">{userData.planName}</span>
                  </h6>
                  <div className="pxs_userView_status">
                    <h6 className="fs_14 fw_700">
                      {words["Subscription Status"] || "Subscription Status"}
                    </h6>
                    <p className={`fs_14 fw_500 ${userData?.showStatus}`}>
                      {userData?.showStatus}
                    </p>
                  </div>
                  <UserBill
                    data={billingData}
                    state={invoiceState}
                    setState={setInvoiceState}
                    isLoading={loading}
                    searchTerm={searchTerm}
                    setSearchTerm={setSearchTerm}
                  />
                </div>
              </div>
              <div className="pxs_userView_modal_footer">
                <div className="pxs_userView_postCount">
                  <h6 className="fs_14 fw_500">
                    {words["Total Posts Limit"] || "Total Posts Limit"}
                  </h6>
                  <p className="fs_14 fw_700">{userData?.balance?.post == -1 ? "Unlimited" : userData?.balance?.post || 0}</p>
                </div>
                <div className="pxs_userView_postCount">
                  <h6 className="fs_14 fw_500">
                    {words["Total Design Limit"] || "Total Design Limit"}
                  </h6>
                  <p className="fs_14 fw_700">
                    {userData?.balance?.design == -1 ? "Unlimited" : userData?.balance?.design || 0}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        isDeleteModal={true}
        slug="user"
        onDeleteConfirm={onDeleteConfirm}
      />
    </>
  );
};

export default UserList;
