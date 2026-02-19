import userModel from "@/models/userModel";
import md5 from "md5";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import serviceModel from "@/models/serviceModel";
import emailTemplates from "@/utils/emailTemplates";
import { sendmail } from "@/utils/sendMail";
import { freeUserSettings } from "@/app/assets/data/constants";
import tempModel from "@/models/tempModel";
import appData from "@/appData";
export async function POST(request, { params }) {
  // const origin = request.headers.get("origin") || request.headers.get("referer");
  // const appURL = process.env.APP_URL;
  // if (!origin || !appURL.includes(origin)) {
  //   return NextResponse.json(
  //     { error: "Unauthorized" },
  //     { status: 401 }
  //   );
  // }
  await dbConnect();
  let slug = await params;
  slug = slug.slug;

  if (slug == "register") {
    try {
      const user = await register(request);
      return NextResponse.json(user);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  }
  else if (slug == "login") {
    try {
      const user = await login(request);
      return NextResponse.json(user);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  }
  else if (slug == "sent-otp") {
    try {
      const user = await sentOTP(request);
      return NextResponse.json(user);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  }

  else if (slug == "checkUser") {
    try {
      const user = await checkUser(request);
      return NextResponse.json(user);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  }
  else if (slug == "forgot-password") {
    try {
      const user = await forgotPassword(request);
      return NextResponse.json(user);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  }
  else if (slug == "reset-password") {
    try {
      const user = await resetPassword(request);
      return NextResponse.json(user);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  }
}
export async function GET(request, { params }) {
  await dbConnect();

  let slug = await params;
  slug = slug.slug;
  if (slug == "google-auth") {
    try {
      const user = await googlelogin(request);
      return NextResponse.json(user);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "check-platform-login") {
    try {
      const user = await checkPlatformLogin(request);
      return NextResponse.json(user);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}

const register = async (request) => {
  try {
    const {
      email,
      password,
      name,
      contactNumber,
      country,
      OId,
      otp,
    } = await request.json();
    if (!email || !password) {
      return { status: 0, message: "Email and Password are required" };
    }
    if (!OId) {
      return { status: 0, message: "Verification Id is required." };
    }
    let OTPData = await tempModel.findById(OId);
    if (!OTPData) {
      return { status: 0, message: "verification Data not found." };
    }
    if (OTPData?.data?.otp !== otp.trim()) {
      return { status: 0, message: "Invalid verification code." };
    }
    const hashedPassword = md5(password);
    // Correct: await serviceModel.find()
    let freeUserDoc = await serviceModel.findOne({ type: "freeUserSignUp" });
    let freeUserAccess = freeUserDoc?.data || null; // Fallback defaults if not found
    if (!freeUserAccess) {
      freeUserAccess = freeUserSettings
    }
    if (freeUserAccess.active === false) {
      return { status: 0, message: "Free sign up is deactivated." };
    }

    const now = new Date();
    // Calculate renewalDate
    const renewalDate = new Date(now);
    renewalDate.setDate(
      renewalDate.getDate() + (freeUserAccess.timePeriod || 7)
    );
    // Create user
    const token = `${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 15)}`.trim();
    const userData = {
      email: email.toLowerCase(),
      password: hashedPassword,
      contactNumber: contactNumber || "",
      name: name,
      loginfirst: true,
      status: 1,
      verified: true,
      planDetails: {
        paymentType: "freeUser",
        purchaseDate: now,
        renewalDate: renewalDate,
      },
      balance: {
        timePeriod: freeUserAccess.timePeriod,
        integration: freeUserAccess.totalIntegration,
        credit: freeUserAccess.totalCredit,
        post: freeUserAccess.totalPost,
        design: freeUserAccess.totalDesign,
      },
      verifyToken: token,
      country: country || "",
    };
    const createdUser = await userModel.create(userData);
    if (!createdUser) {
      return { status: 0, message: "Failed to create user." };
    }
    let smtp = await serviceModel.findOne({
      type: "smtp",
    });
    if (smtp && smtp?.data?.enable) {
      let mailData = {
        name: createdUser.name,
        email: createdUser.email.toLowerCase(),
        password: password,
        appName: appData.appName,
        logo: process.env.APP_URL + "images/logo.png",
        supportMail: process.env.SUPPORT_EMAIL,
      };
      let mailContent = await emailTemplates.freeUserMail(mailData);
      let params = {
        email: createdUser.email,
        subject: `Welcome to ${mailData?.appName} – Let’s Get Started!`,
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
    return {
      status: 1,
      message: "User created successfully. Please verify email befor login.",
      data: { userId: createdUser._id },
    };
  } catch (error) {
    console.error("Register API error:", error);
    return { status: 0, message: "Internal server error" };
  }
};
const forgotPassword = async (request) => {
  try {
    const { email } = await request.json();
    const user = await userModel.findOne({ email });
    if (!user) {
      return {
        status: 0,
        message: `We couldn't find your account.`,
        data: "",
      };
    }

    if (user.status === 0) {
      return {
        status: 0,
        message: `Your account is not active.`,
        data: "",
      };
    }

    const token = `${Date.now()}_${Math.random()
      .toString(36)
      .substring(2, 15)}`;
    const updated = await userModel.findOneAndUpdate(
      { _id: user._id },
      { $set: { resetPasswordToken: token } },
      { new: true }
    );
    if (updated) {
      const resetlink = `${process.env.APP_URL}reset-password?email=${email}&token=${token}`;

      const smtp = await serviceModel.findOne({ type: "smtp" });

      if (smtp?.data?.enable) {
        const mailData = {
          name: user.name,
          email: user.email,
          resetlink,
          appName:  appData.appName,
          logo: process.env.APP_URL + "images/logo.png",
          supportMail: process.env.SUPPORT_EMAIL,
        };
        const mailContent = await emailTemplates.forgetPassword(mailData);
        const params = {
          email: user.email,
          subject: `Reset your ${mailData.appName} password`,
          html: mailContent,
        };
        const smtpConfig = {
          host: smtp.data.hostname,
          port: smtp.data.port,
          username: smtp.data.username,
          password: smtp.data.password,
        };
        await sendmail(params, smtpConfig).catch((err) => {
          console.log("Error sending mail using SMTP:", err);
        });
      }
      return {
        status: 1,
        message: "Password reset link sent to your email.",
        data: "",
      };
    } else {
      return {
        status: 0,
        message: "Failed to update reset token.",
        data: "",
      };
    }
  } catch (error) {
    console.error("Forgot password error:", error);
    return { status: 0, message: "Internal server error" };
  }
};
const generateOTP = (length = 6) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return otp;
};
const sentOTP = async (request) => {
  try {
    const { email, name } = await request.json();
    const trimmedEmail = email.trim().toLowerCase();

    // ✅ Check if user already exists
    const userExist = await userModel.findOne({ email: trimmedEmail });
    if (userExist) {
      return {
        status: 0,
        message: "User already exists with the same email.",
      };
    }

    // ✅ Generate 6-digit OTP
    const otp = generateOTP();

    // ✅ Get SMTP configuration
    const smtp = await serviceModel.findOne({ type: "smtp" });
    if (!smtp?.data?.enable) {
      return { status: 0, message: "SMTP not configured." };
    }

    // ✅ Get app settings
    const verifyMailData = {
      name: name,
      email: trimmedEmail,
      appName:  appData.appName,
      logo: process.env.APP_URL + "images/logo.png",
      supportMail: process.env.SUPPORT_EMAIL,
      otp: otp,
    };

    // ✅ Generate HTML content
    const verifyMailContent = await emailTemplates.sentOTP(verifyMailData);
    const verifyParams = {
      email: trimmedEmail,
      subject: `Your verification code for ${"Pixa Scheduler"}`,
      html: verifyMailContent,
    };

    // ✅ Store or update OTP in temp collection
    const OTPTemp = await tempModel.findOneAndUpdate(
      { key: "otp-email-" + trimmedEmail },
      {
        $set: {
          data: { otp },
          key: "otp-email-" + trimmedEmail,
        },
      },
      { upsert: true, new: true }
    );
    // ✅ Send the email
    const verifyS = {
      host: smtp?.data?.hostname,
      port: smtp?.data?.port,
      username: smtp?.data?.username,
      password: smtp?.data?.password,
      email: smtp?.data?.email,
    };

    await sendmail(verifyParams, verifyS).catch((err) => {
      console.log("error sending mail using smtp", err);
    });

    console.log("OTP sent:", otp);
    return {
      status: 1,
      message: "Verification code sent to your email.",
      id: OTPTemp._id,
    };
  } catch (error) {
    console.error("Send OTP error:", error);
    return { status: 0, message: "Internal server error" };
  }
};


const resetPassword = async (request) => {
  try {
    const { password, token, email } = await request.json();

    if (!password || !token || !email) {
      return {
        status: 0,
        message: "Parameters are missing",
      };
    }

    const user = await userModel.findOne({ email, resetPasswordToken: token });
    if (!user) {
      return {
        status: 0,
        message: `We couldn't find your account or it seems you've already used this reset link.`,
      };
    }
    await userModel.findOneAndUpdate(
      { email },
      { $set: { password: md5(password), resetPasswordToken: "" } }
    );
    return {
      status: 1,
      message: "Your password has been updated successfully.",
    };
  } catch (err) {
    console.error("Reset password error:", err);
    return {
      status: 0,
      message: "An error occurred while resetting your password.",
    };
  }
};

const googlelogin = async (request) => {
  try {
    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    if (!code) {
      return { status: 0, message: "Authorization code missing" };
    }
    // Exchange code for access token
    const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
    const APP_URL = process.env.APP_URL;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: `${APP_URL}redirect/google-auth`,
        grant_type: "authorization_code",
      }),
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      console.error("❌ Failed to get Google access token", tokenData);
      return { status: 0, message: "Failed to get access token" };
    }

    // Fetch user info
    const userRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );
    const userInfo = await userRes.json();

    if (!userInfo.email) {
      console.error("❌ Failed to get user info from Google", userInfo);
      return { status: 0, message: "Failed to retrieve user info" };
    }
    const userEmail = userInfo.email.toLowerCase();
    let user = await userModel
      .findOne({ email: userEmail })
      .select("-password");
    // If user does not exist, create account
    let newUser = false;

    if (!user) {
      newUser = true;
      console.log(`🆕 User not found, creating new account for ${userEmail}`);
      let freeUserDoc = await serviceModel.findOne({ type: "freeUserSignUp" });
      let freeUserAccess = freeUserDoc?.data || freeUserSettings
      if (freeUserAccess.active === false) {
        return { status: 0, message: "Free sign up is currently deactivated." };
      }
      const now = new Date();
      const renewalDate = new Date(now);
      renewalDate.setDate(
        renewalDate.getDate() + (freeUserAccess.timePeriod || 7)
      );
      const randomPass = Math.random().toString(36).slice(-8);
      const hashedPassword = md5(randomPass);
      user = await userModel.create({
        email: userEmail,
        password: hashedPassword,
        name: userInfo.name || "",
        contactNumber: "",
        loginfirst: true,
        status: 1,
        planDetails: {
          paymentType: "freeUser",
          purchaseDate: now,
          renewalDate: renewalDate,
        },
        balance: {
          timePeriod: freeUserAccess.timePeriod,
          integration: freeUserAccess.totalIntegration,
          credit: freeUserAccess.totalCredit || 0,
          post: freeUserAccess.totalPost,
          design: freeUserAccess.totalDesign,
        },
        country: "",
        verified: true,
      });
      console.log(`✅ Created new user via Google: ${userEmail}`);
      let smtp = await serviceModel.findOne({ type: "smtp" });
      if (smtp && smtp?.data?.enable) {
        let mailData = {
          name: user.name,
          email: user.email.toLowerCase(),
          password: randomPass,
          appName:  appData.appName,
          logo: process.env.APP_URL + "images/logo.png",
          supportMail: process.env.SUPPORT_EMAIL,
          verified: true
        };
        let mailContent = await emailTemplates.freeUserMail(mailData);
        let params = {
          email: user.email,
          subject: `Welcome to ${mailData?.appName} – Let’s Get Started!`,
          html: mailContent,
        };
        let smtpConfig = {
          host: smtp?.data?.hostname,
          port: smtp?.data?.port,
          username: smtp?.data?.username,
          password: smtp?.data?.password,
        };
        await sendmail(params, smtpConfig).catch((err) => {
          console.log("🚨 Error sending mail via SMTP", err);
        });
      }
    }
    // Generate JWT & build response data (both for existing or new)
    const userData = {
      id: user._id,
      email: user.email,
      role: user.role,
      name: user.name,
      profile_image: user.profile_image,
      status: user.status,
      loginfirst: user.loginfirst,
    };
    userData.token = jwt.sign(userData, process.env.SECRET_KEY, {
      expiresIn: "1d",
    });
    console.log(`✅ Google login successful for ${userEmail}`);
    return {
      status: 1,
      message: "Logged in via Google! ✨",
      data: userData,
      newUser,
    };
  } catch (error) {
    console.error("🔥 Google login/signup error:", error);
    return { status: 0, message: "Internal server error" };
  }
};
const login = async (request) => {
  try {
    const { email, password } = await request.json();

    console.log("email", email);

    if (!email || !password) {
      return { status: 0, message: "Email and Password are required" };
    }
    const result = await userModel.findOne({ email: email.trim().toLowerCase() });
    if (!result) {
      return { status: 0, message: "User not found" };
    }
    if (md5(password) == result.password) {
      if (result.status == 1) {
        var userData = {
          id: result._id,
          email: result.email,
          role: result.role,
          name: result.name,
          profile_image: result.profile_image,
          status: result.status,
          loginfirst: result.loginfirst,
          planId: result.planId,
          subscription: result.subscription,
          planDetails: result.planDetails,
        };
        userData.token = jwt.sign(userData, process.env.SECRET_KEY, {
          expiresIn: "1d",
        });
        return {
          status: 1,
          message: "Logged In, Ready to Explore! ✨",
          data: userData,
        };
      } else {
        return { status: 0, message: "Sorry, Your account is not active yet." };
      }
    } else {
      return { status: 0, message: "Invalid login credentials." };
    }
  } catch (error) {
    console.error("Login API error:", error);
    return { status: 0, message: "Internal server error" };
  }
};

const checkUser = async (request) => {
  try {
    const { email } = await request.json();
    const result = await userModel.findOne({ email }).select("email _id name");
    if (result) {
      return { status: 1, message: "All ready exits.", data: result };
    } else {
      return { status: 0, message: "User not found" };
    }
  } catch (error) {
    console.error("Login API error:", error);
    return { status: 0, message: "Internal server error" };
  }
};


