import svg from "@/app/assets/icons/svg";
import { callApi, toast } from "@/utils/commanService";
import Link from "next/link";
import React, { useState } from "react";
import "@/app/assets/css/landing.css";
import Skeleton from "../common/Skeleton";

const UserSubscription = ({ data, planData, userData, fetching }) => {
  const planDetails = data?.planDetails || data || {};
  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";
    const formattedDate = new Date(dateStr);
    return formattedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "2-digit",
    });
  };
  let paymentType = userData.planDetails.paymentType;
  const handleCancelSubscription = async () => {
    try {
      const response = await callApi({
        method: "get",
        url: "admin/cancelUserSubscription",
      });

      if (response?.status === 1) {
        toast(response?.message, true);
      } else {
        toast(response?.message, false);
      }
    } catch (error) {
      console.error("❌ API Error:", error);
      toast("An error occurred while cancelling the subscription.", false);
    }
  };
  const renewalDate = new Date(userData.planDetails.renewalDate);
  const today = new Date();
  const diffInMs = renewalDate - today; // milliseconds
  const expireInDay = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  const [isYearly, setIsYearly] = useState(false);
  return (
    <div className="pxs_userSubscription_wrapper">
      <div className="container">
        <div className="row  content_center">
          {/* Show current plan only if data exists */}
          <div className="col-12">
            <div className="pxs_currentPlan_box">
              <p className="pxs_tag fs_14 fw_400">
                {paymentType == "freeUser" ? "No Active Plan" : "Active Plan"}
              </p>
              <ul className="pxs_currentPlan_head">
                <li>
                  <h6 className="fs_16 fw_600">{planDetails.name || "N/A"}</h6>
                  <h2 className="fs_30 fw_600">
                    {planDetails.price ? `$${planDetails.price}` : "$0"}{" "}
                    <span className="fs_15 fw_400">
                      /{planDetails.interval_unit || "month"}
                    </span>
                  </h2>
                </li>
                <li>
                  <p className="fs_14 fw_400">Start Date</p>
                  <p className="fs_16 fw_500">
                    {paymentType !== "freeUser"
                      ? formatDate(userData?.planDetails?.purchaseDate)
                      : "N/A"}
                  </p>
                </li>
                <li>
                  <p className="fs_14 fw_400">End Date</p>
                  <p className="fs_16 fw_500">
                    {paymentType !== "freeUser"
                      ? formatDate(userData?.planDetails?.renewalDate)
                      : "N/A"}
                  </p>
                </li>
                {userData?.subscriptionStatus !== "Cancelled" && (
                  <li>
                    <p className="fs_14 fw_400">Renew Date</p>
                    <p className="fs_16 fw_500">
                      {paymentType !== "freeUser"
                        ? formatDate(userData?.planDetails?.renewalDate)
                        : "N/A"}
                    </p>
                  </li>
                )}
              </ul>

              <ul className="pxs_currentPlan_access">
                {planDetails?.access?.ai_text_generate && (
                  <li className="fs_16 fw_400">
                    {svg.app.check} AI Text Generation
                  </li>
                )}
                {planDetails?.access?.ai_image_generate && (
                  <li className="fs_16 fw_400">
                    {svg.app.check} AI Image Generation
                  </li>
                )}
                {planDetails?.access?.editor_access && (
                  <li className="fs_16 fw_400">
                    {svg.app.check} Editor Access
                  </li>
                )}
                {planDetails?.access?.template_access && (
                  <li className="fs_16 fw_400">
                    {svg.app.check} Template Access
                  </li>
                )}
                {planDetails?.access?.thirdparty_image_app && (
                  <li className="fs_16 fw_400">
                    {svg.app.check} Stock Image Access
                  </li>
                )}
                {planDetails?.total_design > 0 && planDetails?.total_design == -1 && (
                  <li className="fs_16 fw_400">
                    {svg.app.check} {planDetails?.total_design > 0 ? planDetails?.total_design : "Unlimited"} Total Designs
                  </li>
                )}
                {planDetails?.total_post > 0 && planDetails?.total_post == -1 && (
                  <li className="fs_16 fw_400">
                    {svg.app.check}  {planDetails?.total_post > 0 ? planDetails?.total_post : "Unlimited"}  Total Posts
                  </li>
                )}
                {planDetails?.total_integration > 0 && planDetails?.total_integration == -1 && (
                  <li className="fs_16 fw_400">
                    {svg.app.check} {planDetails?.total_integration > 0 ? planDetails?.total_integration : "Unlimited"} Total Integration
                  </li>
                )}
                {paymentType == "freeUser" ? (
                  <p className="pxs_note fs_12 fw_400 mt_10">
                    {expireInDay > 0 ? <> <b>Note:</b> Your free trial period will expire in   {expireInDay} days.</> : <><b>Note:</b> Your free trial period has expired. purchase a plan to continue using our services.</>}
                  </p>
                ) : null}
              </ul>
              {paymentType !== "freeUser" ? (
                <div className="pxs_currentPlan_btn">
                  <button
                    className="pxs_btn btn_trans"
                    onClick={handleCancelSubscription}
                    disabled={userData?.subscriptionStatus === "Cancelled"}
                  >
                    {" "}
                    {userData?.subscriptionStatus === "Cancelled"
                      ? "Subscription Cancelled"
                      : "Cancel Subscription"}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
          <div className="col-12">
            <div className="pxs_prcing_switch">
              <p className="fs_16 fw_500">Monthly</p>
              <input
                type="checkbox"
                id="planToggle"
                checked={isYearly}
                onChange={() => setIsYearly(!isYearly)}
              />              <label className="switch" htmlFor="planToggle">
                <span className="slider round"></span>
              </label>
              <p className="fs_16 fw_500">Yearly</p>
            </div>
          </div>
          {/* Show all available plans */}
          {planData?.length > 0 &&
            planData?.filter(
              (p) => p.interval_unit.toLowerCase() === (isYearly ? "year" : "month")
            ).map((plan, index) => (
              <div className="col-lg-4 col-md-6" key={index}>
                <div className={`pxs_LandingPlan_box  ${plan.highlight ? "popular" : ""
                  }`}>
                  {fetching ? (
                    <Skeleton className="pxs_LandingPlan_skt" />
                  ) : (
                    <div className="pxs_LandingPlan_head">
                      <h6 className="fs_16 fw_600">{plan.name}</h6>
                      <h2 className="fs_40 fw_700">
                        ${plan.price}
                        <span className="fs_18 fw_500">
                          /{plan.interval_unit}
                        </span>
                      </h2>
                      {/* <p className="fs_16 fw_400">{plan.description}</p> */}
                      <span className="pxs_LandingPlan_icon">
                        {svg.app.Diamond}
                      </span>
                    </div>
                  )}
                  <div className="pxs_LandingPlan_body">
                    <span></span>
                    <ul>
                      {plan?.access?.ai_text_generate && (
                        <li className="fs_16 fw_400">
                          {svg.app.check} AI Text Generation
                        </li>
                      )}
                      {plan?.access?.ai_image_generate && (
                        <li className="fs_16 fw_400">
                          {svg.app.check} AI Image Generation
                        </li>
                      )}
                      {plan?.access?.editor_access && (
                        <li className="fs_16 fw_400">
                          {svg.app.check} Editor Access
                        </li>
                      )}
                      {plan?.access?.template_access && (
                        <li className="fs_16 fw_400">
                          {svg.app.check} Template Access
                        </li>
                      )}
                      {plan?.access?.thirdparty_image_app && (
                        <li className="fs_16 fw_400">
                          {svg.app.check} Stock Image Access
                        </li>
                      )}
                      {plan?.access?.thirdparty_image_app && (
                        <li className="fs_16 fw_400">
                          {svg.app.check}{plan?.total_integration || 0} Social Integrations
                        </li>
                      )}
                      <li className="fs_16 fw_400">
                        {svg.app.check}{plan?.total_post === -1 ? "Unlimited Posts" : (plan?.total_post || 0) + "Total Posts"}
                      </li>
                      <li className="fs_16 fw_400">
                        {svg.app.check}{plan?.total_post === -1 ? "Unlimited Designs" : (plan?.total_design || 0) + "Total Designs"}
                      </li>
                      <li className="fs_16 fw_400">
                        {svg.app.check}{plan?.total_credit === -1 ? "Unlimited Ai Credits" : (plan?.total_credit || 0) + " Total Ai Credits"}
                      </li>
                      {!(
                        plan?.access?.ai_text_generate ||
                        plan?.access?.ai_image_generate ||
                        plan?.access?.editor_access
                      ) && (
                          <li className="fs_16 fw_400">No features available</li>
                        )}
                    </ul>
                  </div>
                  <div className="pxs_LandingPlan_ftr">
                    {planDetails.name === plan.name ? (
                      <div className="pxs_btn fs_14 fw_500 disabled">
                        Current Plan
                      </div>
                    ) : (
                      <Link
                        href={`/payment?token=${userData.id}-${plan._id}`}
                        className={`pxs_btn fs_14 fw_500 ${plan.highlight ? "btn_white" : ""
                          }`}
                      >
                        Upgrade Plan
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default UserSubscription;
