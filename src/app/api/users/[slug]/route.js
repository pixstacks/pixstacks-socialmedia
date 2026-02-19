import validateAuth from "@/utils/validateAuth";
import { NextResponse } from "next/server";
import OpenAI from "@/utils/openai";
import postModel from "@/models/postModel";
import userModel from "@/models/userModel";
import serviceModel from "@/models/serviceModel";
import mongoose from "mongoose";
import socialAccount from "@/models/socialAccounts";
import awsFunctions from "@/lib/AWS-Actions";
import mediaModel from "@/models/mediaModel";
import formModel from "@/models/formModel";
import md5 from "md5";
import axios from "axios";
export const config = {
  api: {
    bodyParser: false,
    responseLimit: false,
    externalResolver: true,
  },
};

import assestModel from "@/models/assetModel";
import PredefinedModel from "@/models/PredefinedModel";
import dbConnect from "@/lib/db";
import notificationModel from "@/models/notificationModel";
import { freeUserSettings } from "@/app/assets/data/constants";
import planModel from "@/models/planModel";
import { downloadMediaFile, getFileType } from "../../apiHelpers";
export const dynamic = 'force-dynamic'; // Optional: helps avoid caching in some cases
const corsHeaders = {
  'Access-Control-Allow-Origin': '*', // Allow all for dev; restrict in prod
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

/**
 * Handles OPTIONS preflight request for CORS.
 */
export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}
export async function POST(request, { params }) {
  await dbConnect();

  let slug = await params;
  slug = slug.slug;

  if (slug == "generateText") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await generateText(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "generateImage") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await generateImage(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "addNewPost") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await addNewPost(request, authResponse.user);
      if (data) {
        return NextResponse.json(data);
      }
    } catch (error) {
      console.log(error, "error");
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "updateDetail") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await updateDetail(request, authResponse.user);
      if (data) {
        return NextResponse.json(data);
      }
    } catch (error) {
      console.log(error, "error");
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "getPostCount") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getPostCount(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "getNotification") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getNotification(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "updatePost") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await updatePost(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log(error, "error");
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "saveasDraft") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await saveasDraft(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "uploadProfile") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      // const formData = await request.formData()
      // console.log({ formData });

      const data = await uploadProfile(request, authResponse.user);
      console.log(data, "data");

      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "addMediaToLibrary") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await addMediaToLibrary(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "createpredefinedContent") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await createpredefinedContent(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "copyPredefinedContent") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await copyPredefinedContent(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "updateLoginFirst") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await updateLoginFirst(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "getPostData") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getPostData(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "getCalendarPost") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getCalendarPost(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "updateTimezone") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await updateTimezone(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "saveImageToMedia") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await saveImageToMedia(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "checkUserAccess") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await checkUserAccess(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "subscribeToMailingList") {
    try {
      const data = await subscribeToMailingList(request, null);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "submitContactForm") {
    try {
      const data = await submitContactForm(request, null);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}

export async function GET(request, { params }) {
  await dbConnect();

  let slug = await params;
  slug = slug.slug;

  if (slug == "getPostList") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getPostList(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  }

  if (slug == "Month") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await postByMonth(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  }
  if (slug == "deleteMediaFromLibrary") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await deleteMediaFromLibrary(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  }
  if (slug == "getSocialAccount") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getSocialAccounts(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "getAssests") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getAssests(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "getpredefinedcontent") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getPredefinedContent(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "getUserData") {
    try {
      const authResponse = validateAuth(request) || {};
      const data = await getUserData(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "searchImages") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await searchImages(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}

export async function DELETE(request, { params }) {
  await dbConnect();

  let slug = await params;
  slug = slug.slug;

  if (slug == "deletePosts") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await deletePost(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "deletePredefinedContent") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await deletePredefinedContent(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else if (slug == "removeMedia") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await removeMedia(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ status: 0, message: "Internal server error" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}

const getUserData = async (req, verifyUser) => {
  try {
    let userId = verifyUser?.id;
    const searchParams = req.nextUrl.searchParams;
    const target = searchParams.get("target") || "";
    if (target) userId = target;
    let user = await userModel.findOne({ _id: userId }).select("-password");
    if (!user) return { status: 0, message: "User not found" };
    else return { status: 1, message: "", data: user };
  } catch (err) {
    console.log(err);
    return { status: 0, message: "Server Error", err: err };
  }
};

const getPostData = async (req, verifyUser) => {
  try {
    let userid = verifyUser;
    const { posts } = await req.json();

    let postdata = await postModel.find({ _id: { $in: posts } });
    return { status: 1, message: "", data: postdata };
  } catch (err) {
    console.log("err", err);
    return { status: 0, message: "Server Error", err: err };
  }
};
const updateLoginFirst = async (req, verifyUser) => {
  try {
    let userid = verifyUser.id;
    let user = await userModel.findOne({ _id: userid });
    if (!user) {
      return { status: 0, message: "User not found" };
    } else {
      await userModel.findOneAndUpdate(
        { _id: userid },
        { $set: { loginfirst: false } }
      );
      return { status: 1, message: "" };
    }
  } catch (err) {
    return { status: 0, message: "Server Error", err: err };
  }
};

const generateText = async (req, verifyUser) => {
  try {
    let postData = await req.json();

    console.log("postdata", postData);

    let result = await OpenAI.generateDataUsingOpenAI(postData);
    // let result = 'Success doesn’t come overnight. Keep pushing forward! 💪'

    if (result) {
      console.log("result", result);

      return {
        status: 1,
        message: "Text generated successfully.",
        data: result,
      };
    } else {
      return { status: 1, message: "Failed to genearte text." };
    }
  } catch (err) {
    console.log(err);
    return { status: 0, message: "Server Error", err: err };
  }
};

const updateTimezone = async (reqeust, verifyUser) => {
  try {
    let user = verifyUser;
    let postData = await reqeust.json();

    if (!postData.timezone) {
      return { status: 0, message: "timezone is required" };
    }

    let update = await userModel.findOneAndUpdate(
      { _id: user.id },
      { $set: { timezone: postData.timezone, loginfirst: false } },
      { new: true }
    );

    if (update) {
      return { status: 1, message: "timezone Added Successfully." };
    } else {
      return { status: 0, message: "Failed to update timezone.", err: err };
    }
  } catch (err) {
    return { status: 0, message: "Server Error", err: err };
  }
};

const generateImage = async (req, verifyUser) => {
  try {
    let postData = await req.json();
    const userDoc = await userModel.findById(verifyUser.id);
    if (!userDoc) {
      return { status: 0, message: "User not found." };
    }
    const { paymentDetail = {} } = userDoc;
    const { paymentType, renewalDate } = paymentDetail;
    let today = new Date();
    let renewal = renewalDate ? new Date(renewalDate) : null;
    // Check expired
    if (renewal && today > renewal) {
      if (paymentType === "freeUser") {
        return {
          status: 0,
          message:
            "Your free plan has expired. Please purchase a new plan to continue using our services.",
        };
      }
      return {
        status: 0,
        message:
          "Your current plan has expired. Please purchase a new plan to continue using our services.",
      };
    }
    let freeUserDoc = await serviceModel.findOne({ type: "freeUserSignUp" });
    let freeUserAccess = freeUserDoc?.data || freeUserSettings;
    if (freeUserAccess?.access?.editor_access == false) {
      return { status: 0, message: "You don't have access to create designs." };
    }
    const userRemainingCredit = userDoc.balance?.credit ?? 0;
    if (
      userRemainingCredit < 1 ||
      userRemainingCredit == undefined ||
      userRemainingCredit == null
    ) {
      return {
        status: 0,
        message: "You don't have any remaining credit left.",
      };
    }
    let result = await OpenAI.generateImageUsingPrompt(postData.prompt);
    if (result) {
      const updatedCredit = userRemainingCredit - 1;
      await userModel.findByIdAndUpdate(
        verifyUser.id,
        { $set: { "balance.credit": updatedCredit } },
        { new: true }
      );
      return {
        status: 1,
        message: "Image generated successfully.",
        url: result,
      };

    } else {
      return { status: 1, message: "Failed to genearte text." };
    }
  } catch (err) {
    return { status: 0, message: "Server Error", err: err };
  }
};
const addNewPost = async (request, verifyUser) => {
  try {
    const requestData = await request.json();
    let {
      postid,
      posts,
      socialMediaAccounts = [],
      stype = null,
      fromWhere = "create",
    } = requestData;
    const user = verifyUser?.id;
    if (fromWhere !== "bulk" && (stype === "post" || stype === "schedule")) {
      if (!socialMediaAccounts || socialMediaAccounts.length === 0) {
        return { status: 0, message: "Social media account is required" };
      }
    }
    const postdata = [];
    for (let i = 0; i < posts.length; i++) {
      const {
        _id,
        title,
        text,
        url,
        scheduleDate,
        timezone,
        mediaType,
        type,
        thumb,
      } = posts[i];
      let socialA = fromWhere === "bulk"
          ? posts[i].socialMediaAccounts
          : socialMediaAccounts;
      if (!url || url === "") {
        socialA = socialA.filter(
          (acc) => acc.type === "facebook" || acc.type === "linkedin" || acc.type === "reddit"
        );
      }
      const insData = {
        _id: _id || null,
        title,
        status: type == "schedule" ? "scheduled" : type == "post" ? "pending" : "initilized",
        userId: user,
        text,
        url,
        scheduleDate: scheduleDate ? new Date(scheduleDate) : new Date(),
        socialMediaAccounts: socialA,
        timeZone: timezone || {},
        postDate: new Date(),
        mediaType,
        thumb,
        type: fromWhere === "bulk" ? type : stype,
      };
      postdata.push(insData);
    }
    if (postdata.length === 0) {
      return {
        status: 0,
        message: "No valid social media accounts selected for posting.",
      };
    }
    const totalPostsToBePosted = postdata.filter(
      (p) => p.type === "post"
    ).length;
    const userDoc = await userModel
      .findById(user)
      .select("balance paymentDetail");
    if (!userDoc) {
      return { status: 0, message: "User not found." };
    }
    const { paymentDetail = {} } = userDoc;
    const { paymentType, renewalDate } = paymentDetail;
    let today = new Date();
    let renewal = renewalDate ? new Date(renewalDate) : null;
    if (renewal && today > renewal) {
      if (paymentType === "freeUser") {
        return {
          status: 0,
          message:
            "Your free plan has expired. Please purchase a new plan to continue using our services.",
        };
      }
      return {
        status: 0,
        message:
          "Your current plan has expired. Please purchase a new plan to continue using our services.",
      };
    }
    const userRemainingPosts = userDoc.balance?.post ?? 0;
    if (userRemainingPosts < 0 && userRemainingPosts !== -1) {
      return {
        status: 0,
        message: `You don't have any remaining posts. please purchase a plan to continue using our services.`,
      };
    }
    if (totalPostsToBePosted > userRemainingPosts && userRemainingPosts !== -1) {
      return {
        status: 0,
        message: `You have ${userRemainingPosts} post(s) left, but are trying to post ${totalPostsToBePosted}.`,
      };
    }
    let d3;
    if (postid) {
      d3 = await postModel.findOneAndUpdate(
        { _id: postid },
        { $set: postdata[0] },
        { new: true }
      );
      d3 = [d3];
    } else {
      // ✅ Handle creation and updates for bulk
      const newPosts = postdata.filter((p) => !p._id);
      const existingPosts = postdata.filter((p) => p._id);
      const createdPosts = await Promise.all(
        newPosts.map(async (p) => {
          const { _id, ...dataWithoutId } = p;
          return await postModel.create(dataWithoutId);
        })
      );
      const updatedPosts = await Promise.all(
        existingPosts.map((p) =>
          postModel.findOneAndUpdate({ _id: p._id }, { $set: p }, { new: true })
        )
      );
      d3 = [...updatedPosts, ...createdPosts];
    }
    if (totalPostsToBePosted > 0) {
      await userModel.updateOne(
        { _id: user ,"balance.post": { $ne: -1 }},
        { $inc: { "balance.post": -totalPostsToBePosted } }
      );
    }
    return { status: 1, message: "Post submitted successfully." };
  } catch (err) {
    console.error("Server error:", err);
    return { status: 0, message: "Server error", err: err };
  }
};

const getPostCount = async (request, verifyUser) => {
  try {
    let where = {};
    if (verifyUser.role == "User") {
      where.userId = new mongoose.Types.ObjectId(verifyUser.id);
    }
    const [pending, published, failed, scheduled, total] = await Promise.all([
      postModel.countDocuments({ userId: verifyUser.id, status: "pending" }),
      postModel.countDocuments({ userId: verifyUser.id, status: "Success" }),
      postModel.countDocuments({ userId: verifyUser.id, status: "Failed" }),
      postModel.countDocuments({ userId: verifyUser.id, type: "schedule" }),
      postModel.countDocuments({ userId: verifyUser.id }),
    ]);
    const d1 = {
      pending,
      published,
      failed,
      scheduled,
      total: total,
    };
    var graphData = [];
    var chartData = [];
    if (verifyUser.role == "User") {
      const facebook = await postModel.countDocuments({
        ...where,
        socialMediaAccounts: {
          $elemMatch: {
            type: "facebook",
          },
        },
      });
      d1.facebook = facebook;
      const linkedin = await postModel.countDocuments({
        ...where,
        socialMediaAccounts: {
          $elemMatch: {
            type: "linkedin",
          },
        },
      });
      d1.linkedin = linkedin;

      const instagram = await postModel.countDocuments({
        ...where,
        socialMediaAccounts: {
          $elemMatch: {
            type: "instagram",
          },
        },
      });
      d1.instagram = instagram;

      const pinterest = await postModel.countDocuments({
        ...where,
        socialMediaAccounts: {
          $elemMatch: {
            type: "pinterest",
          },
        },
      });
      d1.pinterest = pinterest;
      const youtube = await postModel.countDocuments({
        ...where,
        socialMediaAccounts: {
          $elemMatch: {
            type: "youtube",
          },
        },
      });
      d1.youtube = youtube;
      graphData = await postModel.aggregate([
        {
          $match: {
            ...where, // Apply your filters from the `where` object here
          },
        },
        { $unwind: "$socialMediaAccounts" },
        {
          $group: {
            _id: {
              month: { $month: "$postDate" }, // Extract the month from the `postDate` field
              type: "$socialMediaAccounts.type", // Group by social media type
            },
            count: { $sum: 1 }, // Count the number of posts in each group
          },
        },
        {
          $sort: {
            "_id.month": 1, // Sort the results by month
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
      const platforms = [
        "Facebook",
        "Instagram",
        "LinkedIn",
        "Pinterest",
        "YouTube",
      ];
      chartData = months.map((month, index) => {
        const monthData = { month }; // Start with month name
        platforms.forEach((platform) => {
          const platformType = platform.toLowerCase(); // Convert to lowercase for matching
          const dataEntry = graphData.find(
            (data) =>
              data._id.month === index + 1 && data._id.type === platformType
          );
          monthData[platform] = dataEntry ? dataEntry.count : 0; // Populate count or default to 0
        });
        return monthData;
      });
    } else {
      where = { where: { role: "User" } };
      const users = await userModel.find(where).countDocuments();
      console.log(users);
      d1.users = users;
    }
    where = { where: { status: "pending" } };
    const post = await postModel.find({ where });
    d1.post = post;
    let totalAccount = await socialAccount
      .find({ userId: verifyUser.id })
      .countDocuments();
    let activeAccount = await socialAccount
      .find({ userId: verifyUser.id, status: { $ne: false } })
      .countDocuments();
    d1.totalAccount = totalAccount;
    d1.activeAccount = activeAccount;
    d1.inActiveAccount = totalAccount - activeAccount;
    return { status: 1, message: "", data: d1, graphData: chartData };
  } catch (err) {
    console.log(err);
    return { status: 0, message: "Server error", err: err };
  }
};

const getNotification = async (request, verifyUser) => {
  try {
    let { page = 1, limit = 10 } = await request.json();
    let where = {};
    const verifyUser = request.verifyUser;
    if (verifyUser.role == "User") {
      where.userId = verifyUser.id;
    }
    const sort = "desc";
    const noti = await notificationModel
      .find(where)
      .populate("userId", "name email profile_image")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: sort === "asc" ? 1 : -1 });

    let count = await notificationModel.find(where).countDocuments();
    let pageCounts = Math.ceil(count / limit);

    return {
      status: 1,
      message: "",
      data: noti,
      totalRecords: count,
      pageCounts,
      currentPage: page,
      perPage: noti.length,
    };
  } catch (error) {
    console.error("Error in getNotification:", error.message);
    return {
      status: 0,
      message: "An error occurred while fetching notification.",
      error: error.message,
    };
  }
};

const updatePost = async (request, verifyUser) => {
  try {
    let user = verifyUser;

    let { target, data } = await request.json();

    let d2 = { ...data };
    d2.mediaType = d2?.type || "";
    d2.type = "";
    d2.status = "pending";

    let where = { _id: target, userId: user.id };

    let checkUser = await postModel.find(where);
    if (!checkUser) {
      return { status: 0, message: "Post not found." };
    }

    let a9 = await postModel.findOneAndUpdate(
      { _id: target },
      { $set: d2 },
      { new: true, runValidators: true }
    );

    if (a9) {
      return { status: 1, message: "Post updated successfully.", data: a9 };
    } else {
      return { status: 0, message: "Update failed." };
    }
  } catch (err) {
    console.error("Error:", err);
    return { status: 0, message: "Server error", error: err.message };
  }
};

const getCalendarPost = async (req, verifyUser) => {
  try {
    let { date=null, month="", status=false, postid=null } = await req.json();
    let user = verifyUser;

    let where = { userId: new mongoose.Types.ObjectId(user.id) };
    if (month) {
      let parsedDate = new Date(month);
      let startDate = new Date(
        parsedDate.getFullYear(),
        parsedDate.getMonth(),
        1
      );
      let endDate = new Date(
        parsedDate.getFullYear(),
        parsedDate.getMonth() + 1,
        1
      );

      where.scheduleDate = { $gte: startDate, $lt: endDate };
    }
    if (date) {
      const startTime = new Date(date);
      startTime.setHours(0, 0, 0, 1);

      const endTime = new Date(date);
      endTime.setHours(23, 59, 59, 999);
      where.scheduleDate = { $gte: startTime, $lt: endTime };
    }

    if (status) {
      where.status = status;
    }

    if (postid) {
      where._id = new mongoose.Types.ObjectId(postid);
    }

    let match = [
      {
        $match: where,
      },
      {
        $unwind: "$socialMediaAccounts",
      },
      {
        $set: {
          "socialMediaAccounts._id": {
            $toObjectId: "$socialMediaAccounts._id",
          },
        },
      },
      {
        $lookup: {
          from: "social_accounts",
          localField: "socialMediaAccounts._id",
          foreignField: "_id",
          as: "socialAccountDetails",
        },
      },
      {
        $unwind: {
          path: "$socialAccountDetails",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $group: {
          _id: "$_id",
          title: { $first: "$title" },
          text: { $first: "$text" },
          url: { $first: "$url" },
          scheduleDate: { $first: "$scheduleDate" },
          status: { $first: "$status" },
          userId: { $first: "$userId" },
          postDate: { $first: "$postDate" },
          type: { $first: "$type" },
          thumb: { $first: "$thumb" },
          mediaType: { $first: "$mediaType" },
          socialMediaAccounts: {
            $push: {
              _id: "$socialMediaAccounts._id",
              type: "$socialMediaAccounts.type",
              data: "$socialMediaAccounts.data",
              details: {
                name: "$socialAccountDetails.data.name",
                email: "$socialAccountDetails.data.email",
                profile_image: "$socialAccountDetails.data.profile_image",
              },
            },
          },
        },
      },
    ];
    const posts = await postModel.aggregate(match);

    return { status: 1, message: "", data: posts };
  } catch (e) {
    console.log({ e });
    return { status: 0, message: "Internal server error", err: e };
  }
};

const getPostList = async (request) => {
  try {
    const searchParams = request.nextUrl.searchParams;
    let keys = searchParams.get("keys") || "";
    let page = parseInt(searchParams.get("page") || "1", 10);
    let limit = parseInt(searchParams.get("limit") || "10", 10);
    let keyword = searchParams.get("keyword") || "";
    let sort = searchParams.get("sort") || "";
    let target = searchParams.get("target") || "";
    let type = searchParams.get("type") || "";
    let platform = searchParams.get("platform") || "";
    let postStatus = searchParams.get("status") || "";

    let where = {};
    const verifyUser = request.verifyUser;

    if (verifyUser.role == "User") {
      where.userId = verifyUser.id;
    }
    if (target) {
      where._id = target;
    }
    if (type != "") {
      where.type = type;
    } else {
      where.type = { $ne: "draft" };
    }
    if (postStatus != "") {
      where.status = postStatus;
    }

    if (platform != "") {
      where.socialMediaAccounts = { $elemMatch: { type: platform } };
    }

    sort = "desc";

    if (keyword && keyword.trim() != "") {
      where["$or"] = [
        { title: { $regex: new RegExp(searchParams.get("keyword"), "i") } },
      ];
    }
    const posts = await postModel
      .find(where)
      .populate("userId", "name email profile_image")
      .skip((page - 1) * limit)
      .limit(limit)
      .sort(sort ? { postDate: sort === "asc" ? 1 : -1 } : {});
    let count = await postModel.find(where).countDocuments();
    let pageCounts = Math.ceil(count / limit);
    return {
      status: 1,
      message: "",
      data: posts,
      totalRecords: count,
      pageCounts: pageCounts,
      currentPage: page,
      perPage: posts.length,
    };
  } catch (error) {
    console.error("Error in getPostList:", error.message);
    return {
      status: 0,
      message: "An error occurred while fetching posts.",
      error: error.message,
    };
  }
};
const sendToGetResponse = async (email, name) => {
  const listID = process.env.GET_RESPONSE_LIST_ID;
  const token = process.env.GET_RESPONSE_TOKEN;
  const data = {
    campaign: { campaignId: listID },
    email: email,
    name: name,
    dayOfCycle: 0,
  };
  const headers = {
    "X-Auth-Token": `api-key ${token}`,
    "Content-Type": "application/json",
  };
  try {
    const response = await fetch("https://api.getresponse.com/v3/contacts", {
      method: "POST",
      headers: headers,
      body: JSON.stringify(data),
    });
    if (response.ok) {
      const responseBody = await response.text();
      if (!responseBody) {
        console.error("GetResponse response is empty.");
        return;
      }
      const responseData = JSON.parse(responseBody);
      console.log("GetResponse Success:", responseData);
    } else {
      console.error("GetResponse Error:", response.status, response.statusText);
    }
  } catch (error) {
    console.error("GetResponse Error:", error.message);
  }
};
const subscribeToMailingList = async (request, verifyUser) => {
  try {
    let { email } = await request.json();
    await sendToGetResponse(email, "");
    return {
      status: 1,
      message: "Subscribe Successfully.",
    };
  } catch (error) {
    console.error("Error in checkUserAccess:", error.message);
    return {
      status: 0,
      message: "An error occurred while fetching user access.",
      error: error.message,
    };
  }
};
const submitContactForm = async (request, verifyUser) => {
  try {
    let { formData } = await request.json();
    if (!formData || !formData.email) {
      return {
        status: 0,
        message: "Email is required.",
      };
    }
    const d = await formModel.create({
      name: formData.name || "",
      email: formData.email,
      message: formData.message || "",
      subject: formData.subject || "Contact Form Submission",
    });
    console.log("Contact form submitted successfully.");
    if (d) {
      return {
        status: 1,
        message: "Contact form submitted successfully.",
      };
    } else {
      return {
        status: 0,
        message: "Error in form submission.",
      };
    }
  } catch (error) {
    console.error("Error in checkUserAccess:", error.message);
    return {
      status: 0,
      message: ".",
      error: error.message,
    };
  }
};

const getPredefinedContent = async (request) => {
  try {
    const verifyUser = request.verifyUser;
    const searchParams = request.nextUrl.searchParams;

    const keyword = searchParams.get("keyword") || "";
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const contentType = searchParams.get("contentType") || "User";
    const skip = (page - 1) * limit;

    const keywordFilter = keyword.trim()
      ? {
        $or: [
          { title: { $regex: new RegExp(keyword, "i") } },
          { description: { $regex: new RegExp(keyword, "i") } },
        ],
      }
      : {};

    let content = [];
    let totalRecords = 0;

    if (verifyUser.role === "User") {
      if (contentType === "User") {
        const query = {
          ...keywordFilter,
          userId: verifyUser.id,
        };
        content = await PredefinedModel.find(query)
          .sort({ createdAt: -1 })
          .limit(limit)
          .skip(skip);
        totalRecords = await PredefinedModel.countDocuments(query);
      } else if (contentType === "Admin") {
        const query = {
          ...keywordFilter,
          role: "Admin",
          status: true,
        };
        content = await PredefinedModel.find(query)
          .sort({ createdAt: -1 })
          .limit(limit)
          .skip(skip);
        totalRecords = await PredefinedModel.countDocuments(query);
      }
    } else if (verifyUser.role === "Admin") {
      const query = {
        ...keywordFilter,
        role: "Admin",
      };
      content = await PredefinedModel.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip);
      totalRecords = await PredefinedModel.countDocuments(query);
    }

    return {
      status: 1,
      message: "",
      data: content,
      totalRecords,
      limit,
      page,
    };
  } catch (error) {
    console.error("Error in getPredefinedContent:", error.message);
    return {
      status: 0,
      message: "An error occurred while fetching posts.",
      error: error.message,
    };
  }
};

const deletePost = async (req) => {
  try {
    let { posts } = await req.json();

    if (posts.length) {
      for (let i = 0; i < posts.length; i++) {
        const post = posts[i];
        let deleted = await postModel.deleteOne({ _id: post });
      }
      return { status: 1, message: "Post deleted successfully." };
    }
  } catch (err) {
    console.log(err);
    return { status: 0, message: "Internal server error", err: err.message };
  }
};

const postByMonth = async (req) => {
  try {
    const start = req.nextUrl.searchParams.get("start");
    const end = req.nextUrl.searchParams.get("end");
    // const { start, end } = await req.nextUrl.searchParams;

    let verifyUser = verifyUser?.id;
    var user = req.verifyUser;
    let data = await postModel.aggregate([
      {
        $match: {
          scheduleDate: {
            $gte: new Date(start),
            $lt: new Date(end),
          },
          userId: user.id,
        },
      },
      {
        $group: {
          _id: { $month: "$scheduleDate" },
          data: { $push: "$$ROOT" },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          month: "$_id",
          count: 1,
          data: 1,
        },
      },
      {
        $sort: { month: 1 },
      },
    ]);
    console.log(data);
    return { status: 1, message: "", data: data };
  } catch (err) {
    console.log(err);
    return { status: 0, message: "Internal server error", err: err.message };
  }
};

const saveasDraft = async (request, verifyUser) => {
  try {
    let requestData = await request.json();
    console.log("requestData", requestData);
    let user = verifyUser;
    const { title, url, text, type, thumb, cid } = requestData;
    console.log(title);
    console.log(url);
    console.log(text);
    console.log(type);
    console.log(thumb);
    console.log("request.json", request.json);

    try {
      if (cid) {
        const newDraft = {
          title: title,
          url: url,
          text,
          mediaType: type,
          userId: user.id,
          type: "draft",
          thumb,
        };
        console.log(newDraft);
        let where = { _id: mongoose.Types.ObjectId(cid) };
        let d4 = await postModel.findOneAndUpdate(
          where,
          { $set: newDraft },
          { new: true }
          // userId:{_id:user.cid},
        );
        console.log("Updated Draft:", d4);

        if (d4) {
          return { status: 1, message: "Post saved as draft", d4 };
        }
      } else {
        var newDraft = {
          title: title,
          text,
          url: url,
          createdAt: new Date(),
          mediaType: type,
          userId: user.id,
          type: "draft",
          thumb,
        };
        console.log("newDraft", newDraft);
        const inserted = await postModel.create(newDraft);
        console.log(inserted);
        if (inserted) {
          return { status: 1, message: "Post saved as draft", newDraft };
        }
      }
    } catch (e) {
      console.log(e);
    }
  } catch (error) {
    return { status: 0, message: "internal server error", err: error.message };
  }
};

const getSocialAccounts = async (req, verifyUser) => {
  try {
    let user = verifyUser;
    let acc = await socialAccount.find({ userId: user.id });
    if (acc) {
      return { status: 1, message: "", data: acc };
    } else {
      return { status: 0, message: "No Data found" };
    }
  } catch (err) {
    return { status: 0, message: "internal server error", err: err.message };
  }
};

const uploadProfile = async (req, verifyUser) => {
  try {
    const formData = await req.formData();
    let user = verifyUser;
    console.log("user", user);

    let where = { _id: user.id };
    console.log("where", where);

    let acc = await userModel.findOne(where);
    console.log("acc", acc);
    if (!acc) {
      return { status: 0, message: "User not found" };
    }

    const file = formData.get("file");
    console.log("file", file);
    if (!file) {
      return { status: 0, message: "No file received" };
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    console.log("buffer", buffer);

    const filename = file.name.replace(/\s+/g, "_");
    console.log("filename", filename);

    const folder = `users-data/${user.id}/postimages`;
    console.log("folder", folder);

    try {
      const uploadedFiles = await awsFunctions.uploadFromFileToS3({
        files: [{ buffer, originalname: filename }],
        folder,
      });

      if (uploadedFiles.length > 0) {
        const profileImageKey = uploadedFiles[0].Key;
        console.log("profileImageKey", profileImageKey);

        console.log("folder", folder);

        const updatedUser = await userModel.findOneAndUpdate(
          where,
          { $set: { profile_image: profileImageKey } },
          { new: true }
        );
        console.log("updateUser", updatedUser);
        return {
          status: 1,
          message: "File uploaded successfully",
          data: { profile_image: folder },
        };
      } else {
        throw new Error("No files uploaded to S3");
      }
    } catch (error) {
      console.error("AWS Upload Error:", error);
      return {
        status: 0,
        message: "Something went wrong during S3 upload",
        error: error.message,
      };
    }
  } catch (error) {
    console.error("Internal server error:", error);
    return { status: 0, message: "Something went wrong", error: error.message };
  }
};
// const uploadProfile = async (req, verifyUser) => {
//     try {
//         let user = verifyUser;
//         console.log("user", user);

//         let where = {
//             _id: user.id
//         };
//         console.log("where", where);

//         let acc = await userModel.findOne(where);
//         console.log("acc", acc);
//         if (!acc) {
//             return { status: 0, message: "User not found" }
//         }

//         const formData = await req.formData();

//         console.log("formData", formData);

//         const file = formData.get("file");
//         console.log("file", file);

//         if (!file) {
//             return { status: 0, message: "No file received" }
//         }

//         const buffer = Buffer.from(await file.arrayBuffer());
//         console.log("buffer", buffer);

//         let filename = file.name.replaceAll(" ", "_");
//         console.log("filename", filename);

//         const folderPath = `public/postimages/${user.id}/uploads/`;

//         const fs = require('fs');
//         const path = require('path');
//         const fullPath = path.join(process.cwd(), folderPath, filename);

//         fs.mkdirSync(path.dirname(fullPath), { recursive: true });

//         try {
//             const h8 = await fs.promises.writeFile(fullPath, buffer);
//             console.log("folder", folderPath);
//             return { status: 1, message: "File uploaded successfully", h8 };
//         } catch (e) {
//             console.log("e", e);
//             return { status: 0, message: "Something went wrong", err: e.message };
//         }
//     } catch (error) {
//         console.error("Internal server error:", error);
//         return { status: false, message: "Something went wrong during upload", error: error.message };
//     }
// };


const addMediaToLibrary = async (request, verifyUser) => {
  try {
    const formData = await request.formData();
    const mediaType = formData.get("mediaType");
    const type = formData.get("type");
    const elementType = formData.get("elementType");
    let tagsRaw = formData.get("tags") || "";
    let thumb = formData.get("thumb") || "";
    let file = formData.get("file");
    let categoryId = formData.get("categoryId");
    let isAssets = formData.get("isAssets") || null;
    const height = formData.get("height") || null;
    const width = formData.get("width") || null;
    const duration = formData.get("duration") || null;
    const user = verifyUser;

    if (!mediaType) return { status: 0, message: "mediaType is required" };
    const acc = await userModel.findOne({ _id: user.id });
    if (!acc) return { status: 0, message: "User not found" };

    const mediaFolders = {
      image: ["images", process.env.ALLOW_IMAGE],
      video: ["videos", process.env.ALLOW_VIDEO],
      audio: ["audios", process.env.ALLOW_AUDIO],
    };

    if (isAssets && mediaType !== "image") {
      return { status: 0, message: "Only images are allowed for assets" };
    }

    if (!mediaFolders[mediaType]) {
      return { status: 0, message: "Invalid media type" };
    }

    if (!file) return { status: 0, message: "No file received" };

    // Validate extension
    const fileExt = file.name.split(".").pop().toLowerCase();
    const allowedExtensions = (mediaFolders[mediaType][1] || "")
      .split(",")
      .map((ext) => ext.trim().replace(/^\./, "").toLowerCase());

    if (!allowedExtensions.includes(fileExt)) {
      return { status: 0, message: `.${fileExt} files are not allowed.` };
    }

    const folder = `${isAssets ? "assets" : `users-data/${user.id}`}/${mediaFolders[mediaType][0]
      }`;
    const filename = `${mediaFolders[mediaType][0]}_${Date.now()}.${fileExt}`;
    console.log("Uploading file:", file);
    const buffer = Buffer.from(await file.arrayBuffer());

    const files = [
      {
        buffer,
        originalname: filename,
        mimetype:
          file.type ||
          (mediaType === "video" ? "video/mp4" : "application/octet-stream"),
      },
    ];

    let metaData = {};
    if (height) metaData.height = height
    if (duration) metaData.duration = duration
    if (width) metaData.width = width
    if (mediaType === "video") {
      if (thumb && typeof thumb.arrayBuffer === "function") {
        try {
          const thumbBuffer = Buffer.from(await thumb.arrayBuffer());
          const thumbName = `thumb_${Date.now()}.jpg`;
          files.push({
            buffer: thumbBuffer,
            originalname: thumbName,
            mimetype: "image/jpeg",
          });
        } catch (error) {
          console.error("Error processing passed video thumbnail:", error);
        }
      } else {
        console.warn("No thumbnail provided for video.");
      }
    }
    if (mediaType === "audio") {
      return { status: 0, message: "Unsupported Media Type." };
    }
    let uploadedFiles;
    try {
      console.log("Uploading files to S3...");
      console.log("Files to upload:", files);
      uploadedFiles = await awsFunctions.uploadFromFileToS3({
        files,
        folder,
      });
    } catch (error) {
      console.error("S3 Upload Error:", error);
      return { status: 0, message: "File upload failed", error: error.message };
    }

    if (!uploadedFiles || uploadedFiles.length === 0) {
      return { status: 0, message: "File upload failed" };
    }
    console.log("Files uploaded to S3:", uploadedFiles);
    const filePath = uploadedFiles[0].Key;
    thumb = uploadedFiles.length > 1 ? uploadedFiles[1].Key : uploadedFiles[0].Key;
    let tags = [];
    if (tagsRaw) {
      try {
        tags = JSON.parse(tagsRaw);
      } catch (err) {
        console.error("Error parsing tags:", err);
      }
    }

    const insData = {
      title: uploadedFiles[0].originalname,
      path: filePath,
      type: mediaType,
      tag: tags,
      elementType,
      meta: metaData,
      userId: user.id,
      platformType: "local",
      ...(thumb && { thumb }),
      ...(categoryId && { categoryId }),
      ...(type && { type }),
    };
    let uploadRes;
    if (isAssets) {
      uploadRes = await assestModel.create(insData);
    } else {
      uploadRes = await mediaModel.create(insData);
    }

    return {
      status: 1,
      data: uploadRes,
      message: isAssets
        ? "Asset uploaded successfully."
        : "Media uploaded successfully.",
    };
  } catch (error) {
    console.error("Error in addMediaToLibrary:", error);
    return {
      status: 0,
      message: "Internal server error",
      error: error.message,
    };
  }
};

const deleteMediaFromLibrary = async (request, verifyUser) => {
  try {
    const searchParams = request.nextUrl.searchParams;
    const target = searchParams.get("target");

    if (!target) {
      return { status: 0, message: "Missing target parameter." };
    }

    const isAdmin = verifyUser.role === "Admin";
    const type = isAdmin ? "Asset" : "Media";
    const mModel = isAdmin ? assestModel : mediaModel;

    const data = await mModel.findById(target);
    if (!data) {
      return { status: 0, message: `${type} not found.` };
    }

    const path = data.path;
    if (path) {
      await awsFunctions.removeFileFromS3({
        isMultiple: true,
        filePath: [path],
      });
    }
    await mModel.deleteOne({ _id: data._id });
    return { status: 1, message: `${type} deleted successfully.` };
  } catch (error) {
    console.error("Delete Media Error:", error);
    return { status: 0, message: "Internal server error." };
  }
};

const getAssests = async (request, verifyUser) => {
  try {
    const searchParams = request.nextUrl.searchParams;
    const keys = searchParams.get("keys") || "";

    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const keyword = searchParams.get("keyword") || "";
    // const sort = searchParams.get("sort") || "";
    const page = searchParams.get("page") || "";
    const type = searchParams.get("type");
    const categoryId = searchParams.get("categoryId");
    const isAssets = null;

    let where = { user: verifyUser?.id };
    console.log("where", where);

    if (isAssets) {
      where.categoryId = { $exists: true };
      delete where.user;
    }

    if (keyword.trim() !== "") {
      where["$or"] = [
        { title: { $regex: new RegExp(keyword, "i") } },
        { tag: { $regex: new RegExp(keyword, "i") } },
      ];
    }

    if (type === "post") {
      where.path = { $not: /svg/ };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    delete where.user;
    if (verifyUser?.role === "User") {
      where.status = 1;
    } else {
      where.elementType = { $exists: false };
    }

    const mediaResults = await assestModel
      .find(where, keys)
      .limit(limit)
      .skip((page - 1) * limit);
    // .sort(sort);
    console.log("mediaResults", mediaResults);
    const totalRecords = await assestModel.countDocuments(where);
    console.log("totalRecords", totalRecords);

    return {
      status: 1,
      message: "",
      data: mediaResults,
      totalRecords,
      fetchedRecords: mediaResults.length,
    };
  } catch (error) {
    console.error("Error in get assests", error);
    return {
      status: 0,
      message: "Internal server error",
      error: error.message,
    };
  }
};

const removeMedia = async (req, verifyUser) => {
  try {
    const searchParams = req.nextUrl.searchParams;
    let target = searchParams.get("target");

    if (!target) {
      return { status: 0, message: "Target (User ID) is required" };
    }

    if (!mongoose.Types.ObjectId.isValid(target)) {
      return { status: 0, message: "Invalid ObjectId format" };
    }

    const data = await assestModel.findById(target);
    if (!data) {
      return { status: 0, message: "Asset not found" };
    }

    await assestModel.findByIdAndDelete(target);

    return { status: 1, message: "Asset deleted successfully" };
  } catch (error) {
    console.log(error);
    return { status: 0, message: "Something went wrong", err: error.message };
  }
};

// const updateDetail =async (req,verifyUser)=>{
//     try{

//         // const requestData = req.json();
//         // console.log("requestData",requestData);

//         const {name, mobile, password} = await req.json();
//         console.log(name,mobile,password);

//         let Checkname = await userModel.findOne({name:name})
//         console.log("Checknamec",Checkname)

//         if(!Checkname){
//             return {status:0,message:"Name is required"}
//         }

//         let Checkmobile= await userModel.findOne(mobile)
//         console.log("Checknamec",Checkmobile)

//         if(!Checkmobile){
//             return {status:0,message:"Contact is required"}
//         }

//         let userid = verifyUser.id
//         let user = await userModel.findOne({ '_id': userid })
//         console.log("user",user)
//         if(user){
//             let detail={
//                 name: name,
//                mobile:mobile
//            }
//            if(password)
//             {
//                 let newPassword=await md5(password)
//                 detail.password=newPassword
//             }

//         let result =  await userModel.findOneAndUpdate(
//             {   _id : user.id },{ $set :detail},{ upsert: true }
//         )
//         if(result){
//            return{status: 1, message:"Profile updated successfully."}
//         }else{
//            return {   status:0,   message:"Something went wrong ."}
//         }
//     }

//     }catch(e){
//         console.error("Error in removeMedia:", e);
//         return { status: 0, message: "Internal server error", error: e.message };

//     }

// }

const updateDetail = async (req, verifyUser) => {
  try {
    const { name, mobile, password, country } = await req.json();
    if (!name) {
      return { status: 0, message: "Name is required" };
    }

    const userId = verifyUser.id;
    let user = await userModel.findById(userId);
    if (!user) {
      return { status: 0, message: "User not found" };
    }
    const updateData = {
      name,
      mobile,
      country,
    };
    if (password) {
      updateData.password = await md5(password);
    }
    const updatedUser = await userModel.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true }
    );
    if (updatedUser) {
      return {
        status: 1,
        message: "Profile updated successfully.",
        data: updatedUser,
      };
    } else {
      return { status: 0, message: "Failed to update profile." };
    }
  } catch (error) {
    console.error("Error in updateDetail:", error);
    return {
      status: 0,
      message: "Internal server error",
      error: error.message,
    };
  }
};

const createpredefinedContent = async (req, verifyUser) => {
  try {
    const requestData = await req.json();
    const { title, description, target } = requestData;

    if (target && !mongoose.Types.ObjectId.isValid(target)) {
      return { status: 0, message: "Invalid ID format" };
    }

    if (target) {
      console.log(target);
      const updated = await PredefinedModel.findOneAndUpdate(
        { _id: target },
        { $set: { title, description } },
        { new: true }
      );
      if (updated) {
        return {
          status: 1,
          message: "Predefined content updated successfully",
          data: updated,
        };
      } else {
        return {
          status: 0,
          message: "No matching predefined content found for update",
        };
      }
    } else {
      const data = {
        title,
        description,
        userId: verifyUser.id,
        role: verifyUser.role,
        status: true,
      };

      const created = await PredefinedModel.create(data);
      return {
        status: 1,
        message: "Predefined content created successfully",
        data: created,
      };
    }
  } catch (e) {
    console.log("Error:", e);
    return { status: 0, message: "Internal server error" };
  }
};

const copyPredefinedContent = async (req, verifyUser) => {
  try {
    const requestData = await req.json();
    const { userId, contentId } = requestData;

    if (contentId && !mongoose.Types.ObjectId.isValid(contentId)) {
      return { status: 0, message: "Invalid ID format" };
    }

    if (contentId) {
      let content = await PredefinedModel.findOne({ _id: contentId });

      if (content) {
        let newContent = {
          ...content.toObject(),
          userId: new mongoose.Types.ObjectId(userId),
          role: verifyUser.role,
          _id: undefined,
          createdAt: undefined,
          updatedAt: undefined,
        };

        const created = await PredefinedModel.create(newContent);
        return {
          status: 1,
          message: "Predefined content created successfully",
          data: created,
        };
      } else {
        return {
          status: 0,
          message: "No matching predefined content found",
        };
      }
    } else {
      return {
        status: 0,
        message: "Content ID is required",
      };
    }
  } catch (e) {
    console.log("Error:", e);
    return { status: 0, message: "Internal server error" };
  }
};

export const saveImageToMedia = async (req, verifyUser) => {
  try {
    const postData = await req.json();

    if (!postData.url) return { status: 0, message: "File url is required" };
    if (!postData.platformType) return { status: 0, message: "platformType is required" };
    if (!postData.mediaType) return { status: 0, message: "mediaType is required" };

    const user = verifyUser;
    const acc = await userModel.findById(user.id);
    if (!acc) return { status: 0, message: "User not found" };

    const imageUrl = postData.url;
    const thumbUrl = postData.thumb || null;
    const platformType = postData.platformType;
    const mediaType = postData.mediaType;
    const meta = postData.meta || null;
    const tags = postData.tags || null;
    const elementType = postData.elementType || null;

    const mediaFolders = {
      image: ["images", process.env.ALLOW_IMAGE],
      video: ["videos", process.env.ALLOW_VIDEO],
      audio: ["audios", process.env.ALLOW_AUDIO],
    };
    if (!mediaFolders[mediaType]) return { status: 0, message: "Invalid media type" };

    // Download main file
    const { buffer } = await downloadMediaFile(imageUrl);
    if (!buffer || !Buffer.isBuffer(buffer)) return { status: 0, message: "Invalid media buffer." };

    // Detect file type & MIME
    const { ext, mime } = getFileType(imageUrl, buffer);

    // Generate unique filename
    const filename = `${mediaFolders[mediaType][0]}_${Date.now()}.${ext}`;

    // Folder path
    const folder = user.role === "Admin"
      ? `assets/${mediaFolders[mediaType][0]}`
      : `users-data/${user.id}/${mediaFolders[mediaType][0]}`;

    // Handle thumbnail
    let thumbBuffer = null;
    let thumbName = null;
    if (thumbUrl) {
      const thumbDownload = await downloadMediaFile(thumbUrl);
      if (thumbDownload?.buffer && Buffer.isBuffer(thumbDownload.buffer)) {
        thumbBuffer = thumbDownload.buffer;
        const thumbType = getFileType(thumbUrl, thumbBuffer);
        thumbName = `thumb_${Date.now()}.${thumbType.ext}`;
      }
    }

    // Upload files to S3
    let uploadedFiles;
    try {
      uploadedFiles = await awsFunctions.uploadFromFileToS3({
        files: [
          { buffer, originalname: filename, ContentType: mime },
          ...(thumbBuffer ? [{ buffer: thumbBuffer, originalname: thumbName, ContentType: "image/jpeg" }] : []),
        ],
        folder,
      });
    } catch (error) {
      console.error("S3 Upload Error:", error);
      return { status: 0, message: "File upload failed", error: error.message };
    }

    if (!uploadedFiles || uploadedFiles.length === 0) {
      return { status: 0, message: "File upload failed" };
    }

    const filePath = uploadedFiles[0].Key;
    const fileName = uploadedFiles[0].originalname;
    const thumb = thumbBuffer ? uploadedFiles[1]?.Key : filePath;
    // Save to DB
    const insData = {
      title: fileName,
      path: filePath,
      thumb: thumb,
      type: mediaType,
      platformType,
      tag: tags,
      elementType,
      meta,
      userId: user.id,
    };
    if (thumb) insData.thumb = thumb;
    const insertedData = await mediaModel.create(insData);
    return {
      status: 1,
      data: insertedData,
      message: "Media uploaded successfully.",
    };
  } catch (err) {
    console.error("saveImageToMedia Error:", err);
    return { status: 0, message: "Server Error", err: err.message };
  }
};

const CATEGORY_LIST = [
  'Textures',
  'Food',
  'Architecture',
  'Abstract',
  'Nature',
  'People',
  'Animals',
  'Travel',
  'Fashion',
  'Technology'
]




export const searchImages = async (request, verifyUser) => {
  try {
    const searchParams = request.nextUrl.searchParams;
    const keyword = searchParams.get("keyword") || "";
    const platform = searchParams.get("platform") || "";
    const type = searchParams.get("type") || "image";
    const page = parseInt(searchParams.get("page")) || 1;
    const categoryMode = searchParams.get("category") === "true";

    if (!platform) {
      return { status: 0, message: "Platform is required" };
    }


    const servicedata = await serviceModel.findOne({ type: "apikey" });
    if (!servicedata) return { status: 0, message: "API key not found" };

    const apiKeys = servicedata.data;

    let url = "";
    let headers = {};
    let params = {};

    // ------------------------
    // Default keyword if empty
    // ------------------------
    const defaultKeywordMap = {
      pixabay: "popular",
      unsplash: "nature",
      pexels: "popular",
    };
    const actualKeyword = keyword || defaultKeywordMap[platform];

    // Minimum limits (category = 8, normal = 20)
    const perPage = categoryMode
      ? 8
      : parseInt(searchParams.get("limit")) || 20;

    // -----------------------------------
    // 🌐 PLATFORM CONFIGURATION
    // -----------------------------------
    switch (platform) {
      case "pixabay":
        if (!apiKeys.pixabayKey)
          return { status: 0, message: "Pixabay API key missing" };
        url =
          type === "video"
            ? "https://pixabay.com/api/videos/"
            : "https://pixabay.com/api/";
        params = {
          key: apiKeys.pixabayKey,
          q: actualKeyword,
          per_page: perPage,
          page,
        };
        break;
      case "unsplash":
        if (!apiKeys.unsplashKey)
          return { status: 0, message: "Unsplash API key missing" };

        if (type === "video") {
          return { status: 0, message: "Unsplash does not support videos" };
        }

        url = "https://api.unsplash.com/search/photos";

        headers = {
          Authorization: `Client-ID ${apiKeys.unsplashKey}`,
        };

        params = {
          query: actualKeyword,
          per_page: perPage,
          page,
          order_by: "relevant",
        };
        break;

      case "pexels":
        if (!apiKeys.pexelsKey)
          return { status: 0, message: "Pexels API key missing" };

        url =
          type === "video"
            ? "https://api.pexels.com/videos/search"
            : keyword
              ? "https://api.pexels.com/v1/search"
              : "https://api.pexels.com/v1/curated";

        headers = { Authorization: apiKeys.pexelsKey };

        params = keyword
          ? {
            query: actualKeyword,
            per_page: perPage,
            page,
          }
          : {
            per_page: perPage,
            page,
          };
        break;

      default:
        return { status: 0, message: `Unsupported platform: ${platform}` };
    }


    if (categoryMode) {
      const categoryRequests = CATEGORY_LIST.map((cat) => {
        let catParams = { ...params };

        if (platform === "pexels") catParams.query = cat;
        if (platform === "unsplash") catParams.query = cat;
        if (platform === "pixabay") catParams.q = cat;

        const qs = new URLSearchParams(catParams);

        return fetch(`${url}?${qs}`, { headers })
          .then((r) => r.json())
          .then((data) => ({ cat, data: formatResponse(platform, data, type) }))
          .catch(() => ({ cat, data: [] })); // fail safe
      });
      const results = await Promise.all(categoryRequests);
      const categories = {};
      results.forEach((item) => {
        categories[item.cat] = item.data;
      });

      return {
        status: 1,
        message: "Category search successful",
        categories,
      };
    }

    const qs = new URLSearchParams(params);

    const response = await fetch(`${url}?${qs}`, { headers });
    const data = await response.json();

    let total = 0;
    if (platform === "pixabay") total = data.totalHits || 0;
    if (platform === "unsplash") total = data.total || 0;
    if (platform === "pexels") total = data.total_results || 0;

    return {
      status: 1,
      total,
      data: formatResponse(platform, data, type),
      message: "Search image successful",
    };
  } catch (error) {
    return { status: 0, message: error.message };
  }
};


export const formatResponse = (platform, responseData, type) => {
  switch (platform) {
    case "pixabay":
      if (type === "video") {
        return responseData.hits.map((video) => ({
          id: video.id,
          url: video.videos.medium.url,
          thumb: video.videos.tiny.thumbnail,
          tags: video.tags,
          width: video.videos.medium.width,
          height: video.videos.medium.height,
          size: video.videos.medium.size,
          type,
        }));
      }
      return responseData.hits.map((image) => ({
        id: image.id,
        url: image.largeImageURL,
        thumb: image.previewURL,
        tags: image.tags,
        width: image.imageWidth,
        height: image.imageHeight,
        size: image.imageSize,
        type,
      }));

    case "unsplash":
      return responseData.results.map((image) => ({
        id: image.id,
        url: image.urls.full,
        thumb: image.urls.thumb,
        tags: image.alt_description,
        width: image.width,
        height: image.height,
        size: image.size || "",
        type,
      }));

    case "pexels":
      if (type === "video") {
        return responseData.videos.map((video) => ({
          id: video.id,
          url:
            video.video_files.find((f) => f.quality === "hd")?.link ||
            video.video_files[0].link,
          thumb: video.image,
          tags: video.user.name,
          width: video.width,
          height: video.height,
          size: video.video_files[0].size || "",
          type,
        }));
      }
      return responseData.photos.map((image) => ({
        id: image.id,
        url: image.src.original,
        thumb: image.src.tiny,
        tags: image.alt,
        width: image.width,
        height: image.height,
        size: image.size || "",
        type,
      }));

    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
};


const deletePredefinedContent = async (req) => {
  try {
    const searchParams = req.nextUrl.searchParams;
    let target = searchParams.get("target");

    if (!target) {
      return { status: 0, message: "Target Id is required" };
    }

    if (!mongoose.Types.ObjectId.isValid(target)) {
      return { status: 0, message: "Invalid ObjectId format" };
    }

    const data = await PredefinedModel.findById(target);
    if (!data) {
      return { status: 0, message: "Predefined-Content is not found" };
    }

    let deleted = await PredefinedModel.findByIdAndDelete(target);

    return { status: 1, message: "Predefined-Content deleted successfully" };
  } catch (e) { }
};

const checkUserAccess = async (request, verifyUser) => {
  try {


    let body = {};
    try {
      body = await request.json();
    } catch (e) {
      console.warn("⚠️ Empty or invalid JSON body:", e.message);
    }

    const userData = await userModel
      .findById(verifyUser.id)
      .select("-password");
    if (!userData) {
      return { status: 0, message: "User not found." };
    }
    const { data, type } = body;

    const { planDetails = {} } = userData;
    const { paymentType, renewalDate } = planDetails;

    const today = new Date();
    const renewal = renewalDate ? new Date(renewalDate) : null;

    if (renewal && today > renewal) {

      const message =
        paymentType === "freeUser"
          ? "Your free plan has expired. Please purchase a new plan to continue using our services."
          : "Your current plan has expired. Please purchase a new plan to continue using our services.";

      return {
        status: 0,
        message,
      };
    }

    // 🔥 Special case for checking integrations
    if (type === "integration") {
      const userIntegration = userData.balance?.integration ?? 0;

      const totalConnectedSocial = await socialAccount.countDocuments({
        userId: verifyUser.id,
      });

      if (totalConnectedSocial >= userIntegration) {
        return {
          status: 0,
          message: "You don't have any remaining integrations.",
        };
      }
      console.log("✅ Integration access allowed");
      return { status: 1, message: "" };
    }
    // ✅ Handle free plan
    if (userData.planDetails?.paymentType === "freeUser") {
      const servicedata = await serviceModel.findOne({
        type: "freeUserSignUp",
      });

      return {
        status: 1,
        message: "",
        data: {
          status: 1,
          access: servicedata?.access || {},
        },
      };
    }
    const planData = await planModel.findById(userData.planId);
    if (!planData) {
      return { status: 0, data: { message: "No plan found for user." } };
    }
    return {
      status: 1,
      message: "",
      data: {
        status: 1,
        access: planData.access || {},
      },
    };
  } catch (error) {
    return {
      status: 0,
      message: "An error occurred while fetching user access.",
      error: error.message,
    };
  }
};

