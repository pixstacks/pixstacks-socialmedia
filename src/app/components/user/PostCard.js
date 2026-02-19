import React, { useRef, useState, useEffect } from "react";
import svg from "@/app/assets/icons/svg";
import { DateFormatter } from "@/utils/commanService";
import Link from "next/link";
import { usePathname } from "next/navigation";

const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_PATH;

const PostCard = ({
  post,
  handlePostAction,
  platforms,
  deletePost,
  openDeleteModal,
  openPreviewModal,
  handlePostSelection,
  isSelected,
  words,
}) => {
  const actionRef = useRef(null);
  const currentUrl = usePathname();
  const [imageError, setImageError] = useState(false);
  const [actionOpen, setActionOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (actionRef.current && !actionRef.current.contains(event.target)) {
        if (typeof setActionOpen === "function") {
          setActionOpen(false);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [actionOpen]);

  const platformTypes = platforms
    ?.filter((platform) => platform?.type)
    ?.map((platform) => platform.type);

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="pxs_post_item">
      {post?.type === "draft" && currentUrl == "/user/draft" && (
        <>
          <input
            type="checkbox"
            checked={isSelected}
            id={post._id}
            onChange={() => handlePostSelection(post._id)}
          />
          <label htmlFor={post._id}>{svg.app.check}</label>
        </>
      )}
      <div className="pxs_post_box">
        {post?.mediaType && (
          <div className="pxs_post_img">
            <img
              src={
                imageError
                  ? "/images/placeholder_img.svg"
                  : post?.mediaType === "video"
                  ? `${S3_ENDPOINT}${post?.thumb}`
                  : `${S3_ENDPOINT}${post?.url}`
              }
              onError={() => setImageError(true)}
              alt="Post Image"
            />
          </div>
        )}
        <div className="pxs_post_body">
          {post?.text && (
            <div className="pxs_post_text">
              <p className={`fs_12 fw_400 ${isExpanded ? "" : "clamp"}`}>
                {post.text}
              </p>
              {currentUrl !== "/user/dashboard" &&
                currentUrl !== "/user/calendar" &&
                post.text.length > 100 && (
                  <button className="fs_12 fw_500" onClick={handleToggleExpand}>
                    {isExpanded ? "See Less.." : "See More.."}
                  </button>
                )}
            </div>
          )}

          {currentUrl !== "/user/dashboard" &&
            currentUrl !== "/user/calendar" && (
              <div
                className={`pxs_post_action ${
                  post?.type === "draft" ? "draft" : ""
                }`}
              >
                <button onClick={() => setActionOpen((prev) => !prev)}>
                  {svg.app.actiondots}
                </button>
                <ul
                  ref={actionRef}
                  className={`pxs_post_action_list ${
                    post?.type === "draft" ? "draft" : ""
                  } ${actionOpen ? "open" : ""}`}
                >
                  {post.status !== "Success" && (
                    <li key="edit">
                      <Link href={`/user/create-post?id=${post?._id}`}>
                        <h6 className="fs_13 fw_600">
                          {words?.["Edit"] || "Edit"}
                        </h6>
                      </Link>
                    </li>
                  )}
                  <li key="preview">
                    {post?.type === "draft" ? (
                      <button
                        onClick={() => {
                          setActionOpen(post?._id);
                          openPreviewModal(post?._id);
                        }}
                      >
                        <h6 className="fs_13 fw_600">
                          {words?.["Preview"] || "Preview"}
                        </h6>
                      </button>
                    ) : (
                      <Link href={`/user/post/post-detail?id=${post?._id}`}>
                        <h6 className="fs_13 fw_600">
                          {words?.["Info"] || "Info"}
                        </h6>
                      </Link>
                    )}
                  </li>

                  {post?.status !== "Success" && post?.type !== "draft" && (
                    <li key="delete">
                      <button
                        onClick={() => {
                          openDeleteModal(post?._id);
                          handlePostAction(null);
                        }}
                      >
                        <h6 className="fs_13 fw_600">
                          {words?.["Delete"] || "Delete"}
                        </h6>
                      </button>
                    </li>
                  )}
                </ul>
              </div>
            )}
        </div>

        {post?.type !== "draft" && (
          <div className="pxs_post_footer">
            <div className="pxs_post_time">
              <h6 className="fs_12 fw_600">
                {words?.["Schedule Time"] || "Schedule Time"}
              </h6>
              <p className="fs_12 fw_500">
                {DateFormatter(post?.scheduleDate)}
              </p>
            </div>
            <div className="pxs_post_status">
              <div className="pxs_post_platform">
                <h6 className="fs_12 fw_600">
                  {words?.["Platform"] || "Platform"}
                </h6>
                <ul>
                  {platformTypes
                    ?.slice(0, currentUrl === "/user/dashboard" ? 2 : 3)
                    .map((platform, index) => (
                      <li key={index} className={`${platform}Bg`}>
                        {svg.app[platform]}
                      </li>
                    ))}
                  {platformTypes?.length >
                    (currentUrl === "/user/dashboard" ? 2 : 3) && (
                    <li className="moreptf">
                      +
                      {platformTypes.length -
                        (currentUrl === "/user/dashboard" ? 2 : 3)}
                    </li>
                  )}
                </ul>
              </div>
              <p className={`fs_12 fw_500 ${post?.status?.toLowerCase()}`}>
                {post?.status}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PostCard;
