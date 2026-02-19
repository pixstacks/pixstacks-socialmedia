const { google } = require("googleapis");
const axios = require("axios");
const FormData = require("form-data");
const path = require("path");
const fs = require("fs");
const nodemailer = require("nodemailer");
const socialAccount = require("../../models/socialAccounts");
const postModel = require("../../models/postModel");
const notificationModel = require("../../models/notificationModel");
const emailTemplates = require("../../utils/emailTemplates");
const serviceModel = require("../../models/serviceModel");
const userModel = require("../../models/userModel");
const { default: appData } = require("../../appData");
async function sendmail(params, smtp = null) {
  var transport = nodemailer.createTransport({
    host: smtp?.host ? (smtp?.host).trim() : "sandbox.smtp.mailtrap.io",
    port: smtp?.port ? smtp?.port : 2525,
    auth: {
      user: smtp?.username ? (smtp?.username).trim() : "e7204b46dc6169",
      pass: smtp?.password ? (smtp?.password).trim() : "07a2d802a4f1fe"
    },
  });
  const mailOptions = {
    from: smtp?.email ? String(smtp?.email).trim() : process.env.SUPPORT_EMAIL,
    to: params.email ? String(params.email).trim() : "",
    subject: params.subject || "No Subject",
    html: params.html || "<p>No Content</p>",
  };
  transport.sendMail(mailOptions, (error, info) => {
    console.log('info: ', info);
    if (error) {
      console.log('Error occurred:', error.message);
      return;
    }
  })
}

async function scheduleCron() {
  console.log("scheduleCron executed:");
  const from = new Date(Date.now() - 1000 * 60 * 10);
  const to = new Date();
  const where = {
    scheduleDate: { $gte: from, $lte: to },
    status: { $in: ["pending", "scheduled"] },
  };
  const postData = await postModel.find(where).limit(1000).lean();
  if (!postData.length) return;
  const pendingIds = postData
    .map(post => post._id);
  if (pendingIds.length) {
    await postModel.updateMany(
      { _id: { $in: pendingIds } },
      { $set: { status: "processing" } }
    );
  }
  for (const post of postData) {
    await socialPost(post, true);
  }
}



async function checkTokens() {
  const fromDate = new Date(Date.now() - 1000 * 60 * 60 * 24 * 25);
  const toDate = new Date(Date.now() - 1000 * 60 * 60 * 24 * 24);
  const accounts = await socialAccount.find({
    updateDate: { $gte: fromDate, $lt: toDate }
  });
  for (const account of accounts) {
    const { data: accData, type } = account;
    try {
      if (type === "youtube") {
        const { refresh_token } = accData;
        const OAuth2 = google.auth.OAuth2;
        const oAuth2Client = new OAuth2(
          process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
          process.env.GOOGLE_CLIENT_SECRET,
          process.env.NEXT_PUBLIC_YOUTUBE_REDIRECT_URL
        );
        oAuth2Client.setCredentials({ refresh_token: refresh_token });
        try {
          const { credentials } = await oAuth2Client.refreshAccessToken();
          await updateSocialAcc(account, { 'data.accessToken': credentials.access_token });
        } catch (error) {
          await updateSocialAcc(account, { reconnectErr: error.message });
        }
      } else if (type === "linkedin") {
        const { refresh_token } = accData;
        try {
          const params = new URLSearchParams({
            grant_type: "refresh_token",
            refresh_token: refresh_token,
            client_id: process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID,
            client_secret: process.env.LINKEDIN_SECRET_KEY
          });
          const response = await fetch("https://www.linkedin.com/oauth/v2/accessToken", {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded"
            },
            body: params.toString()
          });
          const data = await response.json();
          const { access_token, error_description } = data;
          if (access_token) {
            await updateSocialAcc(account, { "data.access_token": access_token });
          } else {
            await updateSocialAcc(account, {
              reconnectErr: error_description || "Unable to refresh LinkedIn access token"
            });
          }
        } catch (e) {
          await updateSocialAcc(account, { reconnectErr: e.message });
        }
      } else if (["facebook", "instagram"].includes(type)) {
        const { access_token, facebookPages = [] } = accData;
        const chkUrl = `https://graph.facebook.com/oauth/access_token?grant_type=fb_exchange_token&client_id=${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}&client_secret=${process.env.FACEBOOK_SECRET_KEY}&fb_exchange_token=${access_token}`;
        try {
          const resp = await fetch(chkUrl).then(res => res.json());
          const { error, access_token: newAccessToken } = resp;
          if (error) {
            await updateSocialAcc(account, { reconnectErr: error.message });
          } else if (newAccessToken) {
            await updateSocialAcc(account, { 'data.access_token': newAccessToken });
            if (type === "facebook") {
              for (let i = 0; i < facebookPages.length; i++) {
                const page = facebookPages[i];
                const pageResp = await fetch(`https://graph.facebook.com/${page.id}?fields=access_token&access_token=${newAccessToken}`).then(res => res.json());
                if (pageResp.error) {
                  await updateSocialAcc(account, { reconnectErr: pageResp.error.message }, 'facebook');
                } else {
                  await updateSocialAcc(account, {
                    [`data.facebookPages.${i}.access_token`]: pageResp.access_token
                  }, 'facebook');
                }
              }
            }
          }
        } catch (e) {
          await updateSocialAcc(account, { reconnectErr: e.message });
        }
      } else if (type === "pinterest") {
        const { refreshToken } = accData;
        try {
          const auth = Buffer.from(`${process.env.NEXT_PUBLIC_PINTEREST_APP_ID}:${process.env.PINTEREST_SECRET_KEY}`).toString("base64");
          const encodedData = `grant_type=refresh_token&refresh_token=${refreshToken}`;
          const options = {
            method: "POST",
            url: `https://${process.env.NEXT_PUBLIC_PINTEREST_API_URL}/v5/oauth/token`,
            headers: {
              Authorization: `Basic ${auth}`,
              "Content-Type": "application/x-www-form-urlencoded"
            },
            data: encodedData
          };
          const response = await axios(options);
          const { access_token } = response.data;
          if (access_token) {
            await updateSocialAcc(account, { 'data.accessToken': access_token });
          } else {
            await updateSocialAcc(account, { reconnectErr: "Unable to retrieve access token." });
          }
        } catch (e) {
          await updateSocialAcc(account, { reconnectErr: e.message });
        }
      }
    } catch (err) {
      console.error("Error processing account:", account._id, err);
      await updateSocialAcc(account, { reconnectErr: err.message });
    }
  }
}
async function updateSocialAcc(socialAccountData, data) {
  let { reconnectErr } = data,
    { _id, type, userId, data: socialData } = socialAccountData;
  await socialAccount.updateOne({ _id }, { $set: { ...data, updateDate: new Date() } });
  if (reconnectErr) {
    await socialAccount.updateOne({ _id }, { $set: { ...data, reconnectErr, updateDate: new Date(), status: 0 } });
    notificationModel.create({
      userId,
      type: "refresh-token-failed",
      data: {
        type, name: socialData?.name
      }
    })
    const user = await userModel.findById(userId).select("name email");
    if (user) {
      const { name, email } = user;
      try {
        let smtp = await serviceModel.findOne({
          type: "smtp",
        });
        if (smtp) {
          let mailData = {
            name,
            email,
            password,
            type,
            pname: socialData.name,
            appName: appData.appName,
            logo: process.env.APP_URL + "images/logo.png",
            supportMail: process.env.SUPPORT_EMAIL
          }
          let mailContent = await emailTemplates.failedRefreshSocialToken(mailData)
          let params = {
            email: email,
            subject: `Action Required: Reconnect Your "${data.type.toUpperCase()}" Account`,
            html: mailContent,
          };
          let s = {
            host: smtp?.data?.hostname,
            port: smtp?.data?.port,
            username: smtp?.data?.username,
            password: smtp?.data?.password,
          }
          await sendmail(params, s).catch(err => {
            console.log("error sending mail using smtp", err);
          })
          return { status: 1, message: "New user created", user: newUser };
        }
      } catch (error) {
      }
    }
  }
}

async function socialPost(data, isNoti = false) {
  if (data.url) data.url = process.env.NEXT_PUBLIC_S3_PATH + data.url;
  if (data.thumb) data.thumb = process.env.NEXT_PUBLIC_S3_PATH + data.thumb;
  let lastRefresh = new Date(Date.now() - 20 * 60 * 1000)
  const socialAccounts = data.socialMediaAccounts || [];
  let localUrl = null;
  let postResponse = [];
  try {
    if (data.url) {
      localUrl = await downloadFile(data.url);
    }
    for (let i = 0; i < socialAccounts.length; i++) {
      const account = await socialAccount.findOne({ _id: socialAccounts[i]._id });
      if (!account) {
        postResponse.push({
          platform: 'unknown',
          message: 'Account not found.',
          error: true
        });
        continue;
      }
      if (account.status === 0) {
        postResponse.push({
          platform: account.type,
          name: account.data.name,
          message: 'Account is not active.',
          error: true
        });
        continue;
      }
      const type = account.type;
      try {
        if (type === 'facebook') {
          const selectedPages = socialAccounts[i]?.data?.facebookPages || [];
          const accountPages = account.data?.facebookPages || [];
          const pageList = accountPages.filter((page) =>
            selectedPages.some((p) => p.id === page.id)
          );
          if (pageList.length === 0) throw new Error('Facebook page not found.');
          for (const page of pageList) {
            try {
              let result = facebookUpload(page, data, localUrl);
              postResponse.push({
                ...result,
                platform: 'facebook',
                name: page.name,
                error: false,
                platformId: account?.data.id,
                lastRefresh,
                analytics: {}
              });
            } catch (err) {
              console.error(`Facebook post failed on page ${page.id}:`, err?.response?.data || err.message);
              postResponse.push({
                platform: 'facebook',
                platformId: account?.data.id,
                name: page.name || '',
                pageId: page.id,
                postId: null,
                error: true,
                message: err?.response?.data || err.message
              });
            }
          }
        } else if (type === 'instagram') {
          try {
            const result = await InstagramUploadPost(account, data, data.mediaType);
            postResponse.push({
              ...result,
              platform: 'instagram',
              name: account.data.name,
              platformId: account?.data.id,
              error: false,
              lastRefresh,
              analytics: {}
            });
          } catch (err) {
            postResponse.push({
              platform: 'instagram',
              platformId: account?.data.id,
              name: account?.data?.name || "",
              message: err?.message || JSON.stringify(err),
              error: true,
              postId: null,
            });
          }
        } else if (type === 'linkedin') {
          const selectedPages = socialAccounts[i]?.data?.pages || [];
          const allPages = account.data?.pages || [];
          const matchedPages = allPages.filter((pages) => selectedPages.some((b) => b.id === pages.id));
          if (!matchedPages.length) throw new Error('Linkedin page not found');
          for (const page of matchedPages) {
            try {
              let result;
              if (data.url) {
                if (data.mediaType === 'video') {
                  result = await linkedInPostVideo(page, account.data.access_token, data.text, localUrl);
                } else {
                  result = await linkedInPost(page, account.data.access_token, data.text, localUrl);
                }
              } else {
                result = await uploadLinkdinTextOnly(account, data, page);
              }
              postResponse.push({
                ...result,
                platform: 'linkedin',
                name: page.name || '',
                pageId: page.id,
                platformId: account?.data?.id,
                error: false,
                lastRefresh,
                analytics: {}
              });
            } catch (err) {
              console.error(`Linkedin post failed on page ${page.id}:`, err);
              postResponse.push({
                platform: 'linkedin',
                platformId: account?.data?.id,
                name: page.name || '',
                pageId: page.id,
                postId: null,
                error: true,
                message: err?.response?.data || err.message
              });
            }
          }
        } else if (type === 'pinterest') {
          console.log("Come here for pinterest...")
          const selectedBoards = socialAccounts[i]?.data?.boards || [];
          const allBoards = account.data?.boards || [];
          const matchedBoards = allBoards.filter((board) =>
            selectedBoards.some((b) => b.id === board.id)
          );
          if (!matchedBoards.length) throw new Error('Pinterest board not found');
          for (const board of matchedBoards) {
            try {
              let result;
              if (data.mediaType === 'video') {
                result = await pinterestVideoPost(account, data, localUrl, board);
              } else {
                result = await pinterestPost(account, data, board);
              }
              postResponse.push({
                ...result,
                platform: 'pinterest',
                name: board.name,
                error: false,
                platformId: account?.data.id,
                pageId: board.id,
                lastRefresh,
                analytics: {}
              });
            } catch (err) {
              console.error(`Pinterest post failed on page ${board.id}:`, err?.response?.data || err.message);
              postResponse.push({
                platform: 'pinterest',
                platformId: socialAccounts[i]?.data.id,
                name: board.name || '',
                pageId: board.id,
                postId: null,
                error: true,
                message: err?.response?.data || err.message
              });
            }
          }
        } else if (type === 'youtube') {
          try {
            const result = await youtubeUpload(account.data, data, localUrl);
            postResponse.push({
              ...result,
              platform: 'youtube',
              name: account.data.name,
              platformId: account?.data.id,
              error: false,
              lastRefresh,
              analytics: {}
            });
          } catch (err) {
            postResponse.push({
              platform: 'youtube',
              platformId: account?.data.id,
              name: account?.data?.name || "",
              message: err?.message || JSON.stringify(err),
              error: true,
              postId: null,
            });
          }
        } else if (type === "reddit") {
          const selectedPages = socialAccounts[i]?.data?.subreddits || [];
          const accountPages = account.data?.subreddits || [];
          console.log('selectedPages', selectedPages, accountPages);
          const subreddits = accountPages.filter((page) =>
            selectedPages.some((p) => p.id === page.id)
          );
          console.log('subreddits', subreddits);
          if (subreddits.length === 0) throw new Error('Reddit subreddit not found.');
          // let accessToken = refreshRedditToken(social);
          let accessToken = account.data.access_token
          console.log('accessToken', account);
          for (const reddit of subreddits) {
            try {
              let result = await redditUpload(account, reddit, data, accessToken, localUrl);
              console.log('result', result);
              postResponse.push({
                ...result,
                platform: 'facebook',
                name: subreddits.nameForPost || '',
                pageId: subreddits.nameForPost,
                error: false,
                platformId: account?.data.id,
                lastRefresh,
                analytics: {}
              });
            } catch (err) {
              console.error(`Reddit post failed on subreddit ${page.id}:`, err?.response?.data || err.message);
              postResponse.push({
                platform: 'facebook',
                platformId: account?.data.id,
                name: page.name || '',
                pageId: page.id,
                postId: null,
                error: true,
                message: err?.response?.data || err.message
              });
            }
          }
        }
      } catch (platformErr) {
        postResponse.push({
          platform: type,
          platformId: account?.data.id,
          name: account?.data?.name || "",
          message: platformErr?.message || JSON.stringify(platformErr),
          error: true,
          postId: null,
        });
      }
    }
    console.log("comed here...2");
    // ✅ Final check based on actual successful posts
    const successPosts = postResponse.filter((r) => r.error === false);
    if (successPosts.length > 0) {
      return await handlePostSuccess(data, postResponse);
    } else {
      return await handlePostError(data, postResponse, localUrl);
    }
  } catch (e) {
    return await handlePostError(data, [{ platform: 'general', message: e.message, error: true }]);
  } finally {
    if (localUrl) {
      console.log("Deleting local file...", localUrl);
      fs.unlink(localUrl, (err) => {
        if (err) console.error("File delete error:", err);
      });
    }
  }
}


const handlePostSuccess = async (data, postResponse = []) => {
  // Extract platforms where post was successful
  const platforms = postResponse
    .filter((res) => res.error === false && res.platform)
    .map((res) => {
      const platform = res.platform;
      const platformId = res.platformId || '';
      const pageId = (platform === 'facebook' || platform === 'linkedin' || platform === 'pinterest') ? (res.pageId || '') : '';
      if (pageId) {
        return `${platform}-${platformId}-${pageId}`;
      }
      return `${platform}-${platformId}`;
    });
  await postModel.findOneAndUpdate(
    { _id: data._id },
    {
      status: "Success",
      postResponse: postResponse.length > 0 ? postResponse : [],
      successPlatform: platforms, // Add this line to store successful platforms
    }
  );
  notificationModel.create({
    userId: data.userId,
    type: "scheduled-post-success",
    data: {
      _id: data._id,
      title: data?.title,
      text: data?.text,
      url: data.url,
      thumb: data.thumb,
      mediaType: data.mediaType,
      platforms,
    }
  });
  return {
    status: 1,
    message: "Post published with partial/full success",
    platforms,
    errors: postResponse,
  };
};
const handlePostError = async (data, postResponse = [], localUrl) => {
  await postModel.findOneAndUpdate(
    { _id: data._id },
    {
      status: "Failed",
      postResponse: postResponse,
    }
  );
  notificationModel.create({
    userId: data.userId,
    type: "scheduled-post-failed",
    data: {
      _id: data._id,
      title: data?.title,
      text: data?.text,
      url: data.url,
      thumb: data.thumb,
      mediaType: data.mediaType
    }
  });
  return {
    status: 0,
    message: "Post failed on all platforms",
    errors: postResponse,
  };
};


const uploadTitokVideo = async (upload_url, localpath, fileSize) => {
  return new Promise(async (resolve, reject) => {
    try {
      const fileStream = fs.createReadStream(localpath);
      const contentType = mime.lookup(localpath) || "video/mp4";

      const response = await axios.put(upload_url, fileStream, {
        headers: {
          "Content-Range": `bytes 0-${fileSize - 1}/${fileSize}`,
          "Content-Type": contentType,
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      });

      resolve(response.data || true);
    } catch (err) {
      reject(err.response?.data || err.message);
    }
  });
};


const redditUpload = (social, reddit, data, accessToken) => {
  return new Promise(async (resolve, reject) => {
    try {
      const accessToken = await refreshRedditToken(social);
      const headers = {
        Authorization: `bearer ${accessToken}`,
        "User-Agent": "PixaScheduler/0.1 by Educational_Task_825",
        "Content-Type": "application/x-www-form-urlencoded",
      };
      const payload = new URLSearchParams();
      payload.append("sr", reddit.nameForPost);
      if (!data.url) {
        // 📝 Text Post
        payload.append("kind", "self");
        payload.append("title", data.title || "Dummy title");
        payload.append("text", data.text || "");
      } else {
        // if (data.mediaType == "video") {
        //   await uploadVideo(accessToken, reddit.nameForPost, data.url, data.title);
        // }
        // 🔗 Link Post
        payload.append("kind", "link");
        payload.append("title", data.title);
        payload.append("url", data.url);
      }
      const response = await axios.post(
        "https://oauth.reddit.com/api/submit",
        payload,
        { headers }
      );
      console.dir(response.data, { depth: 5, colors: true });
      const postId =
        response.data?.json?.data?.id ||
        response.data?.jquery?.[10]?.[3]?.[0];
      if (!postId) {
        return reject({ message: "Failed to post on reddit" });
      }
      return resolve({ postId });
    } catch (err) {
      console.error("❌ Reddit post error:");
      console.dir(err.response?.data || err, { depth: 5, colors: true });
      reject(err);
    }
  });
};


const refreshRedditToken = async (social) => {
  try {
    const response = await axios.post(
      "https://www.reddit.com/api/v1/access_token",
      new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: social.data.refresh_token,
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
    const { access_token } = response.data;
    return { access_token, status: true };
  } catch (error) {
    updateSocialAcc(social, { reconnectErr: error.message, status: false });
    console.error("Error refreshing Reddit token:", error?.response?.data || error.message);
    return { status: false };
  }
};

const pinterestVideoPost = (data, contain, localUrl, board) => {
  return new Promise(async (resolve, reject) => {
    try {
      const refresh_token = data.data.refresh_token;
      const scope = data.data.scope.replaceAll(" ", ",");
      const tokenPayload = {
        grant_type: "refresh_token",
        refresh_token,
        scope,
      };
      const getToken = await pinterestRefreshToken(tokenPayload);
      const access_token = getToken.access_token;
      const videoRegistration = await registerVideoPinterest(access_token);
      if (!videoRegistration) return reject("Video registration failed.");
      const uploadStatus = await uploadVideoPinterest(
        access_token,
        videoRegistration,
        localUrl
      );
      if (!uploadStatus) return reject("Video upload failed.");
      const checkStatus = await checkVideoPinUploaded(
        { media_id: videoRegistration.media_id },
        access_token
      );
      if (!checkStatus) return reject("Video not ready for posting.");
      const d = await createPin(
        {
          media_id: videoRegistration.media_id,
          board_id: board.id,
          thumb: contain.thumb,
        },
        access_token,
        contain
      );
      console.log("pinterest video pinst", d)
      if (!d.postId) return reject("Pin creation failed.");
      resolve(d);
    } catch (error) {
      console.error("Pinterest video post error:", error);
      reject(error);
    }
  });
};
const uploadVideoPinterest = (access_token, data, url) => new Promise(async (resolve, reject) => {
  let upload_parameters = { ...data.upload_parameters };
  console.log("upload_parameters", upload_parameters);
  let formData = new FormData();
  Object.keys(upload_parameters).forEach(function (key) {
    formData.append(key, upload_parameters[key]);
  });
  let file = require("fs").createReadStream(url);
  console.log("file", file);
  formData.append("file", file, {
    filename: "image3.png",
    contentType: "image/png",
  });
  let config = {
    method: "POST",
    url: data.upload_url,
    headers: {},
    data: formData,
  };
  console.log("config", config);
  try {
    const response = await axios(config);
    if (response) {
      resolve(response);
    }
  } catch (error) {
    console.log(error);
    reject(error)
  }
});
const facebookUpload = (page, data, localUrl = null) => new Promise(async (resolve, reject) => {
  try {
    const access_token = page.access_token;
    const pageId = page.id;
    let response;
    if (data.url && data.mediaType === "video") {
      response = await axios.post(
        `https://graph.facebook.com/v17.0/${pageId}/videos`,
        {},
        {
          params: {
            access_token,
            file_url: data.url,
            description: data.text,
          },
        }
      );
      return resolve({ pageId, postId: response.data.id });
    }
    if (data.url && data.mediaType === "image") {
      const formData = new FormData();
      const fileBuffer = fs.readFileSync(localUrl);
      formData.append("source", fileBuffer, {
        filename: "image.png",
        contentType: "image/png",
      });
      response = await axios.post(
        `https://graph.facebook.com/${pageId}/photos`,
        formData,
        {
          params: { access_token, caption: data.text },
          headers: formData.getHeaders(),
        }
      );
      return resolve({ pageId, postId: response.data.post_id });
    }
    if (!data.url) {
      const postURL = `https://graph.facebook.com/${pageId}/feed?message=${encodeURIComponent(
        data.text
      )}&access_token=${access_token}`;
      response = await axios.post(postURL);
      return resolve({ pageId, postId: response.data.id });
    }
    reject("Invalid data provided.");
  } catch (error) {
    reject(error?.response?.data || error.message);
  }
});
const downloadFile = async (url) => {
  const ext = path.extname(url) || ".jpg";
  const fileName = `${Date.now()}${ext}`;
  const uploadDir = path.join("public", "postimages", "uploads");
  fs.mkdirSync(uploadDir, { recursive: true });
  const filePath = path.join(uploadDir, fileName);
  const writer = fs.createWriteStream(filePath);
  const response = await axios({
    method: "get",
    url: url,
    responseType: "stream",
  });
  response.data.pipe(writer);
  return new Promise((resolve, reject) => {
    writer.on("finish", () => resolve(filePath));
    writer.on("error", reject);
  });
};
const uploadLinkdinTextOnly = async (data, contain, page) => {
  return new Promise(async (resolve, reject) => {
    try {
      const access_token = data.data.access_token;
      const publishOptions = {
        method: "POST",
        url: "https://api.linkedin.com/rest/posts",
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Linkedin-Version": process.env.LINKEDIN_API_VERSION || "202501",
          "X-Restli-Protocol-Version": "2.0.0",
          "Content-Type": "application/json",
        },
        data: {
          "author": page.urn,
          "commentary": contain.text,
          "visibility": "PUBLIC",
          "distribution": {
            "feedDistribution": "MAIN_FEED",
            "targetEntities": [],
            "thirdPartyDistributionChannels": []
          },
          "lifecycleState": "PUBLISHED",
          "isReshareDisabledByAuthor": false
        },
      };
      const postRes = await axios(publishOptions);
      const postId = postRes.headers["x-restli-id"];
      resolve({ postId });
    } catch (error) {
      console.dir(error, { depth: "full" });
      reject({
        platform: "linkedin",
        message: error?.response?.data || error.message,
        error: true,
      });
    }
  });
};
//Instagram
const checkInstagramUploadStatus = (id, token) => {
  return new Promise((resolve, reject) => {
    const check = () => {
      axios({
        method: "GET",
        url: `https://graph.instagram.com/v23.0/${id}/`,
        params: {
          access_token: token,
          fields: "status,status_code",
        },
      })
        .then((response) => {
          const result = response.data;
          if (
            result.status_code === "FINISHED" ||
            result.status_code === "ERROR"
          ) {
            resolve(result);
          } else {
            setTimeout(check, 6000);
          }
        })
        .catch((error) => {
          reject(error?.response?.data?.error || error);
        });
    };

    check();
  });
};
const instaVideoPublished = (instagramID, media_id, token) => {
  return new Promise(async (resolve, reject) => {
    try {
      const options = {
        method: "POST",
        url: `https://graph.instagram.com/v23.0/${instagramID}/media_publish/`,
        params: {
          access_token: token,
          creation_id: media_id,
        },
      };
      const response = await axios(options);
      resolve(response.data);
    } catch (error) {
      reject(error?.response?.data?.error?.message);
    }
  });
};
const InstagramUploadPost = async (data, contain, type) => {
  return new Promise(async (resolve, reject) => {
    const token = data.data.access_token;
    console.log("token", token);
    const instagramID = data.data.id;
    try {
      let parm = {};
      if (type === "video") {
        parm = {
          access_token: token,
          video_url: contain.url,
          media_type: "REELS",
          caption: contain.text,
        };
      } else {
        parm = {
          access_token: token,
          image_url: contain.url,
          media_type: "IMAGE",
          caption: contain.text,
        };
      }
      const response = await axios.post(
        `https://graph.instagram.com/v23.0/${instagramID}/media`,
        null,
        { params: parm }
      );
      const result = response.data;
      // contains the media ID
      console.log("result", result);
      const status = await checkInstagramUploadStatus(result.id, token);
      if (status.status_code === "ERROR") {
        reject({ platform: "instagram", error: true, message: status.message || "Status check failed", media_id: result.id });
      } else {
        try {
          const publishResult = await instaVideoPublished(instagramID, result.id, token);
          // ✅ Resolve with more information
          resolve({
            postId: publishResult.id,
          });
        } catch (e) {
          reject({ platform: "instagram", error: true, message: e.message || "Publishing failed", media_id: result.id });
        }
      }
    } catch (error) {
      console.error("Instagram upload error:", error);
      reject({ platform: "instagram", error: true, message: error.message || "Upload failed" });
    }
  });
};
//Linkedin
const linkedInPost = async (page, access_token, text, localUrl) => {
  return new Promise(async (resolve, reject) => {
    try {
      const stats = fs.statSync(localUrl);
      if (stats) {
        const uploadArr = await linkdinIntialfileUpload(
          access_token,
          page,
          null,
          "image"
        );
        if (uploadArr.value.uploadUrl) {
          await uploadbytetobytelinkedin(
            uploadArr.value.uploadUrl,
            localUrl,
            access_token
          );
          const media = uploadArr.value.image;
          let publish = await linkdinPublish(
            access_token,
            page,
            text,
            media,
            "image"
          );
          console.log("linkedin publish", publish)
          resolve(publish);
        }
      }
    } catch (error) {
      return reject(error.message);
    }
  });
};
const linkdinIntialfileUpload = (access_token, page, size, type) => {
  try {
    return new Promise(async (resolve, reject) => {
      let data = {
        owner: page.urn,
      };
      if (size) {
        data = {
          ...data,
          fileSizeBytes: size,
          uploadCaptions: false,
          uploadThumbnail: false,
        };
      }
      const regUploadVideo = {
        method: "POST",
        url: `https://api.linkedin.com/rest/${type}s?action=initializeUpload`,
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Linkedin-Version": process.env.LINKEDIN_API_VERSION,
          "X-Restli-Protocol-Version": "2.0.0",
          "Content-Type": "application/json",
        },
        data: {
          initializeUploadRequest: data,
        },
      };

      const response = await axios(regUploadVideo);
      const uploadArr = response.data;
      if (uploadArr) {
        resolve(uploadArr);
      } else {
        reject();
      }
    });
  } catch (e) {
    reject(e);
  }
};
const linkdinFinalfileUpload = (media, res, access_token) => {
  try {
    return new Promise(async (resolve, reject) => {
      const publishOptions = {
        method: "POST",
        url: "https://api.linkedin.com/rest/videos?action=finalizeUpload",
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Linkedin-Version": "202306",
          "X-Restli-Protocol-Version": "2.0.0",
          "Content-Type": "application/json",
        },
        data: {
          finalizeUploadRequest: {
            video: media,
            uploadToken: "",
            uploadedPartIds: res,
          },
        },
      };
      const publishResponse = await axios(publishOptions);
      if (publishResponse) {
        resolve(publishResponse);
      } else {
        reject();
      }
    });
  } catch (e) {
    reject(e);
  }
};
const linkdinPublish = (access_token, page, text, media, type) => {
  return new Promise(async (resolve, reject) => {
    try {
      const publishOptions = {
        method: "POST",
        url: "https://api.linkedin.com/v2/ugcPosts",
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Linkedin-Version": process.env.LINKEDIN_API_VERSION,
          "X-Restli-Protocol-Version": "2.0.0",
          "Content-Type": "application/json",
        },
        data: {
          author: page.urn,
          lifecycleState: "PUBLISHED",
          specificContent: {
            "com.linkedin.ugc.ShareContent": {
              shareCommentary: {
                text: text,
              },
              shareMediaCategory: type.toUpperCase(),
              media: [
                {
                  status: "READY",
                  media: media.replace(`urn:li:${type}`, "urn:li:digitalmediaAsset"),
                  title: {
                    text: "",
                  },
                },
              ],
            },
          },
          visibility: {
            "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
          },
        },
      };
      const publish = await axios(publishOptions);
      console.log("publish", publish);
      if (publish?.data?.id) {
        resolve({ postId: publish.data.id });
      } else {
        reject({
          platform: "linkedin",
          message: "Failed to publish post, no ID returned.",
          error: true,
        });
      }
    } catch (e) {
      reject({
        platform: "linkedin",
        message: e?.response?.data || e.message,
        error: true,
      });
    }
  });
};
const uploadbytetobytelinkedin = (uploadurl, url, access_token, data = false) => {
  return new Promise((resolve, reject) => {
    try {
      let reader;
      if (data == false) {
        reader = require("fs").createReadStream(url);
      } else {
        reader = require("fs").createReadStream(url, {
          start: data.firstByte,
          end: data.lastByte,
        });
      }
      const config = {
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Content-Type": "application/octet-stream",
        },
      };
      const formData = new FormData();
      formData.append("file", reader);
      axios
        .post(uploadurl, formData, config)
        .then((response) => {
          if (response.headers) {
            resolve(response.headers.etag);
          }
        })
        .catch((error) => {
          reject(error);
        });
    } catch (e) {
      reject(e);
    }
  });
};
const linkedInPostVideo = async (page, access_token, text, localUrl) => {
  return new Promise(async (resolve, reject) => {
    try {
      const stats = fs.statSync(localUrl);
      if (stats) {
        let uploadArr = await linkdinIntialfileUpload(
          access_token,
          page,
          stats.size,
          "video"
        );
        let uprs = uploadArr.value.uploadInstructions;
        let res = [];
        if (uprs.length > 1) {
          for (let i = 0; i < uprs.length; i++) {
            let e1 = await uploadbytetobytelinkedin(
              uprs[i].uploadUrl,
              localUrl,
              access_token,
              uprs[i]
            );
            res.push(e1);
          }
        } else {
          let e1 = await uploadbytetobytelinkedin(
            uprs[0].uploadUrl,
            localUrl,
            access_token
          );
          res.push(e1);
        }
        if (res.length > 0) {
          const media = uploadArr.value.video;
          let publishResponse = await linkdinFinalfileUpload(
            media,
            res,
            access_token
          );
          console.log({ publishResponse });
          if (publishResponse) {
            let publish = await linkdinPublish(
              access_token,
              page,
              text,
              media,
              "video"
            );
            console.log("linkedin publish", publish)
            resolve(publish);
          }
        }
      }
    } catch (error) {
      console.log("error", error);
      reject(error);
    }
  });
};

// Pinternest
const pinterestPost = (data, contain, board) => {
  return new Promise(async (resolve, reject) => {
    try {
      const refresh_token = data.data.refresh_token;
      const scope = data.data.scope.replaceAll(" ", ",");
      const tokenData = {
        grant_type: "refresh_token",
        refresh_token,
        scope,
      };
      const getToken = await pinterestRefreshToken(tokenData);
      console.log("getTOken", getToken)
      const access_token = getToken.access_token;
      const postData = {
        board_id: board.id,
        link: `https://${process.env.NEXT_PUBLIC_PINTEREST_API_URL}/`,
        title: contain.title?.trim().length > 100
          ? contain.title.trim().slice(0, 96) + "..."
          : contain.title?.trim(),
        description: contain.text,
        dominant_color: "#6E7874",
        alt_text: "",
        media_source: {
          source_type: "image_url",
          url: contain.url,
        },
        note: "",
      };
      const response = await axios({
        method: "POST",
        url: `https://${process.env.NEXT_PUBLIC_PINTEREST_API_URL}/v5/pins/`,
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Content-Type": "application/json",
        },
        data: JSON.stringify(postData),
      });
      console.log("Response for pinterest", response)
      const postId = response.data?.id;
      console.log("pinterest response", response)
      if (postId) {
        resolve({ postId });
      } else {
        reject("No post ID returned from Pinterest.");
      }
    } catch (err) {
      console.log(err)
      console.log("Error in pinterestPost:", err.response?.data || err.message);
      reject(err);
    }
  });
};
const pinterestRefreshToken = (data) => {
  return new Promise(async (resolve, reject) => {
    try {
      const clientId = process.env.NEXT_PUBLIC_PINTEREST_APP_ID;
      const clientSecret = process.env.PINTEREST_SECRET_KEY;

      if (!clientId || !clientSecret) {
        return reject("Missing Pinterest APP_ID or SECRET_KEY in environment.");
      }

      const auth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

      const headers = {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      };

      const encodedData = Object.keys(data)
        .map(
          (key) => `${encodeURIComponent(key)}=${encodeURIComponent(data[key])}`
        )
        .join("&");
      const options = {
        method: "POST",
        url: `https://${process.env.NEXT_PUBLIC_PINTEREST_API_URL}/v5/oauth/token`,
        headers,
        data: encodedData,
      };
      const response = await axios(options);

      // ✅ Success
      resolve(response.data);
    } catch (error) {
      console.log("at token", error)
      // ✅ Detailed error logging
      if (error.response) {
        console.error("Pinterest token error response:", error.response.data);
        reject(error.response.data);
      } else {
        console.error("Pinterest token error:", error.message);
        reject(error.message);
      }
    }
  });
};
const registerVideoPinterest = async (access_token) => {
  try {
    return new Promise((resolve, reject) => {
      var data = JSON.stringify({ media_type: "video" });

      var config = {
        method: "post",
        url: `https://${process.env.NEXT_PUBLIC_PINTEREST_API_URL}/v5/media`,
        headers: {
          Authorization: `Bearer ${access_token}`,
          "Content-Type": "application/json",
        },
        data: data,
      };

      axios(config)
        .then(function (response) {
          resolve(response.data);
        })
        .catch(function (error) {
          reject(error);
        });
    });
  } catch (e) {
    reject(e);
  }
};
const checkVideoPinUploaded = async (args, access_token) => {
  try {
    let config = {
      method: "get",
      url: `https://${process.env.NEXT_PUBLIC_PINTEREST_API_URL}/v5/media/${args.media_id}`,
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/json",
      },
      data: {},
    };
    let response = await axios(config);
    console.log("check video success", response)
    if (response?.data?.status === "succeeded") {
      return true;
    } else {
      return checkVideoPinUploaded(args, access_token);
    }
  } catch (e) {
    return e;
  }
};
const createPin = (args, access_token, data) => {
  return new Promise(async (resolve, reject) => {
    const payload = {
      title:
        data.title?.trim().length > 100
          ? data.title.trim().slice(0, 96) + "..."
          : data.title?.trim(),
      description: data.text,
      media_source: {
        source_type: "video_id",
        cover_image_url: args.thumb,
        media_id: args.media_id,
      },
      board_id: args.board_id,
    };

    const config = {
      method: "post",
      url: `https://${process.env.NEXT_PUBLIC_PINTEREST_API_URL}/v5/pins`,
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/json",
      },
      data: JSON.stringify(payload),
    };

    axios(config)
      .then(function (response) {
        console.log("Created pin resp", response)
        const pinId = response?.data?.id;
        if (pinId) {
          resolve({ postId: pinId });
        } else {
          reject("Pin created but no ID returned.");
        }
      })
      .catch(function (error) {
        reject(error);
      });
  });
};

//Youtube
const youtubeUpload = (social, data, localPath) => new Promise(async (resolve, reject) => {
  const { google } = require("googleapis");
  const fs = require("fs");
  const OAuth2 = google.auth.OAuth2;
  const service = google.youtube("v3");

  const oAuth2Client = new OAuth2(
    process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.NEXT_PUBLIC_YOUTUBE_REDIRECT_URL
  );
  oAuth2Client.setCredentials({
    refresh_token: social.refresh_token,
  });
  oAuth2Client.refreshAccessToken((error, tokens) => {
    if (error) {
      console.error("Error refreshing access token:", error);
      return reject(error);
    }
    oAuth2Client.setCredentials(tokens);
  });
  service.videos.insert(
    {
      auth: oAuth2Client,
      part: "snippet,status",
      requestBody: {
        snippet: {
          title:
            data.title?.trim().length > 100
              ? data.title.trim().slice(0, 97) + "..."
              : data.title?.trim(),
          description: data.text,
          defaultLanguage: "en",
          defaultAudioLanguage: "en",
        },
        status: {
          privacyStatus: "public",
        },
      },
      media: {
        body: fs.createReadStream(localPath),
      },
    },
    function (err, response) {
      if (err) {
        console.log({ err });
        return reject(err.response?.data?.errors || err);
      }
      const videoId = response?.data?.id;
      console.log("videoId, response", videoId, response);
      if (videoId) {
        resolve({ postId: videoId });
      } else {
        reject("Upload succeeded but no video ID returned.");
      }
    }
  );
});

module.exports = { scheduleCron, socialPost, checkTokens };
