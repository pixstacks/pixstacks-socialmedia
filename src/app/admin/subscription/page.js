"use client";
import React, { useState, useEffect } from "react";
import CustomSelect from "@/app/components/common/CustomSelect";
import Table from "@/app/components/common/Table";
import Modal from "@/app/components/common/Modal";
import svg from "@/app/assets/icons/svg";
import { callApi, toast } from "@/utils/commanService";
import useStore from "@/store/useStore";
import Loader from "@/app/components/common/Loader";

const Subscription = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const [isLoader, setIsLoader] = useState(true);
  const [isSubmmit, setIsSubmit] = useState(false);
  const [isFetching, setisFetching] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchTermInput, setSearchTermInput] = useState("");
  const [tableData, setTableData] = useState({ data: [] });
  const [isEditing, setIsEditing] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(null);
  const [newPlan, setNewPlan] = useState({
    name: "",
    description: "",
    price: 0,
    priceInRupees: 0,
    post_type: "",
    total_post: 0,
    total_design: 0,
    trial_period: "1",
    total_integration: 0,
    total_credit: 0,
    type: "Paid",
    access: {
      ai_text_generate: false,
      ai_image_generate: false,
      thirdparty_image_app: false,
      editor_access: false,
      template_access: false,
    },
    interval: 1,
    interval_unit: "month",
    isPayPal: false,
    isStripe: false,
    isRazorpay: false,
  });

  const [state, setState] = useState({
    rowsPerPage: 10,
    total: 0,
    page: 1,
  });

  const handleTableRow = (selectedOption) => {
    setState((prev) => ({
      ...prev,
      rowsPerPage: selectedOption.value,
      page: 1,
    }));
  };

  const handlePageChange = (newPage) => {
    if (newPage !== state.page) {
      setState((prev) => ({ ...prev, page: newPage }));
    }
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setSearchTerm(searchTermInput);
      setState((prev) => ({ ...prev, page: 1 }));
    }, 1000);
    return () => clearTimeout(timeout);
  }, [searchTermInput]);

  const handleSearchChange = (e) => {
    setSearchTermInput(e.target.value);
  };

  const fetchPlans = async () => {
    setisFetching(true);
    try {
      const response = await callApi({
        url: `admin/getPlanList?page=${state.page}&limit=${state.rowsPerPage}&keyword=${searchTerm}`,
        method: "GET",
      });
      if (response.status === 1 && Array.isArray(response.data)) {
        setTableData(response);
      }
    } catch (error) {
      toast("Failed to fetch plans", false);
      console.error("Fetch plans error:", error);
    } finally {
      setisFetching(false);
      setIsLoader(false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, [state.page, state.rowsPerPage, searchTerm]);

  const changePlanStatus = async (_id, status, type) => {
    try {
      const response = await callApi({
        method: "POST",
        url: "admin/updatePlanStatus",
        data: { data: { planid: _id, active: !status }, type },
        isSuccessToast: true,
      });
      if (response.status === 1) {
        const updatedData = tableData.data.map((pln) =>
          pln._id === _id ? { ...pln, [type]: !status } : pln
        );
        setTableData((prev) => ({ ...prev, data: updatedData }));
      }
    } catch (error) {
      console.error("Error updating plan status:", error);
    }
  };

  const handleAddOrUpdatePlan = async () => {
    console.log("newPlan", newPlan);
    if (parseInt(newPlan.priceInRupees) <= 0) return toast("Please enter valid price", false);
    if (newPlan.isRazorpay && (!newPlan.priceInRupees || parseInt(newPlan.priceInRupees) <= 0)) return toast("Please enter price in rupees", false);
    const validatePlan = () => {
      const requiredFields =
        newPlan.type !== "Free"
          ? ["name", "price", "interval_unit", "type"]
          : ["name", "interval_unit", "type"];
      for (let field of requiredFields) {
        const value = newPlan[field];
        if (!value || (typeof value === "string" && value.trim() === "")) {
          toast(`${field.replace("_", " ")} is Required`, false);
          return false;
        }
      }
      return true;
    };
    if (!validatePlan()) return;
    setIsSubmit(true);
    const apiUrl = isEditing ? "admin/updatePlan" : "admin/createPlan";
    const response = await callApi({
      method: "POST",
      url: apiUrl,
      data: newPlan,
    });

    if (response.status === 1) {
      toast(
        isEditing ? "Plan updated successfully" : "Plan created successfully",
        true
      );
      setIsModalOpen(null);
      setIsEditing(false);
      resetNewPlan();
      fetchPlans();
    } else {
      toast(response.message, false);
    }
    setIsSubmit(false);

  };

  const resetNewPlan = () => {
    setNewPlan({
      name: "",
      description: "",
      price: 0,
      priceInRupees: 0,
      post_type: "",
      total_post: 0,
      total_design: 0,
      total_integration: 0,
      total_credit: 0,
      trial_period: "1",
      type: "Paid",
      access: {
        ai_text_generate: false,
        ai_image_generate: false,
        thirdparty_image_app: false,
        editor_access: false,
        template_access: false,
      },
      interval: 1,
      interval_unit: "month",
      isPayPal: false,
      isStripe: false,
      isRazorpay: false,
    });
  };

  const handleCancelSubscription = (row) => {
    setSelectedPlanId(row._id);
    setIsModalOpen("cancel");
  };

  const handleCloseModal = () => {
    resetNewPlan();
    setIsEditing(false);
    setIsModalOpen(null);
  };

  const cancelSubscription = async () => {
    try {
      const response = await callApi({
        method: "DELETE",
        url: `admin/cancelSubscription?target=${selectedPlanId}`,
      });
      if (response.status === 1) {
        setIsModalOpen(null);
        setSelectedPlanId(null);
        fetchPlans();
      }
    } catch (error) {
      console.error("Cancel subscription error:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewPlan((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setNewPlan((prev) => ({
      ...prev,
      access: { ...prev.access, [name]: checked },
    }));
  };
  const handlePlatFormChange = (e) => {
    const { name, checked } = e.target;
    setNewPlan((prev) => ({ ...prev, [name]: checked }));
  };

  const intervalConverter = {
    month: "Monthly",
    year: "Yearly",
  };

  const columns = [
    {
      header: words["S.No."] || "S.No.",
      accessor: "sno",
      className: "sno",
      render: (_, __, index) => <>{index + 1}</>,
    },
    {
      header: words["Plan Name"] || "Plan Name",
      accessor: "name",
      className: "planName",
    },
    {
      header: words["Plan Price"] || "Plan Price",
      accessor: "price",
      className: "price",
      render: (value, row) => <span>${row.price}</span>,
    },
    {
      header: words["Interval"] || "Interval",
      accessor: "interval",
      className: "interval",
      render: (_, row) => (
        <button>{intervalConverter[row.interval_unit]}</button>
      ),
    },
    {
      header: words["Plan Type"] || "Plan Type",
      accessor: "type",
      className: "type",
      render: (_, row) =>
        row.type == "Paid" ? "Paid (for User)" : "Admin Use",
    },
    {
      header: words["Payment Method"] || "Payment Method",
      accessor: "payment_method",
      className: "payment_method",
      render: (_, row) => (
        <div className="pxs_payment_platforms">
          {row.razorpayid && row.isRazorpay && <img src="/images/razorpay.svg" alt="razorpay" />}
          {row.paypalid && row.isPayPal && <img src="/images/paypal.svg" alt="paypal" />}
          {row.stripeid && row.isStripe && <img src="/images/stripe.svg" alt="stripe" />}
        </div>
      ),
    },
    {
      header: words["Status"] || "Status",
      accessor: "status",
      className: "status",
      render: (_, row) => (
        <>
          <input
            id={`plan_${row._id}`}
            type="checkbox"
            checked={row.status}
            onChange={() => {
              row.type == "Free"
                ? toast(
                  "Free Plan only for admin use. admin can assign it to user they not follow subscription rules."
                )
                : changePlanStatus(row._id, row.status, "status");
            }}
          />
          <label htmlFor={`plan_${row._id}`} className="switch">
            <span className="slider round"></span>
          </label>
        </>
      ),
    },
    {
      header: words["Highlight"] || "Highlight",
      accessor: "highlight",
      className: "status",
      render: (_, row) => (
        <>
          <input
            id={`plan_highlight_${row._id}`}
            type="checkbox"
            checked={row.highlight}
            onChange={() => {
              row.type == "Free"
                ? toast(
                  "Free Plan only for admin use. admin can assign it to user they not follow subscription rules."
                )
                : changePlanStatus(row._id, row.highlight, "highlight");
            }}
          />
          <label htmlFor={`plan_highlight_${row._id}`} className="switch">
            <span className="slider round"></span>
          </label>
        </>
      ),
    },
    {
      header: words["Actions"] || "Actions",
      accessor: "actions",
      className: "action",
      render: (_, row) => (
        <>
          {row.type == "Paid" ? (
            <button onClick={() => handleCancelSubscription(row)}>
              {svg.app.canPlan}
              <p className="pxs_tt">
                {words["Cancel Previous Subscription"] ||
                  "Cancel Previous Subscription"}
              </p>
            </button>
          ) : null}
          <button
            onClick={() => {
              setIsEditing(true);
              setIsModalOpen("edit");
              setNewPlan(row);
            }}
          >
            {svg.app.vieweye}
            <p className="pxs_tt">{words["Plan Details"] || "Plan Details"}</p>
          </button>
        </>
      ),
    },
  ];
  if (isLoader) return <Loader />;
  return (
    <>
      <div className="pxs_page_wrapper pxs_subscription_wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_page_title">
                <h6 className="fs_18 fw_700">
                  {words["Subscriptions"] || "Subscriptions"} (
                  {tableData.totalRecords || 0})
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
                      placeholder={words["Search Here...."] || "Search Here..."}
                      value={searchTermInput}
                      onChange={handleSearchChange}
                    />
                    <span className="pxs_search">{svg.app.search}</span>
                  </div>
                  <button
                    className="pxs_btn fs_14 fw_400"
                    onClick={() => setIsModalOpen("create")}
                  >
                    <span>{svg.app.plus}</span>
                    {words["Create New"] || "Create New"}
                  </button>
                </div>
              </div>
            </div>
            <div className="col-12">
              <Table
                newClass="pxs_subscription_table"
                columns={columns}
                data={tableData.data || []}
                state={state}
                setstate={setState}
                onPageChange={handlePageChange}
                totalPages={Math.ceil(state.total / state.rowsPerPage)}
                isLoading={isFetching}
              />
            </div>
          </div>
        </div>
      </div>
      <Modal
        isOpen={isModalOpen === "create" || isModalOpen === "edit"}
        onClose={handleCloseModal}
        title={
          isModalOpen === "edit"
            ? words["Update Plan Details"] || "Update Plan Details"
            : words["Create Plan"] || "Create Plan"
        }
        newClass="pxs_createPlan_modal"
      >
        <div className="pxs_createPlan_fileds">
          <form onSubmit={(e) => { e.preventDefault(); handleAddOrUpdatePlan() }}>
            <div className="row">
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="" className="fs_14 fw_600">
                    {words["Plan Name"] || "Plan Name"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    className="fs_14 fw_400"
                    type="text"
                    name="name"
                    value={newPlan.name}
                    onChange={handleInputChange}
                    required
                    placeholder={words["Enter Plan Name"] || "Enter Plan Name"}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="" className="fs_14 fw_600">
                    {words["Plan Period"] || "Plan Period"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <CustomSelect
                    enableSearch={false}
                    disabled={isModalOpen === "edit"}
                    options={[
                      { label: "Monthly", value: "month" },
                      { label: "Yearly", value: "year" },
                    ]}
                    value={{
                      label: intervalConverter[newPlan.interval_unit],
                      value: newPlan.interval_unit,
                    }}
                    onChange={(selected) =>
                      setNewPlan({ ...newPlan, interval_unit: selected.value })
                    }
                    placeholder={
                      words["Select Plan Period"] || "Select Plan Period"
                    }
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="" className="fs_14 fw_600">
                    {words["Plan Type"] || "Plan Type"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <CustomSelect
                    enableSearch={false}
                    disabled={isModalOpen === "edit"}
                    options={[
                      { label: "Admin Use", value: "Free" },
                      { label: "Paid (for users)", value: "Paid" },
                    ]}
                    value={
                      newPlan.type == "Paid"
                        ? { label: "Paid (for users)", value: "Paid" }
                        : { label: "Admin Use", value: "Free" }
                    }
                    onChange={(selected) => {
                      setNewPlan({ ...newPlan, type: selected.value });
                      if (selected.value == "Free") {
                        setNewPlan(prev => ({ ...prev, isPayPal: false, isRazorpay: false, isStripe: false }));
                      }
                    }}
                    placeholder={words["Plan Type"] || "Plan Type"}
                  />
                </div>
              </div>
              {newPlan?.type != "Free" && (
                <>
                  <div className="col-sm-6">
                    <div className="pxs_main_input">
                      <label htmlFor="" className="fs_14 fw_600">
                        {words["Plan Pricing in $"] || "Plan Pricing in $"}{" "}
                        <span className="pxs_required">*</span>
                      </label>
                      <input
                        className="fs_14 fw_400"
                        type="number"
                        name="price"
                        id="price"
                        disabled={isModalOpen === "edit"}
                        value={newPlan.price}
                        required
                        onChange={handleInputChange}
                        placeholder={
                          words["Enter Plan Price"] || "Enter Plan Price"
                        }
                      />
                    </div>
                  </div>
                  <div className="col-sm-6">
                    <div className="pxs_main_input">
                      <label htmlFor="" className="fs_14 fw_600">
                        {words["Plan Pricing In Rs"] || "Plan Pricing In Rs"}{" "}
                        <span className="pxs_required">(if razorpay is selected)</span>
                      </label>
                      <input
                        className="fs_14 fw_400"
                        type="number"
                        name="priceInRupees"
                        id="price"
                        disabled={isModalOpen === "edit" && newPlan.razorpayid}
                        value={newPlan.priceInRupees}
                        onChange={handleInputChange}
                        placeholder={
                          words["Enter Plan Price"] || "Enter Plan Price"
                        }
                      />
                    </div>
                  </div>
                </>
              )}
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="" className="fs_14 fw_600">
                    {words["Total Post ( -1 for unlimited )"] || "Total Post ( -1 for unlimited )"}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    className="fs_14 fw_400"
                    type="number"
                    name="total_post"
                    value={newPlan.total_post || ""}
                    onChange={handleInputChange}
                    required
                    placeholder={words["Enter Total Post"] || "Enter Total Post"}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="" className="fs_14 fw_600">
                    {words["Image Creation Limit ( -1 for unlimited )"] ||
                      "Image Creation Limit ( -1 for unlimited )"}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    className="fs_14 fw_400"
                    type="number"
                    name="total_design"
                    value={newPlan.total_design || ""}
                    onChange={handleInputChange}
                    required
                    placeholder={
                      words["Enter Total Design"] || "Enter Total Design"
                    }
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="" className="fs_14 fw_600">
                    {words["Total Social Accounts"] || "Total Social Accounts"}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    className="fs_14 fw_400"
                    type="number"
                    name="total_integration"
                    value={newPlan.total_integration || ""}
                    onChange={handleInputChange}
                    required
                    placeholder={
                      words["Enter Total Accounts"] || "Enter Total Accounts"
                    }
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="" className="fs_14 fw_600">
                    {words["Ai Credits (if access)"] ||
                      "Ai Credits (if access)"}
                  </label>
                  <input
                    className="fs_14 fw_400"
                    type="number"
                    name="total_credit"
                    value={newPlan.total_credit || ""}
                    onChange={handleInputChange}
                    required
                    placeholder={
                      words["Enter Total Credit"] || "Enter Total Credit"
                    }
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="" className="fs_14 fw_600">
                    {words["Description"] || "Description"}
                    <span className="pxs_required">*</span>
                  </label>
                  <textarea
                    className="fs_14 fw_400"
                    name="description"
                    onChange={handleInputChange}
                    value={newPlan.description}
                    required
                    placeholder={words["Enter Description"] || "Enter Description"}
                  ></textarea>
                </div>
              </div>
              <div className="col-12">
                <div className="pxs_main_input">
                  <label htmlFor="" className="fs_14 fw_600">
                    {words["Access"] || "Access"}
                  </label>
                </div>
                <div className="pxs_createPlan_access">
                  <div className="pxs_main_input">
                    <input
                      type="checkbox"
                      name="ai_text_generate"
                      id="aiTextGeneration"
                      checked={newPlan.access.ai_text_generate}
                      onChange={handleCheckboxChange}
                    />
                    <label htmlFor="aiTextGeneration" className="fs_14 fw_400">
                      {words["AI Text Generation"] || "AI Text Generation"}
                    </label>
                  </div>
                  <div className="pxs_main_input">
                    <input
                      type="checkbox"
                      name="ai_image_generate"
                      id="aiImageGeneration"
                      checked={newPlan.access.ai_image_generate}
                      onChange={handleCheckboxChange}
                    />
                    <label htmlFor="aiImageGeneration" className="fs_14 fw_400">
                      {words["AI Image Generation"] || "AI Image Generation"}
                    </label>
                  </div>
                  <div className="pxs_main_input">
                    <input
                      type="checkbox"
                      name="thirdparty_image_app"
                      id="thirdparty_image_app"
                      checked={newPlan.access.thirdparty_image_app}
                      onChange={handleCheckboxChange}
                    />
                    <label
                      htmlFor="thirdparty_image_app"
                      className="fs_14 fw_400"
                    >
                      {words["Third Party Image Apps"] ||
                        "Third Party Image Apps"}
                    </label>
                  </div>
                  <div className="pxs_main_input">
                    <input
                      type="checkbox"
                      name="editor_access"
                      id="editor_access"
                      checked={newPlan.access.editor_access}
                      onChange={handleCheckboxChange}
                    />
                    <label htmlFor="editor_access" className="fs_14 fw_400">
                      {words["Editor Access"] || "Editor Access"}
                    </label>
                  </div>
                  <div className="pxs_main_input">
                    <input
                      type="checkbox"
                      name="template_access"
                      id="template_access"
                      checked={newPlan.access.template_access}
                      onChange={handleCheckboxChange}
                    />
                    <label htmlFor="template_access" className="fs_14 fw_400">
                      {words["Template Access"] || "Template Access"}
                    </label>
                  </div>
                </div>
              </div>
              {
                newPlan.type !== "Free" &&
                <div className="col-12">
                  <div className="pxs_main_input">
                    <label htmlFor="" className="fs_14 fw_600">
                      {words["Platform"] || "Platform"}
                    </label>
                  </div>
                  <div className="pxs_createPlan_access">
                    <div className="pxs_main_input">
                      <input
                        type="checkbox"
                        name="isPayPal"
                        id="isPayPal"
                        checked={newPlan.isPayPal}
                        onChange={handlePlatFormChange}
                      />
                      <label htmlFor="isPayPal" className="fs_14 fw_400">
                        {words["PayPal"] || "PayPal"}
                      </label>
                    </div>
                    <div className="pxs_main_input">
                      <input
                        type="checkbox"
                        name="isStripe"
                        id="isStripe"
                        checked={newPlan.isStripe}
                        onChange={handlePlatFormChange}
                      />
                      <label htmlFor="isStripe" className="fs_14 fw_400">
                        {words["Stripe"] || "Stripe"}
                      </label>
                    </div>
                    <div className="pxs_main_input">
                      <input
                        type="checkbox"
                        name="isRazorpay"
                        id="isRazorpay"
                        checked={newPlan.isRazorpay}
                        onChange={handlePlatFormChange}
                      />
                      <label
                        htmlFor="isRazorpay"
                        className="fs_14 fw_400"
                      >
                        {words["RazorPay"] ||
                          "RazorPay"}
                      </label>
                    </div>
                  </div>
                </div>
              }

              <>  <div className="pxs_valid_platforms pxs_note">
                <p className="fs_12 fw_400">
                  <b>Note:</b> Please check all the field before submitting you cannot update the plan details once submitted.
                </p>
              </div>
                <div className="col-12">
                  <div className="pxs_userAdd_btn">
                    <button
                      className="pxs_btn fs_14 fw_500"
                      type="submit"
                      disabled={isSubmmit}
                    >
                      {isSubmmit
                        ? words["Submitting..."] || "Submitting..."
                        : isEditing
                          ? words["Update Plan"] || "Update Plan"
                          : words["Add Plan"] || "Add Plan"}
                    </button>
                  </div>
                </div>
              </>

            </div>
          </form>
        </div>
      </Modal >
      <Modal
        isOpen={isModalOpen === "cancel"}
        onClose={handleCloseModal}
        newClass="pxs_cancelplan_modal"
      >
        <div className="pxs_delModal_body">
          <div className="pxs_delModal_img">{svg.app.failed_post}</div>
          <p className="fs_14 fw_400">
            {words[
              "You want to cancle all subscription related to this plan?"
            ] || "You want to cancle all subscription related to this plan?"}
          </p>
          <div className="pxs_modal_actions">
            <button className="pxs_btn btn_gray" onClick={handleCloseModal}>
              No, Go Back
            </button>
            <button className="pxs_btn btn_red" onClick={cancelSubscription}>
              Yes, Cancel
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Subscription;
