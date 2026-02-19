"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import "@/app/assets/css/login.css";
import { callApi, toast } from "@/utils/commanService";
import useStore from "@/store/useStore";
import Cookies from "js-cookie";
import Skeleton from "@/app/components/common/Skeleton";
import Link from "next/link";

const Login = () => {
  const router = useRouter();
  const { selectedLang, update } = useStore();
  const words = selectedLang?.words || {};

  const [userData, setUserData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isDisableBtn, setIsDisableBtn] = useState(false);
  const [loading, setLoading] = useState("");
  const [rememberChecked, setRememberChecked] = useState(false);

  useEffect(() => {
    const remembered = localStorage.getItem("rememberMe") === "true";
    if (remembered) {
      setUserData({
        email: localStorage.getItem("email") || "",
        password: localStorage.getItem("password") || "",
      });
      setRememberChecked(true);
    }
  }, []);

  const handleChange = (e) => {
    setUserData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };
  const [resendEmailToggle, setResendEmailToggle] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading("email");
    setIsDisableBtn(true);
    try {
      const response = await callApi({
        url: "auth/login",
        method: "post",
        data: userData,
      });

      if (response.status) {
        handleLoginSuccess(response.data);
      } else {
        if (response.verified == false) {
          setResendEmailToggle(true);
        }
        toast(response.message, false);
      }
    } catch {
      toast("Error logging in. Please try again.", false);
    } finally {
      setLoading("");
      setIsDisableBtn(false);
    }
  };

  const handleLoginSuccess = (data) => {
    update("userdata", data);
    toast("Logged In, Ready to Explore! ✨", true);
    Cookies.set("authToken", data.token, {
      secure: true,
      sameSite: "Lax",
      path: "/",
    });
    Cookies.set("userRole", data.role, {
      secure: true,
      sameSite: "Lax",
      path: "/",
    });

    const redirectPath =
      data.role === "Admin" ? "/admin/dashboard" : "/user/dashboard";
    router.push(redirectPath);
  };
  const handleRememberMe = (event) => {
    const checked = event.target.checked;
    setRememberChecked(checked);
    if (checked) {
      localStorage.setItem("rememberMe", "true");
      localStorage.setItem("email", userData.email);
      localStorage.setItem("password", userData.password);
    } else {
      localStorage.removeItem("rememberMe");
      localStorage.removeItem("email");
      localStorage.removeItem("password");
    }
  };

  const redirectToOAuth = (provider) => {
    const APP_URL = process.env.APP_URL;
    const redirectUri = `${APP_URL}redirect/${provider}-auth`;

    let oauthUrl = "";
    if (provider === "google") {
      const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      oauthUrl = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams(
        {
          client_id: GOOGLE_CLIENT_ID,
          redirect_uri: redirectUri,
          response_type: "code",
          scope: "email profile",
          access_type: "offline",
          prompt: "consent",
        }
      )}`;
    }
    if (typeof window !== "undefined") {
      setLoading(provider);
      setIsDisableBtn(true);
      window.location.href = oauthUrl;
    }
  };
  const handleVerify = async (e) => {
    e.preventDefault();
    const response = await callApi({
      url: "auth/sendVerificationEmail",
      method: "post",
      data: userData,
    });
    if (response.status) {
      toast(response.message, true);
      setPageToggle("default");
    } else {
      toast(response.message, false);
    }
  };
  const [pageToggle, setPageToggle] = useState("default");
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
                <img
                  src="/images/logo.png"
                  alt="logo"
                />
              </Link>
              {pageToggle == "verification" && (
                <>
                  <h3 className="fs_28 fw_600">
                    {words["Verification Mail"] || "Verification Mail"}
                  </h3>
                  <p className="fs_15 fw_400">
                    {words[
                      "We have sent an email to your registered email address.Please verify your account to continue. If you didn't get  email click here to send it again."
                    ] ||
                      "We have sent an email to your registered email address.Please verify your account to continue. If you didn't get  email click here to send it again."}
                  </p>
                  <form
                    className="pxs_login_form"
                    autoComplete="off"
                    onSubmit={handleVerify}
                  >
                    <div className="pxs_auth_input">
                      <label className="fs_14 fw_600">
                        {words["Email Address"] || "Email Address"}
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={userData.email}
                        onChange={handleChange}
                        disabled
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
                        disabled={isDisableBtn}
                      >
                        {loading === "email"
                          ? words["Sending, please wait..."] ||
                          "Sending, please wait..."
                          : words["Send Mail"] || "Send Mail"}
                      </button>
                    </div>
                  </form>
                </>
              )}
              {pageToggle == "default" && (
                <>
                  <h3 className="fs_28 fw_600">
                    {words["Sign In"] || "Sign In"}
                  </h3>
                  <p className="fs_15 fw_400">
                    {words[
                      "Your social media command center—just one login away. Please login to take charge."
                    ] ||
                      "Your social media command center—just one login away. Please login to take charge."}
                  </p>
                  <form
                    className="pxs_login_form"
                    // autoComplete="off"
                    onSubmit={handleSubmit}
                  >
                    <div className="pxs_auth_input">
                      <label className="fs_14 fw_600">
                        {words["Email Address"] || "Email Address"}
                        <span className="pxs_required">*</span>
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={userData.email}
                        onChange={handleChange}
                        required
                        autoComplete="email"
                        placeholder={
                          words["Enter Your Email"] || "Enter Your Email"
                        }
                        className="fs_14 fw_400"
                      />
                      <span className="pxs_input_icon">
                        <img src="/images/auth_email.svg" alt="icon" />
                      </span>
                    </div>
                    <div className="pxs_auth_input">
                      <label className="fs_14 fw_600">
                        {words["Password"] || "Password"}{" "}
                        <span className="pxs_required">*</span>
                      </label>

                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={userData.password}
                        onChange={handleChange}
                        required
                        autoComplete="password"
                        placeholder={
                          words["Enter Your Password"] || "Enter Your Password"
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
                          alt="icon"
                        />
                      </span>
                    </div>
                    <div className="pxs_varifymail">
                      {resendEmailToggle && (
                        <p className="pxs_note fs_15 fw_600">
                          {words["Please verify your email."] ||
                            "Please verify your email."}
                          <button
                            className="fs_15 fw_600"
                            onClick={() => {
                              setPageToggle("verification");
                            }}
                          >
                            Verify Email
                          </button>
                        </p>
                      )}
                    </div>
                    <div className="pxs_remember">
                      <label htmlFor="rememberMe">
                        <input
                          id="rememberMe"
                          type="checkbox"
                          checked={rememberChecked}
                          onChange={handleRememberMe}
                        />
                        <span className="fs_15 fw_400">
                          {words["Remember Me"] || "Remember Me"}
                        </span>
                      </label>
                      <Link className="fs_15 fw_400" href="/forgot-password">
                        {words["Forgot Password?"] || "Forgot Password?"}
                      </Link>
                    </div>
                    <div className="pxs_login_btn">
                      <button
                        className="pxs_btn fs_16 fw_500"
                        type="submit"
                        disabled={isDisableBtn}
                      >
                        {loading === "email"
                          ? words["Signing in, please wait..."] ||
                          "Signing in, please wait..."
                          : words["Sign In"] || "Sign In"}
                      </button>
                    </div>
                  </form>
                </>
              )}
              <div className="pxs_social_login">
                <p>{words["Or Continue With"] || "Or Continue With"}</p>
                <div className="pxs_social_btns">
                  <button
                    onClick={() => redirectToOAuth("google")}
                    className="fs_15 fw_500"
                    disabled={loading !== ""}
                  >
                    <img src="/images/google.svg" alt="google" />
                    {loading === "google" ? "Processing..." : "Google"}
                  </button>
                </div>
              </div>
              <div className="pxs_auth_footer">
                <p className="fs_15 fw_600">
                  New to PixaScheduler?{" "}
                  <Link href="/signup">Create an account</Link>
                </p>
              </div>
              <div className="pxs_auth_copyright">
                <h6 className="fs_12 fw_400">
                  Made with ❤️ by PixaLab
                  <br />
                  Powered by PixelNX.
                </h6>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
