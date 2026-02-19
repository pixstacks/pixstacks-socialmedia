import planModel from "@/models/planModel";
import serviceModel from "@/models/serviceModel";
import paymentCredentialModel from "@/models/paymentCredentialModel";
import invoiceModel from "@/models/invoiceModel";
import axios from "axios";
import { NextResponse } from "next/server";
import userModel from "@/models/userModel";
import jwt from "jsonwebtoken";
import emailTemplates from "@/utils/emailTemplates";
import { sendmail } from "@/utils/sendMail";
import tempModel from "@/models/tempModel";
import dbConnect from "@/lib/db";
import subscribersModel from "@/models/subscribersModel";
import appData from "@/appData";

export async function POST(request, { params }) {
  await dbConnect();
  let slug = await params;
  slug = slug.slug;
  if (slug == "checkPaypalSubscription") {
    try {
      const data = await checkPaypalSubscription(request);
      return NextResponse.json(data);
      // return NextResponse.redirect(new URL('/login', request.url))
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ error: "false" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}

const createToken = async (PAYPAL_CLIENT_ID, PAYPAL_SECRET_KEY) => {
  try {
    const PAYPAL_URL =
      process.env.PAYPAL_URL || "https://api-m.paypal.com";
    const response = await axios.post(
      `${PAYPAL_URL}/v1/oauth2/token`,
      "grant_type=client_credentials",
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${Buffer.from(
            PAYPAL_CLIENT_ID + ":" + PAYPAL_SECRET_KEY
          ).toString("base64")}`,
        },
        // timeout: 10000, // Timeout set to 10 seconds
      }
    );

    return response.data.access_token;
  } catch (error) {
    console.error("Error creating PayPal token:", error.message);
    if (error.response) {
      console.error("Response Data:", error.response.data);
    }
    throw error;
  }
};

const getSubscriptionDetails = async (subscriptionID, accessToken) => {
  try {
    const response = await axios.get(
      `${process.env.PAYPAL_URL}/v1/billing/subscriptions/${subscriptionID}`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );
    const nextPaymentDate = response.data?.billing_info?.next_billing_time;
    console.log("Next payment date:", nextPaymentDate);
    return nextPaymentDate;
  } catch (error) {
    console.error(
      "Error fetching subscription details:",
      error.response?.data || error.message
    );
    return null;
  }
};

const checkPaypalSubscription = async (request, verifyUser) => {
  try {
    const requestData = await request.json();
    const { name, email, password, planId, data, userId } = requestData;
    let user = await userModel.findOne({ _id: userId });
    let now = new Date();
    let renewalDate = new Date(now);
    let paypal = await paymentCredentialModel.findOne({ type: "paypal" });
    if (paypal) {
      const token = await createToken(paypal.client_id, paypal.secret_key);
      const subscriptionDetails = await getSubscriptionDetails(
        data.subscriptionID,
        token
      );
      console.log("subscriptionDetails", subscriptionDetails);
      if (subscriptionDetails?.billing_info?.next_billing_time) {
        renewalDate = new Date(
          subscriptionDetails.billing_info.next_billing_time
        );
        console.log("Next renewal date:", renewalDate);
      }
    }
    const planDetails = await planModel.findById(planId);
    if (!planDetails) {
      return { status: 0, message: "Invalid plan selected" };
    }
    if (planDetails.interval_unit === "month") {
      renewalDate.setMonth(renewalDate.getMonth() + 1);
    } else if (planDetails.interval_unit === "year") {
      renewalDate.setFullYear(renewalDate.getFullYear() + 1);
    }
    let status = "Pending";
    let isfirstWebhook = true;
    let temp = await tempModel.findOne({ key: data.subscriptionID });
    if (temp) {
      status = temp?.data?.status;
      renewalDate = temp?.data?.renewalDate;
      now = temp?.data?.purchaseDate;
      isfirstWebhook = false;
    }
    if (user) {
      const invoiceData = {
        userId: user._id,
        planDetails,
        paymentType: "paypal",
        name,
        email,
        type: "user-subscription",
        transactionsDetails: data,
        subscription: data.subscriptionID,
      };
      await invoiceModel.create(invoiceData);
      await subscribersModel.create({
        userId: user._id,
        paymentType: "PayPal",
        planId: planId,
      });
      const updatedUser = await userModel.findByIdAndUpdate(
        user._id,
        {
          $set: {
            planId: planId,
            planDetails: {
              paymentType: "paypal",
              purchaseDate: now,
              renewalDate: renewalDate,
            },
            subscription: data.subscriptionID,
            subscriptionStatus: status,
            isfirstWebhook: isfirstWebhook,
            balance: {
              integration: planDetails?.total_integration || 0,
              post: planDetails.total_post,
              design: planDetails.total_design,
              credit: planDetails.total_credit
            },
            verified: true,
          },
        },
        { new: true }
      );
      let smtp = await serviceModel.findOne({
        type: "smtp",
      });
      if (smtp && smtp?.data?.enable) {
        let mailData = {
          name,
          email,
          password,
          planName: planDetails.name,
          appName: appData.appName,
          logo: process.env.APP_URL + "images/logo.png",
          supportMail: process.env.SUPPORT_EMAIL,
        };
        let mailContent = await emailTemplates.planPurchaseMail(mailData);
        let params = {
          email: email,
          subject: `Thank You for Purchasing the Plan: ${planDetails.name}!`,
          html: mailContent,
        };
        let s = {
          host: smtp?.data?.hostname,
          port: smtp?.data?.port,
          username: smtp?.data?.username,
          password: smtp?.data?.password,
        };
        await sendmail(params, s).catch((err) => {
          console.log("error sending mail using smtp", err);
        });
      }
      const payload = {
        id: updatedUser._id,
        email: updatedUser.email,
        role: updatedUser.role,
        name: updatedUser.name,
        profile_image: updatedUser.profile_image,
        status: updatedUser.status,
        loginfirst: updatedUser.loginfirst,
      };
      payload.token = jwt.sign(payload, process.env.SECRET_KEY, {
        expiresIn: "1d",
      });
      return {
        status: 1,
        message: "Plan updated for verified user",
        data: payload,
      };
    }
  } catch (error) {
    console.error("Error:", error);
    return { status: 0, message: "Something went wrong", error };
  }
};
