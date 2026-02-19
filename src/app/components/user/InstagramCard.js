import React, { useState } from "react";
import svg from "@/app/assets/icons/svg";

const InstagramCard = ({ selectedCaption, selectedMedia, S3_ENDPOINT }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <>
      <div className="pxs_PostPreview_header">
        <div className="pxs_PostPreview_profile">
          <img src="/images/user.png" alt="Profile Pic" />
          <div className="pxs_preview_profile_info">
            <h5 className="fs_14 fw_600 fbFont">Kala K. Powell</h5>
          </div>
        </div>
        <div className="pxs_igHead_icon">{svg.app.actiondots}</div>
      </div>
      {(selectedCaption || selectedMedia) && (
        <div className="pxs_PostPreview_body">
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
          <div className="pxs_iaFooter">
            <div className="pxs_iaStatics_icon">
              <span className="icons_left">
                <img src="/images/like.svg" alt="icon" />
                <img src="/images/comment.svg" alt="icon" />
                <img src="/images/share.svg" alt="icon" />
              </span>
              <span className="icons_right">
                <img src="/images/bookmark.svg" alt="icon" />
              </span>
            </div>
            <div className="pxs_fbStatics_text">
              <h6 className="fs_14 fw_600 fbFont">1.2K Likes</h6>
              {selectedCaption && (
                <>
                  <p
                    className={`fs_15 fw_400 fbFont ${isExpanded ? "" : "clamp"
                      }`}
                  >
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
              <p className="fs_14 fw_400 fbFont">View all 20,663 comments</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default InstagramCard;
