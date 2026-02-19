"use client";
import React, { useState } from "react";
import LandingHeader from "../components/landing/LandingHeader";
import "@/app/assets/css/landing.css";
import LandingFooter from "../components/landing/LandingFooter";
import { callApi, toast } from "@/utils/commanService";

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      setLoading("submit");
      const resp = await callApi({
        method: "Post",
        url: "users/submitContactForm",
        data: { formData },
      });
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
      toast(resp.message, resp.status ? true : false);
    } catch (error) {
      toast(error, false);
    } finally {
      setLoading(false);
    }

  };
  return (
    <>
      <LandingHeader />
      <div className="pxs_payment_wrapper">
        <div className="container">
          <div className="pxs_section_box pxs_contact_box">
            <form
              className="row"
              onSubmit={(e) => {
                e.preventDefault();
                handleSubmit();
              }}
            >
              <div className="col-12">
                <div className="pxs_sec_heading">
                  <h5 className="fs_24 fw_700">Have Questions? We’re Here to Help!</h5>
                  <p className="fs_16 fw_400">
                    Our team is ready to assist you with anything you need.
                  </p>
                </div>
              </div>
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label className="fs_14 fw_600">Full Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    placeholder="Full Name"
                    className="fs_14 fw_400"
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label className="fs_14 fw_600">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    placeholder="Enter Your Email"
                    className="fs_14 fw_400"
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="col-sm-12">
                <div className="pxs_main_input">
                  <label className="fs_14 fw_600">Subject</label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    required
                    placeholder="Enter Your Subject"
                    className="fs_14 fw_400"
                    onChange={handleChange}
                  />
                </div>
              </div>
              <div className="col-12">
                <div className="pxs_main_input">
                  <label className="fs_14 fw_600">Message</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    placeholder="Your Message"
                    className="fs_14 fw_400"
                    rows="5"
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="col-12">
                <div className="pxs_userSetting_btn">
                  <button disabled={loading == "submit"} type="submit" className="pxs_btn fs_14 fw_400">
                    {loading == "submit" ? "Submiting..." : "Submit"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
      <LandingFooter />
    </>
  );
};

export default Contact;
