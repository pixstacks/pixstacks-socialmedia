import React, { useState } from "react";
import svg from "@/app/assets/icons/svg";

const FacebookCard = ({ selectedCaption, selectedMedia, S3_ENDPOINT }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <>
      <div className="pxs_PostPreview_header">
        <div className="pxs_PostPreview_profile">
          <img src="/images/user_img.svg" alt="Profile Pic" />
          <div className="pxs_preview_profile_info">
            <h5 className="fs_15 fw_600 fbFont">
              Kala K. Powell · <span>Follow</span>
            </h5>
            <p className="fs_13 fw_500 fbFont">
              {new Date().toLocaleString("en-US", {
                month: "long",
                day: "numeric",
                hour: "numeric",
                minute: "numeric",
              })}{" "}
              · {svg.app.fbGlobe}
            </p>
          </div>
        </div>
        <div className="pxs_fbHead_icon">
          {svg.app.actiondots}
          {svg.app.closeIcon}
        </div>
      </div>

      {(selectedCaption || selectedMedia) && (
        <div className="pxs_PostPreview_body">
          {selectedCaption && (
            <>
              <p className={`fs_15 fw_400 fbFont ${isExpanded ? "" : "clamp"}`}>
                {selectedCaption}
              </p>
              {selectedCaption.length > 100 && (
                <button
                  className="pxs_see_more fs_15 fw_500 fbFont"
                  onClick={handleToggleExpand}
                >
                  {isExpanded ? "See Less.." : "See More.."}
                </button>
              )}
            </>
          )}

          {selectedMedia?.mediaType && (
            <div className="pxs_PostPreview_media">
              <div className="pxs_PostPreview_img">
                {selectedMedia?.mediaType == "image" ? (
                  <img src={S3_ENDPOINT + selectedMedia?.url} alt="Preview" />
                ) : (
                  <video controls>
                    <source
                      src={S3_ENDPOINT + selectedMedia?.url}
                      type="video/mp4"
                    />
                  </video>
                )}
              </div>
            </div>
          )}
          <div className="pxs_fbFooter">
            <div className="pxs_fbStatics">
              <div className="pxs_fbStatics_icon">
                <img src="/images/likes.png" alt="icon" />
                <p className="fs_14 fw_500 fbFont">20K</p>
              </div>
              <div className="pxs_fbStatics_text">
                <p className="fs_14 fw_500 fbFont">97 Comments</p>
                <p className="fs_14 fw_500 fbFont">39 Shares</p>
                <p className="fs_14 fw_500 fbFont">6.6M Views</p>
              </div>
            </div>
            <div className="pxs_fbActions">
              <p className="fs_14 fw_500 fbFont">
                <img src="/images/like.png" alt="like" />
                Like
              </p>
              <p className="fs_14 fw_500 fbFont">
                <img src="/images/comm.png" alt="comment" />
                Comment
              </p>
              <p className="fs_14 fw_500 fbFont">
                <img src="/images/send.png" alt="like" />
                Send
              </p>
              <p className="fs_14 fw_500 fbFont">
                <img src="/images/share.png" alt="like" />
                Share
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default FacebookCard;
