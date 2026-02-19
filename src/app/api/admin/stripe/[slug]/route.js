import planModel from "@/models/planModel";
import paymentCredentialModel from "@/models/paymentCredentialModel";
import Stripe from "stripe";
import { NextResponse } from "next/server";
import userModel from "@/models/userModel";
import jwt from "jsonwebtoken";
import invoiceModel from "@/models/invoiceModel";
import mongoose from "mongoose";
import emailTemplates from "@/utils/emailTemplates";
import { sendmail } from "@/utils/sendMail";
import serviceModel from "@/models/serviceModel";
import tempModel from "@/models/tempModel";
import dbConnect from "@/lib/db";
import subscribersModel from "@/models/subscribersModel";
import appData from "@/appData";

export async function POST(request, { params }) {
  await dbConnect();
  let slug = await params;
  slug = slug.slug;
  if (slug == "createStripeSubscription") {
    try {
      const data = await createStripeSubscription(request);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  }
  if (slug == "saveStripedata") {
    try {
      const data = await saveStripedata(request);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}

const createStripeSubscription = async (request) => {
  try {
    const account = await paymentCredentialModel.findOne({ type: "stripe" });
    const stripe = new Stripe(account.secret_key);
    const { name, email, stripeId } = await request.json();
    const customer = await stripe.customers.create({ name, email });
    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: stripeId }],
      payment_behavior: "default_incomplete",
      expand: ["latest_invoice.payment_intent"],
      trial_settings: {
        end_behavior: { missing_payment_method: "cancel" },
      },
    });
    const clientSecret =
      subscription.latest_invoice.payment_intent.client_secret;
    return {
      status: 1,
      clientSecret,
      subscriptionId: subscription.id,
      message: "",
    };
  } catch (error) {
    return {
      status: 0,
      message: error?.raw?.message || "Internal Server Error",
    };
  }
};

const saveStripedata = async (request) => {
  try {
    let { subscriptionId, transactionId, planId, userId } =
      await request.json();
    const account = await paymentCredentialModel.findOne({ type: "stripe" });
    const stripe = new Stripe(account.secret_key);
    // Get plan details
    const planDetails = await planModel.findById(planId);
    if (!planDetails) {
      return { status: 0, message: "Invalid plan selected" };
    }
    // Get subscription details from Stripe
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    const customerId = subscription.customer;
    let status = "Pending";
    let isfirstWebhook = true;
    let now = new Date();
    let renewalDate = new Date(now);
    if (planDetails.interval_unit === "month") {
      renewalDate.setMonth(renewalDate.getMonth() + 1);
    } else if (planDetails.interval_unit === "year") {
      renewalDate.setFullYear(renewalDate.getFullYear() + 1);
    }
    // Check if already processed from temp
    let temp = await tempModel.findOne({ key: subscriptionId });
    if (temp) {
      status = temp?.data?.status || status;
      renewalDate = temp?.data?.renewalDate || renewalDate;
      now = temp?.data?.purchaseDate || now;
      transactionId = temp?.data?.transactionId || transactionId;
      isfirstWebhook = false;
    }
    userId = new mongoose.Types.ObjectId(userId);
    // Get user info for name & email
    const user = await userModel.findById(userId);
    if (!user) {
      return { status: 0, message: "User not found" };
    }
    const name = user.name || "User";
    const email = user.email || "";
    // Create invoice
    await invoiceModel.create({
      userId,
      planDetails,
      paymentType: "stripe",
      name,
      email,
      type: "user-subscription",
      transactionsDetails: {
        id: transactionId,
        subscriptionId,
        customerId,
        amount_total: planDetails.price,
        currency: "usd",
      },
      transactionId,
      subscription: subscriptionId,
    });
    // Update subscriber
    await subscribersModel.create({
      userId,
      paymentType: "Stripe",
      planId,
    });

    // Update user record
    const updatedUser = await userModel.findByIdAndUpdate(
      userId,
      {
        $set: {
          planId,
          planDetails: {
            paymentType: "stripe",
            purchaseDate: now,
            renewalDate,
          },
          subscription: subscriptionId,
          subscriptionStatus: status,
          isfirstWebhook,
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
    );
    // Send welcome email
    let smtp = await serviceModel.findOne({ type: "smtp" });
    if (smtp?.data?.enable) {
      let mailData = {
        name,
        email: email.toLowerCase(),
        planName: planDetails.name,
        appName: appData.appName,
        logo: process.env.APP_URL + "images/logo.png",
        supportMail: process.env.SUPPORT_EMAIL,
      };
      let mailContent = await emailTemplates.planPurchaseMail(mailData);
      let params = {
        email,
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
        console.log("Error sending SMTP mail", err);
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
  } catch (e) {
    console.error("Error saving Stripe data:", e);
    return { status: 0, message: "Internal server error", e };
  }
};
