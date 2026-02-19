let PAYPAL_URL = "https://api-m.sandbox.paypal.com"


let APP_URL = 'http://localhost:3000/';


if (process.env.NODE_ENV == "production") {
  PAYPAL_URL = "https://api-m.paypal.com"
};
APP_URL = 'https://app.pixascheduler.com/';
const env = {
  APP_URL: APP_URL,
  PAYPAL_URL: PAYPAL_URL,

  //App Info
  APP_NAME: "PixaScheduler",
  APP_DESCRIPTION: "Create, Design & Schedule – All Your Posts in One Place!",
  AUTHOR: "pixenx",

  //Support Info
  SUPPORT_URL: "http:support.example.com",
  SUPPORT_EMAIL: "support@example.com",

  //Social Media Links
  FACEBOOK_URL: "https://www.facebook.com/",
  LINKEDIN_URL: "https://www.linkedin.com/company/",
  X_URL: "https://x.com/",
  INSTAGRAM_URL: "https://www.instagram.com/",
  REDDIT_URL: "https://www.reddit.com/",
  YOUTUBE_URL: "https://www.youtube.com/",
  PINTEREST_URL: "https://www.pinterest.com/",

  //Auth Relates Data
  ALLOW_IMAGE: ".png, .PNG, .jpg, .JPG, .jpeg, .JPEG, .svg, .SVG",
  ALLOW_VIDEO: ".mp4, .MP4, .webm, .Webm, .FLV, .flv, .MKV, .mkv, .WebM , .mov",
  ALLOW_AUDIO: ".mp3, .MP3",
  TYPE: "demo",
};
const nextConfig = {
  env: env,
  reactStrictMode: false,
};

export default nextConfig;
