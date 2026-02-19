import svg from "@/app/assets/icons/svg";
import React, { useState } from "react";

const PinterestCard = ({ selectedCaption, selectedMedia, S3_ENDPOINT }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggleExpand = () => {
    setIsExpanded((prev) => !prev);
  };

  return (
    <>
      <div className="pxs_ytStatics">
        <div className="pxs_fbActions">
          <p className="fs_16 fw_700 linkedinFont">
            <img src="/images/pintLike.svg" alt="like" />
            8.7k
          </p>
          <p className="fs_16 fw_700 linkedinFont">
            <img src="/images/pintComm.svg" alt="comment" />
            12
          </p>
          <p className="fs_8 fw_600 linkedinFont">
            <img src="/images/pintShare.svg" alt="share" />
          </p>
          <p className="fs_8 fw_600 linkedinFont">{svg.app.actiondots}</p>
        </div>
        <button className="pxs_PintBtn fs_16 fw_500">Save</button>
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
        </div>
      )}

      <div className="pxs_pintFooter">
        {selectedCaption && (
          <div className="pxs_caption_wrapper">
            <h4 className="fs_20 fw_500 linkedinFont">{selectedCaption}</h4>
            <h6
              className={`fs_16 fw_400 linkedinFont ${isExpanded ? "" : "clamp"
                }`}
            >
              {selectedCaption}
            </h6>
            {selectedCaption?.length > 55 && (
              <button
                className="pxs_see_more fs_16 fw_700 linkedinFont"
                onClick={handleToggleExpand}
              >
                {isExpanded ? "...less" : "...more"}
              </button>
            )}
          </div>
        )}
        <div className="pxs_PostPreview_profile">
          <img alt="Profile Pic" src="/images/user.png" />
          <div className="pxs_preview_profile_info">
            <h5 className="fs_14 fw_400 linkedinFont">Kala K. Powell</h5>
          </div>
        </div>
      </div>
    </>
  );
};

export default PinterestCard;
