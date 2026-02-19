"use client";
import React, { useState } from "react";
import "@/app/assets/css/login.css";
import { callApi, toast } from "@/utils/commanService";
import useStore from "@/store/useStore";
import Link from "next/link";

const ForgotPassword = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    try {
      const response = await callApi({
        url: "auth/forgot-password",
        method: "post",
        data: { email },
      });
      if (response.status) {
        toast(
          words["Reset link sent"] || "Password reset link sent to your email.",
          true
        );
      } else {
        toast(response.message || "Something went wrong.", false);
      }
    } catch (error) {
      toast("Error sending reset email. Please try again.", false);
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="pxs_auth_main">
      <div className="container-fluid p-0">
        <div
          className="pxs_auth_box"
          style={{ backgroundImage: `url("/images/auth_bg.png")` }}
        >
          <div className="pxs_auth_content">
            <div className="pxs_auth_text">
              <img
                src="/images/logo.png"
                alt="logo"
              />
              <h2 className="fs_40 fw_700">
                Making <span>social media</span> management simple and
                stress free.
              </h2>
            </div>
            <div className="pxs_platforms_box">
              <h6 className="fs_12 fw_500">
                Schedule & publish your content on Social platforms
              </h6>
              <ul className="pxs_platforms_list">
                {[
                  "facebook",
                  "youtube",
                  "linkedin",
                  "instagram",
                  "pinterest",
                  "reddit",
                ].map((platform) => (
                  <li key={platform}>
                    <img src={`/images/${platform}.svg`} alt={platform} />
                  </li>
                ))}
              </ul>
            </div>
            <div className="pxs_auth_img">
              <img src="/images/auth_img.png" alt="auth_img" />
            </div>
            <span className="pxs_auth_social facebook">
              <img src="/images/facebook.svg" alt="facebook" />
            </span>
            <span className="pxs_auth_social youtube">
              <img src="/images/youtube.svg" alt="youtube" />
            </span>
            <span className="pxs_auth_social linkedin">
              <img src="/images/linkedin.svg" alt="linkedin" />
            </span>
            <span className="pxs_auth_social instagram">
              <img src="/images/instagram.svg" alt="instagram" />
            </span>
            <span className="pxs_auth_social pinterest">
              <img src="/images/pinterest.svg" alt="pinterest" />
            </span>
          </div>
          <div className="pxs_auth_wrapper pxs_signIn">
            <div className="pxs_auth_from">
              <Link href="/" className="pxs_logo">
                <img src="/images/logo.png" alt="logo" />
              </Link>
              <h3 className="fs_28 fw_600">
                {words["Password Reset"] || "Password Reset"}
              </h3>
              <p className="fs_15 fw_400">
                {words[
                  "Provide the email address associated with your account to recover your password."
                ] ||
                  "Provide the email address associated with your account to recover your password."}
              </p>
              <form
                className="pxs_login_form"
                autoComplete="off"
                onSubmit={handleSubmit}
              >
                <div className="pxs_auth_input">
                  <label className="fs_14 fw_600">
                    {words["Email Address"] || "Email Address"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder={
                      words["Enter Your Email"] || "Enter Your Email"
                    }
                    className="fs_14 fw_400"
                  />
                  <span className="pxs_input_icon">
                    <img src="/images/auth_email.svg" alt="icon" />
                  </span>
                </div>

                <div className="pxs_login_btn">
                  <button
                    className="pxs_btn fs_16 fw_500"
                    type="submit"
                    disabled={loading}
                  >
                    {loading
                      ? words["Sending..."] || "Sending..."
                      : words["Send Reset Link"] || "Send Reset Link"}
                  </button>
                </div>
              </form>

              <div className="pxs_auth_footer">
                <p className="fs_15 fw_600">
                  {words["Already Have An Account ?"] ||
                    "Already Have An Account ?"}
                  <Link href="/signin">{words["Sign In"] || "Sign In"}</Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
