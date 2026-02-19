"use client";
import { SocialMedia } from "@/app/assets/data/constants";
import timeZone from "@/app/assets/data/timeZone";
import svg from "@/app/assets/icons/svg";
import CustomSelect from "@/app/components/common/CustomSelect";
import SelectAccounts from "@/app/components/user/SelectAccounts";
import Tabs from "@/app/components/common/Tabs";
import React, {
  useState,
  useMemo,
  useCallback,
  useRef,
  useEffect,
} from "react";
import useStore from "src/store/useStore";
import FacebookCard from "@/app/components/user/FacebookCard";
import InstagramCard from "@/app/components/user/InstagramCard";
import LinkedinCard from "@/app/components/user/LinkedinCard";
import YoutubeCard from "@/app/components/user/YoutubeCard";
import PinterestCard from "@/app/components/user/PinterestCard";
import dynamic from "next/dynamic";
import { checkSocialValidation } from "@/utils/helpers";
import RedditCard from "./RedditCard";
const platformIcons = {
  facebook: svg.app.facebook,
  instagram: svg.app.instagram,
  linkedin: svg.app.linkedin,
  youtube: svg.app.youtube,
  pinterest: svg.app.pinterest,
  reddit: svg.app.reddit,
};
const EmojiPicker = dynamic(() => import("emoji-picker-react"), { ssr: false });
const CreatePost = ({
  showSubmitBtn = true,
  socialAccounts = [],
  isbulkPost = false,
  showClose = false,
  index,
  predefinedContent,
  schOpen = false,
  setPData,
  pData = { data: {}, selectedAccounts: {} },
  addCallback = () => [],
  handlePostSubmit,
  loading,
  submitType = "",
  handleRemove = () => { },
  dataToggle = null,
  getSocialAccounts = async () => { },
}) => {
  const { selectedLang, userdata } = useStore();
  const words = selectedLang?.words || {};
  const platforms = SocialMedia.map((platform) => ({
    name: platform.label,
    key: platform.value,
  }));

  const [validPlatformForPost, setValidPlatformForPost] = useState([]);
  const [selectedUrlMetaData, setSelectedUrlMetaData] = useState({});

  const [postData, setPostData] = useState(pData);
  useEffect(() => {
    const h = setTimeout(async () => {
      setPData(postData);
      let valid = await checkSocialValidation(
        {
          text: postData.data.text,
          mediaType: postData.data.mediaType,
          url: postData.data.url,
        },
        selectedUrlMetaData,
        setSelectedUrlMetaData
      );
      setValidPlatformForPost(valid);
    }, 200);
    return () => clearTimeout(h);
  }, [postData]);
  useEffect(() => {
    const h = setTimeout(() => setPostData(pData), 100);
    return () => clearTimeout(h);
  }, [dataToggle]);
  const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_PATH;
  const captionRef = useRef(null);
  const emojiRef = useRef(null);
  const [scheduleOpen, setScheduleOpen] = useState(schOpen);
  const [selectedCaption, setSelectedCaption] = useState(null);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [emogiToggle, setEmogiToggle] = useState(false);

  const handleCaptionChange = (option) => {
    setSelectedCaption(option);
    const updatedText = option.value || "";
    const newPostData = {
      ...postData,
      data: {
        ...postData.data,
        text: updatedText,
        title: updatedText.substring(0, 100),
      },
    };
    setPostData({ ...newPostData });
  };

  const handleSelectItems = useCallback(
    (platform, selectedItems) => {
      if (!platform || typeof platform !== "string") {
        console.error("Invalid platform:", platform);
        return;
      }
      const items = Array.isArray(selectedItems)
        ? selectedItems.filter(Boolean)
        : [];
      let newPostData = { ...postData };
      let newState = { ...postData.selectedAccounts };
      if (items.length === 0) {
        delete newState[platform];
      } else {
        newState[platform] = items;
      }
      newPostData.selectedAccounts = newState;
      setTimeout(() => setPostData(newPostData), 0);
    },
    [postData.selectedAccounts, postData.data]
  );
  const tabs = useMemo(
    () =>
      (platforms || [])
        .filter(({ key }) => socialAccounts.some((acc) => acc.type === key))
        .map(({ name, key }) => ({
          title: (
            <span className={key}>
              {svg.app[key]}
              {!validPlatformForPost.includes(key) && (
                <span className="psx_acc_error">!</span>
              )}
            </span>
          ),
          content: (
            <div className={`pxs_createPost_acc ${key}`}>
              <SelectAccounts
                platform={key}
                postIndex={index}
                socialAccounts={socialAccounts}
                onSelect={handleSelectItems}
                selectedAccounts={postData.selectedAccounts}
                loading={loading}
              />
            </div>
          ),
        })),
    [
      socialAccounts,
      handleSelectItems,
      postData.selectedAccounts,
      postData.data,
      loading,
      index,
      validPlatformForPost,
    ]
  );

  const handleDateChange = (e) => {
    let newPostData = { ...postData };
    newPostData.data.selectedDate = e.target.value;
    setPostData(newPostData);
  };
  const handleTimeChange = (e) => {
    let newPostData = { ...postData };
    newPostData.data.selectedTime = e.target.value;
    setPostData(newPostData);
  };
  const handleMediaRemove = () => {
    setSelectedMedia(null);
    let newPostData = {
      ...postData,
      data: {
        ...postData.data,
        url: "",
        thumb: "",
        mediaType: "",
      },
    };
    setPostData(newPostData);
  };

  const handleDeselect = (platform, parentId, childId = null) => {
    setPostData((prev) => {
      const updated = { ...prev.selectedAccounts };

      if (["linkedin", "reddit", "facebook", "pinterest"].includes(platform)) {
        updated[platform] = (updated[platform] || [])
          .map((item) =>
            item.parentId === parentId
              ? { ...item, ids: item.ids.filter((id) => id !== childId) }
              : item
          )
          .filter((item) => item.ids.length > 0); // remove empty parents
      } else if (["instagram", "youtube"].includes(platform)) {
        updated[platform] = (updated[platform] || []).filter(
          (id) => id !== parentId
        );
      }
      return { ...prev, selectedAccounts: updated };
    });
  };

  const selectedPlatforms = useMemo(
    () =>
      (platforms || []).filter(
        ({ key }) =>
          postData.selectedAccounts[key] &&
          postData.selectedAccounts[key].length > 0
      ),
    [postData.selectedAccounts]
  );
  // ...existing code...
  const previewtabs = useMemo(() => {
    const selectedPlatformsList = (platforms || []).filter(
      ({ key }) =>
        postData.selectedAccounts[key] &&
        postData.selectedAccounts[key].length > 0
    );
    const finalPlatforms =
      selectedPlatformsList.length > 0
        ? selectedPlatformsList
        : (platforms || []).filter(({ key }) => key === "facebook");
    return finalPlatforms.map(({ name, key }) => ({
      title: <span className={key}>{svg.app[key]}</span>,
      content: (
        <div className={`pxs_PostPreview_box ${key}`}>
          {key === "facebook" ? (
            <FacebookCard
              selectedCaption={postData.data?.text || ""}
              selectedMedia={postData.data}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : key === "instagram" ? (
            <InstagramCard
              selectedCaption={postData.data?.text || ""}
              selectedMedia={postData.data}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : key === "linkedin" ? (
            <LinkedinCard
              selectedCaption={postData.data?.text || ""}
              selectedMedia={postData.data}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : key === "youtube" ? (
            <YoutubeCard
              selectedCaption={postData.data?.text || ""}
              selectedMedia={postData.data}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : key === "pinterest" ? (
            <PinterestCard
              selectedCaption={postData.data?.text || ""}
              selectedMedia={postData.data}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : key === "reddit" ? (
            <RedditCard
              selectedCaption={postData.data?.text || ""}
              selectedMedia={postData.data}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : null}
        </div>
      ),
    }));
    // Add postData.data as a dependency:
  }, [postData.selectedAccounts, postData.data]);

  const postDataRef = useRef(postData);

  useEffect(() => {
    postDataRef.current = postData;
  }, [postData]);

  const onEmojiClick = (emojiData) => {
    const emoji = emojiData?.emoji;
    const textarea = captionRef.current;
    if (!emoji || !textarea) return;
    const { selectionStart, selectionEnd } = textarea;
    const currentText = postDataRef.current?.data?.text || "";
    const newText =
      currentText.slice(0, selectionStart) +
      emoji +
      currentText.slice(selectionEnd);
    setPostData((prev) => ({
      ...prev,
      data: {
        ...prev.data,
        text: newText,
      },
    }));
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd =
        selectionStart + emoji.length;
    }, 0);
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        emojiRef.current &&
        !emojiRef.current.contains(event.target) &&
        emogiToggle
      ) {
        setEmogiToggle(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [emogiToggle]);
  const [rotate, setRotate] = useState(false);
  const refreshSocialMediaAccount = async () => {
    setRotate(true);
    await getSocialAccounts()
    setRotate(false);
  };

  return (
    <>
      <div className="row">
        <div className="col-xxl-6 col-lg-6">
          <div className="pxs_section_box pxs_create_post_box">
            {showClose ? (
              <button className="pxs_remove_media_btn" onClick={handleRemove}>
                {svg.app.closeIcon}{" "}
              </button>
            ) : null}
            <div className="row">
              {isbulkPost && showClose ? (
                <div className="col-12">
                  <div className="pxs_draft_selectAll">
                    <input
                      type="checkbox"
                      checked={postData.isSelected ? true : false}
                      id={"post1" + index}
                      onChange={() => {
                        let newPostData = { ...postData };
                        newPostData.isSelected = newPostData.isSelected
                          ? false
                          : true;
                        setPostData(newPostData);
                      }}
                    />
                    <label
                      htmlFor={"post1" + index}
                      className="fs_14 fw_500"
                    ></label>
                  </div>
                </div>
              ) : null}
              <div className="col-12">
                <div className="pxs_cation_area">
                  <div className="pxs_cation_head">
                    <h6 className="fs_14 fw_600">
                      {words["Caption For Your Post"] ||
                        "Caption For Your Post"}
                    </h6>
                    <div className="pxs_cation_head_content">
                      <CustomSelect
                        options={predefinedContent}
                        value={selectedCaption}
                        onChange={handleCaptionChange}
                        placeholder={
                          words["Predefined Content"] || "Predefined Content"
                        }
                        Addclass="pxs_caption_select"
                      />
                    </div>
                  </div>
                  <div className="pxs_main_input">
                    <textarea
                      ref={captionRef}
                      className="fs_14 fw_400"
                      value={postData.data?.text || ""}
                      onChange={(e) => {
                        let newPostData = {
                          ...postData,
                          data: {
                            ...postData.data,
                            text: e.target.value,
                            title: e.target.value.trim(100),
                          },
                        };
                        setPostData(newPostData);
                      }}
                      placeholder={
                        words["Write Your Caption Here..."] ||
                        "Write Your Caption Here..."
                      }
                    />
                    <div className="pxs_cation_btns">
                      <button
                        className="fs_12 fw_500 pxs_ai_gen"
                        onClick={() => { addCallback("generateCaption"); }}
                      >
                        {svg.app.Ai_Icon}
                        {words["AI Generated"] || "AI Generated"}
                      </button>
                      <button
                        className="fs_12 fw_500"
                        onClick={() => addCallback("uploadMedia")}
                      >
                        {svg.app.ChooseMedia}
                        <span className="pxs_tt">
                          {words["Choose Media"] || "Choose Media"}
                        </span>
                      </button>
                      <button
                        className="fs_12 fw_500"
                        onClick={() => setEmogiToggle(!emogiToggle)}
                      >
                        <span>{svg.app.Emoji}</span>
                      </button>
                      <div
                        className="pxs_emoji_list"
                        ref={emojiRef}
                        style={{ display: emogiToggle ? "block" : "none" }}
                      >
                        <EmojiPicker
                          onEmojiClick={onEmojiClick}
                          height={350}
                          width="100%"
                          searchDisabled={true}
                          skinTonesDisabled={true}
                          allowExpandReactions={false}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              {(postData.data?.thumb || selectedMedia) && (
                <div className="col-12">
                  <div className="pxs_upload_thumb pxs_selected">
                    <button
                      className="pxs_remove_media_btn"
                      onClick={handleMediaRemove}
                    >
                      {svg.app.closeIcon}
                    </button>
                    <img
                      src={
                        S3_ENDPOINT + postData.data?.thumb ||
                        S3_ENDPOINT + postData.data?.thumb
                      }
                      alt="Preview"
                    />
                  </div>
                </div>
              )}
              {validPlatformForPost.length > 0 ? (
                <div className="col-12">
                  <div className="pxs_valid_platforms pxs_note">
                    <p className="fs_12 fw_400">
                      <b>Note:</b> Your current posts is valid for:
                    </p>
                    <ul className="pxs_listView_platforms">
                      {validPlatformForPost.map((key) => (
                        <li key={key} className={`${key}Bg`}>
                          {svg.app[key]}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}

              <div className="col-12">
                <div className={`pxs_sec_title ${rotate ? "rotate" : ""} `}>
                  <h6 className="fs_14 fw_600">
                    {words["Select social accounts"] ||
                      "Select social accounts"}
                  </h6>
                  <button
                    className="fs_12 fw_500 pxs_refresh_btn"
                    onClick={() => refreshSocialMediaAccount()}
                  >
                    {svg.app.refresh}
                    <span className="pxs_tt">
                      {words["Refresh"] || "Refresh"}
                    </span>
                  </button>
                </div>
                {selectedPlatforms.length > 0 && (
                  <ul className="pxs_selected_users">
                    {Object.entries(postData.selectedAccounts).flatMap(
                      ([platform, items]) => {
                        if (
                          platform === "facebook" ||
                          platform === "pinterest" ||
                          platform === "reddit" ||
                          platform === "linkedin"
                        ) {
                          return items.flatMap((item) => {
                            const parentAccount = socialAccounts.find(
                              (account) => account._id === item.parentId
                            );
                            if (!parentAccount) return [];
                            const childItems =
                              platform === "facebook"
                                ? parentAccount.data.facebookPages
                                : platform === "pinterest"
                                  ? parentAccount.data.boards
                                  : platform === "reddit"
                                    ? parentAccount.data.subreddits
                                    : parentAccount.data.pages;
                            return childItems
                              .filter((child) => item.ids.includes(child.id))
                              .map((child) => (
                                <li
                                  key={child.id}
                                  className="pxs_selectPage_item"
                                >
                                  <div className="pxs_selectPage_name">
                                    <span
                                      className={`fs_14 fw_500 ${platform}`}
                                    >
                                      {platformIcons[platform]}{" "}
                                    </span>
                                    <p className="fs_14 fw_500">{child.name}</p>
                                  </div>
                                  <button
                                    onClick={() => {
                                      handleDeselect(
                                        platform,
                                        item.parentId,
                                        child.id
                                      );
                                    }}
                                    className="pxs_remove_media_btn"
                                  >
                                    {svg.app.closeIcon}
                                  </button>
                                </li>
                              ));
                          });
                        } else if (
                          platform === "instagram" ||
                          platform === "linkedin" ||
                          platform === "youtube" 
                        ) {
                          return items.map((key) => {
                            const account = socialAccounts.find(
                              ({ _id }) => key === _id
                            );
                            if (!account) return null;
                            return (
                              <li
                                key={account._id}
                                className="pxs_selectPage_item"
                              >
                                <div className="pxs_selectPage_name">
                                  <span className={`fs_14 fw_500 ${platform}`}>
                                    {platformIcons[platform]}{" "}
                                  </span>
                                  <p className="fs_14 fw_500">
                                    {account?.data?.name || "User"}
                                  </p>
                                </div>
                                <button
                                  onClick={() => {
                                    handleDeselect(platform, account._id);
                                  }}
                                  className="pxs_remove_media_btn"
                                >
                                  {svg.app.closeIcon}
                                </button>
                              </li>
                            );
                          });
                        } else {
                          return [];
                        }
                      }
                    )}
                  </ul>
                )}
                <Tabs tabs={tabs} tabClass="pxs_create_post_tab" />
                {socialAccounts.length === 0 && (
                  <div>
                    No social account is connected.
                    <br />
                    You can connect one from the left sidebar.
                  </div>
                )}
              </div>
              {showSubmitBtn ? (
                <>
                  <div className="col-12">
                    <div className="pxs_create_btns">
                      <button
                        className="pxs_btn"
                        onClick={() => setScheduleOpen(!scheduleOpen)}
                      >
                        {svg.app.schedule}
                      </button>
                      <button
                        disabled={scheduleOpen || submitType === "post"}
                        className="pxs_btn fs_14 fw_600"
                        onClick={() => {
                          handlePostSubmit("post");
                        }}
                      >
                        {submitType === "post"
                          ? "Publishing..."
                          : "Publish Now"}
                      </button>

                      <button
                        disabled={scheduleOpen || submitType === "draft"}
                        className="pxs_btn fs_14 fw_600"
                        onClick={() => {
                          handlePostSubmit("draft");
                        }}
                      >
                        {submitType === "draft" ? "Saving..." : "Save As Draft"}
                      </button>
                    </div>
                  </div>
                  {scheduleOpen && (
                    <div className="col-12">
                      <div className="pxs_schedule_wrapper">
                        <div className="pxs_sec_title">
                          <h6 className="fs_14 fw_600">
                            {words["Schedule Post"] || "Schedule Post"}
                          </h6>
                        </div>
                        <div className="pxs_schedule_content">
                          <div className="pxs_schedule_inputs">
                            <div className="pxs_main_input pxs_date">
                              <input
                                className="fs_14 fw_400"
                                type="date"
                                value={postData.data?.selectedDate}
                                onChange={handleDateChange}
                                min={new Date().toISOString().split("T")[0]}
                              />
                            </div>
                            <div className="pxs_main_input pxs_time">
                              <input
                                className="fs_14 fw_400"
                                type="time"
                                value={postData.data?.selectedTime}
                                onChange={handleTimeChange}
                              />
                            </div>
                            <CustomSelect
                              options={timeZone.map((tz, index) => ({
                                ...tz,
                                key: `${tz.value} -${index} `,
                              }))}
                              value={postData.data?.timeZone || ""}
                              onChange={(value) => {
                                let newPostData = { ...postData };
                                newPostData.data.timeZone = value;
                                setPostData(newPostData);
                              }}
                              placeholder={
                                words["Select Time Zone"] || "Select Time Zone"
                              }
                              Addclass="pxs_timezone_select"
                            />
                          </div>
                          <div className="pxs_schedule_btn">
                            <button
                              disabled={submitType === "schedule"}
                              className="pxs_btn fs_14 fw_600"
                              onClick={() => {
                                handlePostSubmit("schedule");
                              }}
                            >
                              {submitType === "schedule"
                                ? "Scheduling..."
                                : "Schedule Now"}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              ) : null}
            </div>
          </div>
        </div>
        <div className="col-xxl-5 col-lg-6">
          <div className="pxs_section_box pxs_postPreview_box">
            <div className="row">
              <div className="col-12">
                <div className="pxs_sec_title">
                  <h6 className="fs_16 fw_600">
                    {words["Post Preview"] || "Post Preview"}
                  </h6>
                </div>
              </div>
              <div className="col-12">
                <Tabs tabs={previewtabs} tabClass="pxs_postPreview_tab" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreatePost;
