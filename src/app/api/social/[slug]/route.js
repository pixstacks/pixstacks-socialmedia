import socialAccount from "@/models/socialAccounts";
import { google } from "googleapis";
import { NextResponse } from "next/server";
const OAuth2 = google.auth.OAuth2;
import axios from "axios";
import validateAuth from "@/utils/validateAuth";
import dbConnect from "@/lib/db";
export async function POST(request, { params }) {
  await dbConnect()

  let slug = await params;
  slug = slug.slug;

  if (slug == "facebook") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await addfacebooktoken(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "connect-social") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await connectSocial(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "addPinterest") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await addpinterest(request, authResponse.user);

      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ error: "false" });
    }
  }

  else {
    return NextResponse.json({ error: "route not found" });
  }
}

export async function GET(request, { params }) {
  await dbConnect()

  let slug = await params;
  slug = slug.slug;

  if (slug == "socialAccounts") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(
          { status: 0, message: "Unauthorized" },
          { status: 401 }
        );
      }

      const accounts = await socialAccount.find({
        userId: authResponse.user.id,
      });
      return NextResponse.json({ status: 1, data: accounts });
    } catch (error) {
      console.error("Error fetching social accounts:", error);
      return NextResponse.json(
        {
          status: 0,
          message: "Failed to fetch social accounts",
          error: error.message,
        },
        { status: 500 }
      );
    }
  }
  else if (slug == "getGoogleLink") {
    try {

      const data = await getGoogleLink(request);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ error: "false" });
    }
  }
  if (slug == "addgoogletoken") {
    try {
      const data = await addgoogletoken(request);
      if (data) {
        return NextResponse.json(data.message);
      }
    } catch (error) {
      console.log(error, "error");
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "linkedin") {
    try {
      const data = await addlinkedintoken(request);
      return NextResponse.redirect(
        process.env.APP_URL + "user/integrations?platform=linkedin"
      );
    } catch (error) {
      console.log("err", error);

      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "social-pinterest") {
    try {
      const data = await pinterest(request);
      return NextResponse.redirect(
        process.env.APP_URL + "user/integrations?platform=pinterest"
      );
    } catch (error) {
      console.log(error, "error", "pppppp");
      return NextResponse.json({ error: "false" });
    }
  }
}

export async function DELETE(request, { params }) {
  await dbConnect()

  let slug = await params;
  slug = slug.slug;

  if (slug == "deleteSocial") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await deleteSocial(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log("error", error);
      return NextResponse.json({ error: "false" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}

const connectSocial = async (request, verifyUser) => {
  try {
    const { code, platform } = await request.json();
    if (!code) {
      return { status: 0, message: "Code is required" };
    }

    if (platform == "facebook") {
      const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
      const appSecret = process.env.FACEBOOK_SECRET_KEY;
      const redirectUri = process.env.NEXT_PUBLIC_FACEBOOK_REDIRECT_URL;
      const tokenRes = await fetch(
        `https://graph.facebook.com/v22.0/oauth/access_token?client_id=${appId}&redirect_uri=${redirectUri}&client_secret=${appSecret}&code=${code}`
      );
      const tokenData = await tokenRes.json();
      console.log("Short-lived token:", tokenData);

      if (!tokenData.access_token) {
        return { status: 0, message: tokenData.error?.message || "Failed to get short-lived token" };
      }
      const longTokenRes = await fetch(
        `https://graph.facebook.com/v22.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${appId}&client_secret=${appSecret}&fb_exchange_token=${tokenData.access_token}`
      );
      const longTokenData = await longTokenRes.json();
      console.log("Long-lived token:", longTokenData);

      if (!longTokenData.access_token) {
        return { status: 0, message: longTokenData.error?.message || "Failed to get long-lived token" };
      }
      const userRes = await fetch(
        `https://graph.facebook.com/me?access_token=${longTokenData.access_token}&fields=id,name,email,accounts{id,name,picture,access_token,category}`
      );
      const userData = await userRes.json();
      if (userData.error) {
        return { status: 0, message: userData.error.message };
      }
      console.log("userData.accounts.data", userData)
      const facebookPages = Array.isArray(userData?.accounts?.data)
        ? userData.accounts.data.map((page) => ({ ...page, picture: page.picture.data.url }))
        : [];
      console.log("Fetched Facebook Pages:", facebookPages);
      let update;
      const accountData = {
        ...userData,
        access_token: longTokenData.access_token,
        facebookPages,
      };
      let where = {
        userId: verifyUser.id,
        "data.id": userData.id,
        type: "facebook",
      };
      const existingAccount = await socialAccount.findOne(where);
      if (!existingAccount) {
        const socialData = {
          userId: verifyUser.id,
          name: userData?.name || "facebook",
          type: "facebook",
          data: accountData,
        };
        update = await socialAccount.create(socialData);
      } else {
        update = await socialAccount.findOneAndUpdate(
          { _id: existingAccount._id },
          {
            $set: {
              name: userData?.name || "facebook",
              data: accountData,
              status: 1,
            },
          },
          { new: true, returnDocument: "after" }
        );
      }
      return {
        status: 1,
        message: "Facebook connected successfully",
      };
    }
    else if (platform === "linkedin") {
      try {
        // Step 1: Exchange code for access token
        const data = {
          client_id: process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID,
          client_secret: process.env.LINKEDIN_SECRET_KEY,
          redirect_uri: process.env.NEXT_PUBLIC_LINKEDIN_REDIRECT_URL,
          code,
          grant_type: "authorization_code",
        };

        const encodedData = new URLSearchParams(data).toString();
        const response = await axios.post(
          "https://www.linkedin.com/oauth/v2/accessToken",
          encodedData,
          { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
        );

        const accessToken = response.data.access_token;
        const expiresIn = response.data.expires_in; // seconds

        // Step 2: Get user profile (from OpenID)
        const userData = await axios.get("https://api.linkedin.com/v2/userinfo", {
          headers: { Authorization: `Bearer ${accessToken}` },
        });

        if (userData.data && accessToken) {
          const socialData = {
            id: userData.data.sub,
            name: userData.data.name,
            email: userData.data.email,
            profile_image: userData.data.picture,
            access_token: accessToken,
            expires_in: expiresIn,
          };
          const pages = [];
          // ✅ Add LinkedIn personal profile as a "page" option
          pages.push({
            id: `u_${userData.data.sub}`,
            urn: `urn:li:person:${userData.data.sub}`,
            name: "My LinkedIn Profile",
            type: "profile",
            profile_image: userData.data.picture,
            isProfile: true,
          });
          // Step 3: Get LinkedIn Pages (organizations where user is admin)
          const orgResponse = await axios.get(
            "https://api.linkedin.com/v2/organizationAcls?q=roleAssignee&role=ADMINISTRATOR&state=APPROVED",
            { headers: { Authorization: `Bearer ${accessToken}` } }
          );
          if (orgResponse.data?.elements?.length) {
            for (const org of orgResponse.data.elements) {
              const orgUrn = org.organization; // urn:li:organization:123
              const orgId = orgUrn.split(":").pop();
              try {
                const orgDetails = await axios.get(
                  `https://api.linkedin.com/v2/organizations/${orgId}?projection=(id,localizedName,vanityName,logoV2(original~:playableStreams))`,
                  { headers: { Authorization: `Bearer ${accessToken}` } }
                );
                const d = orgDetails.data || {};
                pages.push({
                  id: d.id || "",
                  urn: org.organization,
                  name: d.localizedName || "",
                  vanityName: d.vanityName || "",
                  logo: d.logoV2?.["original~"]?.elements?.[0]?.identifiers?.[0]?.identifier || "",
                  type: "organization",
                  isProfile: false,
                });
              } catch (err) {
                console.error("Error fetching org details:", err?.response?.data || err.message);
              }
            }
          }
          console.log("LinkedIn Pages:", pages);
          // Step 4: Save in DB
          const where = {
            userId: verifyUser.id,
            "data.id": userData.data.sub,
            type: "linkedin",
          };
          const existingAccount = await socialAccount.findOne(where);
          if (!existingAccount) {
            await socialAccount.create({
              userId: verifyUser.id,
              name: socialData?.name || "linkedin",
              type: "linkedin",
              data: { ...socialData, pages },
              updateDate: new Date(),
            });
          } else {
            await socialAccount.findOneAndUpdate(
              { _id: existingAccount._id },
              {
                $set: {
                  data: { ...socialData, pages, updateDate: new Date() },
                  status: 1,
                },
              },
              { new: true }
            );
          }
          return {
            status: 1,
            message: "LinkedIn connected successfully",
            pages,
          };
        }
        return { status: 0, message: "Connection failed." };
      } catch (error) {
        console.error("LinkedIn OAuth error:", error?.response?.data || error.message);
        return { status: 0, message: "LinkedIn connection failed" };
      }
    }
    else if (platform === "instagram") {
      const INSTAGRAM_APP_ID = process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID;
      const INSTAGRAM_APP_SECRET = process.env.INSTAGRAM_SECRET_KEY;
      const INSTAGRAM_REDIRECT_URI = process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URL;
      console.log("Received Instagram Auth Code:", code);
      // Step 1: Get short-lived access token
      const shortTokenResponse = await fetch("https://api.instagram.com/oauth/access_token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_id: INSTAGRAM_APP_ID,
          client_secret: INSTAGRAM_APP_SECRET,
          grant_type: "authorization_code",
          redirect_uri: INSTAGRAM_REDIRECT_URI,
          code: code,
        }),
      });
      const shortAccessTokendata = await shortTokenResponse.json();
      console.log("Short-Lived Access Token:", shortAccessTokendata);
      if (!shortAccessTokendata.access_token) {
        throw new Error("Failed to retrieve short-lived access token");
      }
      // Step 2: Exchange for long-lived token
      const longTokenUrl = `https://graph.instagram.com/access_token?grant_type=ig_exchange_token&client_secret=${INSTAGRAM_APP_SECRET}&access_token=${shortAccessTokendata.access_token}`;
      const longTokenResponse = await fetch(longTokenUrl);
      const longTokenData = await longTokenResponse.json();
      if (!longTokenData.access_token) {
        throw new Error("Failed to retrieve long-lived access token");
      }
      const longAccessToken = longTokenData.access_token;
      console.log("Long-Lived Access Token:", longAccessToken);
      // Step 3: Fetch Instagram user data
      const userInfoUrl = `https://graph.instagram.com/me?fields=id,username,account_type,media_count&access_token=${longAccessToken}`;
      const userInfoResponse = await fetch(userInfoUrl);
      const userData = await userInfoResponse.json();
      if (!userData.id) {
        throw new Error("Failed to retrieve Instagram user data");
      }
      const where = {
        userId: verifyUser.id,
        "data.id": userData.id,
        type: "youtube",
      };
      const existingAccount = await socialAccount.findOne(where);
      if (!existingAccount) {
        const socialdata = {
          userId: verifyUser.id,
          name: userData?.username || "instagram",
          type: "instagram",
          data: { ...userData, name: userData.username, access_token: longAccessToken },
          updateDate: new Date()
        };
        await socialAccount.create(socialdata);
      } else {
        await socialAccount.findOneAndUpdate(
          { _id: existingAccount._id },
          {
            $set: {
              data: { ...userData, name: userData.username, access_token: longAccessToken, updateDate: new Date() },
              status: 1,
            },
          },
          { new: true, returnDocument: "after" }
        );
      }
      return {
        status: 1,
        message: "Instagram connected successfully",
      };
    }
    else if (platform === "youtube") {
      const oAuth2Client = new OAuth2(
        process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        process.env.NEXT_PUBLIC_YOUTUBE_REDIRECT_URL
      );
      // Step 1: Exchange auth code for tokens
      const { tokens } = await oAuth2Client.getToken(code);
      oAuth2Client.setCredentials({
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
      });
      // Step 2: Get user info
      const oauth2 = google.oauth2({ auth: oAuth2Client, version: "v2" });
      const userInfo = await oauth2.userinfo.get();
      const userId = userInfo?.data?.id;
      if (!userId) {
        return { status: 0, message: "Failed to retrieve YouTube user ID" };
      }
      // Step 3: If reconnect, validate account match
      // Step 4: Fetch channel data
      const youtube = google.youtube("v3");
      const channelResponse = await youtube.channels.list({
        auth: oAuth2Client,
        part: "snippet,contentDetails,statistics",
        mine: true,
      });
      if (!channelResponse.data?.items?.length) {
        return { status: 0, message: "No YouTube channel found for this account." };
      }
      // Step 5: Prepare data
      const channelData = channelResponse.data.items[0];
      const profileDetails = {
        ...userInfo.data,
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_in: tokens.expires_in,
        channel: {
          id: channelData.id,
          title: channelData.snippet?.title,
          description: channelData.snippet?.description,
          thumbnails: channelData.snippet?.thumbnails,
          statistics: channelData.statistics,
        },
      };
      const where = {
        userId: verifyUser.id,
        "data.id": userId,
        type: "youtube",
      };
      const existingAccount = await socialAccount.findOne(where);
      if (existingAccount) {
        await socialAccount.findOneAndUpdate(
          { _id: existingAccount._id },
          { $set: { data: profileDetails, updateDate: new Date() } }
        );
        return {
          status: 1,
          message: "Your YouTube account has been updated successfully. You may close this window.",
        };
      } else {
        await socialAccount.create({
          userId: verifyUser.id,
          type: "youtube",
          data: profileDetails,
          updateDate: new Date(),
        });
        return {
          status: 1,
          message: "Your YouTube account has been connected successfully. You may close this window.",
        };
      }
    } else if (platform === "pinterest") {
      const clientId = process.env.NEXT_PUBLIC_PINTEREST_APP_ID;
      const clientSecret = process.env.PINTEREST_SECRET_KEY;
      const redirectUri = process.env.NEXT_PUBLIC_PINTEREST_REDIRECT_URL;
      const pinterestUrl = process.env.NEXT_PUBLIC_PINTEREST_API_URL

      const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

      const tokenBody = new URLSearchParams({
        redirect_uri: redirectUri,
        code: code,
        grant_type: "authorization_code",
      });

      // Step 1: Get Access Token
      const tokenRes = await fetch(`https://${pinterestUrl}/v5/oauth/token`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: tokenBody.toString(),
      });

      if (!tokenRes.ok) {
        const error = await tokenRes.text();
        throw new Error(`Pinterest token error: ${error}`);
      }
      const tokenData = await tokenRes.json();
      // Step 2: Get User Info
      const userRes = await fetch(`https://${pinterestUrl}/v5/user_account`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });
      if (!userRes.ok) {
        const error = await userRes.text();
        throw new Error(`Pinterest user info error: ${error}`);
      }

      const userData = await userRes.json();

      if (userData.account_type !== "BUSINESS") {
        return { status: 500, message: "Please connect your business account." };
      }
      // Step 3: Get Boards
      const boardsRes = await fetch(`https://${pinterestUrl}/v5/boards`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
      });

      if (!boardsRes.ok) {
        const error = await boardsRes.text();
        throw new Error(`Pinterest boards fetch error: ${error}`);
      }
      const boardsData = await boardsRes.json();
      const boardIdName = boardsData.items?.map(board => ({
        id: board.id,
        name: board.name,
      })) || [];
      // Step 4: Prepare and store account
      const accountData = {
        ...tokenData,
        id: userData.id,
        name: userData.username,
        profile_image: userData.profile_image,
        boards: boardIdName,
      };

      const existingAccount = await socialAccount.findOne({
        userId: verifyUser.id,
        "data.id": userData.id,
        type: "pinterest",
      });

      let updatedSocial;

      if (existingAccount) {
        updatedSocial = await socialAccount.findOneAndUpdate(
          { _id: existingAccount._id, type: "pinterest" },
          { $set: { data: accountData, updateDate: new Date() } },
          { new: true }
        );
      } else {
        updatedSocial = await socialAccount.create({
          userId: verifyUser.id,
          type: "pinterest",
          data: accountData,
        });
      }

      return {
        status: 1,
        message: "Pinterest account updated successfully.",
        data: updatedSocial,
      };
    } else if (platform === "reddit") {
      const tokenResp = await axios.post(
        "https://www.reddit.com/api/v1/access_token",
        new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: process.env.NEXT_PUBLIC_REDDIT_REDIRECT_URL,
        }),
        {
          auth: {
            username: process.env.NEXT_PUBLIC_REDDIT_CLIENT_ID,
            password: process.env.REDDIT_CLIENT_SECRET,
          },
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );
      const {
        access_token,
        refresh_token,
        expires_in,
        scope,
      } = tokenResp.data;
      const userResp = await axios.get("https://oauth.reddit.com/api/v1/me", {
        headers: { Authorization: `bearer ${access_token}` },
      });
      const userData = userResp.data;
      const accountData = {
        id: userData.id,
        name: userData.name,
        profile_image: userData.icon_img || null,
        access_token: access_token,
        refresh_token: refresh_token,
        expiresAt: Date.now() + expires_in * 1000,
        scope,
      };
      let subreddits = [];
      try {
        const subsResp = await axios.get(
          "https://oauth.reddit.com/subreddits/mine/contributor",
          { headers: { Authorization: `bearer ${access_token}` } }
        );
        let subredditList = subsResp.data.data.children.map((sub) => ({
          id: sub.data.id,
          name: sub.data.display_name.startsWith("u_") ? "My Reddit Profile" : sub.data.display_name,
          nameForPost: sub.data.display_name,
          display_name_prefixed: sub.data.display_name_prefixed,
          url: sub.data.url,
          isProfile: sub.data.display_name.startsWith("u_"),
        }));
        const profileSub = subredditList.find((sub) => sub.isProfile);
        const otherSubs = subredditList.filter((sub) => !sub.isProfile);
        subreddits = profileSub ? [profileSub, ...otherSubs] : otherSubs;
      } catch (err) {
        console.warn("Could not fetch subreddits:", err.response?.data || err.message);
      }
      const where = {
        userId: verifyUser.id,
        "data.id": userData.id,
        type: "reddit",
      };
      const existingAccount = await socialAccount.findOne(where);
      if (!existingAccount) {
        const socialData = {
          userId: verifyUser.id,
          name: userData?.name || "reddit",
          type: "reddit",
          data: {
            ...accountData,
            subreddits,
          },
        };
        await socialAccount.create(socialData);
      } else {
        await socialAccount.findOneAndUpdate(
          { _id: existingAccount._id },
          {
            $set: {
              name: userData?.name || "reddit",
              data: {
                ...accountData,
                subreddits,
              },
              status: 1,
            },
          },
          { new: true, returnDocument: "after" }
        );
      }
      return {
        status: true,
        message: "Reddit account updated successfully.",
      };
    }
  } catch (err) {
    console.error("connect error:", err);
    return { status: 0, message: "Server error", error: err.message };
  }
};
const deleteSocial = async (request, verifyUser) => {
  try {
    const postdata = await request.json()

    let target = postdata.postid

    if (!target) {
      return { status: 0, message: "Post ID is missing." };
    }

    let where = {
      _id: target,
    };

    const del = await socialAccount.deleteOne(where);

    if (del) {
      return { status: 1, message: "Social account deleted successfully." };
    } else {
      return { status: 0, message: "Failed to delete social account." };
    }
  } catch (err) {
    console.log("Error:", err);
    return { status: 0, message: "Server error", err: err.message };
  }
};
