import { NextResponse } from "next/server";
import validateAuth from "@/utils/validateAuth";
import userModel from "@/models/userModel";
import planModel from "@/models/planModel";
import axios from "axios";
import mongoose from "mongoose";
import paymentCredentialModel from "@/models/paymentCredentialModel";
import Razorpay from "razorpay";
import md5 from "md5";
import invoiceModel from "@/models/invoiceModel";
import Stripe from "stripe";
import serviceModel from "@/models/serviceModel";
import nodemailer from "nodemailer";
import awsFunctions, { removeFileFromS3 } from "@/lib/AWS-Actions";
import landingpageModel from "@/models/landingpageModel";
import ProductModel from "@/models/ProductModel";
import assestModel from "@/models/assetModel";
import PredefinedModel from "@/models/PredefinedModel";
import emailTemplates from '@/utils/emailTemplates';
import { sendmail } from "@/utils/sendMail";
import dbConnect from "@/lib/db";
import LanguageModel from "@/models/languageModel";
import subscribersModel from "@/models/subscribersModel";
import planProductModel from "@/models/planProduct";
import appData from "@/appData"
import { freeUserSettings } from "@/app/assets/data/constants";
export const dynamic = 'force-dynamic';
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};
export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}
export async function POST(request, { params }) {
  await dbConnect();
  let slug = await params;
  slug = slug.slug;

  if (slug == "createPlan") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await createPlan(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "saveAssets") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await saveAsset(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "deleteFromS3") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await deleteFromS3(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "createPlanUser") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await createPlanUser(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "paymentUpdation") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await CheckPaymentUpdation(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "CheckPaymentActivation") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await CheckPaymentActivation(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "updatePlan") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await updatePlan(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "addUpdateUser") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await addUpdateUser(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "updateUserStatus") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await updateUserStatus(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "updatePlanStatus") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await updatePlanStatus(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "updateLanguageStatus") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await updateLanguageStatus(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "updateDefaultLanguage") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await updateDefaultLanguage(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "updatePredefinedStatus") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await updatePredefinedStatus(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "saveSmtp") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await saveSmtp(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "saveService") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await saveService(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "addPaymentDetails") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }

      const data = await addPaymentDetails(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "addUpdateCoupon") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await addUpdateCoupon(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "getCouponList") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getCouponList(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "addLanguage") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await addLanguage(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "addKeyToLanguage") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await addKeyToLanguage(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "createLandingPage") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await createLandingPage(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ error: "false" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}

export async function GET(request, { params }) {
  await dbConnect();

  let slug = await params;
  slug = slug.slug;

  if (slug == "checkActivepayment") {
    try {
      const data = await checkActivepayment(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "getPlanList") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getPlanList(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "cancelUserSubscription") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await cancelUserSubscription(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "getActivePlans") {
    try {
      const data = await getActivePlans(request);
      return NextResponse.json(data, {
        status: 200,
        headers: {
          "Access-Control-Allow-Origin": "*", // Replace with specific domain if needed
          "Content-Type": "application/json",
        },
      });
    } catch (error) {
      return NextResponse.json({ error: "false" }, {
        status: 500,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Content-Type": "application/json",
        },
      });
    }
  } else if (slug == "getPaymentAccounts") {
    try {
      // const authResponse = validateAuth(request);

      // if (!authResponse.valid) {
      //     return NextResponse.json(authResponse);
      // }
      const data = await getPaymentAccounts(request);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "dashboard") {
    try {
      const data = await dashboard(request);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "getLanguage") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getLanguage(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "getLanguageById") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getLanguageById(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "gettransactionList") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await gettransactionList(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "getUserInvoiceList") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getUserInvoiceList(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "getServices") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getServices(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "getUsersList") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getUsersList(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "getSubscribers") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getSubscribers(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}

export async function DELETE(request, { params }) {
  await dbConnect();

  let slug = await params;
  slug = slug.slug;

  if (slug == "deleteUser") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await deleteUser(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "deactivatePlan") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await deactivatePlan(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "cancelSubscription") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await cancelSubscription(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  }
  if (slug == "deleteCoupon") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await deleteCoupon(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  }
  if (slug == "deletelanguage") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await deletelanguage(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}



const checkActivepayment = async () => {
  try {
    const d1 = await paymentCredentialModel.findOne({ payEnable: true });
    if (d1) {
      return { status: 1, message: "", data: d1 };
    } else {
      return { status: 0, message: "Please active your plan ", data: d1 };
    }
  } catch (err) {
    console.log(err);
  }
};

const updateUserStatus = async (request, verifyUser) => {
  try {
    if (verifyUser.role == "Admin") {
      let postdata = await request.json();

      let userdata = await userModel.findOne({ _id: postdata.userid });
      if (!userdata) {
        return { status: 0, message: "User not found." };
      }

      let userstatus = userdata.status == 1 ? 0 : 1;
      let update = await userModel.findOneAndUpdate(
        { _id: postdata.userid },
        { $set: { status: userstatus } },
        { new: true }
      );
      return { status: 1, message: "User status updated." };
    } else {
      return { status: 0, message: "You are not authorized for this command." };
    }
  } catch (err) {
    return { status: 0, message: "Something went wrong", error: err.message };
  }
};

const updatePlanStatus = async (request, verifyUser) => {
  try {
    // ✅ CHECK #1: Role
    if (verifyUser.role !== "Admin") {
      return { status: 0, message: "You are not authorized for this command." };
    }
    const { data, type } = await request.json();
    if (!data?.planid) {
      return { status: 0, message: "Plan ID is required." };
    }
    const plandata = await planModel.findById(data.planid);
    if (!plandata) {
      return { status: 0, message: "Plan not found." };
    }
    if (type === "status") {
      const newStatus = plandata.status === true ? false : true;
      await planModel.findByIdAndUpdate(plandata._id, { status: newStatus });
      return { status: 1, message: "Plan status updated." };
    } else if (type === "highlight") {
      if (data.active) {
        const highlightCount = await planModel.countDocuments({ highlight: 1 });
        if (highlightCount >= 1) {
          return { status: 0, message: "You cannot highlight more than 1 plan." };
        }
      }
      const newHighlight = plandata.highlight === true ? false : true;
      await planModel.findByIdAndUpdate(plandata._id, { highlight: newHighlight });
      return { status: 1, message: "Plan highlight updated." };
    } else {
      return { status: 0, message: "Invalid type provided." };
    }

  } catch (err) {
    console.error("Error updating plan status:", err);
    return { status: 0, message: "Something went wrong.", error: err.message };
  }
};


const updateLanguageStatus = async (request, verifyUser) => {
  try {
    if (verifyUser.role == "Admin") {
      let postdata = await request.json();

      let userdata = await LanguageModel.findOne({ _id: postdata._id });
      if (!userdata) {
        return { status: 0, message: "Language not found." };
      }
      let languagestatus = postdata.status;
      let update = await LanguageModel.findOneAndUpdate(
        { _id: postdata._id },
        { $set: { status: languagestatus } },
        { new: true }
      );
      return { status: 1, message: "Status updated." };
      return { status: 1, message: "Status updated." };
    } else {
      return { status: 0, message: "You are not authorized for this command." };
    }
  } catch (err) {
    return { status: 0, message: "Something went wrong", error: err.message };
  }
};

const updateDefaultLanguage = async (request, verifyUser) => {
  try {
    if (verifyUser.role == "Admin") {
      let postdata = await request.json();

      if (!postdata._id) {
        return { status: 0, message: "Language ID is required." };
      }

      let languageExists = await LanguageModel.findById(postdata._id);
      if (!languageExists) {
        return { status: 0, message: "Language not found." };
      }
      await LanguageModel.updateMany({}, { $set: { isDefault: false } });

      let update = await LanguageModel.findOneAndUpdate(
        { _id: postdata._id },
        { $set: { isDefault: true } },
        { new: true }
      );
      return { status: 1, message: "Default Language updated.", data: update };
    } else {
      return { status: 0, message: "You are not authorized for this command." };
    }
  } catch (err) {
    return { status: 0, message: "Something went wrong", error: err.message };
  }
};

const createPlan = async (request) => {
  try {
    const {
      name,
      description,
      price,
      priceInRupees,
      interval_unit,
      interval,
      access,
      post_type,
      type,
      total_post,
      total_design,
      total_integration,
      total_credit,
      isStripe,
      isRazorpay,
      isPayPal,
    } = await request.json();
    if (
      !name?.trim() ||
      !description?.trim() ||
      !interval_unit?.trim() ||
      !interval ||
      !type?.trim() ||
      !total_post
    ) {
      return {
        status: 0,
        message:
          "Missing required fields: name, description, interval_unit, interval, type, total_post",
      };
    }
    const existingPlan = await planModel.findOne({ name });
    if (existingPlan) return { status: 0, message: "Plan already exists" };

    const data = {
      name,
      description,
      price: type === "Free" ? 0 : price,
      access,
      interval_unit,
      interval,
      post_type,
      total_post,
      total_design,
      total_integration,
      total_credit,
      type,
      isStripe,
      isRazorpay,
      isPayPal,
    };
    if (type !== "Free") {
      const gateways = await paymentCredentialModel.find({});
      if (!gateways.length) return { status: 0, message: "Please activate your Payment Gateway" };

      if (isStripe && !gateways.some(g => g.type === "stripe" && g.payEnable))
        return { status: 0, message: "Stripe is selected but not enabled" };
      if (isRazorpay && !gateways.some(g => g.type === "razorpay" && g.payEnable))
        return { status: 0, message: "Razorpay is selected but not enabled" };
      if (isPayPal && !gateways.some(g => g.type === "paypal" && g.payEnable))
        return { status: 0, message: "PayPal is selected but not enabled" };

      let planProduct = await planProductModel.findOne();
      if (!planProduct) {
        planProduct = await planProductModel.create({ name, description });
      }
      for (let gateway of gateways) {
        try {
          if (gateway.type === "stripe" && isStripe) {
            const stripe = new Stripe(gateway.secret_key);
            if (!planProduct.stripe.productId) {
              const productId = await createStripeProducts(stripe, { name, description });
              planProduct.stripe.productId = productId;
              planProduct.stripe.isActive = true;
              await planProduct.save();
            }
            const planData = await createStripePlanbyProduct(stripe, {
              ...data,
              stripeproduct_id: planProduct.stripe.productId,
            });
            data.stripeid = planData.id;
            data.stripeproduct_id = planProduct.stripe.productId;
            const webhookUrl = `${process.env.APP_URL}api/webhook/stripe`;
            const webhooks = await getwebhook(stripe);
            if (!webhooks.data.some((w) => w.url === webhookUrl)) {
              await stripe.webhookEndpoints.create({
                enabled_events: ["*"],
                url: webhookUrl,
              });
            }
          } else if (gateway.type === "razorpay" && isRazorpay) {
            const instance = new Razorpay({
              key_id: gateway.client_id,
              key_secret: gateway.secret_key,
            });
            const randomSuffix = Math.random().toString(36).substring(2, 8);
            const amountInPaise = priceInRupees
              ? Math.round(parseFloat(priceInRupees) * 100)
              : Math.round(parseFloat(price) * 100);
            const planData = await instance.plans.create({
              period: interval_unit === "month" ? "monthly" : "yearly",
              interval,
              item: {
                name: `${appData.appName}_subscription_${randomSuffix}`,
                description: `${appData.appName} Subscription Plan`,
                amount: amountInPaise,
                currency: "INR",
              },
            });
            data.razorpayid = planData.id;
            data.priceInRupees = amountInPaise / 100;
            await createRazorpayWebhook(
              `${process.env.APP_URL}api/webhook/razorpay`,
              gateway.client_id,
              gateway.secret_key
            );
            if (!planProduct.razorpay.productId) {
              planProduct.razorpay.productId = planData.id;
              planProduct.razorpay.isActive = true;
              await planProduct.save();
            }
          }
          else if (gateway.type === "paypal" && isPayPal) {
            const token = await createToken(gateway.client_id, gateway.secret_key);
            if (!planProduct.paypal.productId) {
              const productId = await createPaypalProduct(token, { name, description });
              planProduct.paypal.productId = productId;
              planProduct.paypal.isActive = true;
              await planProduct.save();
            }
            const planData = await createPaypalBillingPlan(planProduct.paypal.productId, token, data);
            await createWebhook(token);
            data.paypalid = planData.id;
            data.paypalproduct_id = planProduct.paypal.productId;
          }
        } catch (err) {
          console.error(`Error setting up ${gateway.type} plan:`, err);
          return { status: 0, message: `Error setting up ${gateway.type}: ${err.message}` };
        }
      }
    }
    const createdPlan = await planModel.create(data);
    return { status: 1, message: "Plan created successfully", data: createdPlan };
  } catch (err) {
    console.error("createPlan global error:", err);
    return { status: 0, message: "Something went wrong", error: err.message };
  }
};

const updatePlan = async (request) => {
  try {
    const data = await request.json();
    const planId = data._id;

    if (!planId) return { status: 0, message: "Plan ID is missing in request." };

    const plan = await planModel.findById(planId);
    if (!plan) return { status: 0, message: "Plan not found." };

    // Update basic fields
    const updatedData = {
      name: data.name ?? plan.name,
      description: data.description ?? plan.description,
      post_type: data.post_type ?? plan.post_type,
      total_post: data.total_post ?? plan.total_post,
      total_design: data.total_design ?? plan.total_design,
      total_integration: data.total_integration ?? plan.total_integration,
      total_credit: data.total_credit ?? plan.total_credit,
      access: data.access ?? plan.access,
      isStripe: typeof data.isStripe === "boolean" ? data.isStripe : plan.isStripe,
      isRazorpay: typeof data.isRazorpay === "boolean" ? data.isRazorpay : plan.isRazorpay,
      isPayPal: typeof data.isPayPal === "boolean" ? data.isPayPal : plan.isPayPal,
      price: plan.price,
      priceInRupees: data.priceInRupees ?? plan.priceInRupees,
      interval_unit: plan.interval_unit,
      interval: plan.interval,
    };
    const updatedPlan = await planModel.findByIdAndUpdate(
      planId,
      { $set: updatedData },
      { new: true }
    );

    // Fetch active payment gateways
    const gateways = await paymentCredentialModel.find({ payEnable: true });

    if (updatedData.isStripe && !gateways.some(g => g.type === "stripe" && g.payEnable))
      return { status: 0, message: "Stripe is selected but not enabled" };
    if (updatedData.isRazorpay && !gateways.some(g => g.type === "razorpay" && g.payEnable))
      return { status: 0, message: "Razorpay is selected but not enabled" };
    if (updatedData.isPayPal && !gateways.some(g => g.type === "paypal" && g.payEnable))
      return { status: 0, message: "PayPal is selected but not enabled" };

    const planProduct = await planProductModel.findOne() || await planProductModel.create({
      name: updatedData.name,
      description: updatedData.description
    });

    // ===== Stripe =====
    if (updatedData.isStripe) {
      const stripeGateway = gateways.find(g => g.type === "stripe");
      if (stripeGateway && !plan.stripeid) {
        const stripe = new Stripe(stripeGateway.secret_key);
        if (!planProduct.stripe.productId) {
          const productId = await createStripeProducts(stripe, { name: updatedData.name, description: updatedData.description });
          planProduct.stripe.productId = productId;
          planProduct.stripe.isActive = true;
          await planProduct.save();
        }
        const planData = await createStripePlanbyProduct(stripe, {
          ...updatedData,
          stripeproduct_id: planProduct.stripe.productId
        });
        updatedPlan.stripeid = planData.id;
        updatedPlan.stripeproduct_id = planProduct.stripe.productId;
        await updatedPlan.save();
      }
    }

    // ===== Razorpay =====
    if (updatedData.isRazorpay) {
      const razorpayGateway = gateways.find(g => g.type === "razorpay");
      if (razorpayGateway && !plan.razorpayid) {
        const instance = new Razorpay({ key_id: razorpayGateway.client_id, key_secret: razorpayGateway.secret_key });
        const amountInPaise = Math.round(parseFloat(updatedData.priceInRupees) * 100)
        console.log(updatedData, amountInPaise)
        const planData = await instance.plans.create({
          period: updatedData.interval_unit === "month" ? "monthly" : "yearly",
          interval: updatedData.interval,
          item: {
            name: `${appData.appName}_subscription_${Math.random().toString(36).substring(2, 8)}`,
            description: `${appData.appName} Subscription Plan`,
            amount: amountInPaise,
            currency: "INR",
          },
        });
        updatedPlan.razorpayid = planData.id;
        updatedPlan.priceInRupees = amountInPaise / 100;
        await updatedPlan.save();
      }
    }
    // ===== PayPal =====
    if (updatedData.isPayPal) {
      const paypalGateway = gateways.find(g => g.type === "paypal");
      if (paypalGateway && !plan.paypalid) {
        const token = await createToken(paypalGateway.client_id, paypalGateway.secret_key);
        if (!planProduct.paypal.productId) {
          const productId = await createPaypalProduct(token, { name: updatedData.name, description: updatedData.description });
          planProduct.paypal.productId = productId;
          planProduct.paypal.isActive = true;
          await planProduct.save();
        }
        const planData = await createPaypalBillingPlan(planProduct.paypal.productId, token, updatedData);
        updatedPlan.paypalid = planData.id;
        updatedPlan.paypalproduct_id = planProduct.paypal.productId;
        await createWebhook(token);
        await updatedPlan.save();
      }
    }
    return {
      status: 1,
      message: "Plan updated successfully (existing payment IDs preserved, new IDs created if enabled).",
      data: updatedPlan,
    };
  } catch (error) {
    console.error("Error updating plan:", error);
    return { status: 0, message: "Something went wrong.", error: error.message };
  }
};





const cancelUserSubscription = async (request, verifyUser) => {
  try {
    const userId = verifyUser.id;
    const userData = await userModel.findById(userId);
    if (!userData) return { status: 0, message: "User not found." };
    if (userData.subscriptionStatus == "Cancelled")
      return { status: 0, message: "Subscription is already cancelled" };

    const paymentType = userData?.planDetails?.paymentType || null;
    const subscriptionId = userData?.subscription;

    if (!paymentType) return { status: 0, message: "Payment type not found." };

    if (paymentType === "paypal") {
      const paypal = await paymentCredentialModel.findOne({ type: "paypal" });
      const PAYPAL_URL =
        process.env.PAYPAL_URL || "https://api-m.paypal.com";
      if (!paypal) return { status: 0, message: "PayPal credentials missing" };

      const paypalToken = await createToken(
        paypal.client_id,
        paypal.secret_key
      );
      const url = `${PAYPAL_URL}/v1/billing/subscriptions/${subscriptionId}/cancel`;

      const response = await axios.post(
        url,
        {
          reason: "User requested cancellation",
        },
        {
          headers: {
            Authorization: `Bearer ${paypalToken}`,
            "Content-Type": "application/json",
          },
        }
      );
      console.log(
        `✅ PayPal subscription ${subscriptionId} cancelled:`,
        response.data
      );
    }
    if (paymentType === "stripe") {
      const stripeCreds = await paymentCredentialModel.findOne({
        type: "stripe",
      });
      if (!stripeCreds)
        return { status: 0, message: "Stripe credentials missing" };
      const stripeClient = new Stripe(stripeCreds.secret_key);
      const result = await stripeClient.subscriptions.cancel(subscriptionId);
      console.log(
        `✅ Stripe subscription ${subscriptionId} cancelled:`,
        result.id
      );
    }
    if (paymentType === "razorpay") {
      const razorpayCreds = await paymentCredentialModel.findOne({
        type: "razorpay",
      });
      if (!razorpayCreds)
        return { status: 0, message: "Razorpay credentials not found" };
      const razorpayClient = new Razorpay({
        key_id: razorpayCreds.client_id,
        key_secret: razorpayCreds.secret_key,
      });
      const result = await razorpayClient.subscriptions.cancel(subscriptionId, {
        cancel_at_cycle_end: 0,
        customer_notify: 1,
      });
    }
    userData.subscriptionStatus = "Cancelled";
    await userData.save();

    return { status: 1, message: "Subscription cancelled successfully" };
  } catch (e) {
    console.error("❌ Error in cancelUserSubscription:", e);
    return { status: 0, message: "Something went wrong", error: e.message };
  }
};

const createStripeProducts = async (stripeconnect) => {
  try {
    const randomSuffix = Math.random().toString(36).substring(2, 8);

    // Unique name for Stripe product
    const productName = `${appData.appName}_product_${randomSuffix}`;

    // Common description – DO NOT use data.description
    const productDescription = `${appData.appName} Subscription`;

    // Create Stripe Product
    const product = await stripeconnect.products.create({
      name: productName,
      description: productDescription,
    });

    // Save product in DB
    await ProductModel.create({
      id: product.id,
      name: productName,
      description: productDescription,
      type: "stripe",
    });

    return product.id;
  } catch (e) {
    console.log("❌ Error creating Stripe product:", e);
    throw e;
  }
};

const createStripePlanbyProduct = async (stripeconnect, data) => {
  console.log("data", data);
  try {
    const plan = await stripeconnect.plans.create({
      amount: parseInt(data.price * 100),
      currency: "usd",
      interval: data.interval_unit === "month" ? "month" : "year",
      product: data.stripeproduct_id,
      trial_period_days: data.interval_unit === "month" ? 30 : 365,
    });
    return plan;
  } catch (e) {
    console.log(e);
    throw e;
  }
};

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

const createPaypalBillingPlan = async (paypalproductId, token, data) => {
  try {
    let feq = [];
    if (data.interval_unit) {
      feq.push({
        frequency: {
          interval_unit: data.interval_unit == "month" ? "month" : "year",
          interval_count: data.interval,
        },
        tenure_type: "REGULAR",
        sequence: feq.length + 1,
        total_cycles: 12,
        pricing_scheme: {
          fixed_price: {
            value: data.price,
            currency_code: "USD",
          },
        },
      });
    }
    const response = await axios.post(
      `${process.env.PAYPAL_URL}/v1/billing/plans`,
      {
        product_id: paypalproductId,
        name: data.name,
        description: data.description,
        status: "ACTIVE",
        billing_cycles: feq,
        payment_preferences: {
          auto_bill_outstanding: true,
          setup_fee: {
            currency_code: "USD",
            value: "0",
          },
          setup_fee_failure_action: "CONTINUE",
          payment_failure_threshold: 3,
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );
    const planData = response.data;
    return planData;
  } catch (error) {
    throw error;
  }
};

const createPaypalProduct = async (token, data) => {
  try {
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const productName = `${appData.appName}_product_${randomSuffix}`;
    const productDescription = `${appData.appName} Subscription`;
    const response = await axios.post(
      `${process.env.PAYPAL_URL}/v1/catalogs/products`,
      {
        name: productName,
        description: productDescription,
        type: "SERVICE", // Required
        category: "SOFTWARE", // Required
      },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      }
    );

    await ProductModel.create({
      id: response.data.id,
      name: productName, // store the unique name
      description: productDescription,
      type: "paypal",
    });

    return response.data.id;
  } catch (error) {
    console.error(
      "❌ Error creating PayPal product:",
      error.response?.data || error.message
    );
    throw error;
  }
};

const createWebhook = async (accessToken) => {
  try {
    const response = await axios.post(
      `${process.env.PAYPAL_URL}/v1/notifications/webhooks`,
      {
        url: `${process.env.APP_URL}api/webhook/paypal`,
        event_types: [
          { name: "BILLING.PLAN.DEACTIVATED" },
          { name: "BILLING.SUBSCRIPTION.EXPIRED" },
          { name: "BILLING.SUBSCRIPTION.CANCELLED" },
          { name: "BILLING.SUBSCRIPTION.SUSPENDED" },
          { name: "PAYMENT.SALE.COMPLETED" },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("✅ Webhook created:", response.data);
    return true; // Webhook created successfully
  } catch (error) {
    // If the webhook URL already exists, return true anyway
    if (error.response?.data?.name === "WEBHOOK_URL_ALREADY_EXISTS") {
      console.log("⚠️ Webhook URL already exists, returning true.");
      return true;
    }

    console.error(
      "❌ Failed to create webhook:",
      JSON.stringify(error.response?.data || error.message, null, 2)
    );
    throw error;
  }
};

const createPlanUser = async (request, verifyUser) => {
  try {
    const requestData = await request.json();
    const { id } = requestData;

    const d2 = await planModel.findById(id);

    if (d2 && d2.type == "free") {
      const data = requestData;
      data.userId = verifyUser.id;
      // const { email, password, name, lastname } = req.body.verifyUser;

      let where = { email: data.email };

      const user1 = await userModel.find(where);
      if (!user1) {
        let pass = await md5(data.password);
        let insData = {
          name: data.name,
          email: data.email.toLowerCase(),
          password: pass,
          status: 1,
          source: "free",
          // planId: data.id,
          planId: id,
          lastname: data.lastname,
          paymenttype: "free",
        };

        await userModel.create(insData);
        return { status: 1, message: "Plan Purchase Successfully" };
      } else {
        return { status: 0, message: "User already exists" };
      }
    } else {
      return { status: 0, message: "Plan not found or not free type" };
    }
  } catch (error) {
    console.log(error);
    return { status: 0, message: "Something went wrong", error: error.message };
  }
};

const getToken = async (client_id, secret_key) => {
  try {
    const credentials = await Buffer.from(
      `${client_id}:${secret_key}`
    ).toString("base64");
    const response = await axios.post(
      `${process.env.PAYPAL_URL}/v1/oauth2/token`,
      "grant_type=client_credentials",
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${credentials}`,
        },
      }
    );
    return response.data.access_token;
  } catch (e) {
    console.log(e);
  }
};

const addPaymentDetails = async (request, verifyUser) => {
  try {
    let requestData = await request.json();

    let { client_id, secret_key, type } = requestData;
    if (!client_id) {
      return { status: 0, message: "Client Id is required" };
    }
    if (!secret_key) {
      return { status: 0, message: "Secret Key is required" };
    }
    if (!type) {
      return { status: 0, message: "Type Id is required" };
    }

    let userid = verifyUser.id;

    if (type == "paypal") {
      return await checkPaypal(requestData, userid);
    } else if (type == "stripe") {
      return await checkStripe(requestData, userid);
    } else if (type == "razorpay") {
      return await checkRazorpay(requestData, userid);
    }
  } catch (error) {
    console.error("Error checking credentials:", error);
    return { status: 0, message: "Client credentials are wrong." };
  }
};

const checkPaypal = async (requestData, userid) => {
  try {
    const { client_id, secret_key, type, email, enable, liveMode } =
      requestData;
    const token = await getToken(client_id, secret_key);
    let url = `${process.env.PAYPAL_URL}/v1/identity/openidconnect/userinfo?schema=openid`;

    const userInfoResponse = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    if (userInfoResponse.data) {
      const d1 = await paymentCredentialModel.findOne({ type: "paypal" });

      let data;
      if (d1 && Object.keys(d1).length > 0) {
        data = await paymentCredentialModel.findOneAndUpdate(
          { _id: d1._id },
          {
            $set: {
              userId: userid,
              client_id,
              secret_key,
              type,
              email,
              payEnable: enable,
              mode: liveMode,
              status: "Active",
            },
          }
        );
      } else {
        data = await paymentCredentialModel.create({
          userId: userid,
          client_id,
          secret_key,
          type,
          email,
          payEnable: enable,
          mode: liveMode,
          status: "Active",
        });
      }

      if (data) {
        return {
          data: userInfoResponse.data,
          status: 1,
          message: "Details Added Successfully.",
          data,
        };
      }
    }
  } catch (error) {
    console.log("error", error);
    return { status: 0, message: "Client details are invalid." };
  }
};

const checkStripe = async (requestData, userid) => {
  try {
    const { client_id, secret_key, type, email, enable, liveMode } =
      requestData;
    let data;
    const response = await axios.get("https://api.stripe.com/v1/balance", {
      headers: {
        Authorization: `Bearer ${secret_key}`,
      },
    });
    console.log(response.data)
    if (response.data) {
      const d1 = await paymentCredentialModel.findOne({ type });
      if (d1) {
        data = await paymentCredentialModel.findOneAndUpdate(
          { _id: d1._id },
          {
            $set: {
              userId: userid,
              client_id,
              secret_key,
              type,
              email,
              payEnable: enable,
              mode: liveMode,
              status: "Active",
            },
          },
          { new: true }
        );
      } else {
        data = await paymentCredentialModel.create({
          userId: userid,
          client_id,
          secret_key,
          type,
          email,
          payEnable: enable,
          mode: liveMode,
          status: "Active",
        });
      }

      return {
        data: response.data,
        status: 1,
        message: "Details Added Successfully.",
      };
    }
  } catch (error) {
    console.error("Error:", error);
    return {
      status: 0,
      message: "Client details are invalid.",
      error: error?.message,
    };
  }
};

const checkRazorpay = async (requestData, userid) => {
  try {
    const { client_id, secret_key, type, email, enable, liveMode } =
      requestData;
    if (!client_id || !secret_key || !email) {
      return {
        status: false,
        message: "Client ID, Secret Key, and Email are required",
      };
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return { status: 0, message: "Invalid email format" };
    }
    var instance = new Razorpay({ key_id: client_id, key_secret: secret_key });
    let data;

    try {
      const accountDetails = await instance.payments.all();
      if (accountDetails) {
        const d1 = await paymentCredentialModel
          .findOne({ type: type })
          .limit(1);
        if (d1 && Object.keys(d1).length > 0) {
          data = await paymentCredentialModel.findOneAndUpdate(
            { _id: d1._id },
            {
              $set: {
                userId: userid,
                client_id: client_id,
                secret_key: secret_key,
                type: type,
                email: email,
                payEnable: enable,
                mode: liveMode,
                status: "Active",
              },
            }
          );
        }
      }
      let where = {};
      if (data) {
      } else {
        data = await paymentCredentialModel.create({
          userId: userid,
          client_id: client_id,
          secret_key: secret_key,
          type: type,
          email: email,
          payEnable: enable,
          mode: liveMode,
          status: "Active",
        });
      }
      if (data) {
        return {
          status: 1,
          message: "Razorpay activated successfully",
          data: accountDetails,
        };
      } else {
        return { status: 0, message: "Invalid client credentials" };
      }
    } catch (e) {
      console.log(e);
      return { status: 0, message: "Invalid client credentials" };
    }
  } catch (err) {
    console.log(err);
    return { status: 0, message: "Internal server error.", error: err.message };
  }
};

const CheckPaymentUpdation = async (request) => {
  try {
    const { status, target } = await request.json();
    if (!status) {
      return { status: 0, message: "Status is required" };
    }
    if (!target) {
      return { status: 0, message: "target is required" };
    }
    if (!mongoose.Types.ObjectId.isValid(target)) {
      return { status: 0, message: "Invalid target ID" };
    }
    try {
      const d1 = await paymentCredentialModel.findOne({ _id: target });
      if (d1) {
        await planModel.findOneAndUpdate(
          { _id: target },
          { $set: { active_status: 1 } },
          { new: true }
        );
        if (d1) {
          return { status: 1, message: "Update status successfully", d1 };
        }
      }
    } catch (err) {
      console.log(err);
      return { status: 0, message: "Something went wrong", error: err.message };
    }
  } catch (e) {
    console.log(e);
  }
};

const CheckPaymentActivation = async (request) => {
  try {
    const { target } = await request.json();
    if (!mongoose.Types.ObjectId.isValid(target)) {
      return { status: 0, message: "Invalid target ID" };
    }
    const d1 = await paymentCredentialModel.findOne({ _id: target });
    if (d1) {
      const d2 = await paymentCredentialModel.updateOne(
        { status: "active" },
        { $set: { status: "inactive" } }
      );
      if (d2) {
        const active = await paymentCredentialModel.updateOne(
          { _id: target },
          { $set: { status: "active" } }
        );
        if (active.modifiedCount > 0) {
          return { status: 1, data: {}, message: "Your gateway is active now" };
        } else {
          return { status: 0, message: "Failed to activate the gateway" };
        }
      } else {
        return { status: 0, message: "No active plans found to deactivate" };
      }
    } else {
      return { status: 0, message: "Target not found" };
    }
  } catch (err) {
    console.error(err);
    return { status: 0, message: "Server Error", error: err.message };
  }
};

const getPaymentAccounts = async (request) => {
  try {
    // const url = process.env.APP_URL;
    // const parsedUrl = new URL(url);
    // const hostName = parsedUrl.host;

    // const headersObj = {};
    // for (let [key, value] of request.headers.entries()) {
    //   headersObj[key] = value;
    // }

    // const customHeaders = {
    //   Headers: headersObj,
    // };

    // if (customHeaders.Headers.host === hostName) {
    const searchParams = request.nextUrl.searchParams;
    let where = {};
    if (searchParams.get("status")) {
      where.payEnable = searchParams.get("status");
    }
    const d1 = await paymentCredentialModel.find(where).limit(10);
    return { status: 1, message: "", data: d1 };
    // } else {
    //   return { status: 0, message: "Access denied" };
    // }
  } catch (error) {
    console.log(error);
    return { status: 0, message: "Something went wrong", err: error.message };
  }
};

const gettransactionList = async (req, verifyUser) => {
  try {
    const searchParams = req.nextUrl.searchParams;
    let page = parseInt(searchParams.get("page") || "1");
    let limit = parseInt(searchParams.get("limit") || "10");
    let keyword = searchParams.get("keyword") || "";
    let sort = searchParams.get("sort") || "";
    let interval_unit = searchParams.get("interval_unit");

    let skip = (page - 1) * limit;
    let where = {};

    if (verifyUser.role === "User") {
      where.userId = verifyUser.id;
    }

    // Date ranges
    const now = new Date();

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const weekStart = new Date();
    weekStart.setDate(now.getDate() - 7);
    weekStart.setHours(0, 0, 0, 0);

    const monthStart = new Date();
    monthStart.setDate(now.getDate() - 30);
    monthStart.setHours(0, 0, 0, 0);

    // Revenue aggregation
    const revenuePipeline = [
      { $match: where },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: { $toDouble: "$planDetails.price" } },
          todayRevenue: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", todayStart] },
                    { $lte: ["$createdAt", todayEnd] },
                  ],
                },
                { $toDouble: "$planDetails.price" },
                0,
              ],
            },
          },
          weeklyRevenue: {
            $sum: {
              $cond: [
                { $gte: ["$createdAt", weekStart] },
                { $toDouble: "$planDetails.price" },
                0,
              ],
            },
          },
          monthlyRevenue: {
            $sum: {
              $cond: [
                { $gte: ["$createdAt", monthStart] },
                { $toDouble: "$planDetails.price" },
                0,
              ],
            },
          },
        },
      },
    ];

    const result = await invoiceModel.aggregate(revenuePipeline);
    const revenue = result[0] || {};

    // Main transaction pipeline
    let pipeline = [
      { $match: where },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "userData",
        },
      },
      { $unwind: { path: "$userData", preserveNullAndEmptyArrays: true } },
    ];

    if (interval_unit) {
      pipeline.push({
        $match: {
          "planDetails.interval_unit": interval_unit,
        },
      });
    }

    if (keyword.trim() !== "") {
      pipeline.push({
        $match: {
          $or: [
            { "planDetails.name": { $regex: new RegExp(keyword, "i") } },
            { "userData.name": { $regex: new RegExp(keyword, "i") } },
            { "userData.email": { $regex: new RegExp(keyword, "i") } },
          ],
        },
      });
    }

    pipeline.push(
      {
        $project: {
          orderId: 1,
          name: 1,
          subscription: 1,
          transactionId: 1,
          type: 1,
          userId: 1,
          createdAt: 1,
          product_id: 1,
          customerId: 1,
          paymentType: 1,
          _id: 1,
          id: 1,
          plan_id: 1,
          userdata: {
            email: "$userData.email",
            name: "$userData.name",
          },
          planDetails: {
            name: "$planDetails.name",
            price: "$planDetails.price",
            priceInRupees: "$planDetails.priceInRupees",
            interval_unit: "$planDetails.interval_unit",
            purchaseDate: {
              $dateToString: { format: "%d-%m-%Y", date: "$createdAt" },
            },
            expDate: {
              $dateToString: {
                format: "%d-%m-%Y",
                date: {
                  $switch: {
                    branches: [
                      {
                        case: { $eq: ["$planDetails.interval_unit", "year"] },
                        then: {
                          $dateAdd: {
                            startDate: "$createdAt",
                            unit: "year",
                            amount: 1,
                          },
                        },
                      },
                      {
                        case: { $eq: ["$planDetails.interval_unit", "month"] },
                        then: {
                          $dateAdd: {
                            startDate: "$createdAt",
                            unit: "month",
                            amount: 1,
                          },
                        },
                      },
                    ],
                    default: "$createdAt",
                  },
                },
              },
            },
          },
        },
      },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit }
    );

    const data = await invoiceModel.aggregate(pipeline);

    // Count pipeline
    let countPipeline = [
      { $match: where },
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "userData",
        },
      },
      { $unwind: { path: "$userData", preserveNullAndEmptyArrays: true } },
    ];

    if (interval_unit) {
      countPipeline.push({
        $match: {
          "planDetails.interval_unit": interval_unit,
        },
      });
    }

    if (keyword.trim() !== "") {
      countPipeline.push({
        $match: {
          $or: [
            { "planDetails.name": { $regex: new RegExp(keyword, "i") } },
            { "userData.name": { $regex: new RegExp(keyword, "i") } },
            { "userData.email": { $regex: new RegExp(keyword, "i") } },
          ],
        },
      });
    }

    countPipeline.push({ $count: "totalRecords" });

    const countResult = await invoiceModel.aggregate(countPipeline);
    const totalRecords = countResult[0]?.totalRecords || 0;

    return {
      status: 1,
      message: "",
      data,
      totalRecords,
      fetchedRecords: data.length,
      revenues: {
        total: revenue.totalRevenue || 0,
        today: revenue.todayRevenue || 0,
        week: revenue.weeklyRevenue || 0,
        month: revenue.monthlyRevenue || 0,
      },
    };
  } catch (error) {
    console.error("Error fetching transactions:", error);
    return { status: 0, message: "Something went wrong" };
  }
};

const getUsersList = async (req, verifyUser) => {
  try {
    const searchParams = req.nextUrl.searchParams;
    let page = searchParams.get("page") || "1";
    let limit = searchParams.get("limit") || "10";
    let keyword = searchParams.get("keyword") || "";
    let skip = (page - 1) * limit;
    let user = verifyUser.id;
    let where = {};
    if (verifyUser.role === "User") {
      where.parentId = user.id;
    } else {
      where.role = { $ne: "Admin" };
    }
    if (keyword && keyword.trim() !== "") {
      where["$or"] = [
        { name: { $regex: new RegExp(keyword, "i") } },
        { email: { $regex: new RegExp(keyword, "i") } },
      ];
    }
    let users = await userModel
      .find(where)
      .select("-password")
      .lean()
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });
    let count = limit === 1 ? 1 : await userModel.countDocuments(where);
    return {
      status: 1,
      message: "",
      data: users,
      totalRecords: count,
      fetchedRecords: limit === 1 ? 1 : users.length,
    };
  } catch (error) {
    console.error("Error fetching users:", error);
    return { status: 0, message: "Something went wrong" };
  }
};
const getSubscribers = async (req, verifyUser) => {
  try {
    const searchParams = req.nextUrl.searchParams;
    let page = searchParams.get("page") || "1";
    let limit = searchParams.get("limit") || "10";
    let keyword = searchParams.get("keyword") || "";
    let skip = (page - 1) * limit;
    let user = verifyUser.id;
    let where = {};
    if (verifyUser.role === "User") {
      where.parentId = user.id;
    } else {
      where.role = { $ne: "Admin" };
    }
    if (keyword && keyword.trim() !== "") {
      where["$or"] = [
        { name: { $regex: new RegExp(keyword, "i") } },
        { email: { $regex: new RegExp(keyword, "i") } },
      ];
    }
    let users = await subscribersModel
      .find(where)
      .select("-password")
      .populate("userId")
      .populate("planId")
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 })
      .lean();
    let count = limit === 1 ? 1 : await subscribersModel.countDocuments(where);
    return {
      status: 1,
      message: "",
      data: users,
      totalRecords: count,
      fetchedRecords: limit === 1 ? 1 : users.length,
    };
  } catch (error) {
    console.error("Error fetching users:", error);
    return { status: 0, message: "Something went wrong" };
  }
};

const getUserInvoiceList = async (req, verifyUser) => {
  try {
    const searchParams = req.nextUrl.searchParams;
    let page = parseInt(searchParams.get("page") || "1");
    let limit = parseInt(searchParams.get("limit") || "10");
    let keyword = searchParams.get("keyword") || "";
    let target = searchParams.get("target") || "";
    let sort = searchParams.get("sort") || "";
    let skip = (page - 1) * limit;
    let where = {};
    if (target) {
      where.userId = target;
    }
    if (verifyUser.role === "User") {
      where.userId = verifyUser.id;
    }
    if (keyword.trim() !== "") {
      where["$or"] = [
        { name: { $regex: new RegExp(keyword, "i") } },
        { email: { $regex: new RegExp(keyword, "i") } },
      ];
    }

    const users = await invoiceModel
      .find(where)
      .populate("userId", "name email")
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    function formatDate(date) {
      const d = new Date(date);
      const day = String(d.getDate()).padStart(2, "0");
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const year = d.getFullYear();
      return `${day}-${month}-${year}`;
    }

    const enrichedUsers = users.map((user) => {
      const userObj = user.toObject();
      const plan = userObj.planDetails || {};
      const interval = plan.interval || 1;
      const unit = plan.interval_unit || "month";

      const purchaseDateRaw = new Date(user.createdAt);
      let expiryDateRaw = new Date(purchaseDateRaw);

      if (unit === "month") {
        expiryDateRaw.setMonth(expiryDateRaw.getMonth() + interval);
      } else if (unit === "year") {
        expiryDateRaw.setFullYear(expiryDateRaw.getFullYear() + interval);
      }

      return {
        ...userObj,
        userdata: {
          // ✅ Add email and name inside userdata object
          email: userObj.userId?.email || "",
          name: userObj.userId?.name || "",
        },
        planDetails: {
          ...plan,
          purchaseDate: formatDate(purchaseDateRaw),
          expDate: formatDate(expiryDateRaw),
        },
      };
    });

    const count = await invoiceModel.countDocuments(where);

    return {
      status: 1,
      message: "",
      data: enrichedUsers,
      totalRecords: count,
      fetchedRecords: enrichedUsers.length,
    };
  } catch (error) {
    console.error("Error fetching invoice:", error);
    return { status: 0, message: "Something went wrong" };
  }
};

const deleteUser = async (req) => {
  try {
    const searchParams = req.nextUrl.searchParams;

    let target = searchParams.get("target");

    if (!target) {
      return { status: 0, message: "Target (User ID) is required" };
    }

    const checkUser = await userModel.findOne({ _id: target });
    if (!checkUser) {
      return { status: 0, message: "User not found" };
    }
    await userModel.findOneAndDelete({ _id: target });
    return { status: 1, message: "User deleted successfully." };
  } catch (error) {
    console.log(error);
    return { status: 0, message: "SOmething went wrong ", err: error.message };
  }
};

const addUpdateUser = async (request, verifyUser) => {
  try {
    const requestData = await request.json();
    let { name, email, password, planId, id, sendMail = false, updateTimePeriod = false } = requestData;
    email = email?.trim().toLowerCase();
    name = name?.trim();
    if (!name) return { status: 0, message: "Name is required." };
    if (!email) return { status: 0, message: "Email is required." };
    let currentDate = new Date();
    let endDate = new Date(currentDate);
    if (id) {
      const existingUser = await userModel.findById(id);
      if (!existingUser) { return { status: 0, message: "User not found." }; }
      let updateData = {}
      if (name) updateData.name = name;
      if (password) updateData.password = md5(password);
      if (planId) {
        updateData.planId = planId;
        if (updateTimePeriod || !existingUser.planId) {
          const planDetails = await planModel.findById(planId);
          if (!planDetails) { return { status: 0, message: "Plan not found." }; }
          if (planDetails.interval_unit === "year") {
            endDate.setFullYear(currentDate.getFullYear() + 1);
          } else if (planDetails.interval_unit === "month") {
            endDate.setMonth(currentDate.getMonth() + 1);
          } else {
            return { status: 0, message: "Invalid plan interval." };
          }
          updateData.planDetails = {
            paymentType: "via-admin",
            purchaseDate: currentDate,
            renewalDate: endDate,
          }
          updateData.balance = {
            integration: planDetails?.total_integration || 0,
            post: planDetails.total_post,
            design: planDetails.total_design,
            credit: planDetails.total_credit
          }
        };
      }
      const updatedUser = await userModel
        .findOneAndUpdate({ _id: id }, { $set: updateData }, { new: true })
        .populate("planId", "name");
      if (updatedUser) {
        return {
          status: 1,
          message: "User updated successfully.",
          data: updatedUser,
        };
      } else {
        return { status: 0, message: "User not found & failed to update." };
      }
    } else {
      const existingUser = await userModel.findOne({ email });
      if (existingUser) {
        return { status: 0, message: "Email already exists." };
      }

      if (!password) {
        return { status: 0, message: "Password is required." };
      }

      const currentDate = new Date();
      let planDetails = null;
      let planInfo = {};
      let balanceInfo = {};

      if (!planId) {
        let freeUserDoc = await serviceModel.findOne({ type: "freeUserSignUp" });
        let freeUserAccess = freeUserDoc?.data || freeUserSettings;
        if (!freeUserAccess || freeUserAccess.active === false) {
          return { status: 0, message: "Free sign up is deactivated." };
        }
        const renewalDate = new Date(currentDate);
        renewalDate.setDate(
          renewalDate.getDate() + (freeUserAccess.timePeriod || 7)
        );
        planInfo = {
          paymentType: "freeUser",
          purchaseDate: currentDate,
          renewalDate,
        };
        balanceInfo = {
          timePeriod: freeUserAccess.timePeriod,
          integration: freeUserAccess.totalIntegration,
          credit: freeUserAccess.totalCredit,
          post: freeUserAccess.totalPost,
          design: freeUserAccess.totalDesign,
        };
      }
      else {
        planDetails = await planModel.findById(planId);
        if (!planDetails) {
          return { status: 0, message: "Plan not found." };
        }
        const endDate = new Date(currentDate);
        if (planDetails.interval_unit === "year") {
          endDate.setFullYear(endDate.getFullYear() + 1);
        } else if (planDetails.interval_unit === "month") {
          endDate.setMonth(endDate.getMonth() + 1);
        } else {
          return { status: 0, message: "Invalid plan interval." };
        }
        planInfo = {
          paymentType: "via-admin",
          purchaseDate: currentDate,
          renewalDate: endDate,
        };
        balanceInfo = {
          integration: planDetails.total_integration || 0,
          post: planDetails.total_post,
          design: planDetails.total_design,
          credit: planDetails.total_credit,
        };
      }

      // ✅ CREATE USER
      const savedUser = await userModel.create({
        name,
        email,
        password: md5(password),
        status: 1,
        role: "User",
        planId: planId || null,
        planDetails: planInfo,
        balance: balanceInfo,
        from: "admin",
        verified: true,
        subscriptionStatus: "Active",
      });

      if (sendMail) {
        const smtp = await serviceModel.findOne({ type: "smtp" });
        if (smtp) {
          const mailContent = await emailTemplates.newUserMail({
            name,
            email,
            password,
            planName: planDetails?.name || "Free Plan",
            appName: appData.appName,
            logo: `${process.env.APP_URL}images/logo.png`,
            supportMail: process.env.SUPPORT_EMAIL,
          });

          await sendmail(
            {
              email,
              subject: `Welcome to ${appData.appName}`,
              html: mailContent,
            },
            {
              host: smtp.data.hostname,
              port: smtp.data.port,
              username: smtp.data.username,
              password: smtp.data.password,
            }
          ).catch(() => { });
        }
      }
      // ✅ RETURN USER
      const populatedUser = await userModel
        .findById(savedUser._id)
        .populate("planId", "name");

      return {
        status: 1,
        message: "User added successfully.",
        data: populatedUser,
      };
    }
  } catch (err) {
    console.error("addUpdateUser Error:", err.stack || err);
    return {
      status: 0,
      message: "Something went wrong",
      err: err.message || "Unknown error",
    };
  }
};



const saveSmtp = async (req) => {
  try {
    const requestData = await req.json();
    let { email, hostname, port, username, password, enable } = requestData;
    if (!email) return { status: 0, message: "Email is required" };
    if (!hostname) return { status: 0, message: "Hostname is required" };
    if (!port) return { status: 0, message: "Port is required" };
    if (!username) return { status: 0, message: "Username is required" };
    if (!password) return { status: 0, message: "Password is required" };
    // ⚙️ Validate SMTP credentials using Nodemailer
    const transporter = nodemailer.createTransport({
      host: hostname,
      port: parseInt(port),
      secure: parseInt(port) === 465, // true for SSL, false for TLS or plain
      auth: {
        user: username,
        pass: password,
      },
    });
    // 🧪 Check connection
    const isVerified = await new Promise((resolve, reject) => {
      transporter.verify((error, success) => {
        if (error) reject(error);
        else resolve(success);
      });
    });

    if (!isVerified) {
      return {
        status: 0,
        message: "Invalid SMTP credentials. Could not verify connection.",
      };
    }

    // ✅ Prepare data to save
    const data = { email, hostname, port, username, password, enable };
    let servicedata = await serviceModel.findOne({ type: "smtp" });
    if (servicedata) {
      await serviceModel.findOneAndUpdate(
        { type: "smtp" },
        { $set: { data } },
        { new: true }
      );
      return {
        status: 1,
        message: "SMTP details updated successfully.",
        data: {},
      };
    } else {
      await serviceModel.create({ type: "smtp", data });
      return {
        status: 1,
        message: "SMTP details added successfully.",
        data: {},
      };
    }
  } catch (error) {
    console.error("Error in saveSmtp:", error.message);
    return {
      status: 0,
      message: "An error occurred while validating or saving SMTP settings.",
      err: error.message,
    };
  }
};


const saveService = async (req) => {
  try {
    const { data, type } = await req.json();
    let servicedata = await serviceModel.findOne({ type: type });
    if (servicedata) {
      if (servicedata) {
        await serviceModel.findOneAndUpdate(
          { type: type },
          { $set: { data: data } },
          { new: true }
        );
      }
      return { status: 1, message: "Details saved succesfully.", data: {} };
    } else {
      await serviceModel.create({ type: type, data: data });
      return { status: 1, message: "Details saved succesfully.", data: {} };
    }
  } catch (error) {
    console.error("Error in", error.message);
    return { status: 0, message: "Server error.", err: error.message };
  }
};

const getServices = async (request, verifyUser) => {
  try {
    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get("type");

    let servicedata = await serviceModel.findOne({
      type: type,
    });
    return {
      data: servicedata,
      status: 1,
      message: "",
    };
  } catch (error) {
    return { status: 0, message: "Failed to get services.", data: error };
  }
};

const deactivatePlan = async (req) => {
  try {
    const searchParams = req.nextUrl.searchParams;

    let target = searchParams.get("target");
    if (!target) {
      return { status: 0, message: "Target (User ID) is required" };
    }
    const data = await planModel.findById({ _id: target });
    if (!data) {
      return { status: 0, message: "Plan not found" };
    }
    await planModel.findOneAndDelete({ _id: target });
    return { status: 1, message: "Plan deleted successfully." };
  } catch (error) {
    console.log(error);
    return { status: 0, message: "Server error", err: error.message };
  }
};
const cancelSubscription = async (req) => {
  try {
    const searchParams = req.nextUrl.searchParams;
    let target = searchParams.get("target");
    if (!target) {
      return { status: 0, message: "Target (User ID) is required" };
    }
    const data = await planModel.findById({ _id: target });
    if (!data) {
      return { status: 0, message: "Plan not found" };
    }
    if (data.type == "free") {
      return { status: 0, message: "Cannot cancel subscription for free plan" };
    }
    const users = await userModel.find({ planId: target }); // use `find` instead of `findOne`
    if (!users.length) {
      return { status: 0, message: "No users found for this plan" };
    }
    // === PayPal ===
    const paypal = await paymentCredentialModel.findOne({ type: "paypal" });
    let paypalToken;
    const PAYPAL_URL =
      process.env.PAYPAL_URL || "https://api-m.paypal.com";
    if (paypal) {
      paypalToken = await createToken(paypal.client_id, paypal.secret_key);
      // if (!paypalToken) {
      //   return { status: 0, message: "Unable to generate PayPal token" };
      // }
    }
    // === Stripe ===
    const stripeCreds = await paymentCredentialModel.findOne({
      type: "stripe",
    });
    const stripeClient = stripeCreds
      ? new Stripe(stripeCreds.secret_key)
      : null;

    // === Razorpay ===
    const razorpayCreds = await paymentCredentialModel.findOne({
      type: "razorpay",
    });
    if (!razorpayCreds) {
      return { status: 0, message: "Razorpay credentials not found" };
    }
    var razorpayClient = new Razorpay({
      key_id: razorpayCreds.client_id,
      key_secret: razorpayCreds.secret_key,
    });
    // === Handle cancellations ===
    await Promise.all(
      users.map(async (user) => {
        const { paymentType } = user?.planDetails || {};
        const subscriptionId = user?.subscription;
        const subscriptionStatus = user?.subscriptionStatus;

        try {
          if (!subscriptionId) return;
          if (subscriptionStatus === "Cancelled") return;

          if (paymentType === "paypal" && paypalToken) {
            const url = `${PAYPAL_URL}/v1/billing/subscriptions/${subscriptionId}/cancel`;
            await axios.post(
              url,
              { reason: "User requested cancellation" },
              {
                headers: {
                  Authorization: `Bearer ${paypalToken}`,
                  "Content-Type": "application/json",
                },
              }
            );
            console.log(`PayPal subscription ${subscriptionId} cancelled.`);
          } else if (paymentType === "stripe" && stripeClient) {
            await stripeClient.subscriptions.cancel(subscriptionId);
            console.log(
              `Stripe subscription ${subscriptionId} marked for cancel.`
            );
          } else if (paymentType === "razorpay" && razorpayClient) {
            try {
              const response = await razorpayClient.subscriptions.cancel(
                subscriptionId,
                {
                  cancel_at_cycle_end: 0,
                  customer_notify: 1,
                }
              );
              console.log(`Razorpay subscription cancelled.`, response);
              user.subscriptionStatus = "Cancelled";
              await user.save();
              console.log("✅ Subscription cancelled:", response);
            } catch (error) {
              console.error(
                "❌ Failed to cancel subscription:",
                error?.error || error
              );
            }
          }
        } catch (err) {
          console.error(
            `Failed to cancel subscription for user ${user._id}: ${err.message}`
          );
        }
      })
    );
    return { status: 1, message: "Subscriptions cancelled successfully" };
  } catch (error) {
    console.error(error);
    return { status: 0, message: "Server error", err: error.message };
  }
};
const getActivePlans = async (req) => {
  try {
    const searchParams = req.nextUrl.searchParams;
    let target = searchParams.get("target") || "";
    let where = { status: true };
    if (target) {
      where = { _id: target };
    }
    let plans = await planModel.find(where);
    return { status: 1, message: "", data: plans };
  } catch (err) {
    return { status: 0, message: "Server error", err: err.message };
  }
};

const getPlanList = async (req, verifyUser) => {
  try {
    const searchParams = req.nextUrl.searchParams;
    let page = searchParams.get("page") || "1";
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    let keyword = searchParams.get("keyword") || "";
    let skip = (page - 1) * limit;
    let user = verifyUser.id;
    let where = {};
    if (verifyUser.role === "Admin") {
      where.role = { $ne: "Admin" };
      where.parentId = user.id;
    }
    if (keyword && keyword.trim() !== "") {
      where["$or"] = [
        { name: { $regex: new RegExp(keyword, "i") } },
        { email: { $regex: new RegExp(keyword, "i") } },
      ];
    }
    let plans = await planModel
      .find(where)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 });

    let count = await planModel.countDocuments(where);
    return {
      status: 1,
      message: "",
      data: plans,
      totalRecords: count,
      page,
      fetchedRecords: plans.length,
    };
  } catch (error) {
    console.error("Error fetching users:", error);
    return { status: 0, message: "Something went wrong" };
  }
};




const addLanguage = async (req) => {
  try {
    let { country, code, language, flag, words } = await req.json();
    if (!country || !code || country.trim() === "" || code.trim() === "") {
      return {
        status: 0,
        message: "Country and code are required and cannot be empty",
      };
    }
    const existingLanguage = await LanguageModel.findOne({ country });
    if (existingLanguage) {
      return {
        status: 0,
        message: "This Country Is Already Added !! Try Another",
      };
    }

    let data = {
      country,
      code,
      language,
      flag,
      words,
      status: false,
    };
    console.log(data);
    let newLanguage = await LanguageModel.create(data);

    if (newLanguage) {
      return { status: 1, message: "Language saved successfully", newLanguage };
    } else {
      return { status: 0, message: "Language not saved" };
    }
  } catch (e) {
    console.error("Error adding language:", e);
    return { status: 0, message: "Internal Server Error" };
  }
};

const deletelanguage = async (req) => {
  try {
    const searchParams = req.nextUrl.searchParams;

    let target = searchParams.get("target");

    if (!target) {
      return { status: 0, message: "Target (User ID) is required" };
    }
    const data = await LanguageModel.findById({ _id: target });
    if (!data) {
      return { status: 0, message: "Language name is  not found" };
    }

    const deletedPlan = await LanguageModel.findOneAndDelete({ _id: target });
    return { status: 1, message: "Language deleted successfully." };
  } catch (error) {
    console.log(error);
    return { status: 0, message: "SOmething went wrong ", err: error.message };
  }
};

const getLanguage = async (req, verifyUser) => {
  try {
    const searchParams = req.nextUrl.searchParams;
    let keys = searchParams.get("keys") || "";
    let page = searchParams.get("page") || "1";
    let limit = searchParams.get("limit") || "10";
    let keyword = searchParams.get("keyword") || "";
    let sort = searchParams.get("sort") || "";
    let skip = (page - 1) * limit;
    let user = verifyUser.id;
    let where = {};
    if (verifyUser.role === "Admin") {
      where.role = { $ne: "Admin" };
      where.parentId = user.id;
    }

    if (keyword && keyword.trim() !== "") {
      where["$or"] = [
        { language: { $regex: new RegExp(keyword, "i") } },
        { country: { $regex: new RegExp(keyword, "i") } },
      ];
    }

    let users = await LanguageModel.find(where)
      .limit(limit)
      .skip(skip)
      .sort({ createdAt: -1 })
      .select("-words");
    for (let i = 0; i < users.length; i++) {
      let user = users[i];
      try {
        let pubCount = await LanguageModel.find({
          userId: user._id,
        }).countDocuments();

        let schCount = await LanguageModel.find({
          userId: user._id,
        }).countDocuments();

        user.pubPosts = pubCount;
        user.schPosts = schCount;
      } catch (error) {
        console.error(
          `Error fetching post counts for user ${user._id}:`,
          error
        );
        user.pubPosts = 0;
        user.schPosts = 0;
      }
    }

    let count = limit === 1 ? 1 : await LanguageModel.countDocuments(where);

    return {
      status: 1,
      message: "",
      data: users,
      totalRecords: count,
      fetchedRecords: limit === 1 ? 1 : users.length,
    };
  } catch (error) {
    console.error("Error fetching users:", error);
    return { status: 0, message: "Something went wrong" };
  }
};
const getLanguageById = async (req, verifyUser) => {
  try {
    const searchParams = req.nextUrl.searchParams;
    let languageId = searchParams.get("languageId") || "";

    let languageData = await LanguageModel.findById(languageId);

    if (languageData) {
      return {
        status: 1,
        message: "",
        data: languageData,
      };
    } else {
      return {
        status: 0,
        message: "",
      };
    }
  } catch (error) {
    console.error("Error fetching users:", error);
    return { status: 0, message: "Something went wrong" };
  }
};

const addKeyToLanguage = async (req, verifyUser) => {
  try {
    const {
      key,
      value,
      languageId,
      updateType = "single",
      words = null,
    } = await req.json();
    if (updateType == "single") {
      if (!key || !value || !languageId) {
        return {
          status: 0,
          message: "Missing required fields: key, value, or languageId",
        };
      }
    } else {
      if (!words) {
        return {
          status: 0,
          message: "Missing required fields: words",
        };
      }
    }
    let langData = await LanguageModel.findById(languageId);
    if (!langData) {
      return {
        status: 0,
        message: "Language not found",
      };
    }
    if (updateType == "single") {
      langData.words = {
        ...langData.words,
        [key]: value,
      };
    } else {
      langData.words = words;
    }
    await langData.markModified("words");
    await langData.save();
    return {
      status: 1,
      message: `Word has been added/updated successfully.`,
    };
  } catch (error) {
    console.error("Error updating language words:", error);
    return {
      status: 0,
      message: "Something went wrong while updating language words",
      error: error.message,
    };
  }
};

const saveAsset = async (req, verifyUser) => {
  try {
    const userId = verifyUser.id;
    const { profile_image, tag, target, categoryId } = await req.json();
    let where = { _id: target };

    let existingAsset = await assestModel.findOne(where);

    if (existingAsset) {
      let updateFields = {
        tag,
        profile_image,
        categoryId,
      };

      if (categoryId) {
        updateFields.categoryId = categoryId;
      }

      const updatedAsset = await assestModel.findOneAndUpdate(
        { _id: target },
        {
          $set: updateFields,
        },
        { new: true }
      );

      return {
        status: 1,
        message: "Asset updated successfully",
        data: updatedAsset,
      };
    } else {
      const newAsset = await assestModel.create({
        userId,
        tag,
        categoryId: categoryId || null,
        url: profile_image,
        type: "image",
      });
      return { status: 1, message: "Data saved successfully", data: newAsset };
    }
  } catch (error) {
    console.error("Error:", error);
    return { status: 0, message: "Something went wrong", error: error.message };
  }
};
const deleteFromS3 = async (req, verifyUser) => {
  try {
    const { patharr } = await req.json();

    if (!Array.isArray(patharr) || patharr.length === 0) {
      return { status: 0, message: "No file paths provided for deletion" };
    }

    await removeFileFromS3({
      isMultiple: true,
      filePath: patharr,
    });

    return { status: 1, message: "Files deleted successfully" };
  } catch (error) {
    console.error("Error deleting from S3:", error);
    return { status: 0, message: "Something went wrong", error: error.message };
  }
};

const createLandingPage = async (req, verifyUser) => {
  try {
    let user = verifyUser;
    let formData = await req.formData();
    let type = formData.get("type");

    let exists = await landingpageModel.findOne({});

    let landingdata = {};
    if (type == "seosetting") {
      let seosetting = formData.get("seosetting");
      seosetting = JSON.parse(seosetting);

      seosetting = {
        sitename: seosetting.sitename,
        sitetitle: seosetting.sitetitle,
        siteauthor: seosetting.siteauthor,
        keywords: seosetting.keywords,
        description: seosetting.description,
      };

      landingdata.seosetting = { ...seosetting };
    }
    if (type == "sitesetting") {
      let sitesetting = {};
      let preLoader = formData.get("preLoader");
      if (preLoader) {
        sitesetting.preLoader = await uploadImage(req, user, preLoader);
      }
      let favicon = formData.get("favicon");
      if (favicon) {
        sitesetting.favicon = await uploadImage(req, user, favicon);
      }
      let darkLogo = formData.get("darkLogo");
      if (darkLogo) {
        sitesetting.darkLogo = await uploadImage(req, user, darkLogo);
      }
      let lightLogo = formData.get("lightLogo");
      if (lightLogo) {
        sitesetting.lightLogo = await uploadImage(req, user, lightLogo);
      }
      let notFound = formData.get("notFound");
      if (notFound) {
        sitesetting.notFound = await uploadImage(req, user, notFound);
      }
      let errorImage = formData.get("errorImage");
      if (errorImage) {
        sitesetting.errorImage = await uploadImage(req, user, errorImage);
      }
      let successImage = formData.get("successImage");
      if (successImage) {
        sitesetting.successImage = await uploadImage(req, user, successImage);
      }
      let socialImage = formData.get("socialImage");
      if (socialImage) {
        sitesetting.socialImage = await uploadImage(req, user, socialImage);
      }

      if (exists && exists.sitesetting) {
        landingdata.sitesetting = {
          ...exists.sitesetting,
          ...sitesetting,
        };
      } else if (Object.keys(sitesetting).length > 0) {
        landingdata.sitesetting = { ...sitesetting };
      }
    }
    if (type == "homesetting") {
      let homesetting = {};
      let bgImage = formData.get("bgImage");
      if (bgImage) {
        homesetting.bgImage = await uploadImage(req, user, bgImage);
      }
      let bgAnimation = formData.get("bgAnimation");
      if (bgAnimation) {
        homesetting.bgAnimation = await uploadImage(req, user, bgAnimation);
      }
      let bannerImage = formData.get("bannerImage");
      if (bannerImage) {
        homesetting.bannerImage = await uploadImage(req, user, bannerImage);
      }
      let loginSignupImg = formData.get("loginSignupImg");
      if (loginSignupImg) {
        homesetting.loginSignupImg = await uploadImage(
          req,
          user,
          loginSignupImg
        );
      }

      if (exists && exists.homesetting) {
        landingdata.homesetting = {
          ...exists.homesetting,
          ...homesetting,
        };
      } else if (Object.keys(homesetting).length > 0) {
        landingdata.homesetting = { ...homesetting };
      }
    }
    if (type == "copyright") {
      let copyright = formData.get("copyright");

      landingdata.copyrightsetting = {
        copyrighttext: copyright,
      };
    }
    if (type == "googleanalytics") {
      let headerScript = formData.get("headerScript");
      let footerScript = formData.get("footerScript");
      let measurementId = formData.get("measurementId");
      let googleanalyticssetting = {
        headerScript: headerScript,
        footerScript: footerScript,
        measurementId: measurementId,
      };
      if (exists && exists.googleanalyticssetting) {
        landingdata.googleanalyticssetting = {
          ...exists.googleanalyticssetting,
          ...googleanalyticssetting,
        };
      } else if (Object.keys(googleanalyticssetting).length > 0) {
        landingdata.googleanalyticssetting = { ...googleanalyticssetting };
      }
    }
    if (type == "footersetting") {
      let footersetting = formData.get("footersetting");
      footersetting = JSON.parse(footersetting);
      landingdata.footersetting = footersetting;
    }

    if (exists) {
      await landingpageModel.findOneAndUpdate(
        { _id: exists },
        { $set: landingdata }
      );
      return { status: 1, message: "Added landing page details successfully." };
    } else {
      await landingpageModel.create(landingdata);
      return { status: 1, message: "Added landing page details successfully." };
    }
  } catch (err) {
    console.log("err", err);

    return { status: 0, message: "Server error", error: err };
  }
};

const uploadImage = async (req, user, file) => {
  return new Promise(async (resolve, reject) => {
    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const baseName = file.name
      .split(".")
      .slice(0, -1)
      .join(".")
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 40); // Optional limit
    const filename = `${Date.now()}_${baseName}.${ext}`;
    const folder = `users-data/${user.id}/postimages`;
    try {
      const uploadedFiles = await awsFunctions.uploadFromFileToS3({
        files: [{ buffer, originalname: filename }],
        folder,
      });
      resolve(uploadedFiles[0].Key);
    } catch (err) {
      reject(err);
    }
  });
};


const createRazorpayWebhook = async (url, apiKey, apiSecret) => {
  return new Promise(async (resolve, reject) => {
    try {
      const encodedCredentials = Buffer.from(`${apiKey}:${apiSecret}`).toString(
        "base64"
      );

      const listResponse = await fetch("https://api.razorpay.com/v1/webhooks", {
        method: "GET",
        headers: {
          Authorization: `Basic ${encodedCredentials}`,
        },
      });

      const listData = await listResponse.json();
      const existing = listData?.items?.find((wh) => wh.url === url);

      if (existing) {
        console.log("✅ Webhook already exists:", existing.url);
        return resolve(existing); // Return the existing webhook
      }

      // STEP 2: Create new webhook
      const response = await fetch("https://api.razorpay.com/v1/webhooks", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Basic ${encodedCredentials}`,
        },
        body: JSON.stringify({
          url: url,
          events: {
            "payment.captured": true,
            "subscription.authenticated": true,
            "subscription.activated": true,
            "subscription.completed": true,
            "subscription.cancelled": true,
            "subscription.updated": true,
            "subscription.paused": true,
            "subscription.charged": true,
            "subscription.resumed": true,
          },
          entity: "webhook",
          owner_type: "merchant",
        }),
      });

      const contentType = response.headers.get("content-type");
      let data;

      if (!response.ok) {
        const errorText = await response.text();
        console.error("❌ Razorpay Webhook Creation Failed:", {
          status: response.status,
          error: errorText,
        });
        return reject(new Error(`Webhook creation failed: ${errorText}`));
      }

      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        data = await response.text();
        console.warn("⚠️ Non-JSON response from Razorpay:", data);
      }
      resolve(data);
    } catch (error) {
      console.error("🚨 Unhandled error in createRazorpayWebhook:", error);
      reject(error);
    }
  });
};

const getwebhook = async (stripe) => {
  try {
    const webhookEndpoints = await stripe.webhookEndpoints.list({
      limit: 1,
    });
    return webhookEndpoints;
  } catch (e) {
    throw e;
  }
};

const createPaypalWebhook = async (accessToken) => {
  try {
    const response = await axios.post(
      `${process.env.PAYPAL_URL}/v1/notifications/webhooks`,
      {
        url: `${process.env.APP_URL}/api/webhook/paypalWebhook`,
        event_types: [
          {
            name: "BILLING.PLAN.DEACTIVATED",
          },
          {
            name: "BILLING.SUBSCRIPTION.EXPIRED",
          },
          {
            name: "BILLING.SUBSCRIPTION.CANCELLED",
          },
          {
            name: "BILLING.SUBSCRIPTION.SUSPENDED",
          },
          {
            name: "PAYMENT.SALE.COMPLETED",
          },
        ],
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (e) {
    console.log("e", e);
  }
};

const createwebhookToken = async (PAYPAL_CLIENT_ID, PAYPAL_SECRET_KEY) => {
  try {
    const response = await axios.post(
      `${process.env.PAYPAL_URL}/v1/oauth2/token`,
      "grant_type=client_credentials",
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${Buffer.from(
            PAYPAL_CLIENT_ID + ":" + PAYPAL_SECRET_KEY
          ).toString("base64")}`,
        },
      }
    );

    const accessToken = response.data.access_token;
    return accessToken;
  } catch (error) {
    // Handle errors here
    throw error;
  }
};

const updatePredefinedStatus = async (request) => {
  try {
    let postdata = await request.json();
    let userdata = await PredefinedModel.findOne({ _id: postdata._id });
    if (!userdata) {
      return { status: 0, message: "Prerdefined-Content not found." };
    }
    let Prestatus = postdata.status;
    await PredefinedModel.findOneAndUpdate(
      { _id: postdata._id },
      { $set: { status: Prestatus } },
      { new: true }
    );
    return { status: 1, message: "Status updated." };
  } catch (err) {
    console.log(err);
    return { status: 0, message: "Something went wrong", error: err.message };
  }
};

const dashboard = async () => {
  try {
    const totalRegistrations = await userModel.countDocuments({
      role: { $ne: "Admin" },
    });

    const totalDeactive = await userModel.countDocuments({
      role: { $ne: "Admin" },
      "planDetails.renewalDate": {
        $exists: true,
        $ne: null,
        $lt: new Date(),
      },
    });
    const totalActive = totalRegistrations - totalDeactive;
    const totalRevenueData = await invoiceModel.aggregate([
      {
        $match: {
          "planDetails.price": { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: { $toDouble: "$planDetails.price" },
          },
          count: { $sum: 1 },
        },
      },
    ]);
    console.log(totalRevenueData, "totalRevenueData");
    const now = new Date();
    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1,
      0,
      0,
      0
    );
    const endOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0,
      23,
      59,
      59,
      999
    );
    const monthlyRevenueData = await invoiceModel.aggregate([
      {
        $match: {
          createdAt: { $gte: startOfMonth, $lte: endOfMonth },
          "planDetails.interval_unit": { $exists: true, $ne: null },
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: {
            $sum: { $toDouble: "$planDetails.price" },
          },
          count: { $sum: 1 },
        },
      },
    ]);
    console.log(monthlyRevenueData, "monthlyRevenueData");
    const totalTransactions = await invoiceModel.countDocuments();
    const totalRevenueThisMonth = monthlyRevenueData[0]?.totalRevenue || 0;

    const currentYear = new Date().getFullYear();

    const userRegistrations = await userModel.aggregate([
      {
        $match: {
          role: { $ne: "Admin" },
          createdAt: {
            $gte: new Date(`${currentYear}-01-01`),
            $lt: new Date(`${currentYear + 1}-01-01`),
          },
        },
      },
      {
        $group: {
          _id: { month: { $month: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
    ]);

    const revenueData = await invoiceModel.aggregate([
      {
        $match: {
          createdAt: {
            $gte: new Date(`${currentYear}-01-01`),
            $lt: new Date(`${currentYear + 1}-01-01`),
          },
        },
      },
      {
        $group: {
          _id: { month: { $month: "$createdAt" } },
          totalRevenue: { $sum: "$planDetails.price" },
        },
      },
    ]);

    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    const chartData = months.map((month, index) => {
      const monthIndex = index + 1;

      const userData = userRegistrations.find(
        (u) => u._id.month === monthIndex
      );
      const revenue = revenueData.find((r) => r._id.month === monthIndex);

      return {
        month,
        "user Registrastion": userData ? userData.count : 0,
        "Total revenue": revenue ? revenue.totalRevenue : 0,
      };
    });
    return {
      status: 1,
      message: "Dashboard data fetched",
      data: {
        totalRegistrations,
        totalActive,
        totalDeactive,
        totalRevenueThisMonth: totalRevenueThisMonth.toFixed(2),
        totalRevenueAllTime: totalRevenueData
          .reduce((acc, curr) => acc + curr.totalRevenue, 0)
          .toFixed(2),
        chart: chartData,
        totalTransactions,
      },
    };
  } catch (e) {
    console.error("Dashboard Error:", e);
    return { status: 0, message: "Something went wrong", error: e.message };
  }
};
