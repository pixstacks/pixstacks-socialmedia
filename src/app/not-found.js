"use client";

import React, { useEffect, useState } from "react";
import Skeleton from "./components/common/Skeleton";
import useStore from "@/store/useStore";
import { usePathname, useRouter } from "next/navigation";

const NotFound = () => {
  const { userdata } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [imageError, setImageError] = useState(false);
  const [loading,] = useState(false);
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (userdata?.role === "Admin") {
        router.push("/admin/dashboard");
      } else if (userdata?.role === "User") {
        router.push("/user/dashboard");
      } else {
        router.push("/");
      }
    }, 5000);
    return () => clearTimeout(timeout);
  }, [userdata, router]);




  const addWrapper =
    userdata?.role &&
    (pathname.startsWith("/admin") || pathname.startsWith("/user"));

  return (
    <div
      className={`pxs_not_found_wrapper ${addWrapper ? "pxs_page_wrapper" : ""
        }`}
    >
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="pxs_not_found_content">
              <div className="pxs_not_found_img">
                {loading ? (
                  <Skeleton className="pxs_not_found_skt" />
                ) : (
                  <img
                    src={"/images/404_img.png"}
                    onError={() => setImageError(true)}
                    alt="404"
                  />
                )}
              </div>
              <div className="pxs_not_found_text">
                <h3 className="fs_40 fw_700">Oops! Page Not Found</h3>
                <p className="fs_14 fw_400">
                  Sorry, the page you're looking for doesn't exist or has been
                  moved.
                </p>
                <span className="fs_15 fw_600">
                  You will be redirected to the homepage in 5 seconds. If not,{" "}
                  <a onClick={() => {
                    let url = ""
                    if (userdata?.role === "Admin") url = "/admin/dashboard"
                    else if (userdata?.role === "User") url = "/user/dashboard"
                    else url = "/";
                    // console.log(url);
                    router.push(url);
                  }}>Click Here</a>.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
