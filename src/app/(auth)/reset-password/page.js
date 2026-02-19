"use client";
import React, { useState } from "react";
import "@/app/assets/css/login.css";
import { callApi, toast } from "@/utils/commanService";
import useStore from "@/store/useStore";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";

const UpdatePassword = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!newPassword || !confirmPassword) {
      toast(words["Please fill all fields"] || "Please fill all fields", false);
      return;
    }

    if (newPassword !== confirmPassword) {
      toast(words["Passwords do not match"] || "Passwords do not match", false);
      return;
    }

    setLoading(true);
    try {
      const response = await callApi({
        url: "auth/reset-password",
        method: "post",
        data: { token, password: newPassword, email },
      });

      if (response.status) {
        toast(
          words["Password updated successfully"] ||
          "Password updated successfully",
          true
        );
        setTimeout(() => {
          router.push("/");
        }, 1000);
      } else {
        toast(response.message || "Something went wrong.", false);
      }
    } catch (error) {
      toast("Error updating password. Please try again.", false);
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
                {words["Reset Password"] || "Reset Password"}
              </h3>
              <p className="fs_15 fw_400">
                {words[
                  "Enter your new password below to reset your account access."
                ] ||
                  "Enter your new password below to reset your account access."}
              </p>

              <form
                className="pxs_login_form"
                autoComplete="off"
                onSubmit={handleSubmit}
              >
                {/* New Password */}
                <div className="pxs_auth_input">
                  <label className="fs_14 fw_600">
                    {words["New Password"] || "New Password"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="newPassword"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    placeholder={
                      words["Enter New Password"] || "Enter New Password"
                    }
                    className="fs_14 fw_400"
                  />
                  <span
                    className="pxs_input_icon"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <img
                      src={
                        showPassword
                          ? "/images/auth_pass1.svg"
                          : "/images/auth_pass.svg"
                      }
                      alt="toggle password visibility"
                    />
                  </span>
                </div>

                {/* Confirm Password */}
                <div className="pxs_auth_input">
                  <label className="fs_14 fw_600">
                    {words["Confirm Password"] || "Confirm Password"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    placeholder={
                      words["Confirm New Password"] || "Confirm New Password"
                    }
                    className="fs_14 fw_400"
                  />
                  <span
                    className="pxs_input_icon"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    <img
                      src={
                        showConfirmPassword
                          ? "/images/auth_pass1.svg"
                          : "/images/auth_pass.svg"
                      }
                      alt="toggle confirm password visibility"
                    />
                  </span>
                </div>

                <div className="pxs_login_btn">
                  <button
                    className="pxs_btn fs_16 fw_500"
                    type="submit"
                    disabled={loading}
                  >
                    {loading
                      ? words["Updating..."] || "Updating..."
                      : words["Update Password"] || "Update Password"}
                  </button>
                </div>
              </form>

              <div className="pxs_auth_footer">
                <p className="fs_15 fw_600">
                  {words["Already Have An Account ?"] ||
                    "Already Have An Account ?"}{" "}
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

export default UpdatePassword;
