"use client";
import { useState, useEffect } from "react";
import "@/app/assets/css/landing.css";
import "@/app/assets/css/common.css";
import "@/app/assets/css/style.css";
// Import Swiper components
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import LandingFooter from "./components/landing/LandingFooter";
import LandingHeader from "./components/landing/LandingHeader";
import Link from "next/link";
import { callApi, toast } from "@/utils/commanService";

export default function HomePage() {
  const [activeToolTab, setActiveToolTab] = useState("tab-1");
  const [activeEditorTab, setActiveEditorTab] = useState("Sketch");
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [planDetails, setPlanDetails] = useState([]);
  const fetchPlans = async () => {
    try {
      const response = await callApi({
        url: `admin/getActivePlans`,
        method: "GET",
      });
      setPlanDetails(response.data || []);
    } catch (error) {
      toast("Failed to fetch plans", false);
    }
  };

  useEffect(() => {
    fetchPlans();
  }, []);
  const normalizePlans = (apiPlans) => {
    return apiPlans.map((plan) => ({
      id: plan._id,
      name: plan.name,
      highlight: plan.highlight,
      price: plan.price,
      intervalUnit: plan.interval_unit,
      features: [
        plan.access.ai_text_generate && "AI Text Generation",
        plan.access.ai_image_generate && "AI Image Generation",
        plan.access.editor_access && "Editor Access",
        plan.access.template_access && "Template Access",
        plan.total_post === -1 ? "Unlimited Posts" : `${plan.total_post} Posts`,
        plan.total_design === -1 ? "Unlimited Designs" : `${plan.total_design} Designs`,
        `Credits: ${plan.total_credit}`
      ].filter(Boolean)
    }));
  };

  const testimonials = [
    {
      id: 1,
      name: "Aisha Patel",
      title: "Boosted our design workflow significantly!",
      content: "This platform has completely transformed how we handle creative tasks. With intuitive tools and seamless templates, our team produces high-quality content faster, saving valuable time and consistently delivering top-tier designs to our clients.",
    },
    {
      id: 2,
      name: "Michael Chen",
      title: "Perfect for marketing teams!",
      content: "We've improved campaign turnarounds using this platform. The automation features and beautiful templates allow us to focus more on strategy while the tool handles the bulk of creative production with precision, speed, and amazing results every time.",
    },
    {
      id: 3,
      name: "Laura Gomez",
      title: "Simple, smart, and super helpful",
      content: "Getting started was surprisingly easy. I created stunning visuals within minutes without needing tutorials. The AI features are thoughtful, the UX is smooth, and everything just works exactly how you'd want from a creative tool at this level.",
    },
    {
      id: 4,
      name: "Ryan Thompson",
      title: "Our go-to design tool for content",
      content: "This tool quickly became our default for generating social media graphics, ad creatives, and even presentation decks. It blends automation with creativity perfectly, helping us keep quality high and production deadlines consistently met every single week.",
    },
    {
      id: 5,
      name: "Nina Roberts",
      title: "Huge value for small teams",
      content: "As a startup founder, I needed efficiency and quality without hiring a full design team. This platform is like having a designer and strategist in one—quick, effective, and capable of scaling with our growing content needs flawlessly.",
    },
    {
      id: 6,
      name: "Jared Singh",
      title: "Game changer for our agency",
      content: "Managing multiple brands used to be a nightmare until we started using this. It lets us handle content creation, client approvals, and team collaboration in one place, drastically reducing effort and increasing our agency's delivery quality and speed.",
    },
  ];

  // Editor tools data
  const editorTools = [
    {
      id: "Sketch",
      title: "Sketch up your ideas with Pencil",
      content: "Sketch up your ideas effortlessly with Pencil, the perfect tool for bringing your creativity to life. Whether you're brainstorming concepts, designing layouts, or illustrating masterpieces, Pencil provides the flexibility and precision you need.",
      image: "/images/landing/edit-1.png",
    },
    {
      id: "Text",
      title: "Powerful Text Tool",
      content: "The Text Tool in the editor empowers you to craft and refine your content effortlessly. Customize fonts, sizes, and colors to match your style. Apply bold, italic, and underline for emphasis. Align and structure text with precision.",
      image: "/images/landing/edit-2.png",
    },
    {
      id: "Image",
      title: "Upload Edit & filters Images",
      content: "Upload, edit, and enhance your images effortlessly with a wide range of filters and editing tools. Adjust brightness, contrast, and saturation to perfect your visuals. Apply stunning filters to give your images a unique look.",
      image: "/images/landing/edit-3.png",
    },
    {
      id: "Shape",
      title: "Use Unlimited Shapes",
      content: "Unleash your creativity with unlimited shapes, perfect for designing, illustrating, and enhancing your projects. Choose from a vast collection of shapes to create stunning visuals with ease. Customize size, color, and style to match your design needs.",
      image: "/images/landing/edit-4.png",
    },
    {
      id: "Filter",
      title: "Upload Edit & filters Images",
      content: "Upload, edit, and enhance your images effortlessly with a wide range of filters and editing tools. Adjust brightness, contrast, and saturation to perfect your visuals. Apply stunning filters to give your images a unique look.",
      image: "/images/landing/edit-5.png",
    },
    {
      id: "Drawing",
      title: "Drawing Tool for Creative Expression",
      content: "Unleash your creativity with the powerful Drawing Tool, designed for artists, designers, and creators of all skill levels. Sketch, doodle, and illustrate effortlessly with a variety of brushes, colors, and customizable settings.",
      image: "/images/landing/edit-6.png",
    },
  ];
  const toolTabs = [
    { id: "tab-1", title: "Content Calendar", image: "/images/landing/tool-1.png" },
    { id: "tab-2", title: "Bulk Scheduling", image: "/images/landing/tool-2.png" },
    { id: "tab-3", title: "Social Analytics", image: "/images/landing/tool-3.png" },
    { id: "tab-4", title: "Advanced Reports", image: "/images/landing/tool-4.png" },
    { id: "tab-5", title: "Create Post", image: "/images/landing/tool-5.png" },
    { id: "tab-6", title: "All Post", image: "/images/landing/tool-6.png" },
    { id: "tab-7", title: "Draft Post", image: "/images/landing/tool-7.png" },
    { id: "tab-8", title: "Add Accounts", image: "/images/landing/tool-8.png" },
  ];

  const FREE_PLAN = {
    id: "free",
    name: "Free Trial",
    price: 0,
    intervalUnit: "month",
    highlight: false,
    features: [
      "Limited AI Text Generation",
      "Limited AI Image Generation",
      "Editor Access",
      "Basic Templates",
      "10 Posts",
      "5 Designs"
    ]
  };
  const plans = [FREE_PLAN, ...normalizePlans(planDetails)];

  useEffect(() => {
    const counters = document.querySelectorAll('.counter');
    const animateCounter = (counter) => {
      const target = parseInt(counter.getAttribute('data-countto'));
      const duration = parseInt(counter.getAttribute('data-duration'));
      const start = 0;
      const increment = target / (duration / 16); // 60fps
      let current = start;

      const updateCounter = () => {
        current += increment;
        if (current >= target) {
          counter.textContent = target.toLocaleString();
          return;
        }
        counter.textContent = Math.floor(current).toLocaleString();
        requestAnimationFrame(updateCounter);
      };
      updateCounter();
    };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(counter => {
      observer.observe(counter);
    });
    return () =>  counters.forEach(counter => {
        observer.unobserve(counter);
      });
  }, []);

  return (
    <main className="pxs_landing_main_wrapper">
      <LandingHeader />


      {/* Banner Section */}
      <div className="pxs_LandingBanner_wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_LandingBanner_content" style={{ backgroundImage: 'url("/images/landing/banner_bg.png")' }}>
                <div className="row align_center">
                  <div className="col-lg-5">
                    <div className="pxs_LandingBanner_left">
                      <span className="fs_16 fw_600">Manage social media</span>
                      <h3 className="fs_48 fw_500">
                        A smarter approach to hassle-free social media management.
                      </h3>
                      <p className="fs_18 fw_400">
                        Plan, create, and share with the most flexible social media toolkit.
                      </p>
                      <a href="#pricing-section" className="pxs_btn fs_14 fw_500">
                        Get Started
                      </a>
                    </div>
                    <div className="pxs_LandingBanner_social">
                      <p className="fs_18 fw_500">Supported social networks</p>
                      <ul>
                        {['facebook', 'youtube', 'linkedin', 'instagram', 'pinterest'].map((social) => (
                          <li key={social}>
                            <img src={`/images/${social}.svg`} alt={social} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="col-lg-7">
                    <div className="pxs_LandingBanner_right">
                      <img src="/images/landing/banner_img.png" alt="Banner" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reasons Section */}
      <div className="pxs_LandingReasons_wrapper" id="reasons-section">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="pxs_sec_heading">
                <h5 className="fs_26 fw_700">
                  Here's <span className="head_shap">Some</span> reasons why PixaScheduler is the ultimate social media scheduling solution.
                </h5>
              </div>
            </div>
            {[
              { img: 'reasons-1.png', text: 'Post on multiple Social Platforms with A Single Click', col: 'col-lg-6', className: 'box_1' },
              { img: 'reasons-2.png', text: 'Schedule posts in one place for multiple social media', col: 'col-lg-6', className: 'box_2' },
              { img: 'reasons-3.png', text: '24/7 Dedicated Customer Support Team', col: 'col-lg-4', className: 'box_3' },
              { img: 'reasons-4.png', text: 'Generate Creative Image With AI Instantly', col: 'col-lg-8', className: 'box_4' },
            ].map((reason, index) => (
              <div className={reason.col} key={index}>
                <div className={`pxs_Reasons_box ${reason.className}`}>
                  <img src={`/images/landing/${reason.img}`} alt="" />
                  <div className="pxs_reasons_text">
                    <p className="fs_20 fw_600">{reason.text}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dashboard Section */}
      <div className="pxs_LandingReadytoUse_wrapper">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="pxs_sec_heading">
                <h5 className="fs_26 fw_700">
                  ready-to-use user <span className="head_shap">Dashboard</span>
                </h5>
                <p className="fs_16 fw_400">
                  A ready-to-use user dashboard with intuitive navigation and real-time insights. Customize widgets, track data, and enhance user experience effortlessly. 🚀
                </p>
              </div>
            </div>
            <div className="col-12">
              <div className="pxs_ready_image">
                <img src="/images/landing/ready-1.png" alt="Dashboard" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="pxs_LandingTool_wrapper" id="features-section">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className={`pxs_LandingTool_box box-${activeToolTab.split('-')[1]}`}>
                <div className="container-fluid">
                  <div className="row">
                    <div className="col-12">
                      <div className="pxs_sec_heading">
                        <h5 className="fs_26 fw_600">
                          The only social media management tool that scales to your needs
                        </h5>
                      </div>
                    </div>
                    <div className="col-xl-3 col-lg-4">
                      <div className="pxs_LandingTool_sidebar">
                        <ul>
                          <h6 className="fs_16 fw_600">Publishing and Scheduling</h6>
                          {['Content Calendar', 'Bulk Scheduling'].map((item, index) => (
                            <li key={item}>
                              <a
                                className={`fs_15 ${activeToolTab === `tab-${index + 1}` ? 'active' : ''}`}
                                onClick={() => setActiveToolTab(`tab-${index + 1}`)}
                              >
                                {item}
                              </a>
                            </li>
                          ))}
                        </ul>
                        <ul>
                          <h6 className="fs_16 fw_600">Analytics and Reporting</h6>
                          {['Social Analytics', 'Advanced Reports'].map((item, index) => (
                            <li key={item}>
                              <a
                                className={`fs_15 ${activeToolTab === `tab-${index + 3}` ? 'active' : ''}`}
                                onClick={() => setActiveToolTab(`tab-${index + 3}`)}
                              >
                                {item}
                              </a>
                            </li>
                          ))}
                        </ul>
                        <ul>
                          <h6 className="fs_16 fw_600">Post</h6>
                          {['Create Post', 'All Post', 'Draft Post'].map((item, index) => (
                            <li key={item}>
                              <a
                                className={`fs_15 ${activeToolTab === `tab-${index + 5}` ? 'active' : ''}`}
                                onClick={() => setActiveToolTab(`tab-${index + 5}`)}
                              >
                                {item}
                              </a>
                            </li>
                          ))}
                        </ul>
                        <ul>
                          <h6 className="fs_16 fw_600">Integrations</h6>
                          <li>
                            <a
                              className={`fs_15 ${activeToolTab === 'tab-8' ? 'active' : ''}`}
                              onClick={() => setActiveToolTab('tab-8')}
                            >
                              Add Accounts
                            </a>
                          </li>
                        </ul>
                      </div>
                    </div>
                    <div className="col-xl-9 col-lg-8">
                      {toolTabs.map((tab) => (
                        <div
                          className="pxs_LandingTool_content"
                          id={tab.id}
                          key={tab.id}
                          style={{ display: activeToolTab === tab.id ? 'block' : 'none' }}
                        >
                          <h5 className="fs_15 fw_700">{tab.title}</h5>
                          <div className="pxs_LandingTool_img">
                            <img src={tab.image} alt="Scheduler" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="pxs_LandingFeatures_wrapper">
        <div className="container">
          <div className="row align_center">
            <div className="col-lg-5">
              <div className="pxs_LandingFeatures_content">
                <img src="/images/landing/fea_logo.png" alt="logo" />
                <h4 className="fs_30 fw_600">
                  Manage your social media like a pro with PixaScheduler
                </h4>
                <a href="/signup" className="fs_14 fw_500 pxs_btn">
                  Get Started
                </a>
              </div>
            </div>
            <div className="col-lg-7">
              <div className="pxs_LandingFeatures_img">
                <img src="/images/landing/fea_img.png" alt="image" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Section */}
      <div className="pxs_LandingEditor_wrapper" id="editor-section">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_sec_heading">
                <h4 className="head_shap fs_26 fw_700">Awesome editor</h4>
                <h5 className="fs_26 fw_700">
                  Create stunning social media visuals effortlessly with our premium editor
                </h5>
              </div>
            </div>
            <div className="pxs_LandingEditor_img">
              <img src="/images/landing/edit_img.png" alt="Editor" />
            </div>
          </div>
        </div>
      </div>

      {/* Editor Tools Section */}
      <div className="pxs_LandingEditTool_wrapper">
        <div className="container">
          <div className="row align_center">
            <div className="col-12">
              <div className="pxs_sec_heading">
                <h5 className="fs_26 fw_700">
                  Transform your ideas into designs faster than ever with this powerful tool!
                </h5>
              </div>
            </div>
            <div className="col-xxl-6 col-xl-6 col-lg-6 order-2">
              {editorTools.map((tool) => (
                <div
                  className="pxs_LandingEditTool_img"
                  id={`${tool.id}Img`}
                  key={tool.id}
                  style={{ display: activeEditorTab === tool.id ? 'block' : 'none' }}
                >
                  <img src={tool.image} alt={`${tool.id} tool`} />
                </div>
              ))}
            </div>
            <div className="col-xxl-5 col-xl-4 col-lg-6 order-3">
              {editorTools.map((tool) => (
                <div
                  className="pxs_LandingEditTool_text"
                  id={`${tool.id}Text`}
                  key={tool.id}
                  style={{ display: activeEditorTab === tool.id ? 'block' : 'none' }}
                >
                  <h5 className="fs_24 fw_700">{tool.title}</h5>
                  <p className="fs_16 fw_400">{tool.content}</p>
                </div>
              ))}
            </div>
            <div className="col-xxl-1 col-xl-2 col-lg-12 order-1">
              <ul className="pxs_LandinEditor_nav">
                {/* Sketch/Pencil Tool */}
                <li
                  className={activeEditorTab === "Sketch" ? "active" : ""}
                  onClick={() => setActiveEditorTab("Sketch")}
                >
                  <button>
                    <span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#fff">
                        <path d="M11.859 5.16a.375.375 0 0 0-.514 0l-6.917 6.922a.37.37 0 0 0-.036.473.4.4 0 0 0 .13.11l.568.284v.956l-1.74.498-1.756-1.758.497-1.741h.955l.284.568q.04.079.11.13c.07.051.1.057.157.066a.36.36 0 0 0 .197-.023.4.4 0 0 0 .118-.079l6.917-6.922a.365.365 0 0 0 0-.514L9.494 2.792a.36.36 0 0 0-.257-.107h-.001a.37.37 0 0 0-.257.108L1.56 10.285a.4.4 0 0 0-.092.156L.014 15.536q-.023.082-.008.166c.015.084.033.108.067.152s.078.081.128.107a.35.35 0 0 0 .262.024l5.091-1.456c.041-.017.061-.03.082-.042s.041-.023.059-.039l7.5-7.435a.36.36 0 0 0 .107-.258q0-.072-.027-.14c-.027-.068-.045-.085-.079-.118zm3.714-2.563L13.392.413a1.49 1.49 0 0 0-2.058.001l-1.332 1.345a.364.364 0 0 0 .001.514l3.712 3.715a.36.36 0 0 0 .257.107.36.36 0 0 0 .256-.106l1.345-1.334c.275-.275.426-.64.426-1.029s-.151-.754-.426-1.029" />
                      </svg>
                    </span>
                    <p className="fs_12 fw_500">Pencil</p>
                    <span className="pxs_tt">Pencil</span>
                  </button>
                </li>

                {/* Text Tool */}
                <li
                  className={activeEditorTab === "Text" ? "active" : ""}
                  onClick={() => setActiveEditorTab("Text")}
                >
                  <button>
                    <span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="16" fill="#fff">
                        <path d="M7.714 2.286H10v1.143h2.286V0H.857v3.429h2.286V2.286h2.286v11.429H3.143V16h6.856v-2.286H7.714zM10 9.143h2.286V8h1.143v5.714h-1.143V16h4.571v-2.286h-1.143V8h1.143v1.143h2.286V5.714H10z" />
                      </svg>
                    </span>
                    <p className="fs_12 fw_500">Text</p>
                    <span className="pxs_tt">Text</span>
                  </button>
                </li>

                {/* Image Tool */}
                <li
                  className={activeEditorTab === "Image" ? "active" : ""}
                  onClick={() => setActiveEditorTab("Image")}
                >
                  <button>
                    <span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="17" height="16" fill="#fff">
                        <path d="m.964 13.608-.016.016a5 5 0 0 1-.408-1.6c.056.584.208 1.112.424 1.584M6.1 6.704a1.904 1.904 0 1 0-.001-3.807A1.904 1.904 0 0 0 6.1 6.704" />
                        <path d="M11.852 0H5.148C2.236 0 .5 1.736.5 4.648v6.704c0 .872.152 1.632.448 2.272.688 1.52 2.16 2.376 4.2 2.376h6.704c2.912 0 4.648-1.736 4.648-4.648V4.648C16.5 1.736 14.764 0 11.852 0m3.344 8.4c-.624-.536-1.632-.536-2.256 0l-3.328 2.856c-.624.536-1.632.536-2.256 0l-.272-.224c-.568-.496-1.472-.544-2.112-.112L1.98 12.928a4.3 4.3 0 0 1-.28-1.576V4.648C1.7 2.392 2.892 1.2 5.148 1.2h6.704c2.256 0 3.448 1.192 3.448 3.448v3.84z" />
                      </svg>
                    </span>
                    <p className="fs_12 fw_500">Image</p>
                    <span className="pxs_tt">Image</span>
                  </button>
                </li>

                {/* Shape Tool */}
                <li
                  className={activeEditorTab === "Shape" ? "active" : ""}
                  onClick={() => setActiveEditorTab("Shape")}
                >
                  <button>
                    <span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#fff">
                        <path d="M16 8.936H8.936V16H16zm-.407-6.832A3.82 3.82 0 0 0 12.183 0c-2.105 0-3.817 1.713-3.817 3.818s1.712 3.817 3.817 3.817a3.82 3.82 0 0 0 3.411-2.104c.26-.516.407-1.098.407-1.714s-.147-1.198-.407-1.714zM4.105 0 0 7.229h8.209zM0 12.555 1.989 16h3.978l1.989-3.445L5.967 9.11H1.989z" />
                      </svg>
                    </span>
                    <p className="fs_12 fw_500">Shape</p>
                    <span className="pxs_tt">Shape</span>
                  </button>
                </li>

                {/* Filter Tool */}
                <li
                  className={activeEditorTab === "Filter" ? "active" : ""}
                  onClick={() => setActiveEditorTab("Filter")}
                >
                  <button>
                    <span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#fff">
                        <path d="m7.2 10.077 5.76 5.76a.55.55 0 0 0 .392.163.55.55 0 0 0 .392-.163l2.095-2.095a.554.554 0 0 0 0-.784l-5.76-5.76-2.199.681zM.188 6.131l1.407-1.888L.84 2.014a.93.93 0 0 1 .223-.954.93.93 0 0 1 .954-.223l2.229.755L6.133.185A.92.92 0 0 1 7.11.104a.91.91 0 0 1 .503.837l-.03 2.354L9.51 4.657a.92.92 0 0 1 .378.903.92.92 0 0 1-.637.74L7 7.004l-.703 2.251a.9.9 0 0 1-.74.637c-.052.007-.096.015-.148.015a.92.92 0 0 1-.755-.392L3.29 7.589l-2.354.03a.94.94 0 0 1-.837-.503.93.93 0 0 1 .081-.977l.007-.007z" />
                      </svg>
                    </span>
                    <p className="fs_12 fw_500">Filter</p>
                    <span className="pxs_tt">Filter</span>
                  </button>
                </li>

                {/* Drawing Tool */}
                <li
                  className={activeEditorTab === "Drawing" ? "active" : ""}
                  onClick={() => setActiveEditorTab("Drawing")}
                >
                  <button>
                    <span>
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="16" fill="#fff">
                        <path d="M14.435 7.346a.34.34 0 0 1 .085.328c-.274.98-.679 2.071-1.169 3.155C12.185 13.416 10.101 16 9.236 16a.3.3 0 0 1-.142-.027c-.132-.061-.54-.243-.23-2.334a16.7 16.7 0 0 1 1.27-4.259 23.5 23.5 0 0 1 1.594-2.966.35.35 0 0 1 .297-.152l.547-1.104a2.819 2.819 0 0 0 2.189 1.054l.142-.003-.469 1.138zm2.672-5.296c.003.794-.159 1.712-.392 2.229a2.14 2.14 0 0 1-2.827 1.067 2.1 2.1 0 0 1-1.118-1.189 2.1 2.1 0 0 1 .051-1.635c.463-.838.996-.986 1.466-1.118.507-.138.986-.274 1.574-1.243a.335.335 0 0 1 .426-.132c.675.304.821 1.267.821 2.02zm-4.969 2.347a2.8 2.8 0 0 1-.074-1.777 6.5 6.5 0 0 0-.959-.709 6.67 6.67 0 0 0-3.33-.976A6.72 6.72 0 0 0 2.918 2.86 6.7 6.7 0 0 0 .893 7.677a6.72 6.72 0 0 0 3.621 5.975 1.8 1.8 0 0 0 .844.213c.341 0 .686-.098.993-.29.557-.351.875-.942.855-1.588-.037-1.115.328-2.037 1.027-2.594.388-.307.868-.49 1.402-.54a23 23 0 0 1 1.527-2.803 1 1 0 0 1 .392-.351l.615-1.233c-.014-.02-.02-.044-.03-.068zM4.687 10.21a1.107 1.107 0 1 1-.003-2.213 1.107 1.107 0 0 1 .003 2.213m.594-3.78a1.107 1.107 0 0 1-1.108-1.108 1.11 1.11 0 0 1 1.108-1.111 1.11 1.11 0 0 1 1.105 1.111c0 .611-.493 1.108-1.105 1.108m3.878-.594a1.11 1.11 0 0 1-1.108-1.108 1.11 1.11 0 0 1 1.108-1.111 1.11 1.11 0 0 1 1.105 1.111 1.11 1.11 0 0 1-1.105 1.108" />
                      </svg>
                    </span>
                    <p className="fs_12 fw_500">Drawing</p>
                    <span className="pxs_tt">Drawing</span>
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Trusted Section */}
      <div className="pxs_LandingTrusted_wrapper">
        <div className="container">
          <div className="row content_center">
            <div className="col-12">
              <div className="pxs_sec_heading">
                <h4 className="head_shap fs_26 fw_700">Trusted By</h4>
                <h5 className="fs_26 fw_600">
                  pixascheduler is a part of daily lives of thousands of social media marketers
                </h5>
              </div>
            </div>
            {[
              { img: 'trust-1.png', count: 7565, title: 'Active Users' },
              { img: 'trust-2.png', count: 73561, title: 'Post Scheduled' },
              { img: 'trust-3.png', count: 5, title: 'Social Platforms Supported' },
            ].map((stat, index) => (
              <div className="col-lg-4 col-md-6" key={index}>
                <div className="pxs_LandingTrusted_box">
                  <div className="pxs_LandingTrusted_info">
                    <div className="pxs_LandingTrusted_img">
                      <img src={`/images/landing/${stat.img}`} alt="statistic" />
                    </div>
                    <div className="pxs_LandingTrusted_txt">
                      <h3 className="fs_36 fw_700 counter" data-countto={stat.count} data-duration={2000}>
                        0
                      </h3>
                      <h5 className="fs_20 fw_700">{stat.title}</h5>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pricing Section */}
      <div className="pxs_LandingPlan_wrapper" id="pricing-section">
        <div className="container">
          <div className="row content_center">
            <div className="col-12">
              <div className="pxs_sec_heading">
                <h4 className="head_shap fs_26 fw_700">Pricing Table</h4>
                <h5 className="fs_26 fw_700">
                  Compare our pricing options and find the best fit for you!
                </h5>
              </div>
            </div>
            <div className="col-12">
              <div className="pxs_prcing_switch">
                <p className="fs_16 fw_500">Monthly</p>
                <input
                  type="checkbox"
                  id="planToggle"
                  checked={billingCycle === 'yearly'}
                  onChange={(e) => setBillingCycle(e.target.checked ? 'yearly' : 'monthly')}
                />
                <label className="switch" htmlFor="planToggle">
                  <span className="slider round" />
                </label>
                <p className="fs_16 fw_500">Yearly</p>
              </div>
            </div>
          </div>
          <div className="row content_center" id="planCards">
            {plans
              .filter(plan => {
                if (plan.price === 0) return true;
                if (billingCycle === "monthly") return plan.intervalUnit === "month";
                if (billingCycle === "yearly") return plan.intervalUnit === "year";
                return true;
              })
              .map((plan, index) => {
                const isFree = plan.price === 0;

                const price = isFree ? 0 : plan.price;
                const intervalText = isFree
                  ? ""
                  : billingCycle === "yearly"
                    ? "/year"
                    : "/month";

                return (
                  <div className="col-xl-3 col-md-6" key={index}>
                    <div className={`pxs_LandingPlan_box ${plan.highlight ? "popular" : ""}`}>

                      <div className="pxs_LandingPlan_head">
                        <h6 className="fs_16 fw_600">{plan.name}</h6>
                        <h2 className="fs_40 fw_700">
                          ${price} <span className="fs_18 fw_500">{intervalText}</span>
                        </h2>
                      </div>

                      <div className="pxs_LandingPlan_body">
                        <ul>
                          {plan.features.map((feature, idx) => (
                            <li className="fs_14 fw_400" key={idx}>
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
                                <circle cx="8" cy="8" r="8" fill="#ccc" />
                                <path fill="#fff" d="M11.36 4.571 6.702 8.906l-1.97-2.109-1.303 1.225 3.183 3.407 5.96-5.54-1.211-1.317z" />
                              </svg>
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pxs_LandingPlan_ftr">
                        <a
                          href={`/signup?planId=${plan.id}`}
                          className={`pxs_btn ${plan.highlight ? "btn_white" : ""}`}
                        >
                          {isFree ? "Start Free Trial" : "Get Started"}
                        </a>
                      </div>

                    </div>
                  </div>
                );
              })}

          </div>

        </div>
      </div>

      {/* Enterprise Section */}
      <div className="pxs_enterprises_wrapper">
        <div className="container">
          <div className="row content_center">
            <div className="col-lg-10 col-12">
              <div className="pxs_enterprises_plan">
                <div className="pxs_enterprises_content">
                  <div className="pxs_enter_icon">
                    <img src="/images/landing/enter.png" alt="Enterprise" width={60} height={60} />
                  </div>
                  <div className="pxs_enter_text">
                    <h5 className="fs_20 fw_700">
                      Break creative limits and scale freely — Enterprise gives your team unlimited capacity, priority processing, and peak performance.
                    </h5>
                  </div>
                </div>
                <div className="pxs_enterprises_btn">
                  <Link href="/contact-us" className="pxs_btn">
                    Get a Quote
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="pxs_LandingTesti_wrapper">
        <div className="container">
          <div className="row">
            <div className="col-12">
              <div className="pxs_sec_heading">
                <h4 className="head_shap fs_26 fw_700">Our Testimonials</h4>
                <h5 className="fs_26 fw_700">
                  Create stunning social media visuals effortlessly with our premium editor
                </h5>
              </div>
            </div>
            <div className="col-12">
              <div className="pxs_LandingTesti_slider">
                <Swiper
                  modules={[Autoplay, Pagination]}
                  spaceBetween={30}
                  slidesPerView={1}
                  autoplay={{
                    delay: 1500,
                    disableOnInteraction: false,
                  }}
                  pagination={{ clickable: true }}
                  breakpoints={{
                    480: { slidesPerView: 1 },
                    768: { slidesPerView: 2 },
                    1200: { slidesPerView: 3 },
                  }}
                  loop={true}
                >
                  {testimonials.map((testimonial) => (
                    <SwiperSlide key={testimonial.id}>
                      <div className="pxs_LandingTesti_box">
                        <div className="pxs_LandingTesti_text">
                          <h6 className="fs_16 fw_600">{testimonial.title}</h6>
                          <p className="fs_16 fw_400">{testimonial.content}</p>
                        </div>
                        <div className="pxs_LandingTesti_user">
                          <img src="/images/user_img.svg" alt={testimonial.name} width={50} height={50} />
                          <div className="pxs_LandingTesti_info">
                            {[...Array(5)].map((_, i) => (
                              <span key={i}>
                                <svg xmlns="http://www.w3.org/2000/svg" width={15} height={14} viewBox="0 0 15 14">
                                  <path d="m14.842 5.825-3.287 3.138.776 4.433a.5.5 0 0 1-.031.282.5.5 0 0 1-.179.223.53.53 0 0 1-.556.039l-4.064-2.093-4.064 2.092a.54.54 0 0 1-.556-.039.5.5 0 0 1-.179-.223.5.5 0 0 1-.031-.282l.776-4.432L.159 5.825a.51.51 0 0 1-.133-.53.52.52 0 0 1 .427-.351l4.543-.646L7.027.265a.56.56 0 0 1 .947 0l2.032 4.032 4.543.646a.54.54 0 0 1 .264.117.5.5 0 0 1 .162.235.5.5 0 0 1 .011.283.5.5 0 0 1-.143.246z" />
                                </svg>
                              </span>
                            ))}
                            <h6 className="fs_16 fw_500">{testimonial.name}</h6>
                          </div>
                          <span className="pxs_LandingTesti_icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width={56} height={40} fill="#21CC99">
                              <path d="M10.453 26.128c-1.232 3.137-3.173 6.237-5.768 9.223a2.815 2.815 0 0 0-.261 3.364A2.7 2.7 0 0 0 6.739 40c.261 0 .523-.019.784-.113 5.488-1.625 18.312-7.389 18.667-25.872C26.32 6.89 21.168.767 14.467.067A13.13 13.13 0 0 0 4.312 3.412a13.3 13.3 0 0 0-3.184 4.462A13.4 13.4 0 0 0 0 13.259c0 6.237 4.368 11.698 10.453 12.87zM44.259.067a13.12 13.12 0 0 0-10.136 3.345 13.3 13.3 0 0 0-3.185 4.461 13.4 13.4 0 0 0-1.127 5.385c0 6.237 4.368 11.698 10.453 12.87-1.232 3.137-3.173 6.237-5.768 9.223a2.815 2.815 0 0 0-.261 3.364A2.7 2.7 0 0 0 36.55 40c.261 0 .523-.019.784-.113 5.487-1.626 18.311-7.39 18.666-25.873v-.265C56 6.738 50.904.767 44.259.067" />
                            </svg>
                          </span>
                        </div>
                      </div>
                    </SwiperSlide>
                  ))}
                </Swiper>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <LandingFooter />
    </main>
  );
}