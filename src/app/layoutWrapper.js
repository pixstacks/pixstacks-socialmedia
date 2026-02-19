"use client";
import { usePathname } from "next/navigation";
import Loader from "./components/common/Loader";
import { useEffect, Suspense } from "react";
import appData from "@/appData";
export default function LayoutWrapper({ children }) {
  const pathTitleMap = {
    "/dashboard": "Dashboard",
    "/admin/setting": "Setting",
    "/forgot-password": "Forgot Password",
    "/reset-password": "Reset Password",
    "/settings": "Settings",
    "/calendar": "Calendar",
    "/create-post": "Create Post",
    "/bulk-post": "Bulk Post",
    "/user/post": "All Posts",
    "/user/design/": "Image Editor",
    "/admin/template/": "Image Editor",
    "/user/designs": "Designs",
    "/user/templates": "Templates",
    "/admin/templates": "Templates",
    "/admin/assets": "Assets",
    "/admin/subscription": "Subscription",
    "/admin/transactions": "Transactions",
    "/admin/subscribers": "Subscribers",
    "/user/draft": "Drafts",
    "/integrations": "Integrations",
    "/predefine-content": "Predefine Content",
    "/website-settings": "Website Settings",
    "/user/analytics": "Analytics",
    "/user": "Users",
    "/payment": "Purchase",
    "terms-and-conditions": "Terms and Conditions",
    "privacy-policy": "Privacy Policy",
    "refund-policy": "Refund Policy",
    "contact-us": "Contact Us",
    "faq": "FAQ",
    "/": appData.appName,
  };

  const pathname = usePathname();

  useEffect(() => {
    let computedTitle = appData.appName;
    for (const path in pathTitleMap) {
      if (pathname.includes(path)) {
        if (pathname !== "/") computedTitle = `${pathTitleMap[path]} | ${computedTitle}`;
        break;
      }
    }
    document.title = computedTitle;
    setTimeout(() => { document.title = computedTitle; }, 200);
  }, [pathname]);

  return (
    <Suspense fallback={<Loader />}>
      {children}
    </Suspense>
  );
}
