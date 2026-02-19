"use client";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import "@/app/assets/css/landing.css";
import svg from "../assets/icons/svg";
import LandingFooter from "../components/landing/LandingFooter";
import { useSearchParams } from "next/navigation";
import Loader from "../components/common/Loader";
import { callApi, toast } from "@/utils/commanService";
import { useRouter } from "next/navigation";
import Script from "next/script";
const style = { layout: "vertical" };
import {
  useStripe,
  useElements,
  Elements,
  PaymentElement,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import useStore from "@/store/useStore";
import Cookies from "js-cookie";

function SubscriptionForm({
  clientSecret,
  subscriptionId,
  userData,
  planData,
  handleResponse,
  setLoader,
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) {
      toast("Stripe is not loaded. Please try again later.", false);
      return;
    }
    setProcessing(true);
    try {
      // Submit additional elements (eg. Address, etc.)
      const { error: submitError } = await elements.submit();
      if (submitError) {
        console.error("Submit error:", submitError);
        toast(
          submitError.message ||
          "Something went wrong. Please check your details and try again.",
          false
        );
        return;
      }
      // Confirm the payment
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        clientSecret,
        confirmParams: {
          return_url: "https://pixascheduler.pixelnx.com/",
        },
        redirect: "if_required", // stay on page
      });
      if (error) {
        console.error("Stripe confirmation error:", error);
        toast(
          error.message || "Payment could not be processed. Please try again.",
          false
        );
        return;
      }

      if (!paymentIntent || paymentIntent.status !== "succeeded") {
        console.warn("Unexpected payment status:", paymentIntent?.status);
        toast("Payment was not successful. Please try again.", false);
        return;
      }
      setLoader(true);
      // Save the transaction on your server
      const payload = {
        subscriptionId,
        userId: userData?._id,
        planId: planData?._id,
        transactionId: paymentIntent.id,
      };
      const response = await callApi({
        method: "POST",
        url: "admin/stripe/saveStripedata",
        data: payload,
        isLoader: true,
      });
      if (!response || response.status !== 1) {
        console.error("Server returned error:", response);
        toast(
          response?.message ||
          "Failed to save payment data. Please contact support.",
          false
        );
        return;
      }

      handleResponse(response);
      toast("Payment successful! Subscription started.", true);
      // Optionally redirect or update UI here
    } catch (err) {
      console.error("Unexpected error:", err);
      toast("An unexpected error occurred. Please try again later.", false);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <PaymentElement />
      <button
        className="pxs_btn  "
        style={{ marginTop: 10 }}
        disabled={!stripe || processing}
      >
        {processing ? "Processing..." : "Start Subscription"}
      </button>
    </form>
  );
}

const PaymentContent = ({ HeaderSetting }) => {
  const router = useRouter();
  const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_PATH;
  const [imageError, setImageError] = useState(false);
  const searchParams = useSearchParams();
  const [userData, setUserData] = useState({});
  const [planData, setPlanData] = useState({});
  const [paymentAcc, setPaymnetAcc] = useState([]);
  const [loader, setLoader] = useState(true);
  const [stripePromise, setStripePromise] = useState(null);
  const [clientSecret, setClientSecret] = useState("");
  const [subscriptionId, setSubscriptionId] = useState("");
  const [pageToggle, setPageToggle] = useState("default");
  const { update } = useStore();
  const [counter, setCounter] = useState(5);

  const handleResponse = (resp) => {
    setLoader(false);
    if (resp.status) {
      setPageToggle("thank-you");
      update("userdata", resp.data);
      toast(resp.message, true);
      Cookies.set("authToken", resp.data.token, {
        secure: true,
        sameSite: "Lax",
        path: "/",
      });
      Cookies.set("userRole", resp.data.role, {
        secure: true,
        sameSite: "Lax",
        path: "/",
      });
      setCounter(5);
      const interval = setInterval(() => {
        setCounter((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            const redirectPath =
              resp.data.role === "Admin"
                ? "/admin/dashboard"
                : "/user/dashboard";
            router.push(redirectPath);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      toast(resp.message, true);
      setTimeout(() => {
        router.push("/");
      }, 200);
    }
  };

  const getData = async (userId, planId) => {
    setLoader(true);
    try {
      const [userResp, planResp] = await Promise.all([
        callApi({ method: "GET", url: `users/getUserData?target=${userId}` }),
        callApi({
          method: "GET",
          url: `admin/getActivePlans?target=${planId}`,
        }),
      ]);
      if (!userResp.status || !planResp.status) {
        toast(userResp.message || planResp.message, false);
        return router.push("/not-found");
      }
      const paymentAccResp = await callApi({
        method: "GET",
        url: "admin/getPaymentAccounts?status=true",
      });
      if (paymentAccResp.status) {
        setPaymnetAcc(paymentAccResp.data);
        let stripe = paymentAccResp.data.find((d) => d.type == "stripe");
        if (stripe && stripe?.client_id) {
          setStripePromise(loadStripe(stripe.client_id));
        }
      } else return toast(paymentAcc.message);
      const userData = userResp.data;
      const planData = planResp.data;
      // console.log("User Data:", userData);
      // console.log("Plan Data:", planData);
      setUserData(userData);
      if (planData.length > 0) {
        setPlanData(planData[0]);
      } else {
        toast("Plan not found", false);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast("Error fetching user or plan data.", false);
    } finally {
      setLoader(false);
    }
  };
  useEffect(() => {
    const planUserId = searchParams.get("token") || "";
    let planUserIdArr = planUserId.split("-");
    if (planUserIdArr.length == 2) {
      getData(planUserIdArr[0], planUserIdArr[1]);
    }
  }, []);
  const payaplClientId =
    paymentAcc.find((d) => d.type == "paypal")?.client_id || "";
  const onPayPalApprove = async (data) => {
    setLoader(true);

    const payload = {
      password: userData?.password,
      role: "User",
      planId: planData._id,
      data: data,
      userId: userData._id,
    };
    try {
      const resp = await callApi({
        method: "POST",
        url: "admin/paypal/checkPaypalSubscription",
        data: payload,
      });
      handleResponse(resp);
    } catch (error) {
      console.error("PayPal payment failed:", error);
    }
  };
  const [btnDisplay, setButtonDisplay] = useState("default");
  const [proccessing, setProccessing] = useState("");
  const OnClickPaymentButtons = async (platform) => {
    if (platform == "paypal") setButtonDisplay("paypal");
    if (platform == "stripe") {
      setProccessing("stripe");
      const payload = {
        name: userData?.name,
        email: userData?.email,
        password: userData?.password,
        stripeId: planData.stripeid,
        planId: planData._id,
      };
      const response = await callApi({
        method: "POST",
        url: "admin/stripe/createStripeSubscription",
        data: payload,
        isLoader: true,
      });
      setClientSecret(response.clientSecret);
      setSubscriptionId(response.subscriptionId);
      setTimeout(() => {
        setProccessing("");
        setButtonDisplay("stripe");
      }, 300);
    } else if (platform == "razorpay") {
      if (!planData?.razorpayid) {
        console.error("Razorpay ID is missing");
        return;
      }
      setProccessing("razorpay");
      const payload = {
        name: userData?.name,
        email: userData?.email,
        password: userData?.password,
        role: "User",
        planId: planData.razorpayid,
        planName: planData?.name,
        Description: planData?.description,
      };
      try {
        const subscriptionRes = await callApi({
          url: "admin/razorpay/checkRazorpaySubsr",
          method: "POST",
          data: payload,
        });
        if (subscriptionRes?.data) {
          const options = {
            key: subscriptionRes.data.key_id,
            subscription_id: subscriptionRes.data.id,
            name: planData?.name || "Pixa Scheduler",
            description: planData?.description || "Subscription Plan",
            handler: async function (paymentResponse) {
              try {
                setLoader(true);
                const resp = await callApi({
                  url: "admin/razorpay/savePaymentDetails",
                  method: "POST",
                  data: {
                    userId: userData._id,
                    planId: planData._id,
                    data: paymentResponse,
                    subscription: subscriptionRes.data.id,
                  },
                });
                handleResponse(resp);
              } catch (err) {
                console.error("❌ Failed to save payment info:", err);
              }
            },
            theme: { color: "#528FF0" },
            prefill: {
              name: userData?.name,
              email: userData?.email,
            },
            theme: {
              color: "#528FF0",
            },
            modal: {
              ondismiss: function () {
                console.log("⚠️ Payment cancelled by user");
              },
            },
          };
          const rzp = new window.Razorpay(options);
          rzp.open();
        } else {
          console.warn("⚠️ Subscription details missing");
        }
      } catch (error) {
        console.error("💥 Payment error:", error);
      } finally {
        setProccessing("");
      }
    }
  };
  const options = {
    clientSecret: clientSecret,
    appearance: {
      theme: "stripe",
    },
  };

  return (
    <>
      {loader && <Loader />}
      {pageToggle == "default" && (
        <>
          <Script
            src="https://checkout.razorpay.com/v1/checkout.js"
            strategy="afterInteractive"
          />
          <div className="pxs_checkout_header">
            <div className="container-fluid">
              <div className="row">
                <div className="col-12">
                  <div className="pxs_checkoutHeader_content">
                    <Link href="/" className="pxs_LandingHeader_logo">
                      <img
                        src={"/images/logo.png"}
                        onError={() => {
                          setImageError(true);
                        }}
                        alt="logo"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="pxs_payment_wrapper">
            <div className="container">
              <div className="row">
                <div className="col-xl-8 col-lg-7">
                  <div className="pxs_payment_box">
                    <div className="row">
                      <div className="col-12">
                        <div className="pxs_payment_box_title">
                          <h6 className="fs_18 fw_600">Personal Details</h6>
                          <p className="fs_14 fw_400">
                            Fill in your contact details to receive updates
                            regarding your order.
                          </p>
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <div className="pxs_main_input">
                          <label htmlFor="" className="fs_14 fw_600">
                            Your Name
                          </label>
                          <input
                            disabled
                            className="fs_14 fw_400"
                            value={userData.name}
                          />
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <div className="pxs_main_input">
                          <label htmlFor="" className="fs_14 fw_600">
                            Your Email
                          </label>
                          <input
                            disabled
                            className="fs_14 fw_400"
                            value={userData.email}
                          />
                        </div>
                      </div>
                      <div className="col-12">
                        {btnDisplay == "default" && (
                          <>
                            {" "}
                            <label>Choose payment method:</label>
                            <div className="pxs_payment_btn">
                              {planData?.paypalid &&planData.isPayPal &&
                                paymentAcc?.find(
                                  (p) => p.type === "paypal" && p.payEnable
                                ) && (
                                  <button
                                    disabled={proccessing !== ""}
                                    onClick={() => {
                                      OnClickPaymentButtons("paypal");
                                    }}
                                    className="pxs_btn btn_white"
                                  >
                                    <img src="/images/paypal.svg" alt="" />
                                    <span className="fs_14 fw_400">PayPal</span>
                                  </button>
                                )}
                              {planData?.stripeid&&planData.isStripe &&
                                paymentAcc?.find(
                                  (p) => p.type === "stripe" && p.payEnable
                                ) && (
                                  <button
                                    disabled={proccessing !== ""}
                                    onClick={() => {
                                      OnClickPaymentButtons("stripe");
                                    }}
                                    className="pxs_btn btn_white"
                                  >
                                    <img src="/images/stripe.svg" alt="" />
                                    <span className="fs_14 fw_400">
                                      {proccessing == "stripe"
                                        ? "Proccessing..."
                                        : "Stripe"}
                                    </span>
                                  </button>
                                )}
                              {planData?.razorpayid&&planData.isRazorpay &&
                                paymentAcc?.find(
                                  (p) => p.type === "razorpay" && p.payEnable
                                ) && (
                                  <button
                                    disabled={proccessing !== ""}
                                    onClick={() => {
                                      OnClickPaymentButtons("razorpay");
                                    }}
                                    className="pxs_btn btn_white"
                                  >
                                    <img src="/images/razorpay.svg" alt="" />
                                    <span className="fs_14 fw_400">
                                      {proccessing == "razorpay"
                                        ? "Proccessing..."
                                        : "Razorpay"}
                                    </span>
                                  </button>
                                )}
                            </div>
                          </>
                        )}
                        <div
                          style={{
                            display: btnDisplay == "paypal" ? "" : "none",
                          }}
                        >
                          <button
                            style={{ marginBottom: 10 }}
                            onClick={() => setButtonDisplay("default")}
                          >
                            {" "}
                            {"< Back"}
                          </button>
                          {planData?.paypalid &&
                            paymentAcc?.find(
                              (p) => p.type === "paypal" && p.payEnable
                            ) && (
                              <>
                                <PayPalScriptProvider
                                  options={{
                                    clientId: payaplClientId,
                                    components: "buttons",
                                    currency: "USD",
                                    vault: true,
                                  }}
                                >
                                  <PayPalButtons
                                    disabled={false}
                                    forceReRender={[style]}
                                    fundingSource={undefined}
                                    vault={true}
                                    onApprove={onPayPalApprove}
                                    onCancel={(data) => {
                                      console.log("Cancel", data);
                                    }}
                                    onError={(data) => {
                                      console.log("Error", data);
                                    }}
                                    createSubscription={(_, actions) => {
                                      return actions.subscription
                                        .create({
                                          plan_id: planData?.paypalid,
                                        })
                                        .then((orderId) => {
                                          return orderId;
                                        });
                                    }}
                                  />
                                </PayPalScriptProvider>
                              </>
                            )}
                        </div>
                        <div
                          style={{
                            display: btnDisplay == "stripe" ? "" : "none",
                          }}
                        >
                          <button
                            style={{ marginBottom: 10 }}
                            onClick={() => setButtonDisplay("default")}
                          >
                            {" "}
                            {"< Back"}
                          </button>
                          {stripePromise &&
                            clientSecret &&
                            btnDisplay == "stripe" && (
                              <Elements
                                stripe={stripePromise}
                                options={options}
                              >
                                <SubscriptionForm
                                  userData={userData}
                                  planData={planData}
                                  setLoader={setLoader}
                                  handleResponse={handleResponse}
                                  subscriptionId={subscriptionId}
                                  clientSecret={clientSecret}
                                />
                              </Elements>
                            )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="col-xl-4 col-lg-5">
                  <div className="pxs_payment_box">
                    <div className="row">
                      <div className="col-12">
                        <div className="pxs_payment_box_title">
                          <h6 className="fs_18 fw_600">Order summary</h6>
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="pxs_checkout_box">
                          <div className="pxs_checkout_title plan">
                            <p className="fs_16 fw_400">{planData.name}</p>
                            <p className="fs_16 fw_400">
                              ${planData.price}/Year
                            </p>
                          </div>
                          <ul className="pxs_checkout_list">
                            {planData?.access?.ai_text_generate && (
                              <li className="fs_16 fw_400">
                                {svg.app.check} AI Text Generation
                              </li>
                            )}
                            {planData?.access?.ai_image_generate && (
                              <li className="fs_16 fw_400">
                                {svg.app.check} AI Image Generation
                              </li>
                            )}
                            {planData?.access?.editor_access && (
                              <li className="fs_16 fw_400">
                                {svg.app.check} Editor Access
                              </li>
                            )}
                            {planData?.access?.template_access && (
                              <li className="fs_16 fw_400">
                                {svg.app.check} Template Access
                              </li>
                            )}
                            {planData?.access?.thirdparty_image_app && (
                              <li className="fs_16 fw_400">
                                {svg.app.check} Stock Image Access
                              </li>
                            )}
                            {planData?.total_design > 0 && (
                              <li className="fs_16 fw_400">
                                {svg.app.check} {planData.total_design} Designs
                              </li>
                            )}
                            {planData?.total_post > 0 && (
                              <li className="fs_16 fw_400">
                                {svg.app.check} {planData.total_post} Posts
                              </li>
                            )}
                            {planData?.total_integration > 0 && (
                              <li className="fs_16 fw_400">
                                {svg.app.check} {planData.total_integration}{" "}
                                Social Accounnts
                              </li>
                            )}
                            {planData?.total_credit > 0 && (
                              <li className="fs_16 fw_400">
                                {svg.app.check} {planData.total_credit} Credits
                              </li>
                            )}
                            {!(
                              planData?.access?.ai_text_generate ||
                              planData?.access?.ai_image_generate ||
                              planData?.access?.editor_access ||
                              planData?.access?.template_access ||
                              planData?.access?.thirdparty_image_app ||
                              planData?.total_design > 0 ||
                              planData?.total_post > 0
                            ) && (
                                <li className="fs_16 fw_400">
                                  No features available
                                </li>
                              )}
                          </ul>
                          <div className="pxs_checkout_title total">
                            <p className="fs_18 fw_600">Total:</p>
                            <p className="fs_16 fw_400">${planData.price}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div style={{ display: "none" }}>
            {planData?.paypalid &&
              paymentAcc?.find((p) => p.type === "paypal" && p.payEnable) && (
                <>
                  <PayPalScriptProvider
                    options={{
                      clientId: payaplClientId,
                      components: "buttons",
                      currency: "USD",
                      vault: true,
                    }}
                  >
                    <PayPalButtons
                      disabled={false}
                      forceReRender={[style]}
                      fundingSource={undefined}
                      vault={true}
                      onApprove={onPayPalApprove}
                      onCancel={(data) => {
                        console.log("Cancel", data);
                      }}
                      onError={(data) => {
                        console.log("Error", data);
                      }}
                      createSubscription={(data, actions) => {
                        return actions.subscription
                          .create({
                            plan_id: planData?.paypalid,
                          })
                          .then((orderId) => {
                            return orderId;
                          });
                      }}
                    />
                  </PayPalScriptProvider>
                </>
              )}
          </div>
          <LandingFooter />
        </>
      )}
      {pageToggle == "thank-you" && (
        <div className="pxs_page_wrapper pxs_thankyou_wrapper">
          <div className="container">
            <div className="row">
              <div className="col-12">
                <div className="pxs_thankyou_box">
                  <section>
                    <div className="row">
                      <div className="col-12">
                        <div className="pxs_thankyou_logo">
                          <img
                            src="/images/logo.png"
                            alt="Pixa Scheduler Logo"
                          />
                        </div>
                      </div>
                      <div className="col-12">
                        <div className="pxs_thankyou_head">
                          <h2 className="thankyouFont fw_400">Thank You!</h2>
                          <h5 className="fs_26 fw_400">
                            For purchasing your plan on Pixa Scheduler!
                          </h5>
                          <p className="fs_14 fw_400">
                            We’re excited to have you continue your journey with
                            us. Enjoy effortless social media management and
                            make the most of your new plan.
                          </p>
                          <p className="fs_14 fw_400 mt-3">
                            You will be redirected to your dashboard in{" "}
                            <span id="counter">{counter}</span> seconds...
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default PaymentContent;
