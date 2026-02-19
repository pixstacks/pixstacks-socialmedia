import React, { useState } from "react";
import svg from "@/app/assets/icons/svg";

const LinkedinCard = ({ selectedCaption, selectedMedia, S3_ENDPOINT }) => {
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
            <h5 className="fs_16 fw_400 linkedinFont">Kala K. Powell ·</h5>
            <p className="fs_12 fw_400 linkedinFont">Senior Product Designer</p>
            <p className="fs_12 fw_400 linkedinFont">6d ·</p>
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
              <p
                className={`fs_14 fw_400 linkedinFont ${isExpanded ? "" : "clamp"
                  }`}
              >
                {selectedCaption}
              </p>
              {selectedCaption.length > 100 && (
                <button
                  className="pxs_see_more fs_14 fw_400 linkedinFont"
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
          <div className="pxs_linkedinFooter">
            <div className="pxs_linkedinStatics">
              <div className="pxs_linkedinStatics_icon">
                <img src="/images/linkdin.png" alt="icon" />
                <p className="fs_14 fw_400 linkedinFont">243</p>
              </div>
              <div className="pxs_linkedinStatics_text">
                <p className="fs_14 fw_400 linkedinFont">16 comments</p>
                <p className="fs_14 fw_400 linkedinFont">·</p>
                <p className="fs_14 fw_400 linkedinFont">19 reposts</p>
              </div>
            </div>
            <div className="pxs_fbActions">
              <p className="fs_14 fw_500 linkedinFont">
                <img src="/images/lilike.png" alt="like" />
                Like
              </p>
              <p className="fs_14 fw_500 linkedinFont">
                <img src="/images/licomm.png" alt="comment" />
                Comment
              </p>
              <p className="fs_14 fw_500 linkedinFont">
                <img src="/images/lirepost.png" alt="like" />
                Send
              </p>
              <p className="fs_14 fw_500 linkedinFont">
                <img src="/images/lishare.png" alt="like" />
                Share
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default LinkedinCard;
