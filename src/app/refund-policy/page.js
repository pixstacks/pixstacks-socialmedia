"use client";

import { useState, useEffect } from "react";
import "../assets/css/common.css";
import "../assets/css/landing.css";
import LandingFooter from "../components/landing/LandingFooter";
import LandingHeader from "../components/landing/LandingHeader";

export default function RefundPolicyPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFixedHeader, setIsFixedHeader] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setIsFixedHeader(true);
      } else {
        setIsFixedHeader(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);





  return (
    <>
      <main className="pxs_main_wrapper">
       

    <LandingHeader />
        {/* Refund Policy Content */}
        <div className="pxs_payment_wrapper">
          <div className="container">
            <div className="pxs_section_box pxs_terms_box">
              <div className="col-12">
                <div className="pxs_sec_heading">
                  <h5 className="fs_24 fw_700">Refund Policy</h5>
                  <p className="fs_16 fw_400">
                    At Pixa Scheduler, we are committed to providing a transparent
                    and fair experience for both buyers and sellers. Since our
                    marketplace specializes in digital products—such as software,
                    themes, plugins, scripts and other downloadable content—it's
                    important to understand the conditions under which refunds may
                    or may not be granted.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">
                    1. Understanding Digital Product Refunds
                  </h6>
                  <p className="fs_16 fw_400">
                    Digital products are non-tangible and delivered
                    electronically, which means once a product has been accessed
                    or downloaded, ownership has effectively been transferred.
                    Because of this, all sales are considered final, and refunds
                    are only issued under specific circumstances.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">2. When a Refund May Be Issued</h6>
                  <p className="fs_16 fw_400">
                    Refunds may be approved in the following situations:
                  </p>
                  <p className="fs_16 fw_400">
                    <strong>a) Product Not as Described:</strong> If the product
                    you receive is significantly different from the description,
                    demo, or preview provided on the product page, you may qualify
                    for a refund. Users are required to report any issues directly
                    to the product author within fourteen (14) days of the
                    purchase date. To be eligible for a refund or resolution,
                    users must provide clear and verifiable evidence demonstrating
                    that the purchased item does not align with the product
                    description provided on its listing page. Please note that we
                    do not accept refund requests based solely on personal
                    preferences, unmet expectations, or misunderstandings that are
                    not supported by the product's actual description.
                  </p>
                  <p className="fs_16 fw_400">
                    <strong>b) Non-Delivery:</strong> In rare cases where the
                    product was never delivered (e.g., failed email delivery and
                    no access via your account), and you've contacted support
                    without resolution, a refund may be issued.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">3. When Refunds Will Not Be Issued</h6>
                  <p className="fs_16 fw_400">
                    Refunds will not be issued under the following circumstances:
                  </p>
                  <ul className="fs_16 fw_400">
                    <li>You do not want a product after downloading.</li>
                    <li>Change of mind after purchasing.</li>
                    <li>You no longer need the product.</li>
                    <li>
                      You don't have the technical skills to use or install the
                      product.
                    </li>
                    <li>
                      Compatibility issues with your system, software, or
                      platform, unless explicitly stated and guaranteed in the
                      product description.
                    </li>
                    <li>
                      You have downloaded or accessed the product and are
                      requesting a refund without a valid technical issue.
                    </li>
                    <li>
                      Unauthorised purchases made by friends, family members, or
                      employees.
                    </li>
                  </ul>
                  <p className="fs_16 fw_400">
                    We are not liable for, and will not process, any refund or
                    exchange requests resulting from conflicts or
                    incompatibilities between our products and third-party
                    software, including plugins, add-ons, modules, scripts, or
                    extensions that are not explicitly stated as compatible in the
                    product description. We do not guarantee full compatibility
                    with third-party applications and do not offer support for
                    issues arising from their use.
                  </p>
                  <p className="fs_16 fw_400">
                    Additionally, please be aware that the product author may
                    request temporary access to your server in order to
                    investigate and resolve technical issues. Delays in granting
                    this access may lead to delays in case resolution. If
                    sufficient access is not provided to allow proper
                    troubleshooting, the refund request may be declined.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">
                    4. Seller Support & Troubleshooting
                  </h6>
                  <p className="fs_16 fw_400">
                    Before a refund is considered, buyers are encouraged to:
                  </p>
                  <ul className="fs_16 fw_400">
                    <li>Contact the product seller to report the issue.</li>
                    <li>
                      Allow a reasonable timeframe for the seller to respond
                      (usually within 2–3 business days).
                    </li>
                    <li>
                      Provide any screenshots, error messages, or descriptions of
                      the issue to help diagnose the problem.
                    </li>
                  </ul>
                  <p className="fs_16 fw_400">
                    In many cases, the issue can be resolved with an updated file
                    or guidance from the seller.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">5. How to Request a Refund</h6>
                  <p className="fs_16 fw_400">
                    To request a refund, please submit a support ticket or email{" "}
                    <strong>support@pixascheduler.net</strong> within 14 days of
                    your purchase. Your request should include:
                  </p>
                  <ul className="fs_16 fw_400">
                    <li>Full name and email used at checkout</li>
                    <li>Order ID or transaction number</li>
                    <li>Product name</li>
                    <li>Detailed reason for the refund</li>
                    <li>Screenshots or error logs if applicable</li>
                  </ul>
                  <p className="fs_16 fw_400">
                    Once your request is submitted, our support team will
                    investigate the issue and may consult with the technical team.
                    We typically respond within 2–5 business days.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">6. Refund Processing</h6>
                  <p className="fs_16 fw_400">If your refund is approved:</p>
                  <ul className="fs_16 fw_400">
                    <li>
                      The amount will be returned to your original payment method.
                    </li>
                    <li>Refunds are processed within 5–10 business days.</li>
                    <li>
                      You'll receive an email confirmation once the refund is
                      issued.
                    </li>
                  </ul>
                  <p className="fs_16 fw_400">
                    <strong>Note:</strong> Refunds may take additional time to
                    reflect in your account depending on your bank or payment
                    provider.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">
                    7. Chargebacks & Account Suspension
                  </h6>
                  <p className="fs_16 fw_400">
                    Filing a chargeback with your payment provider before
                    contacting our support team will be considered a breach of our
                    terms of service. We reserve the right to:
                  </p>
                  <ul className="fs_16 fw_400">
                    <li>Suspend or terminate your account</li>
                    <li>Block access to previously purchased files</li>
                    <li>
                      Take legal action in cases of fraudulent or abusive refund
                      claims
                    </li>
                  </ul>
                  <p className="fs_16 fw_400">
                    We always recommend reaching out to us first—we are here to
                    help.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">8. Policy Updates</h6>
                  <p className="fs_16 fw_400">
                    We reserve the right to update this Refund Policy at any time.
                    Changes will be posted on this page with an updated revision
                    date.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
      <LandingFooter />
      </main>
    </>
  );
}