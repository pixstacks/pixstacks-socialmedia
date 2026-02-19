import appData from "@/appData";
import { callApi, toast } from "@/utils/commanService";
import Link from "next/link";
import React, { useState } from "react";

const LandingFooter = () => {
    const defaultLink = "/";
    const [loader, setLoader] = useState("");
    const [email, setEmail] = useState("");
    const subscribe = async () => {
        try {
            setLoader("email")
            setLoader("email")
            const resp = await callApi({
                method: "Post",
                url: "users/subscribeToMailingList",
                data: { email },
            });
            toast(resp.message, resp.status ? true : false)
        } catch (err) {
            console.error("Failed to fetch website settings:", err);
        } finally {
            setLoader("");
        }
    };
    return (
        <footer className="pxs_LandingFooter_wrapper">
            <div className="container-fluid">
                <div className="row">
                    <div className="col-12">
                        <div className="pxs_LandingFooter_logo">
                            <Link href={defaultLink}>
                                <img
                                    src={"/images/footerLogo.png"}
                                    alt="logo"
                                />
                            </Link>
                        </div>
                    </div>
                    <div className="col-12">
                        <div className="pxs_powered_txt">
                            <h6 className="fs_14 fw_400">
                                Made with ❤️ by PixaLab, Powered by PixelNX.
                            </h6>
                        </div>
                    </div>
                    <div className="col-12">
                        <ul className="pxs_LandingFooter_social">
                            <li><a href={appData.facebookUrl} target="_blank"><img src="/images/facebook.svg" alt="facebook" /></a></li>
                            <li><a href={appData.xUrl} target="_blank"><img src="/images/x.svg" alt="X" /></a></li>
                            <li><a href={appData.youtubeUrl} target="_blank"><img src="/images/youtube.svg" alt="youtube" /></a></li>
                            <li><a href={appData.linkedinUrl} target="_blank"><img src="/images/linkedin.svg" alt="linkedin" /></a></li>
                            <li><a href={appData.instagramUrl}  target="_blank"><img src="/images/instagram.svg" alt="instagram" /></a></li>
                            <li><a href={appData.pinterestUrl} target="_blank"><img src="/images/pinterest.svg" alt="pinterest" /></a></li>
                            <li><a href={appData.redditUrl} target="_blank"><img src="/images/reddit.svg" alt="reddit" /></a></li>
                        </ul>
                    </div>
                    <div className="col-12">
                        <div className="pxs_Landing_Newsletter">
                            <h4 className="fs_22 fw_500">
                                {"Subscribe To Our Newsletter"}
                            </h4>
                            <p className="fs_16 fw_300">
                                {"Subscribe for the latest news, articles, Resources & Updates."}
                            </p>
                            <div className="pxs_main_input">
                                <form onSubmit={(e) => {
                                    e.preventDefault();
                                    subscribe()
                                }}>
                                    <input
                                        className="fs_16 fw_400"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        placeholder="Enter Email Here..."
                                    />
                                    <button type="submit" className="pxs_btn fs_14 fw_400">{loader == "email" ? "Subscribing..." : "Subscribe Now"}</button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="pxs_Landing_copyright">
                <div className="container">
                    <div className="row">
                        <div className="col-12">
                            <div className="pxs_LandingCopy_txt">
                                <p className="fs_14 fw_300 order-1">
                                    <span>© 2025 PixaScheduler, All Rights Reserved.</span>
                                </p>
                               <ul className="order-2 pxs_footer__tags">
                                    {[
                                    { text: "Terms & Conditions", href: "/terms-and-conditions" },
                                    { text: "Privacy Policy", href: "/privacy-policy" },
                                    { text: "Refund Policy", href: "/refund-policy" },
                                    { text: "Contact Us", href: "/contact-us" },
                                    { text: "FAQ", href: "/faq" },
                                    ].map((link, index) => (
                                    <li key={index}>
                        <Link className="fs_14 fw_400" href={link.href}>{link.text}</Link>
                                    </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default LandingFooter;
