import "../../node_modules/swiper/swiper.css";
import "../../node_modules/swiper/swiper-bundle.min.css";
import "@/app/assets/css/common.css";
import "@/app/assets/css/style.css";
import "@/app/assets/css/responsive.css";
import LayoutWrapper from "./layoutWrapper";
import Toaster from "./components/common/Toaster";
import appData from "@/appData";


export default function RootLayout({ children }) {
  const url = process.env.APP_URL?.endsWith("/")
    ? process.env.APP_URL.slice(0, -1)
    : process.env.APP_URL;
  return (
    <html lang="en">
      <head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="p:domain_verify" content="f623771bcb0aa8e273328f7437b1f169" />
        <meta name="google-site-verification" content="nBIk3Zg2QXbtwC1iKfBeXtRBLpyfdY-VaFcBmxfpLVU" />
        <title>{appData.appName}</title>
        <meta name="description" content={appData.appDescription} />
        <meta name="author" content={appData.auther} />
        <meta name="keywords" content={appData.keywords} />
        <meta property="fb:app_id" content="1851581078725311" />
        <meta
          property="og:image"
          content={
            "https://d2l9g2bq69wtip.cloudfront.net/users-data/681058128756fa5692884db6/postimages/1749806358494.png"
          }
        />
        <meta property="og:image:alt" content="Pixa Scheduler" />
        <meta property="og:image:width" content="1024" />
        <meta property="og:image:height" content="1024" />
        <meta property="og:title" content={appData.appName} />
        <meta property="og:description" content={appData.appDescription} />
        <meta property="og:url" content={url} />
        <meta property="og:site_name" content={appData.appName} />
        <link rel="icon" href="https://d2l9g2bq69wtip.cloudfront.net/users-data/681058128756fa5692884db6/postimages/1749806358494.png" />
        <script async src={`https://www.googletagmanager.com/gtag/js?id=G-67KB8PBYTK`}></script>
        <script>
          {` window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${appData.googleMeasurementID}');`}
        </script>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body >
        <LayoutWrapper>
          <Toaster />
          {children}</LayoutWrapper>
      </body>
    </html>
  );
}
