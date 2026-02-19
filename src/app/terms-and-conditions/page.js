"use client";

import { useState, useEffect } from "react";
import "../assets/css/common.css";
import "../assets/css/landing.css";
import LandingFooter from "../components/landing/LandingFooter";
import LandingHeader from "../components/landing/LandingHeader";

export default function TermsAndConditionsPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFixedHeader, setIsFixedHeader] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");

  // Handle header fixed on scroll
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

        {/* Terms & Conditions Content */}
        <div className="pxs_payment_wrapper">
          <div className="container">
            <div className="pxs_section_box pxs_terms_box">
              <div className="col-12">
                <div className="pxs_sec_heading">
                  <h5 className="fs_24 fw_700">Terms and Conditions</h5>
                  <p className="fs_16 fw_400">Pixa Scheduler Web Site Agreement</p>
                </div>

                <div className="pxs_terms_text">
                  <p className="fs_16 fw_400">
                    The Pixa Scheduler Web Site (the "Site") is an online
                    information service provided by ("Pixa Scheduler"), subject to
                    your compliance with the terms and conditions set forth below.
                    Please read this document carefully before accessing or using
                    the site. By accessing or using the site, you agree to be
                    bound by the terms and conditions set forth below. If you do
                    not wish to be bound by these terms and conditions, you may
                    not access or use the site. Pixa Scheduler may modify this
                    agreement at any time, and such modifications shall be
                    effective immediately upon posting of the modified agreement
                    on the site. You agree to review the agreement periodically to
                    be aware of such modifications and your continued access or
                    use of the site shall be deemed your conclusive acceptance of
                    the modified agreement.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">
                    1. Copyright, Licenses and Idea Submissions
                  </h6>
                  <p className="fs_16 fw_400">
                    The entire contents of the Site are protected by international
                    copyright and trademark laws. The owner of the copyrights and
                    trademarks are Pixa Scheduler, its affiliates or other third
                    party licensors. YOU MAY NOT MODIFY, COPY, REPRODUCE,
                    REPUBLISH, UPLOAD, POST, TRANSMIT, OR DISTRIBUTE, IN ANY
                    MANNER, THE MATERIAL ON THE SITE, INCLUDING TEXT, GRAPHICS,
                    CODE AND/OR SOFTWARE. You may print and download portions of
                    material from the different areas of the Site solely for your
                    own non-commercial use provided that you agree not to change
                    or delete any copyright or proprietary notices from the
                    materials.
                  </p>
                  <p className="fs_16 fw_400">
                    You agree to grant to Pixa Scheduler a non-exclusive,
                    royalty-free, worldwide, perpetual license, with the right to
                    sub-license, to reproduce, distribute, transmit, create
                    derivative works of, publicly display and publicly perform any
                    materials and other information (including, without
                    limitation, ideas contained therein for new or improved
                    products and services) you submit to any public areas of the
                    Site (such as bulletin boards, forums and newsgroups) or by
                    e-mail to Pixa Scheduler by all means and in any media now
                    known or hereafter developed. You also grant to Pixa Scheduler
                    the right to use your name in connection with the submitted
                    materials and other information as well as in connection with
                    all advertising, marketing and promotional material related
                    thereto. You agree that you shall have no recourse against
                    Pixa Scheduler for any alleged or actual infringement or
                    misappropriation of any proprietary right in your
                    communications to Pixa Scheduler.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">TRADEMARKS</h6>
                  <p className="fs_16 fw_400">
                    Publications, products, content or services referenced herein
                    or on the Site are the exclusive trademarks or service marks
                    of Pixa Scheduler. Other product and company names mentioned
                    in the Site may be the trademarks of their respective owners.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">2. Use of the Site</h6>
                  <p className="fs_16 fw_400">
                    You understand that, except for information, products or
                    services clearly identified as being supplied by Pixa
                    Scheduler, Pixa Scheduler does not operate, control or endorse
                    any information, products or services on the Internet in any
                    way. Except for Pixa Scheduler-identified information,
                    products or services, all information, products and services
                    offered through the Site or on the Internet generally are
                    offered by third parties, that are not affiliated with Pixa
                    Scheduler.
                  </p>
                  <p className="fs_16 fw_400">
                    You also understand that Pixa Scheduler cannot and does not
                    guarantee or warrant that files available for downloading
                    through the Site will be free of infection or viruses, worms,
                    Trojan horses or other code that manifest contaminating or
                    destructive properties. You are responsible for implementing
                    sufficient procedures and checkpoints to satisfy your
                    particular requirements for accuracy of data input and output,
                    and for maintaining a means external to the Site for the
                    reconstruction of any lost data.
                  </p>
                  <p className="fs_16 fw_400">
                    You assume total responsibility and risk for your use of the
                    site and the internet. Pixa Scheduler provides the site and
                    related information "as is" and does not make any express or
                    implied warranties, representations or endorsements whatsoever
                    (including without limitation warranties of title or
                    noninfringement, or the implied warranties of merchantability
                    or fitness for a particular purpose) with regard to the
                    service, any merchandise information or service provided
                    through the service or on the internet generally, and Pixa
                    Scheduler shall not be liable for any cost or damage arising
                    either directly or indirectly from any such transaction. It is
                    solely your responsibility to evaluate the accuracy,
                    completeness and usefulness of all opinions, advice, services,
                    merchandise and other information provided through the service
                    or on the internet generally. Pixa Scheduler does not warrant
                    that the service will be uninterrupted or error-free or that
                    defects in the service will be corrected.
                  </p>
                  <p className="fs_16 fw_400">
                    You understand further that the pure nature of the internet
                    contains unedited materials some of which are sexually
                    explicit or may be offensive to you. Your access to such
                    materials is at your risk. Pixa Scheduler has no control over
                    and accepts no responsibility whatsoever for such materials.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">Limitation of Liability</h6>
                  <p className="fs_16 fw_400">
                    In no event will Pixa Scheduler be liable for any incidental,
                    consequential, or indirect damages (including, but not limited
                    to, damages for loss of profits, business interruption, loss
                    of programs or information, and the like) arising out of the
                    use of or inability to use the service, or any information, or
                    transactions provided on the service, or downloaded from the
                    service, or any delay of such information or service, even if
                    Pixa Scheduler or its authorized representatives have been
                    advised of the possibility of such damages.
                  </p>
                  <p className="fs_16 fw_400">
                    Because some states do not allow the exclusion or limitation
                    of liability for consequential or incidental damages, the
                    above limitation may not apply to you. In such states, Pixa
                    Scheduler's liability is limited to the greatest extent
                    permitted by law.
                  </p>
                  <p className="fs_16 fw_400">
                    Pixa Scheduler makes no representations whatsoever about any
                    other web site which you may access through this one or which
                    may link to this Site. When you access a non–Pixa Scheduler
                    web site, please understand that it is independent from Pixa
                    Scheduler, and that Pixa Scheduler has no control over the
                    content on that web site. In addition, a link to a Pixa
                    Scheduler web site does not mean that Pixa Scheduler endorses
                    or accepts any responsibility for the content, or the use, of
                    such web site.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">3. Indemnification</h6>
                  <p className="fs_16 fw_400">
                    You agree to indemnify, defend and hold harmless Pixa
                    Scheduler, its officers, directors, employees, agents,
                    licensors, suppliers and any third party information providers
                    to the Service from and against all losses, expenses, damages
                    and costs, including reasonable attorneys' fees, resulting
                    from any violation of this Agreement (including negligent or
                    wrongful conduct) by you or any other person accessing the
                    Service.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">4. Third Party Rights</h6>
                  <p className="fs_16 fw_400">
                    The provisions of paragraphs 2 (Use of the Service), and 3
                    (Indemnification) are for the benefit of Pixa Scheduler and
                    its officers, directors, employees, agents, licensors,
                    suppliers, and any third party information providers to the
                    Service. Each of these individuals or entities shall have the
                    right to assert and enforce those provisions directly against
                    you on its own behalf.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">5. Term; Termination</h6>
                  <p className="fs_16 fw_400">
                    This Agreement may be terminated by either party without
                    notice at any time for any reason. The provisions of
                    paragraphs 1 through 6 shall survive any termination of this
                    Agreement.
                  </p>
                </div>

                <div className="pxs_terms_text">
                  <h6 className="fs_16 fw_600">6. Miscellaneous</h6>
                  <p className="fs_16 fw_400">
                    This Agreement shall be governed and construed in accordance
                    with the laws of the USA. You agree that any legal action or
                    proceeding between Pixa Scheduler and you for any purpose
                    concerning this Agreement shall be brought exclusively in a
                    federal or state court of competent jurisdiction sitting in
                    the USA.
                  </p>
                  <p className="fs_16 fw_400">
                    Any cause of action or claim you may have with respect to the
                    Service must be commenced within one (1) year after the claim
                    or cause of action arises or it is barred.
                  </p>
                  <p className="fs_16 fw_400">
                    Pixa Scheduler's failure to insist upon or enforce strict
                    performance of any provision of this Agreement shall not be
                    construed as a waiver of any provision or right. Neither the
                    course of conduct between the parties nor trade practice shall
                    act to modify any provision of this Agreement.
                  </p>
                  <p className="fs_16 fw_400">
                    Pixa Scheduler may assign its rights and duties under this
                    Agreement to any party at any time without notice to you.
                  </p>
                  <p className="fs_16 fw_400 mt-4">
                    Any rights not expressly granted herein are reserved.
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