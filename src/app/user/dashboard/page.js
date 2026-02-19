"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useStore from "@/store/useStore";
import Integrations from "@/app/components/user/Integrations";
import CustomSelect from "@/app/components/common/CustomSelect";
import timeZone from "@/app/assets/data/timeZone";
import Loader from "@/app/components/common/Loader";
import svg from "@/app/assets/icons/svg";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Autoplay } from "swiper/modules";
import { callApi } from "@/utils/commanService";
import dayjs from "dayjs";
import MonthCalendar from "@/app/components/user/MonthCalendar";
import Skeleton from "@/app/components/common/Skeleton";
import PostCard from "@/app/components/user/PostCard";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { SocialMedia } from "@/app/assets/data/constants";

const UserDashboard = () => {
  const [selectedPlatform, setSelectedPlatform] = useState("Facebook");
  const { userdata, update, selectedLang } = useStore();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [fatching, setFatching] = useState(false);
  const [scheduledPosts, setScheduledPosts] = useState([]);
  const [posts, setPosts] = useState([]);
  const [currentDate, setCurrentDate] = useState(dayjs());
  const [selectedTimeZone, setSelectedTimeZone] = useState({ timeZone: null });
  const [count, setCount] = useState({
    facebook: "",
    instagram: "",
    pinterest: "",
    linkedin: "",
    youtube: "",
    totalPost: "",
    SchedulePost: "",
    SuccessPost: "",
    PendingPost: "",
    totalAccount: "",
    activeAccount: "",
    inActiveAccount: "",
  });
  const chartData = Array.isArray(count?.graphData) ? count.graphData : [];

  useEffect(() => {
    if (userdata?.role !== "User") {
      router.push("/");
    } else {
      if (!userdata.loginfirst) {
        setStep(2);
      }
    }
  }, [userdata, router]);

  const handleNextStep = async () => {
    setLoading(true);
    const response = await callApi({
      method: "post",
      url: "users/updateLoginFirst",
    });
    if (response.status == 1) {
      update("userdata", { ...userdata, loginfirst: false });
      setStep((prevStep) => prevStep + 1);
      setLoading(false);
    }
  };

  const getUserDashboardData = async () => {
    setFatching(true);
    const response = await callApi({
      method: "POST",
      url: "users/getPostCount",
      data: {},
    });
    if (response.status === 1) {
      setCount({ ...response });
    } else {
      console.error("Failed to fetch data");
    }
    setFatching(false);
  };

  const getCalendarPost = async (date = currentDate) => {
    setFatching(true);
    try {
      const monthStart = date.startOf("month").format("ddd MMM DD YYYY");
      const requestData = {
        month: monthStart,
      };
      const response = await callApi({
        method: "post",
        url: `users/getCalendarPost`,
        data: requestData,
      });
      if (response.data) {
        setScheduledPosts(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch posts:", error);
      setFatching(false);
    } finally {
      setFatching(false);
    }
  };

  const getAllPost = async () => {
    setFatching(true);
    try {
      const response = await callApi({
        method: "GET",
        url: `users/getPostList?limit=20`,
      });

      if (response.data) {
        setPosts(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    } finally {
      setFatching(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userdata?.role === "User") {
      getUserDashboardData();
      getCalendarPost();
      getAllPost();
    }
  }, [userdata, currentDate]);
  const nonDraftPosts = posts.filter((post) => post?.type !== "draft");
  const UpdateTimeZone = async () => {
    setLoading(true);
    const response = await callApi({
      method: "POST",
      url: "users/updateTimezone",
      data: { timezone: selectedTimeZone.timeZone },
    });

    if (response.status === 1) {
      update("userdata", { ...userdata, loginfirst: false });
      setStep((prevStep) => prevStep + 1);
      setLoading(false);
    } else {
      console.error("Failed to update time zone");
    }
    setLoading(false);
  };

  const words = selectedLang?.words || {};

  if (loading) return <Loader />;

  return (
    <div
      className={`pxs_page_wrapper pxs_dashboard_wrapper ${step === 1 ? "pxs_welcome_wrapper" : ""
        }`}
    >
      <div className="container-fluid">
        {step === 1 ? (
          <div className="row">
            <div className="col-12">
              <Integrations />
              <div className="pxs_timezone_box">
                <div className="pxs_timezone_text">
                  <h6 className="fs_16 fw_700">
                    {words["Set Time Zone"] || "Set Time Zone"}
                  </h6>
                  <p className="fs_14 fw_400">
                    {words[
                      "Select your time zone to personalize your experience."
                    ] ||
                      "Select your time zone to personalize your experience."}
                  </p>
                </div>
                <CustomSelect
                  options={timeZone.map((tz, index) => ({
                    ...tz,
                    key: `${tz.value}-${index}`,
                  }))}
                  value={selectedTimeZone.timeZone}
                  onChange={(value) => setSelectedTimeZone({ timeZone: value })}
                  placeholder={words["Set Time Zone"] || "Set Time Zone"}
                  Addclass="pxs_timezone_select"
                />
              </div>
              <div className="pxs_skip_btn">
                <button
                  className="pxs_btn btn_gray fs_16 fw_500"
                  onClick={handleNextStep}
                  aria-label="Skip time zone selection"
                >
                  {words["Skip For Now"] || "Skip For Now"}
                </button>
                <button
                  className="pxs_btn fs_16 fw_500"
                  onClick={UpdateTimeZone}
                  aria-label="Skip time zone selection"
                >
                  {words["Continue"] || "Continue"}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="row">
            <div className="col-12">
              <div className="pxs_page_title">
                <h6 className="fs_18 fw_700"></h6>
              </div>
            </div>
            <div className="col-12">
              <div className="pxs_acc_activity pxs_section_box">
                <div className="row">
                  <div className="col-12">
                    <div className="pxs_sec_title">
                      <h6 className="fs_16 fw_600">
                        {words["Social Account Activity"] ||
                          "Social Account Activity"}
                      </h6>
                    </div>
                  </div>
                  <div className="col-12">
                    <div className="pxs_activity_bar">
                      <Swiper
                        modules={[Autoplay]}
                        slidesPerView={1}
                        spaceBetween={20}
                        loop={true}
                        autoplay={{
                          delay: 0,
                          disableOnInteraction: false,
                        }}
                        speed={3000}
                        grabCursor={true}
                        breakpoints={{
                          480: { slidesPerView: 2 },
                          768: { slidesPerView: 3 },
                          1300: { slidesPerView: 4 },
                          1600: { slidesPerView: 5 },
                        }}
                      >
                        {[
                          {
                            name: words["Facebook"] || "Facebook",
                            class: "Facebook",
                            icon: svg.app.facebook,
                            count: count?.data?.facebook,
                          },
                          {
                            name: words["Instagram"] || "Instagram",
                            class: "Instagram",
                            icon: svg.app.instagram,
                            count: count?.data?.instagram,
                          },
                          {
                            name: words["LinkedIn"] || "LinkedIn",
                            class: "LinkedIn",
                            icon: svg.app.linkedin,
                            count: count?.data?.linkedin,
                          },
                          {
                            name: words["Pinterest"] || "Pinterest",
                            class: "Pinterest",
                            icon: svg.app.pinterest,
                            count: count?.data?.pinterest,
                          },
                          {
                            name: words["YouTube"] || "YouTube",
                            class: "YouTube",
                            icon: svg.app.youtube,
                            count: count?.data?.youtube,
                          },
                          {
                            name: words["Reddit"] || "Reddit",
                            class: "Reddit",
                            icon: svg.app.reddit,
                            count: count?.data?.reddit,
                          },
                        ].map((activity, index) => (
                          <SwiperSlide key={index}>
                            <div className="pxs_activity_box">
                              <div className="pxs_activity_icon">
                                <span
                                  className={`${activity.class.toLowerCase()}Bg`}
                                >
                                  {activity.icon}
                                </span>
                              </div>
                              <div className="pxs_activity_text">
                                {fatching ? (
                                  <Skeleton className="pxs_activity_skt" />
                                ) : (
                                  <h5 className="fs_18 fw_800">
                                    {activity.count || 0}
                                  </h5>
                                )}
                                <p className="fs_14 fw_400">
                                  {activity.name} {words["Post"] || "Post"}
                                </p>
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
            <div className="col-xxl-5">
              <div className="pxs_section_box pxs_dashboard_overview">
                <div className="row content_center">
                  <div className="col-12">
                    <div className="pxs_sec_title">
                      <h6 className="fs_16 fw_600">
                        {words["Overview"] || "Overview"}
                      </h6>
                    </div>
                  </div>
                  {[
                    {
                      name: words["Total Post"] || "Total Post",
                      class: "total_post",
                      icon: svg.app.total_post,
                      count: count?.data?.total
                    },
                    {
                      name: words["Schedule Post"] || "Schedule Post",
                      class: "schedule_post",
                      icon: svg.app.schedule_post,
                      count: count?.data?.scheduled || 0,
                    },
                    {
                      name: words["Success Post"] || "Success Post",
                      class: "success_post",
                      icon: svg.app.success_post,
                      count: count?.data?.published || 0,
                    },
                    {
                      name: words["Pending Post"] || "Pending Post",
                      class: "pending_post",
                      icon: svg.app.pending_post,
                      count: count?.data?.pending || 0,
                    },
                    {
                      name: words["Failed Post"] || "Failed Post",
                      class: "failed_post",
                      icon: svg.app.failed_post,
                      count: count?.data?.failed || 0,
                    },
                    {
                      name: words["Total Account"] || "Total Account",
                      class: "total_account",
                      icon: svg.app.total_account,
                      count: count?.data?.totalAccount || 0,
                    },
                    {
                      name: words["Active Account"] || "Active Account",
                      class: "active_account",
                      icon: svg.app.active_account,
                      count: count?.data?.activeAccount || 0,
                    },
                    {
                      name: words["Inactive Account"] || "Inactive Account",
                      class: "inactive_account",
                      icon: svg.app.inactive_account,
                      count: count?.data?.inActiveAccount || 0,
                    },
                  ].map((overview, index) => (
                    <div
                      className="col-xxl-6 col-lg-3 col-md-4 col-sm-6"
                      key={index}
                    >
                      <div className="pxs_overview_box">
                        <div className="pxs_overview_icon">
                          <span className={overview.class}>
                            {overview.icon}
                          </span>
                        </div>
                        <div className="pxs_overview_text">
                          {fatching ? (
                            <Skeleton className="pxs_activity_skt" />
                          ) : (
                            <h5 className="fs_18 fw_800">{overview.count}</h5>
                          )}
                          <p className="fs_14 fw_400">{overview.name}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="col-xxl-7">
              <div className="pxs_section_box pxs_dashboard_chart">
                <div className="row">
                  <div className="col-12">
                    <div className="pxs_chart_tabs">
                      {SocialMedia
                        .filter((platform) => { if (userdata?.email !== "aditya.vishwakarma@pixelnx.com" && platform.value === "pinterest") { return false; } return true; })
                        .map(({ label }) => (
                          <button
                            key={label}
                            className={`pxs_chart_btn fs_12 fw_500 ${selectedPlatform === label ? "active" : ""
                              }`}
                            onClick={() => setSelectedPlatform(label)}
                          >
                            {words[label] || label}
                          </button>
                        ))}
                    </div>
                  </div>
                  <div className="col-12">
                    <ResponsiveContainer width="100%">
                      <LineChart data={chartData}>
                        <XAxis dataKey="month" />
                        <YAxis />
                        <CartesianGrid strokeDasharray="3 3" />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey={selectedPlatform}
                          stroke="#00C49F"
                          dot={{ r: 5 }}
                          name={words[selectedPlatform] || selectedPlatform}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-12">
              <div className="pxs_dashboard_upcoming_box pxs_section_box">
                <div className="row">
                  <div className="col-12">
                    <div className="pxs_sec_title">
                      <h6 className="fs_16 fw_600">
                        {words["Upcoming Post"] || "Upcoming Post"}
                      </h6>
                    </div>
                  </div>
                  <MonthCalendar
                    scheduledPosts={scheduledPosts}
                    setCurrentDate={setCurrentDate}
                    isLoading={fatching}
                  />
                </div>
              </div>
            </div>
            <div className="col-12">
              <div className="pxs_dashboard_recentPost_box pxs_section_box">
                <div className="row">
                  <div className="col-12">
                    <div className="pxs_sec_title">
                      <h6 className="fs_16 fw_600">
                        {words["Recent Post"] || "Recent Post"}
                      </h6>
                      {nonDraftPosts.length > 0 && (
                        <div className="pxs_recentPost_silderNav">
                          <div className="swiper-button-prev"></div>
                          <div className="swiper-button-next"></div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="col-12">
                    <div className="pxs_recentPost_slider">
                      {fatching ? (
                        <div className="pxs_allPost_list">
                          {[...Array(5)].map((_, index) => (
                            <Skeleton className="pxs_post_skt" key={index} />
                          ))}
                        </div>
                      ) : (
                        <Swiper
                          modules={[Navigation, Autoplay]}
                          slidesPerView={1}
                          spaceBetween={10}
                          autoHeight={true}
                          navigation={{
                            nextEl: ".swiper-button-next",
                            prevEl: ".swiper-button-prev",
                          }}
                          speed={1500}
                          breakpoints={{
                            480: { slidesPerView: 2 },
                            768: { slidesPerView: 3 },
                            1300: { slidesPerView: 4 },
                            1600: { slidesPerView: 6 },
                          }}
                        >
                          {nonDraftPosts.length > 0 ? (
                            nonDraftPosts.map((post, index) => {
                              const platforms = post?.socialMediaAccounts
                                ? post?.socialMediaAccounts.map((account) => ({
                                  type: account.type,
                                }))
                                : [];
                              return (
                                <SwiperSlide
                                  key={post?._id || index}
                                  className={
                                    index === nonDraftPosts.length - 1
                                      ? "last-slide"
                                      : ""
                                  }
                                >
                                  {index === nonDraftPosts.length - 1 ? (
                                    <>
                                      <PostCard
                                        post={post}
                                        platforms={platforms}
                                        words={words}
                                      />
                                      <a href="/user/post" className="pxs_btn">
                                        {words["View More"] || "View More"}
                                      </a>
                                    </>
                                  ) : (
                                    <PostCard
                                      post={post}
                                      platforms={platforms}
                                      words={words}
                                    />
                                  )}
                                </SwiperSlide>
                              );
                            })
                          ) : (
                            <p>No post found.</p>
                          )}
                        </Swiper>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
