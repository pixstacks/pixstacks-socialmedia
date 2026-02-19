"use client";
import { SocialMedia } from "@/app/assets/data/constants";
import timeZone from "@/app/assets/data/timeZone";
import svg from "@/app/assets/icons/svg";
import CustomSelect from "@/app/components/common/CustomSelect";
import Modal from "@/app/components/common/Modal";
import SelectAccounts from "@/app/components/user/SelectAccounts";
import Tabs from "@/app/components/common/Tabs";
import useStore from "@/store/useStore";
import { callApi, toast } from "@/utils/commanService";
import React, { useEffect, useMemo, useState } from "react";
import moment from "moment";
import { useRouter } from "next/navigation";
import FacebookCard from "@/app/components/user/FacebookCard";
import InstagramCard from "@/app/components/user/InstagramCard";
import LinkedinCard from "@/app/components/user/LinkedinCard";
import YoutubeCard from "@/app/components/user/YoutubeCard";
import PinterestCard from "@/app/components/user/PinterestCard";
import Link from "next/link";
import { checkSocialValidation } from "@/utils/helpers";
import RedditCard from "@/app/components/user/RedditCard";
const platformIcons = {
  facebook: svg.app.facebook,
  instagram: svg.app.instagram,
  linkedin: svg.app.linkedin,
  youtube: svg.app.youtube,
  pinterest: svg.app.pinterest,
  reddit: svg.app.reddit,
};
const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_PATH;
const BulkPost = () => {
  const router = useRouter();
  const { userdata, selectedLang, selectedPostsType, selectedPosts } = useStore();
  const platforms = SocialMedia
    .filter((platform) => { if (userdata?.email !== "aditya.vishwakarma@pixelnx.com" && platform.value === "pinterest") { return false; } return true; })
    .map((platform) => ({
      name: platform.label,
      key: platform.value,
    }));
  const [socialAccounts, setSocialAccounts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAccounts, setSelectedAccounts] = useState({});
  const [postsData, setPostsData] = useState([]);
  const [isPreviewModal, setIsPreviewModal] = useState(false);
  const [postPreview, setPostPreview] = useState({});
  const selectedPlatforms = (platforms || []).filter(
    ({ key }) => selectedAccounts[key] && selectedAccounts[key].length > 0
  );

  const words = selectedLang?.words || {};

  useEffect(() => {
    const getSocialAccounts = async () => {
      setIsLoading(true);
      try {
        const response = await callApi({
          method: "GET",
          url: "users/getSocialAccount",
          data: { action: "getSocial" },
        });

        setSocialAccounts(response.data);
      } catch (error) {
        console.error("Failed to fetch social accounts:", error);
      } finally {
        setIsLoading(false);
      }
    };

    getSocialAccounts();
  }, []);

  useEffect(() => {
    if (selectedPosts && selectedPosts.length > 0) {
      getPostsData(selectedPosts);
    }
  }, [selectedPosts]);
  const checkForValidAccount = async (posts) => {
    let validations = await Promise.all(
      posts.map((post) =>
        checkSocialValidation(
          {
            text: post.text,
            mediaType: post.mediaType,
            url: post.url,
          },
          null,
          null
        )
      )
    );
    let commonPlatforms = validations.reduce((acc, curr) =>
      acc.filter((platform) => curr.includes(platform))
    );
    return commonPlatforms;
  };
  const [valideAcc, setValidAcc] = useState([]);
  const getPostsData = async (selectedPosts) => {
    setIsLoading(true);
    try {
      const response = await callApi({
        method: "POST",
        url: "users/getPostData",
        data: { posts: selectedPosts },
      });
      // console.log("response", response.data);
      const today = new Date();
      const offsetMinutes = new Date().getTimezoneOffset();
      const offsetHours = -offsetMinutes / 60;
      const selectedTimeZone =
        timeZone.find((tz) => tz.offset === offsetHours) || null;
      let validAcc = await checkForValidAccount(response.data || {});
      let updatedData = response.data.map((d, i) => ({
        staticDate: today.toISOString().split("T")[0],
        staticTime: today.toTimeString().slice(0, 5),
        staticTimeZone: selectedTimeZone,
        selToPost: true,
        ...d,
      }));
      setValidAcc(validAcc);
      setPostsData(updatedData);
    } catch (error) {
      console.error("Failed to fetch post data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectItems = (platform, selectedItems) => {
    if (!platform || typeof platform !== "string") {
      console.error("Invalid platform:", platform);
      return;
    }

    const items = Array.isArray(selectedItems)
      ? selectedItems.filter(Boolean)
      : [];
    setTimeout(() => {
      setSelectedAccounts((prevState) => {
        const newState = { ...prevState };
        if (items.length === 0) {
          delete newState[platform];
        } else {
          newState[platform] = items;
        }
        return newState;
      });
    }, 0);
  };
  const [editSocialAccounts, setEditSocialAccounts] = useState([]);

  // console.log("platforms", socialAccounts);

  const tabs = (platforms || [])
    .filter(({ key }) => socialAccounts.some((acc) => acc.type === key))
    .map(({ name, key }) => ({
      title: (
        <span className={key}>
          {svg.app[key]}
          {!valideAcc.includes(key) && <span className="psx_acc_error">!</span>}
        </span>
      ),
      content: (
        <div className={`pxs_createPost_acc ${key}`}>
          <SelectAccounts
            platform={key}
            editSocialAccounts={editSocialAccounts}
            socialAccounts={socialAccounts}
            onSelect={handleSelectItems}
            selectedAccounts={selectedAccounts}
            isLoading={isLoading}
          />
        </div>
      ),
    }));

  const openPreviewModal = (post) => {
    setPostPreview(post);
    setIsPreviewModal(true);
  };

  const closePreviewModal = () => {
    setIsPreviewModal(false);
    setPostPreview(null);
  };

  const handleDeselect = (platform, parentId, boardId = null) => {
    setSelectedAccounts((prev) => {
      const updated = { ...prev };
      if (platform === "facebook" || platform === "pinterest") {
        updated[platform] = updated[platform]
          .map((item) => {
            if (item.parentId === parentId) {
              return {
                ...item,
                ids: item.ids.filter((id) => id !== boardId),
              };
            }
            return item;
          })
          .filter((item) => item.ids.length > 0);
      } else if (
        platform === "instagram" ||
        platform === "linkedin" ||
        platform === "youtube"
      ) {
        updated[platform] = updated[platform].filter((id) => id !== parentId);
      }
      return updated;
    });
  };
  // console.log("Selected Accounts:", selectedAccounts, selectedPlatforms);
  const previewtabs = useMemo(() => {
    const selectedPlatformsList = (platforms || []).filter(
      ({ key }) => selectedAccounts[key] && selectedAccounts[key].length > 0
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
              selectedCaption={postPreview?.text || ""}
              selectedMedia={postPreview}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : key === "instagram" ? (
            <InstagramCard
              selectedCaption={postPreview?.text || ""}
              selectedMedia={postPreview}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : key === "linkedin" ? (
            <LinkedinCard
              selectedCaption={postPreview?.text || ""}
              selectedMedia={postPreview}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : key === "youtube" ? (
            <YoutubeCard
              selectedCaption={postPreview?.text || ""}
              selectedMedia={postPreview}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : key === "pinterest" ? (
            <PinterestCard
              selectedCaption={postPreview?.text || ""}
              selectedMedia={postPreview}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : key === "reddit" ? (
            <RedditCard
              selectedCaption={postPreview?.text || ""}
              selectedMedia={postPreview}
              S3_ENDPOINT={S3_ENDPOINT}
            />
          ) : null}
        </div>
      ),
    }));
    // Add postPreview as a dependency:
  }, [selectedAccounts, postPreview]);

  const handleDateChange = (e, index) => {
    const dateValue = e.target.value;
    setPostsData((prevArray) => {
      const updatedArray = [...prevArray];
      updatedArray[index] = { ...updatedArray[index], staticDate: dateValue };
      return updatedArray;
    });
    // console.log("📅 Selected Date:", dateValue);
  };
  const handleTimeZoneChange = (value, index) => {
    setPostsData((prevArray) => {
      const updatedArray = [...prevArray];
      updatedArray[index] = { ...updatedArray[index], staticTimeZone: value };
      return updatedArray;
    });
    // console.log("📅 Selected Date:", value);
  };

  const handleTimeChange = (e, index) => {
    const timeValue = e.target.value;
    setPostsData((prevArray) => {
      const updatedArray = [...prevArray];
      updatedArray[index] = { ...updatedArray[index], staticTime: timeValue };
      return updatedArray;
    });
    // console.log("⏰ Selected Time:", timeValue);
  };

  const handlePostSubmit = async (type) => {
    if (
      !selectedAccounts ||
      Object.values(selectedAccounts).every((arr) => !arr || arr.length === 0)
    ) {
      toast("Please select a caption and at least one social account.", false);
      return;
    }
    const formatScheduleDate = (date, time, timeZoneOffset) => {
      return moment(`${date}T${time}:00`).utcOffset(timeZoneOffset).format();
    };
    const currentDate = new Date();
    const socialMediaAccounts = platforms
      .filter(
        ({ key }) =>
          Array.isArray(selectedAccounts[key]) &&
          selectedAccounts[key].length > 0
      )
      .flatMap(({ key }) => {
        return selectedAccounts[key].map((item) => {
          const account = {
            type: key,
            _id: ["pinterest", "facebook", "linkedin", "reddit"].includes(key)
              ? item.parentId || item.id
              : item || "",
          };
          if (["pinterest", "facebook", "linkedin", "reddit"].includes(key)) {
            const propMap = {
              pinterest: "boards",
              facebook: "facebookPages",
              linkedin: "pages",
              reddit: "subreddits",
            };
            const prop = propMap[key];
            const idsArray = Array.isArray(item.ids) ? item.ids : [item.ids];
            account.data = {
              [prop]: idsArray.map((id) => ({ id })),
            };
          }
          return account;
        });
      });
    const updatedPostsData = postsData
      .filter((post) => post.selToPost)
      .map((post) => {
        return {
          ...post,
          url: post.url,
          scheduleDate:
            selectedPostsType === "schedule"
              ? formatScheduleDate(
                post.staticDate,
                post.staticTime,
                post.staticTimeZone?.offset
              )
              : currentDate.toISOString(),
          timezone: post.staticTimeZone,
          platform: platforms
            .filter(
              ({ key }) =>
                Array.isArray(selectedAccounts[key]) &&
                selectedAccounts[key].length > 0
            )
            .map(({ key }) => key),
        };
      });
    const remainingPost = postsData.filter((post) => !post.selToPost);
    const postData = {
      posts: updatedPostsData,
      socialMediaAccounts,
      stype: selectedPostsType == "schedule" ? "schedule" : "post",
    };
    try {
      const response = await callApi({
        url: "users/addNewPost",
        method: "POST",
        data: postData,
      });
      if (response.status) {
        toast(resp.message, true);
        if (remainingPost.length > 0) {
          setPostsData(remainingPost);
        } else {
          router.push("/user/draft");
        }
      } else {
        toast(response.message || "Something went wrong.", false);
      }
    } catch (error) {
      console.error("Error creating post:", error);
      toast("Failed to create post. Please try again.", false);
    }
  };
  return (
    <>
      <div className="pxs_page_wrapper pxs_bulkPost_wrapper">
        <div className="container-fluid">
          <div className="row ">
            <div className="col-12">
              <div className="pxs_page_title">
                <h6 className="fs_18 fw_700">
                  <Link href="/user/draft" className="pxs_back_btn">
                    {svg.app.ddArrow}
                  </Link>
                  {words["Bulk Post"] || "Bulk Post"}
                </h6>
              </div>
            </div>
            <div
              className={
                selectedPostsType === "post"
                  ? "col-xxl-6 col-md-10"
                  : "col-xxl-10 col-md-12"
              }
            >
              <div className="pxs_section_box pxs_bulkPost_box">
                <div className="row">
                  <div className="col-12">
                    <div className="pxs_sec_title">
                      <h6 className="fs_16 fw_600">
                        {words["Post For Publish"] || "Post For Publish"} (
                        {postsData.length})
                      </h6>
                    </div>
                  </div>
                  <div className="col-12">
                    <ul className="pxs_bulkPost_list">
                      {postsData.map((post, postIndex) => (
                        <li key={post._id}>
                          <div className="pxs_bulkPost_info">
                            <input
                              key={post._id}
                              type="checkbox"
                              id={post._id + "ds"}
                              checked={post.selToPost}
                              onChange={() => {
                                setPostsData((prev) =>
                                  prev.map((item, i) =>
                                    i === postIndex
                                      ? { ...item, selToPost: !item.selToPost }
                                      : item
                                  )
                                );
                              }}
                            />
                            <label htmlFor={post._id + "ds"}>
                              {svg.app.check}
                            </label>
                            {post.thumb && (
                              <img src={S3_ENDPOINT + post.thumb} alt="img" />
                            )}
                            <p
                              className={`fs_14 fw_400 ${selectedPostsType === "post"
                                ? ""
                                : "pxs_text_full"
                                }`}
                            >
                              {post.text}
                            </p>
                          </div>
                          <div
                            className={`pxs_bulkPost_view ${selectedPostsType == "schedule"
                              ? "pxs_view_schedule"
                              : ""
                              }`}
                          >
                            {selectedPostsType == "schedule" && (
                              <div className="pxs_schedule_inputs">
                                <CustomSelect
                                  options={timeZone.map((tz, index) => ({
                                    ...tz,
                                    key: `${tz.value} -${index} `,
                                  }))}
                                  value={post.staticTimeZone}
                                  onChange={(value) =>
                                    handleTimeZoneChange(value, postIndex)
                                  }
                                  placeholder={
                                    words["Select Time Zone"] ||
                                    "Select Time Zone"
                                  }
                                  Addclass="pxs_timezone_select"
                                />
                                <div className="pxs_main_input pxs_date">
                                  <input
                                    className="fs_14 fw_400"
                                    type="date"
                                    value={post.staticDate}
                                    onChange={(e) =>
                                      handleDateChange(e, postIndex)
                                    }
                                  />
                                </div>
                                <div className="pxs_main_input pxs_time">
                                  <input
                                    className="fs_14 fw_400"
                                    type="time"
                                    value={post.staticTime}
                                    onChange={(e) =>
                                      handleTimeChange(e, postIndex)
                                    }
                                  />
                                </div>
                              </div>
                            )}
                            <button
                              className="pxs_bulkPost_btn fs_14 fw_400"
                              onClick={() => openPreviewModal(post)}
                            >
                              {words["Preview"] || "Preview"}
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            <div
              className={
                selectedPostsType === "post"
                  ? "col-xxl-6 col-md-10"
                  : "col-xxl-10 col-md-12"
              }
            >
              <div className="pxs_section_box pxs_bulkPost_accBox">
                <div className="row">
                  {valideAcc.length > 0 ? (
                    <div className="col-12">
                      <div className="pxs_valid_platforms pxs_note">
                        <p className="fs_12 fw_400">
                          {" "}
                          <b>Note:</b> Your current posts is valid for:{" "}
                        </p>
                        <ul className="pxs_listView_platforms">
                          {valideAcc.map((key) => (
                            <li key={key} className={`${key}Bg`}>
                              {svg.app[key]}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ) : null}
                  <div className="col-12">
                    <div className="pxs_sec_title">
                      <h6 className="fs_14 fw_600">
                        {words["Select social accounts"] ||
                          "Select social accounts"}
                      </h6>
                    </div>
                    {selectedPlatforms.length > 0 && (
                      <ul className="pxs_selected_users">
                        {Object.entries(selectedAccounts).flatMap(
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
                                  .filter((child) =>
                                    item.ids.includes(child.id)
                                  )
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
                                        <p className="fs_14 fw_500">
                                          {child.name}
                                        </p>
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
                                      <span
                                        className={`fs_14 fw_500 ${platform}`}
                                      >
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
                  </div>
                  <div className="col-12">
                    {selectedPostsType == "post" ? (
                      <div className="pxs_bulkPost_Publish">
                        <button
                          className="pxs_btn fs_14 fw_600"
                          onClick={() => {
                            handlePostSubmit("post");
                          }}
                        >
                          {words["Publish Now"] || "Publish Now"}
                        </button>
                      </div>
                    ) : (
                      <div className="pxs_schedule_btn">
                        <button
                          className="pxs_btn fs_14 fw_600"
                          onClick={() => {
                            handlePostSubmit("schedule");
                          }}
                        >
                          {words["Schedule Now"] || "Schedule Now"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Modal
        isOpen={isPreviewModal}
        onClose={closePreviewModal}
        title={words["Post Preview"] || "Post Preview"}
        newClass="pxs_postPreview_box"
      >
        <div className="row">
          <div className="col-12">
            <Tabs tabs={previewtabs} tabClass="pxs_postPreview_tab" />
          </div>
        </div>
      </Modal>
    </>
  );
};

export default BulkPost;
