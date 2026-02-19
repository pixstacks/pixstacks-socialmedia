const appData = {
    appName: process.env.APP_NAME || "Scheduler App",
    appDescription: process.env.APP_DESCRIPTION || "Create, Design & Schedule – All Your Posts in One Place!",
    auther: process.env.AUTHOR || "",
    keywords: process.env.KEYWORDS || "social media scheduler, content planner, post scheduler, marketing calendar, task manager, productivity app",
    supportUrl: process.env.SUPPORT_URL || "http:support.example.com",
    supportEmail: process.env.SUPPORT_EMAIL || "",

    facebookUrl: process.env.FACEBOOK_URL || "https://www.facebook.com/",
    linkedinUrl: process.env.LINKEDIN_URL || "https://www.linkedin.com/company/",
    xUrl: process.env.X_URL || "https://x.com/",
    instagramUrl: process.env.INSTAGRAM_URL || "https://www.instagram.com/",
    youtubeUrl: process.env.YOUTUBE_URL || "https://www.youtube.com/",
    pinterestUrl: process.env.PINTEREST_URL || "https://www.pinterest.com/",
    redditUrl: process.env.REDDIT_URL || "https://www.reddit.com/",
    googleMeasurementID: process.env.GOOGLE_MEASUREMENT_ID || "https://www.reddit.com/",
}
export default appData;
