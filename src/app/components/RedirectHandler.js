"use client";

import Loader from "@/app/components/common/Loader";
import useStore from "@/store/useStore";
import { callApi, toast } from "@/utils/commanService";
import Cookies from "js-cookie";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Modal from "./common/Modal";

const RedirectHandler = () => {
  const { update } = useStore();
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [platform, setPlatform] = useState(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const slug = params?.slug;
  let reconnectId = Cookies.get("reconnectId") || null;
  const [counter, setCounter] = useState(5);

  const handleLoginWithGoogle = async () => {
    const code = searchParams.get("code");
    const errorParam = searchParams.get("error");
    const stateParam = searchParams.get("state");
    setPlatform("google");
    // decode state safely
    let state = null;
    try {
      state = stateParam ? JSON.parse(decodeURIComponent(stateParam)) : null;
      console.log("✅ State from URL:", state);
    } catch (err) {
      console.error("Failed to parse state:", err);
    }
    if (code) {
      try {
        const resp = await callApi({
          method: "GET",
          url: `auth/google-auth?code=${code}`,
        });
        if (resp.status) {
          if (state && state.planId) {
            router.push(`/payment?token=${resp.data.id}-${state.planId}`);
            return;
          }
          update("userdata", resp.data);
          toast("Logged In, Ready to Explore! ✨", true);
          Cookies.set("authToken", resp.data.token, {
            secure: true,
            sameSite: "Lax",
            path: "/",
          });
          Cookies.set("userRole", resp.data.role, {
            secure: true,
            sameSite: "Lax",
            path: "/",
          });
          const redirectPath =
            resp.data.role === "Admin" ? "/admin/dashboard" : "/user/dashboard";
          router.push(redirectPath);
        } else {
          toast(resp?.message || "Google Login Failed.", false);
          setTimeout(() => router.push("/"), 2000);
        }
      } catch (err) {
        console.error("Google login failed.", err);
        toast("Google Login Failed.", false);
        setTimeout(() => router.push("/"), 2000);
      }
    } else if (errorParam === "access_denied") {
      setError("Access Denied");
    }
  };
  const handlePlatformAuth = async (platform) => {
    const code = searchParams.get("code");
    const errorParam = searchParams.get("error");
    const stateParam = searchParams.get("state");
    setPlatform(platform);
    let state = null;
    try {
      state = stateParam ? JSON.parse(decodeURIComponent(stateParam)) : null;
      console.log("✅ State from URL:", state);
    }
    catch (err) {
      console.error("Failed to parse state:", err);
    }
    if (code) {
      const resp = await callApi({
        method: "POST",
        url: `social/connect-social`,
        data: {
          code: code,
          platform,
          reconnectId
        }
      });
      if (resp.status) {
        setSuccess(true);
        setCounter(5);
        const interval = setInterval(() => {
          setCounter((prev) => {
            if (prev <= 1) {
              clearInterval(interval);
              const redirectPath = `/user/integrations?platform=${platform}`;
              router.push(redirectPath);
              return 0;
            }
            return prev - 1;
          });
        }, 1000);
      } else {
        setError(resp?.message || "Connection Failed.");
        setTimeout(() => {
          const redirectPath = `/user/integrations?platform=${platform}`;
          router.push(redirectPath);
        }, 5000);
      }
    } else if (errorParam) {
      setError(errorParam);
      setTimeout(() => {
        const redirectPath = `/user/integrations?platform=${platform}`;
        router.push(redirectPath);
      }, 5000);
    }
  }

  const [showStart, setShowStart] = useState(false);

  useEffect(() => {
    if (slug === "google-auth") {
      handleLoginWithGoogle().then((res) => {
        redirectIfNeeded(res);
      });
    } else if (
      ["facebook", "instagram", "linkedin", "pinterest", "reddit", "youtube"].includes(slug.split("-")[0])
    ) {
      const platform = slug.split("-")[0];
      handlePlatformAuth(platform).then((res) => {
        redirectIfNeeded(res);
      });
    } else {
      router.push("/not-found");
    }
  }, []);
  if (showStart == false) return <Loader />;
  if (slug === "google-auth" || slug === "access-token-login") {
    return <Loader />;
  }
  return (
    <div>
      <Modal
        isOpen={true}
        onClose={() => { }}
        closeIcon={false}
        newClass="pxs_redirectModal"
        isHeader={false}
      > <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }}>
            <img src="/images/favicon.svg" alt="Redirecting" className="w-16 h-16 mx-auto mb-4" />
            <span class="pxs_connect_social_loader"></span>
            <img width={48} src={`/images/${platform || "facebook"}.svg`} alt="Redirecting" className="w-16 h-16 mx-auto mb-4" />
          </div>
          {
            !success && <>
              <h3 style={{ textAlign: "center", marginTop: 20, fontSize: 22 }}>Connecting to {platform || "Facebook"}</h3>
              {!error && <h4 style={{ textAlign: "center", marginTop: 10 }}>Please wait while we are connecting...</h4>}
              {error && <p style={{ textAlign: "center", color: "red" }}  >{error}</p>}
              <p style={{ textAlign: "center", marginTop: 10 }}>If you are not redirected: <b onClick={() => { router.push("/user/integrations") }} style={{ cursor: "pointer" }}>click here</b> </p>
            </>
          }
          {
            success && <>
              <h3 style={{ textAlign: "center", marginTop: 20, fontSize: 22 }} className="text-green-500 text-center mt-4">Connected successfully!</h3>
              <p style={{ textAlign: "center", color: "green" }} >Redirecting in {counter} seconds...</p>
            </>
          }
        </div>
      </Modal>
    </div>
  );
};

export default RedirectHandler;
