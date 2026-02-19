import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import svg from "@/app/assets/icons/svg";
import Cookies from "js-cookie";

const LandingHeader = () => {
  const [isFixed, setIsFixed] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 200) {
        setIsFixed(true);
      } else {
        setIsFixed(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    const role = Cookies.get("userRole");
    setUserRole(role || null);
  }, []);

  const toggleMenu = () => {
    setIsMenuOpen((prevState) => !prevState);
  };

  const handleClickOutside = (event) => {
    if (menuRef.current && !menuRef.current.contains(event.target)) {
      setIsMenuOpen(false);
    }
  };

  const scrollToSection = (sectionId, offset = 0) => {
    const section = document.getElementById(sectionId);
    if (section) {
      const sectionOffset = section.offsetTop + offset;
      window.scrollTo({ top: sectionOffset, behavior: "smooth" });
    }
  };

  const handleSmoothScroll = (e, sectionId, offset = 0) => {
    if (window.location.pathname === "/") {
      e.preventDefault();
      scrollToSection(sectionId, offset);
    }
  };

  useEffect(() => {
    if (isMenuOpen) {
      document.body.classList.add("menu-open");
    } else {
      document.body.classList.remove("menu-open");
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.body.classList.remove("menu-open");
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  return (
    <header className={`pxs_LandingHeader_wrapper ${isFixed ? "fixed" : ""}`}>
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="pxs_LandingHeader_content">
              <Link href="/" className="pxs_LandingHeader_logo">
                <img
                  src={"/images/logo.png"}
                  alt="logo"
                />
              </Link>
              <nav className="pxs_LandingHeader_nav" ref={menuRef}>
                <ul>
                  <li>
                    <Link
                      href="/#reasons-section"
                      className="fs_15 fw_500"
                    >
                      Why choose us
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#features-section"
                      className="fs_15 fw_500"
                    >
                      Features
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#editor-section"
                      className="fs_15 fw_500"
                    >
                      Editor
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/#pricing-section"
                      className="fs_15 fw_500"
                    >
                      Pricing
                    </Link>
                  </li>
                </ul>
                <div className="pxs_LandingHeader_btn">
                  <Link href={userRole=="2"?"/admin/dashboard":"/user/dashboard"} className="pxs_btn fs_14 fw_500">
                    {userRole  ? "Dashboard" : "Sign In"}
                  </Link>
                  {!userRole && (
                    <Link
                      href="/signup"
                      className="pxs_btn fs_14 fw_500 btn_white"
                    >
                      Sign Up
                    </Link>
                  )}
                  <a className="pxs_landing_toggle" onClick={toggleMenu}>
                    {svg.app.toggleBtn}
                  </a>
                </div>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default LandingHeader;
