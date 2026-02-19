import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import svg from "../../assets/icons/svg";
import { status } from "../../assets/data/constants";
import CustomSelect from "../common/CustomSelect";
import Link from "next/link";
import Skeleton from "../common/Skeleton";
import useStore from "@/store/useStore";
import { useRouter } from "next/navigation";

dayjs.extend(relativeTime);

const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_PATH;

const ListViewCalendar = ({
  scheduledPosts,
  currentDate,
  setCurrentDate,
  isLoading,
  selectedStatus,
  setSelectedStatus,
  words,
}) => {
  const [filteredEvents, setFilteredEvents] = useState();
  const store = useStore();

  const goToPreviousDay = () => {
    setCurrentDate((prevDate) => prevDate.subtract(1, "day"));
  };

  const goToNextDay = () => {
    setCurrentDate((prevDate) => prevDate.add(1, "day"));
  };

  useEffect(() => {
    if (Array.isArray(scheduledPosts) && scheduledPosts.length) {
      let filtered = scheduledPosts.filter((post) =>
        post.scheduleDate
          ? dayjs(post.scheduleDate).isSame(currentDate, "day")
          : ""
      );
      if (selectedStatus) {
        filtered = filtered.filter(
          (event) => event.status === selectedStatus.value
        );
      }

      setFilteredEvents(filtered);
    } else {
      setFilteredEvents([]);
    }
  }, [scheduledPosts, currentDate, selectedStatus]);

  const handleStatusChange = (option) => {
    setSelectedStatus(option);
  };
  const router = useRouter();
  const handleCreatePost = () => {
    const formattedDate = dayjs(currentDate)
      .hour(0)
      .minute(0)
      .second(0)
      .format("YYYY-MM-DDTHH:mm");
    router.push(`/user/create-post?date=${formattedDate}`);
  };

  return (
    <div className="col-12">
      <div className="pxs_section_box pxs_list_calendar_box">
        <div className="pxs_calendar_header">
          <div className="pxs_calendar_nav">
            <button onClick={goToPreviousDay}>{svg.app.ddArrow}</button>
            <span className="fs_16 fw_500">
              {currentDate.format("dddd, DD MMMM")}
            </span>
            <button onClick={goToNextDay}>{svg.app.ddArrow}</button>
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

        <div className="pxs_listView_events">
          {/* Show scheduled posts */}
          {filteredEvents &&
            filteredEvents.length > 0 &&
            filteredEvents.map((event, index) => (
              <div key={`${event._id}-${index}`} className="pxs_listView_event">
                <h6 className="pxs_event_time fs_14 fw_500">
                  {dayjs(event.scheduleDate).format("hh:mm A")}
                </h6>
                {isLoading ? (
                  <Skeleton className="pxs_listViewCalendar_skt" />
                ) : (
                  <div className="pxs_event_details_box">
                    <div
                      className={`pxs_listView_actions ${
                        event.status == "Success" ? "success" : ""
                      }`}
                    >
                      <p className="fs_12 fw_400">
                        You created this {dayjs(event.postDate).fromNow()}
                      </p>
                      {event.status !== "Success" ? (
                        <div className="pxs_listView_btns">
                          <button className="pxs_btn fs_14 fw_400">
                            {words["Publish Now"] || "Publish Now"}
                          </button>
                          <Link
                            className="fs_14 fw_400 pxs_btn btn_orange"
                            href={`/user/create-post?id=${event?._id}`}
                          >
                            {words["Edit Schedule"] || "Edit Schedule"}
                          </Link>
                          <Link
                            href={`/user/create-post?id=${event?._id}`}
                            className="fs_14 fw_400 pxs_btn btn_purple"
                          >
                            {words["Edit Post"] || "Edit Post"}
                          </Link>
                        </div>
                      ) : (
                        <span className="fs_12 fw_500 success">
                          {words["Published"] || "Published"} {svg.app.check}
                        </span>
                      )}
                    </div>

                    <div key={index} className="pxs_listView_post_box">
                      <div className="pxs_listView_info">
                        {event.thumb && (
                          <img
                            src={S3_ENDPOINT + event.thumb}
                            alt="User"
                            className="profile-pic"
                          />
                        )}
                        <p className="fs_14 fw_400">{event.text}</p>
                      </div>
                      <ul className="pxs_listView_platforms">
                        {event.socialMediaAccounts
                          .slice(0, 3)
                          .map((account, index) => (
                            <li key={index} className={`${account.type}Bg`}>
                              {svg.app[account.type]}
                            </li>
                          ))}

                        {event.socialMediaAccounts?.length > 3 && (
                          <li className="moreptf">
                            +{event.socialMediaAccounts.length - 3}
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            ))}

          {/* Show if no posts exist for the selected date */}

          {!isLoading &&
            Array.isArray(filteredEvents) &&
            filteredEvents.length === 0 && (
              <div className="pxs_event_details_box noPost">
                <p className="fs_14 fw_400">No posts for this date.</p>

                {/* Show create button for today or future */}
                {(currentDate.isSame(dayjs(), "day") ||
                  currentDate.isAfter(dayjs())) && (
                  <a
                    onClick={handleCreatePost}
                    // href="/user/create-post"
                    className="pxs_btn fs_14 fw_400"
                  >
                    {svg.app.plus}
                    {words["Create Post"] || "Create Post"}
                  </a>
                )}
              </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default ListViewCalendar;
