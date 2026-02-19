import React, { useRef, useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import svg from "../../assets/icons/svg";
import CustomSelect from "../common/CustomSelect";
import { status } from "@/app/assets/data/constants";
import dayjs from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import Skeleton from "../common/Skeleton";
import useStore from "@/store/useStore";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Modal from "../common/Modal";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import PostCard from "./PostCard";

dayjs.extend(isSameOrAfter);

const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_PATH;

const MonthCalendar = ({
  scheduledPosts,
  setCurrentDate,
  isLoading,
  selectedStatus,
  setSelectedStatus,
}) => {
  const router = useRouter();
  const calendarRef = useRef(null);
  const [currentMonth, setCurrentMonth] = useState("");
  const [selectedPosts, setSelectedPosts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [visibleRange, setVisibleRange] = useState({ start: null, end: null });

  const { update, selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const currentUrl = usePathname();

  // console.log("currentUrl", currentUrl);

  useEffect(() => {
    updateCurrentMonth();
  }, []);

  const getCalendarView = () => {
    if (currentUrl == "/user/dashboard") {
      return "dayGridWeek";
    } else return "dayGridMonth";
  };

  const updateCurrentMonth = (arg) => {
    const calendarApi = calendarRef?.current?.getApi();
    if (calendarApi) {
      const date = calendarApi.getDate();
      const formattedDate = new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "long",
      }).format(date);

      setCurrentMonth(formattedDate);
      if (setCurrentDate) {
        setCurrentDate(dayjs(date));
      }
      // Update visible range for week view
      if (calendarApi.view.type === "dayGridWeek") {
        setVisibleRange({
          start: calendarApi.view.currentStart,
          end: calendarApi.view.currentEnd,
        });
      }
    }
  };

  const goToPreviousMonth = () => {
    calendarRef?.current?.getApi()?.prev();
    updateCurrentMonth();
  };

  const goToNextMonth = () => {
    calendarRef?.current?.getApi()?.next();
    updateCurrentMonth();
  };

  const handleStatusChange = (option) => {
    setSelectedStatus(option);
  };

  const filteredPosts = selectedStatus
    ? scheduledPosts.filter((post) => post.status === selectedStatus.value)
    : scheduledPosts;

  const groupedPosts = filteredPosts.reduce((acc, post) => {
    const scheduleDate = new Date(post.scheduleDate).toDateString();
    if (!acc[scheduleDate]) {
      acc[scheduleDate] = [];
    }
    acc[scheduleDate].push(post);
    return acc;
  }, {});

  const events = Object.keys(groupedPosts).map((scheduleDate) => {
    const postsForDate = groupedPosts[scheduleDate];
    const firstPost = postsForDate[0];
    // console.log("firstPost", firstPost.mediaType);

    const event = {
      id: firstPost._id,
      title: firstPost.text,
      start: firstPost.scheduleDate ? new Date(firstPost.scheduleDate) : null,
      extendedProps: {
        text: firstPost.text,
        url:
          firstPost.mediaType === "video"
            ? S3_ENDPOINT + firstPost?.thumb
            : S3_ENDPOINT + firstPost?.url,
        mediaType: firstPost.mediaType,
        scheduleDate: firstPost.scheduleDate,
        remainingPosts: postsForDate.length - 1,
        socialMediaAccounts: firstPost.socialMediaAccounts,
      },
    };
    return event;
  });

  const renderEventContent = (eventInfo) => {
    const { event } = eventInfo;
    const { remainingPosts } = event.extendedProps;

    return isLoading ? (
      <Skeleton className="pxs_monthCalendar_skt" />
    ) : (
      <div className="pxs_fullCalendar_event">
        <div className="pxs_event_details_box">
          <div className="pxs_fullCalendar_content">
            {event.extendedProps.url && event.extendedProps.mediaType && (
              <img src={event.extendedProps.url} alt="img" />
            )}
            <p className="fs_10 fw_600">{event.title}</p>
            <ul className="pxs_listView_platforms">
              {event.extendedProps.socialMediaAccounts
                .slice(0, 3)
                .map((account, index) => (
                  <li key={index} className={`${account.type}Bg`}>
                    {svg.app[account.type]}
                  </li>
                ))}

              {event.extendedProps.socialMediaAccounts?.length > 3 && (
                <li className="moreptf">
                  +{event.extendedProps.socialMediaAccounts.length - 3}
                </li>
              )}
            </ul>
            <span className="fs_10 fw_400 schedule_time">
              {dayjs(event.extendedProps.scheduleDate).format("HH:mm A")}
            </span>
            {remainingPosts > 0 && (
              <span className="pxs_more_events fs_10 fw_400">
                +{remainingPosts} {words["More"] || "More"}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };
  const handleDayCellMount = (info) => {
    const clickedDate = info.date;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dayFrame = info.el.querySelector(".fc-daygrid-day-frame");

    // Only add the button if the URL is not "/user/dashboard"
    if (currentUrl !== "/user/dashboard") {
      if (clickedDate >= today && dayFrame) {
        const createEventLink = document.createElement("button");
        createEventLink.className = "pxs_fullCalendar_btn";
        createEventLink.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12">
          <path d="M10.945 4.945h-3.89v-3.89a1.055 1.055 0 0 0-2.11 0v3.891h-3.89a1.054 1.054 0 1 0 0 2.109h3.891v3.891a1.053 1.053 0 1 0 2.109-.001v-3.89h3.891a1.055 1.055 0 0 0-.001-2.11"></path>
        </svg>`;

        createEventLink.addEventListener("click", (event) => {
          event.preventDefault();
          const formattedDate = dayjs(clickedDate)
            .hour(0)
            .minute(0)
            .second(0)
            .format("YYYY-MM-DDTHH:mm");
          router.push(`/user/create-post?date=${formattedDate}`);
        });
        dayFrame.appendChild(createEventLink);
      }
    } else {
      if (clickedDate && dayFrame) {
        const dateDisplay = document.createElement("span");
        dateDisplay.className = "pxs_calendar_date fs_12";
        dateDisplay.innerText = dayjs(clickedDate).format("MMM DD");
        dayFrame.appendChild(dateDisplay);
      }
    }
  };

  // Filter events for the visible week
  const weekEvents =
    getCalendarView() === "dayGridWeek" &&
    visibleRange.start &&
    visibleRange.end
      ? events.filter(
          (event) =>
            event.start >= visibleRange.start && event.start < visibleRange.end
        )
      : [];

  return (
    <>
      <div className="col-12">
        <div
          className={`pxs_section_box ${
            currentUrl === "/user/dashboard"
              ? "pxs_week_calendar"
              : "pxs_full_calendar"
          }`}
        >
          {currentUrl !== "/user/dashboard" && (
            <div className="pxs_calendar_header">
              <div className="pxs_calendar_nav">
                <button onClick={goToPreviousMonth}>{svg.app.ddArrow}</button>
                <span className="fs_16 fw_500">{currentMonth}</span>
                <button onClick={goToNextMonth}>{svg.app.ddArrow}</button>
              </div>
              <CustomSelect
                options={status}
                enableSearch={false}
                value={selectedStatus}
                onChange={handleStatusChange}
                placeholder={words["Status"] || "Status"}
                Addclass="pxs_caption_select"
              />
            </div>
          )}

          {/* Only show calendar if not in week view with no events */}
          {!(
            getCalendarView() === "dayGridWeek" &&
            visibleRange.start &&
            weekEvents.length === 0
          ) ? (
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView={getCalendarView()}
              events={events}
              eventContent={renderEventContent}
              headerToolbar={false}
              datesSet={updateCurrentMonth}
              dayCellDidMount={handleDayCellMount}
              eventClick={(info) => {
                const clickedDate = new Date(info.event.start).toDateString();
                const postsForDate = groupedPosts[clickedDate] || [];
                setSelectedPosts(postsForDate);
                setIsModalOpen(true);
              }}
              dayHeaderContent={(args) => {
                if (getCalendarView() === "dayGridWeek") {
                  return dayjs(args.date).format("MMM DD");
                } else {
                  return args.text;
                }
              }}
            />
          ) : (
            <div className="text-center py-3 fs_14 fw_500">
              {words["No post found for this week"] ||
                "No post found for this week."}
            </div>
          )}
        </div>
      </div>
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={words["Post Preview"] || "Post Preview"}
        newClass="pxs_CalendarPost_modal"
      >
        <div className="col-12">
          <div className="pxs_CalendarPost_slider">
            <div className="swiper-button-prev"></div>
            <div className="swiper-button-next"></div>
            <Swiper
              modules={[Navigation]}
              slidesPerView={1}
              spaceBetween={10}
              loop={true}
              autoHeight={true}
              navigation={{
                nextEl: ".swiper-button-next",
                prevEl: ".swiper-button-prev",
              }}
              speed={1500}
            >
              {selectedPosts.map((post, index) => {
                const platforms = post?.socialMediaAccounts
                  ? post?.socialMediaAccounts.map((account) => ({
                      type: account.type,
                    }))
                  : [];
                return (
                  <SwiperSlide key={post?._id || index}>
                    <PostCard post={post} platforms={platforms} words={words} />
                  </SwiperSlide>
                );
              })}
            </Swiper>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default MonthCalendar;
