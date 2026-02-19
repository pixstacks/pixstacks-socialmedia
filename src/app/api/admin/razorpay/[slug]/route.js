import planModel from "@/models/planModel";
import Razorpay from "razorpay";
import paymentCredentialModel from "@/models/paymentCredentialModel";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import invoiceModel from "@/models/invoiceModel";
import emailTemplates from "@/utils/emailTemplates";
import { sendmail } from "@/utils/sendMail";
import userModel from "@/models/userModel";
import serviceModel from "@/models/serviceModel";
import tempModel from "@/models/tempModel";
import dbConnect from "@/lib/db";
import subscribersModel from "@/models/subscribersModel";
import appData from "@/appData";

export async function POST(request, { params }) {
  await dbConnect();

  let slug = await params;
  slug = slug.slug;

  if (slug == "checkRazorpaySubsr") {
    try {
      const data = await checkRazorpaySubsr(request);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "savePaymentDetails") {
    try {
      const data = await savePaymentDetails(request);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}
const checkRazorpaySubsr = async (request) => {
  try {
    const { planId } = await request.json();
    const account = await paymentCredentialModel.findOne({ type: "razorpay" });
    if (!account || !account.client_id || !account.secret_key) {
      return { status: 0, message: "Both key_id and key_secret are required" };
    }
    const plan = await planModel.findOne({ razorpayid: planId });
    if (!plan?.price) {
      return { status: 0, message: "Plan price is missing or invalid" };
    }
    const instance = new Razorpay({
      key_id: account.client_id,
      key_secret: account.secret_key,
    });
    const subsd = {
      plan_id: planId,
      quantity: 1,
      customer_notify: 1,
      total_count: plan.interval_unit == "month" ? 348 : 29,
    };
    const subscriptions = await instance.subscriptions.create(subsd);
    return {
      status: 1,
      message: "",
      data: { id: subscriptions?.id, key_id: account.client_id },
    };
  } catch (err) {
    console.log("Error:", err);
    return Response.json({
      status: 0,
      message: "Internal server error",
      message: err.message,
    });
  }
};
const savePaymentDetails = async (request, verifyUser) => {
  try {
    const requestData = await request.json();
    const { userId, planId, data, subscription } = requestData;

    // Fetch user
    const user = await userModel.findById(userId).lean();
    if (!user) {
      return { status: 0, message: "User not found" };
    }

    const name = user.name || "User";
    const email = (user.email || "").toLowerCase();
    const password = requestData.password || "***";

    // Fetch Razorpay credentials
    const razorpayData = await paymentCredentialModel
      .findOne({ type: "razorpay" })
      .lean();
    if (!razorpayData) {
      return { status: 0, message: "Razorpay credentials not configured" };
    }

    const razorpay = new Razorpay({
      key_id: razorpayData.client_id,
      key_secret: razorpayData.secret_key,
    });

    // Prepare dates
    let now = new Date();
    let renewalDate = new Date(now);

    // Fetch subscription from Razorpay if applicable
    if (razorpay && subscription) {
      try {
        const subscriptionDetails = await razorpay.subscriptions.fetch(
          subscription
        );
        if (subscriptionDetails?.current_end) {
          renewalDate = new Date(subscriptionDetails.current_end * 1000);
          console.log("Next renewal date:", renewalDate);
        }
      } catch (err) {
        console.error("Failed to fetch Razorpay subscription:", err);
      }
    }
    // Get plan details
    const planDetails = await planModel.findById(planId).lean();
    if (!planDetails) {
      return { status: 0, message: "Invalid plan selected" };
    }

    // Check if already processed from temp data
    let status = "Pending";
    let isfirstWebhook = true;
    const temp = await tempModel.findOne({ key: subscription }).lean();
    if (temp) {
      status = temp?.data?.status || status;
      renewalDate = temp?.data?.renewalDate || renewalDate;
      now = temp?.data?.purchaseDate || now;
      isfirstWebhook = false;
    }

    // Create invoice
    const invoiceData = {
      userId: user._id,
      planDetails,
      paymentType: "razorpay",
      name,
      email,
      type: "user-subscription",
      transactionsDetails: data,
      subscription: subscription,
      transactionId: data?.razorpay_payment_id,
    };
    await invoiceModel.create(invoiceData);

    // Save subscriber record
    await subscribersModel.create({
      userId: user._id,
      paymentType: "Razorpay",
      planId: planId,
    });

    // Update user record
    const updatedUser = await userModel
      .findByIdAndUpdate(
        user._id,
        {
          $set: {
            planId: planId,
            planDetails: {
              paymentType: "razorpay",
              purchaseDate: now,
              renewalDate: renewalDate,
            },
            subscription: subscription,
            subscriptionStatus: status,
            isfirstWebhook: isfirstWebhook,
            balance: {
              integration: planDetails?.total_integration || 0,
              credit: planDetails?.total_credit || 0,
              post: planDetails.total_post || 0,
              design: planDetails.total_design || 0,
            },
            verified: true,
          },
        },
        { new: true }
      )
      .lean();

    // Send welcome email if SMTP configured
    const smtp = await serviceModel.findOne({ type: "smtp" }).lean();
    if (smtp) {
      const mailData = {
        name,
        email,
        password,
        planName: planDetails.name,
         appName:appData.appName,
        logo: process.env.APP_URL + "images/logo.png",
        supportMail: process.env.SUPPORT_EMAIL,
      };
      const mailContent = await emailTemplates.planPurchaseMail(mailData);
      const params = {
        email,
        subject: `Thank You for Purchasing the Plan: ${planDetails.name}!`,
        html: mailContent,
      };
      const smtpOptions = {
        host: smtp?.data?.hostname,
        port: smtp?.data?.port,
        username: smtp?.data?.username,
        password: smtp?.data?.password,
      };
      await sendmail(params, smtpOptions).catch((err) => {
        console.error("Error sending mail via SMTP:", err);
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
  } catch (error) {
    console.error("Error in savePaymentDetails:", error);
    return { status: 0, message: "Something went wrong", error };
  }
};
