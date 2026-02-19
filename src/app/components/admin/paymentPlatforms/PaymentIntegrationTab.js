import React, { useEffect, useState } from "react";
import Tabs from "../../common/Tabs";
import PayIntegrationFields from "./PayIntegrationFildes";
import { callApi } from "@/utils/commanService";
const PaymentIntegrationTab = ({ words }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [paymentDetails, setPaymentDetails] = useState([]);

  const getPaymentDetails = async () => {
    try {
      const resp = await callApi({
        method: "GET",
        url: "admin/getPaymentAccounts",
      });
      if (resp.status == 1) {
        setPaymentDetails(resp.data);
      }
    } catch (err) {
      toast(err, false);
      return;
    }
  };
  useEffect(() => {
    getPaymentDetails();
  }, []);
  const PaymentTabs = [
    {
      key: "paypal",
      title: (
        <>
          <img src="/images/paypal.svg" alt="paypal" />
          <span className="fs_14 fw_400">{words["PayPal"] || "PayPal"}</span>
        </>
      ),
      content: (
        <PayIntegrationFields
          words={words}
          keyName="paypal"
          details={paymentDetails.filter((dd) => dd?.type === "paypal")}
        />
      ),
    },
    {
      key: "stripe",
      title: (
        <>
          <img src="/images/stripe.svg" alt="stripe" />
          <span className="fs_14 fw_400">{words["Stripe"] || "Stripe"}</span>
        </>
      ),
      content: (
        <PayIntegrationFields
          words={words}
          keyName="stripe"
          details={paymentDetails.filter((dd) => dd?.type === "stripe")}
        />
      ),
    },
    {
      key: "razorpay",
      title: (
        <>
          <img src="/images/razorpay.svg" alt="razorpay" />
          <span className="fs_14 fw_400">
            {words["Razorpay"] || "Razorpay"}
          </span>
        </>
      ),
      content: (
        <PayIntegrationFields
          words={words}
          keyName="razorpay"
          details={paymentDetails.filter((dd) => dd?.type === "razorpay")}
        />
      ),
    },
  ];
  const handleTabClick = (index) => {
    if (index >= 0 && index < PaymentTabs.length) {
      setActiveTab(index);
    }
  };
  return (
    <div className="pxs_PaymentInt_wrapper">
      <div className="row">
        <div className="col-12">
          <Tabs
            tabs={PaymentTabs}
            tabClass="pxs_payIntegration_tab"
            onTabClick={handleTabClick}
            activeKey={PaymentTabs[activeTab]?.key}
          />
        </div>
      </div>
    </div>
  );
};

export default PaymentIntegrationTab;
