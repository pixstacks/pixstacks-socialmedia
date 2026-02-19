import svg from "@/app/assets/icons/svg";
import React from "react";

const RedditCard = ({ selectedCaption, selectedMedia, S3_ENDPOINT }) => {
  return (
    <>
      <div className="pxs_PostPreview_header">
        <div className="pxs_PostPreview_profile">
          <img src="/images/user.png" alt="Profile Pic" />
          <div className="pxs_preview_profile_info">
            <h5 className="fs_12 fw_600 fbFont">
              Kala K. Powell · <span className="fw_400">3 days ago</span>
            </h5>
          </div>
        </div>
        <div className="pxs_fbHead_icon">
          <button className="fs_12 fw_400">Join</button>
          {svg.app.actiondots}
        </div>
      </div>
      {(selectedCaption || selectedMedia) && (
        <div className="pxs_PostPreview_body">
          <h5 className="fs_16 fw_600">{selectedCaption}</h5>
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
      <div className="pxs_redditStatics">
        <p className="fs_12 fw_600 fbFont">
          <img src="/images/rdLike.png" alt="like" />
          198
          <img src="/images/rd_disLike.png" alt="comment" />
        </p>
        <p className="fs_12 fw_600 fbFont">
          <img src="/images/rd_comm.png" alt="like" />5
        </p>
        <p className="fs_12 fw_600 fbFont">
          <img src="/images/rd_awd.png" alt="like" />
        </p>
        <p className="fs_12 fw_600 fbFont">
          <img src="/images/rd_Share.png" alt="like" />
          Share
        </p>
      </div>
    </>
  );
};

export default RedditCard;
