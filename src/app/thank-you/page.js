import React from "react";
import "@/app/assets/css/landing.css";
import Link from "next/link";
import svg from "../assets/icons/svg";

const ThankYou = () => {
  return (
    <div className="pxs_page_wrapper pxs_thankyou_wrapper">
      <div className="container">
        <div className="row">
          <div className="col-12">
            <div className="pxs_thankyou_box">
              <section>
                <div className="row">
                  <div className="col-12">
                    <div className="pxs_thankyou_logo">
                      <img src="/images/logo.png" alt="Pixa Scheduler Logo" />
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="pxs_thankyou_head">
                      <h2 className="thankyouFont fw_400">Thank You!</h2>
                      <h5 className="fs_26 fw_400">
                        For subscribing to Pixa Scheduler!
                      </h5>
                      <p className="fs_14 fw_400">
                        Welcome to the Pixa Scheduler family! We're thrilled to
                        have you on board and can't wait for you to experience
                        the power of effortless social media management.
                      </p>
                    </div>
                    <div className="pxs_thankyou_body">
                      <h6 className="fs_18 fw_500">
                        Here's a quick look at what you can now enjoy
                      </h6>
                      <ul>
                        <li className="fs_14 fw_400">
                          {svg.app.check} Manage multiple social media accounts
                          in one place
                        </li>
                        <li className="fs_14 fw_400">
                          {svg.app.check} Multi-language support
                        </li>
                        <li className="fs_14 fw_400">
                          {svg.app.check} Effortless post scheduling
                        </li>
                        <li className="fs_14 fw_400">
                          {svg.app.check} Intuitive calendar view
                        </li>
                        <li className="fs_14 fw_400">
                          {svg.app.check} Bulk posting across different social
                          media accounts
                        </li>
                        <li className="fs_14 fw_400">
                          {svg.app.check} Create posts and save them as drafts
                        </li>
                        <li className="fs_14 fw_400">
                          {svg.app.check} Create posts using predefined content
                        </li>
                        <li className="fs_14 fw_400">
                          {svg.app.check} Manage your subscription with ease
                        </li>
                      </ul>
                      <h5 className="fs_18 fw_500">
                        You've unlocked these features
                      </h5>
                      <ul>
                        <li className="fs_14 fw_400">
                          {svg.app.check} Powerful post editor
                        </li>
                        <li className="fs_14 fw_400">
                          {svg.app.check} Dedicated AI text generation
                        </li>
                        <li className="fs_14 fw_400">
                          {svg.app.check} Dedicated AI image generation
                        </li>
                      </ul>
                      <h5 className="fs_18 fw_500">Get Set Go!</h5>
                      <div className="pxs_thankyou_btn">
                        <Link className="pxs_btn" href="/">
                          Sign In & explore
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThankYou;
