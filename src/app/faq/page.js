"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import Head from "next/head";
import "../assets/css/common.css";
import "../assets/css/landing.css";
import LandingFooter from "../components/landing/LandingFooter";
import LandingHeader from "../components/landing/LandingHeader";

export default function FAQPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFixedHeader, setIsFixedHeader] = useState(false);
  const [activeFAQ, setActiveFAQ] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");

  // FAQ data
  const faqs = [
    {
      id: 1,
      question: "What is PixaScheduler?",
      answer: "PixaScheduler is a social media management app that helps you create, edit, schedule, and publish posts across multiple platforms from one dashboard."
    },
    {
      id: 2,
      question: "Which platforms can I publish to using PixaScheduler?",
      answer: "You can publish posts to popular social media platforms like Facebook, Instagram, YouTube, LinkedIn,  Reddit and more. We're constantly expanding platform support."
    },
    {
      id: 3,
      question: "Does PixaScheduler have a built-in image editor?",
      answer: "Yes! You can create and customize images for your posts directly in PixaScheduler using our built-in image editor—no need for third-party tools."
    },
    {
      id: 4,
      question: "Can I save drafts before publishing?",
      answer: "Absolutely. You can save your posts as drafts and come back to edit or schedule them anytime before publishing."
    },
    {
      id: 5,
      question: "Can I schedule posts in advance?",
      answer: "Yes. PixaScheduler allows you to plan your content calendar and schedule posts in advance so they are published automatically at the best time."
    },
    {
      id: 6,
      question: "Can I manage multiple social accounts?",
      answer: "Yes, you can connect and manage multiple accounts from different platforms all in one place. Perfect for agencies, teams, and individual creators."
    },
    {
      id: 7,
      question: "Do you offer analytics and insights?",
      answer: "Yes. PixaScheduler provides analytics to track engagement, reach, and performance of your posts so you can optimize your strategy."
    },
    {
      id: 8,
      question: "How can I get support if I face issues?",
      answer: "You can reach us through the Contact page or email support@pixascheduler.com. We're happy to assist you with setup, troubleshooting, or feature guidance."
    }
  ];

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

  // Handle smooth scroll
  const handleSmoothScroll = (e, targetId) => {
    e.preventDefault();
    const element = document.getElementById(targetId);
    if (element) {
      window.scrollTo({
        top: element.offsetTop - 100,
        behavior: 'smooth'
      });
      setIsMenuOpen(false);
    }
  };

  // Handle FAQ toggle
  const toggleFAQ = (id) => {
    setActiveFAQ(activeFAQ === id ? null : id);
  };

  // Handle newsletter subscription
  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    
    if (!email.trim()) {
      alert("Please enter a valid email");
      return;
    }

    setIsLoading(true);
    
    try {
      const response = await fetch(
        "/api/users/subscribeToMailingList",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );
      
      const data = await response.json();
      
      if (response.ok && data.status) {
        alert("✅ " + (data.message || "Subscribed successfully"));
        setEmail("");
      } else {
        alert("❌ " + (data.message || "Subscription failed"));
      }
    } catch (error) {
      console.error("Subscription Error:", error);
      alert("❌ Something went wrong. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <main className="pxs_main_wrapper">
         <LandingHeader />

        {/* FAQ Content */}
        <div className="pxs_payment_wrapper">
          <div className="container">
            <div className="pxs_section_box pxs_terms_box">
              <div className="row">
                <div className="col-12">
                  <div className="pxs_sec_heading">
                    <h5 className="fs_24 fw_700">Frequently Asked Questions</h5>
                    <p className="fs_16 fw_400">
                      Get quick answers to your most common questions about PixaScheduler.
                    </p>
                  </div>
                </div>

                {/* FAQ Items */}
                {faqs.map((faq) => (
                  <div className="col-lg-6" key={faq.id}>
                    <div className={`pxs_accordion ${activeFAQ === faq.id ? 'open' : ''}`}>
                      <div 
                        className="pxs_accordion_title" 
                        onClick={() => toggleFAQ(faq.id)}
                        style={{ cursor: 'pointer' }}
                      >
                        <h6 className="fs_16 fw_600">
                          {faq.question}
                        </h6>
                        <span className="fs_26 fw_600">
                          {activeFAQ === faq.id ? '−' : '+'}
                        </span>
                      </div>
                      <div 
                        className="pxs_accordion_text fs_16 fw_400"
                        style={{ 
                          display: activeFAQ === faq.id ? 'block' : 'none',
                          padding: activeFAQ === faq.id ? '15px 20px' : '0'
                        }}
                      >
                        <p>{faq.answer}</p>
                      </div>
                    </div>
                  </div>
                ))}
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