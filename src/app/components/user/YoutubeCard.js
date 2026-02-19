import svg from "@/app/assets/icons/svg";
import React, { useRef, useState } from "react";

const YoutubeCard = ({ selectedCaption, selectedMedia, S3_ENDPOINT }) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(
      2,
      "0"
    )}`;
  };

  const handlePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.error("Playback error:", err));
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const handleLoadedMetadata = () => {
    setDuration(videoRef.current.duration);
  };

  const handleTimeUpdate = () => {
    setCurrentTime(videoRef.current.currentTime);
  };

  const handleVideoEnd = () => {
    setIsPlaying(false);
  };

  return (
    <>
      {(selectedCaption || selectedMedia) && (
        <div className="pxs_PostPreview_body">
          {selectedMedia?.mediaType && (
            <div className="pxs_PostPreview_media">
              <div className="pxs_PostPreview_img">
                {selectedMedia?.mediaType === "video" && (
                  <>
                    <video
                      ref={videoRef}
                      onLoadedMetadata={handleLoadedMetadata}
                      onTimeUpdate={handleTimeUpdate}
                      onEnded={handleVideoEnd}
                      onPlay={() => setIsPlaying(true)}
                      onPause={() => setIsPlaying(false)}
                    >
                      <source
                        src={S3_ENDPOINT + selectedMedia?.url}
                        type="video/mp4"
                      />
                    </video>
                    <div className="pxs_ytControls">
                      <div className="pxs_ytProgress">
                        <div
                          className="pxs_ytProgress_filled"
                          style={{
                            width: `${(currentTime / duration) * 100 || 0}%`,
                          }}
                        ></div>
                      </div>
                      <div className="pxs_ytControls_btn">
                        <div className="pxs_ytBtn_left">
                          <button onClick={handlePlayPause}>
                            {isPlaying ? (
                              <img src="/images/ico-pause.svg" alt="pause" />
                            ) : (
                              <img src="/images/ico-play.svg" alt="play" />
                            )}
                          </button>
                          <img src="/images/ico-next.svg" alt="next" />
                          <img src="/images/ico-sound.svg" alt="vol" />
                          <span className="fs_13 fw_400 ytFont">
                            {formatTime(currentTime)} / {formatTime(duration)}
                          </span>
                        </div>
                        <div className="pxs_ytBtn_right">
                          <img src="/images/ico-titles.svg" alt="ico-titles" />
                          <img src="/images/ico-hd.svg" alt="ico-hd" />
                          <img
                            src="/images/ico-theater.svg"
                            alt="ico-theater"
                          />
                          <img src="/images/ico-tv.svg" alt="ico-tv" />
                          <img
                            src="/images/ico-fullscreen.svg"
                            alt="ico-fullscreen"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      )}
      <div className="pxs_ytFooter">
        {selectedCaption && (
          <h6 className="fs_20 fw_700 ytFont">{selectedCaption}</h6>
        )}
        <div className="pxs_PostPreview_profile">
          <img alt="Profile Pic" src="/images/user.png" />
          <div className="pxs_preview_profile_info">
            <h5 className="fs_16 fw_500 ytFont">Kala K. Powell</h5>
            <p className="fs_12 fw_400 ytFont">1.57K subscribers</p>
          </div>
          <button className="fs_14 fw_500 ytFont fb_sub">Subscribe</button>
        </div>
        <div className="pxs_ytStatics">
          <div className="pxs_fbActions">
            <p className="fs_14 fw_500 ytFont">
              <img src="/images/ytLike.png" alt="like" />
              1.7 K
              <img src="/images/yt_disLike.png" alt="comment" />
            </p>

            <p className="fs_14 fw_500 ytFont">
              <img src="/images/yt_Share.png" alt="like" />
              share
            </p>
            <p className="fs_14 fw_500 ytFont">
              <img src="/images/yt_down.png" alt="like" />
              download
            </p>

            <p className="fs_14 fw_500 ytFont">{svg.app.actiondots}</p>
          </div>
          <div className="pxs_ytStatics_text">
            <p className="fs_14 fw_500 ytFont">10M views</p>

            <p className="fs_14 fw_500 ytFont">
              {new Date().toLocaleString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
        </div>
      </div>
    </>
  );
};

export default YoutubeCard;
