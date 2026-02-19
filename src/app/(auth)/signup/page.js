"use client";
import React, { useState } from "react";
import "@/app/assets/css/login.css";
import { callApi, toast } from "@/utils/commanService";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import countries from "@/app/assets/data/countries";
import CustomSelect from "@/app/components/common/CustomSelect";
import useStore from "@/store/useStore";
import Link from "next/link";

const Signup = () => {
  const router = useRouter();
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const searchParams = useSearchParams();
  const planId = searchParams.get("planId") || null;

  const [userData, setUserData] = useState({
    name: "",
    email: "",
    contactNumber: "",
    country: "",
    password: "",
    confirmPassword: "",
    otp: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState({});
  const [OTPSent, setOTPSent] = useState(null);
  const [socialLoading, setSocialLoading] = useState({
    google: false,
    facebook: false,
  });

  const [showPassword, setShowPassword] = useState({
    password: false,
    confirmPassword: false,
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const resendOTP = async () => {
    const resp = await callApi({
      url: "auth/sent-otp",
      method: "post",
      data: { email: userData.email.trim(), name: userData.name },
    });

    if (resp.status) {
      setOTPSent(resp.id);
      toast(resp.message, true);
    } else {
      toast(resp.message, false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading("email");

    if (!userData.country) {
      toast("Please select a country", false);
      setLoading(false);
      return;
    }

    if (userData.password !== userData.confirmPassword) {
      toast("Passwords do not match", false);
      setLoading(false);
      return;
    }

    try {
      if (!OTPSent) {
        await resendOTP();
      } else {
        if (!userData.otp.trim()) {
          toast("Please enter the verification code.");
          setError({ ...error, otp: "Verification code is required." });
          setLoading(false);
          return;
        }

        const finalData = { ...userData, OId: OTPSent };
        const response = await callApi({
          url: "auth/register",
          method: "post",
          data: finalData,
        });

        if (response.status === 1) {
          toast("Signup successful!", true);
          if (planId) {
            router.push(`/payment?token=${response.data.userId}-${planId}`);
          } else {
            router.push("/");
          }
        } else {
          toast(response.message, false);
        }
      }
    } catch (err) {
      toast("Error signing up. Please try again.", false);
    } finally {
      setLoading(false);
    }
  };

  const redirectToOAuth = (provider) => {
    const APP_URL = process.env.NEXT_PUBLIC_APP_URL;
    const redirectUri = `${APP_URL}redirect/${provider}-auth`;

    let oauthUrl = "";
    if (provider === "google") {
      const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      const params = {
        client_id: GOOGLE_CLIENT_ID,
        redirect_uri: redirectUri,
        response_type: "code",
        scope: "email profile",
        access_type: "offline",
        prompt: "consent",
        ...(planId && {
          state: encodeURIComponent(JSON.stringify({ planId })),
        }),
      };
      oauthUrl = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams(
        params
      )}`;
    }

    if (typeof window !== "undefined") {
      setSocialLoading((prev) => ({ ...prev, [provider]: true }));
      window.location.href = oauthUrl;
    }
  };

  return (
    <>
      <div className="pxs_auth_main">
        <div className="container-fluid p-0">
          <div className="pxs_auth_box"
            style={{ backgroundImage: `url("/images/auth_bg.png")` }}
          >
            <div className="pxs_auth_content">
              {/* Branding and Background */}
              <div className="pxs_auth_text">
                <img src="/images/logo.png" alt="logo" />
                <h2 className="fs_40 fw_700">
                  Making <span>social media</span> management simple and stress
                  free.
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
            <div className="pxs_auth_wrapper pxs_signUp">
              <div className="pxs_auth_from">
                <Link href="/" className="pxs_logo">
                  <img src="/images/logo.png" alt="logo" />
                </Link>
                <h3 className="fs_28 fw_600">
                  {words["Sign Up"] || "Sign Up"}
                </h3>
                <p className="fs_15 fw_400">
                  {words["Fill in your details to create account."] ||
                    "Fill in your details to create account."}
                </p>

                <form
                  className="pxs_login_form"
                  autoComplete="off"
                  onSubmit={handleSubmit}
                >
                  {!OTPSent ? (
                    <>
                      <div className="pxs_auth_input_flex">
                        <div className="pxs_auth_input">
                          <label className="fs_14 fw_600">
                            {words["Full Name"] || "Full Name"}{" "}
                            <span className="pxs_required">*</span>
                          </label>
                          <input
                            className="fs_14 fw_400"
                            type="text"
                            name="name"
                            value={userData.name}
                            onChange={handleChange}
                            required
                            autoComplete="new-name"
                            placeholder={
                              words["Enter Your Name"] || "Enter Your Name"
                            }
                          />
                        </div>
                        <div className="pxs_auth_input">
                          <label className="fs_14 fw_600">
                            {words["Email Address"] || "Email Address"}{" "}
                            <span className="pxs_required">*</span>
                          </label>
                          <input
                            className="fs_14 fw_400"
                            type="email"
                            name="email"
                            value={userData.email}
                            onChange={handleChange}
                            required
                            autoComplete="new-email"
                            placeholder={
                              words["Enter Your Email"] || "Enter Your Email"
                            }
                          />
                        </div>
                      </div>
                      <div className="pxs_auth_input_flex">
                        <div className="pxs_auth_input">
                          <label className="fs_14 fw_600">
                            {words["Phone"] || "Phone"}{" "}
                          </label>
                          <input
                            className="fs_14 fw_400"
                            type="text"
                            name="contactNumber"
                            value={userData.contactNumber}
                            onChange={handleChange}
                            autoComplete="new-contactNumber"
                            placeholder={
                              words["Enter Your Phone"] || "Enter Your Phone"
                            }
                          />
                        </div>
                        <div className="pxs_auth_input">
                          <label className="fs_14 fw_600">
                            {words["Country"] || "Country"}{" "}
                            <span className="pxs_required">*</span>
                          </label>
                          <CustomSelect
                            options={countries.map((c) => ({
                              value: c.name,
                              label: c.name,
                            }))}
                            value={
                              userData.country
                                ? {
                                  value: userData.country,
                                  label: userData.country,
                                }
                                : null
                            }
                            onChange={(selected) =>
                              setUserData((prev) => ({
                                ...prev,
                                country: selected?.value || "",
                              }))
                            }
                            placeholder={
                              words["Select Country"] || "Select Country"
                            }
                          />
                        </div>
                      </div>
                      <div className="pxs_auth_input_flex">
                        {/* Password */}
                        <div className="pxs_auth_input">
                          <label className="fs_14 fw_600">
                            {words["Password"] || "Password"}{" "}
                            <span className="pxs_required">*</span>
                          </label>
                          <input
                            className="fs_14 fw_400"
                            type={showPassword.password ? "text" : "password"}
                            name="password"
                            value={userData.password}
                            onChange={handleChange}
                            required
                            autoComplete="new-password"
                            placeholder={
                              words["Enter Your Password"] ||
                              "Enter Your Password"
                            }
                          />
                          <button
                            type="button"
                            className="pxs_input_icon"
                            onClick={() =>
                              setShowPassword((prev) => ({
                                ...prev,
                                password: !prev.password,
                              }))
                            }
                          >
                            <img
                              src={`/images/${showPassword.password
                                ? "auth_pass1"
                                : "auth_pass"
                                }.svg`}
                              alt="toggle"
                            />
                          </button>
                        </div>

                        <div className="pxs_auth_input">
                          <label className="fs_14 fw_600">
                            {words["Confirm Password"] || "Confirm Password"}{" "}
                            <span className="pxs_required">*</span>
                          </label>
                          <input
                            className="fs_14 fw_400"
                            type={
                              showPassword.confirmPassword ? "text" : "password"
                            }
                            name="confirmPassword"
                            value={userData.confirmPassword}
                            onChange={handleChange}
                            required
                            autoComplete="new-password"
                            placeholder={
                              words["Confirm Your Password"] ||
                              "Confirm Your Password"
                            }
                          />
                          <button
                            type="button"
                            className="pxs_input_icon"
                            onClick={() =>
                              setShowPassword((prev) => ({
                                ...prev,
                                confirmPassword: !prev.confirmPassword,
                              }))
                            }
                          >
                            <img
                              src={`/images/${showPassword.confirmPassword
                                ? "auth_pass1"
                                : "auth_pass"
                                }.svg`}
                              alt="toggle"
                            />
                          </button>
                        </div>
                      </div>
                    </>
                  ) : null}
                  {OTPSent ? (
                    <>
                      <div className="pxs_auth_input">
                        <label className="fs_14 fw_600">
                          {words[
                            "Enter Verification code sent on entered email."
                          ] || "Enter Verification code sent on entered email."}
                        </label>
                        <input
                          className="fs_14 fw_400"
                          type="text"
                          name="otp"
                          value={userData.otp}
                          onChange={handleChange}
                          required
                          placeholder={
                            words["Enter Verification code Here"] ||
                            "Enter Verification code Here"
                          }
                        />
                        {error.otp && (
                          <p style={{ color: "red" }}>{error.otp}</p>
                        )}
                      </div>
                      <div className="pxs_remember">
                        <p className="fs_14 fw_400">
                          Didn't get the code?{" "}
                          <a className="fs_15 fw_400" onClick={resendOTP}>
                            Resend
                          </a>
                        </p>
                      </div>
                    </>
                  ) : null}
                  <div className="pxs_login_btn">
                    <button
                      className="pxs_btn fs_16 fw_500"
                      type="submit"
                      disabled={loading}
                    >
                      {OTPSent &&
                        (loading == "email"
                          ? words["Creating Account..."] ||
                          "Creating Account..."
                          : words["Create Account"] || "Create Account")}
                      {!OTPSent &&
                        (loading == "email"
                          ? words["Processing"] || "Processing"
                          : words["Continue"] || "Continue")}
                    </button>
                  </div>
                </form>
                {/* Social Logins */}
                <div className="pxs_social_login">
                  <p>{words["Or Continue With"] || "Or Continue With"}</p>
                  <div className="pxs_social_btns">
                    <button
                      className="fs_15 fw_500"
                      onClick={() => redirectToOAuth("google")}
                      disabled={socialLoading.google}
                    >
                      <img
                        src="/images/google.svg"
                        alt="google"
                        className={`animate__animated ${loading.google ? "animate__rotateIn" : ""
                          }`}
                      />
                      {loading === "google" ? "Processing..." : "Google"}
                    </button>
                  </div>
                </div>
                <div className="pxs_auth_footer">
                  <p className="fs_15 fw_600">
                    {words["Already Have An Account?"] ||
                      "Already Have An Account?"}
                    <Link href="/signin"> {words["Sign In"] || "Sign In"}</Link>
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
    </>
  );
};

export default Signup;
