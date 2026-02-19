"use client";
import Loader from "@/app/components/common/Loader";
import CreatePost from "@/app/components/user/CreatePost";
import useStore from "@/store/useStore";
import { callApi, toast } from "@/utils/commanService";
import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import Medialibrary from "@/app/components/user/Medialibrary";
import Modal from "@/app/components/common/Modal";
import CustomSelect from "@/app/components/common/CustomSelect";
import { ContentTone, SocialMedia } from "@/app/assets/data/constants";
import svg from "@/app/assets/icons/svg";
import moment from "moment";
import timeZone from "@/app/assets/data/timeZone";
import { useRouter } from "next/navigation";


const Page = () => {
  const { selectedLang, userdata } = useStore();
  const words = selectedLang?.words || {};
  const platforms = SocialMedia
    .filter((platform) => { if (userdata?.email !== "aditya.vishwakarma@pixelnx.com" && platform.value === "pinterest") { return false; } return true; })
    .map((platform) => ({
      name: platform.label,
      key: platform.value,
    }));
  const [socialAccounts, setSocialAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectAll, setSelectAll] = useState(false);
  const [modalType, setModalType] = useState("");
  const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_PATH;
  const router = useRouter();
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const [wordLength, setWordLength] = useState("");
  const [selectedTone, setSelectedTone] = useState(null);
  const [generatedCaption, setgeneratedCaption] = useState("");

  const getSocialAccounts = async () => {
    try {
      const response = await callApi({
        method: "GET",
        url: "users/getSocialAccount",
        data: { action: "getSocial" },
      });
      if (response) {
        setSocialAccounts(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch social accounts:", error);
    } finally {
      setLoading(false);
    }
  };


  const handleAddMore = () => {
    setPostData([
      ...postData,
      {
        id: Date.now(),
        isSelected: true,
        data: {
          title: "",
          text: "",
          selectedTime: formattedTime,
          selectedDate: formattedDate,
          timeZone: null,
          mediaType: "",
          url: "",
          thumb: "",
        },
        selectedAccounts: {},
      },
    ]);
  };

  const handleSelectAll = () => {
    setSelectAll((prevState) => !prevState);
    if (!selectAll) setPostData(postData.map((post) => ({ ...post, isSelected: true })));
    else setPostData(postData.map((post) => ({ ...post, isSelected: false })));
    setDataToggle(!dataToggle)
  };
  const [predefinedContent, setPredefinedContent] = useState([]);
  const [userAccess, setUserAccess] = useState({
    ai_image_generate: false,
    ai_text_generate: false,
    editor_access: false,
  });
  const today = new Date();
  const formattedDate = dayjs(today).format("YYYY-MM-DD");
  const formattedTime = dayjs(today).format("HH:mm");
  const [postData, setPostData] = useState([
    {
      id: Date.now(),
      isSelected: true,
      data: {
        title: "",
        text: "",
        selectedTime: formattedTime,
        selectedDate: formattedDate,
        timeZone: null,
        mediaType: "",
        url: "",
        thumb: "",
      },
      selectedAccounts: {},
    },
  ]);

  const handleGenratedCaption = () => {
    let newPostData = postData;
    newPostData[selectedIndex].data.text = generatedCaption;
    setPostData([...newPostData]);
    setSelectedPrompt("");
    setgeneratedCaption("");
    setSelectedTone(null);
    setSelectedPrompt(null);
    setModalType(false);
    setDataToggle(!dataToggle);
    toast("Caption saved successfully!", true);
  };
  const fetchData = async () => {
    setLoading(true);
    try {
      const contentResp = await callApi({
        url: "users/getpredefinedcontent?limit=all",
        method: "GET",
      });

      if (contentResp.status === 1) {
        setPredefinedContent(
          (contentResp.data || [])
            .filter(
              (item) =>
                item.status !== false && item.title && item.description
            )
            .map((item) => ({
              label: item.title || "Untitled",
              value: item.description || "",
            }))
        );
      }
    } catch (error) {
      console.error("Error fetching predefined content:", error);
      toast("Error fetching predefined content.", false);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchData();
    getSocialAccounts();
  }, []);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [dataToggle, setDataToggle] = useState(false);

  const handleMediaSelect = async (data) => {
    // console.log(data);
    let prev = postData[selectedIndex] || { data: {}, selectedAccounts: {} };
    let newData = {
      ...prev,
      data: {
        ...prev.data,
        mediaType: data.type,
        url: data.path,
        thumb: data.thumb,
      },
    };
    let newPostData = [...postData];
    newPostData[selectedIndex] = newData;
    setPostData(newPostData);
    setDataToggle(!dataToggle)
    setModalType("");
  };
  const [loader, setLoader] = useState("");
  const generateCaption = async () => {
    setLoader("caption");
    try {
      if (!selectedTone) {
        toast("Content tone is a required field.", false);
        return;
      }
      if (!selectedPrompt) {
        toast("Prompt is a required field.", false);
        return;
      }
      let postdata = {
        tone: selectedTone?.value,
        wordLength: wordLength,
        prompt: selectedPrompt,
      };
      const response = await callApi({
        url: "users/generateText",
        method: "POST",
        data: postdata,
      });

      if (response.status == 1) {
        setgeneratedCaption(response.data);
        setLoading(false);
      }
    } catch (error) {
      console.error("Error creating post:", error);
      toast("Failed to generate caption. Please try again.", false);
    } finally {
      setLoader(false);
    }
  };
  const [pageToggle, setPageToggle] = useState("default");
  const [selPostData, setSelPostData] = useState([]);
  const handleTimeZoneChange = (value, index) => {
    setSelPostData((prevArray) => {
      const updatedArray = [...prevArray];
      updatedArray[index] = { ...updatedArray[index], timeZone: value };
      return updatedArray;
    });
    // console.log("📅 Selected Date:", value);
  };
  const handleDateChange = (e, index) => {
    setSelPostData((prevArray) => {
      const updatedArray = [...prevArray];
      updatedArray[index] = {
        ...updatedArray[index],
        selectedDate: e.target.value,
      };
      return updatedArray;
    });
  };
  const handleTimeChange = (e, index) => {
    setSelPostData((prevArray) => {
      const updatedArray = [...prevArray];
      updatedArray[index] = {
        ...updatedArray[index],
        selectedTime: e.target.value,
      };
      return updatedArray;
    });
  };
  const handlePostSubmit = async (type) => {
    if (type === "post" || type === "schedule") {
      // console.log(postData);
      const selectedPosts = postData
        .map((item, index) => ({ ...item, originalIndex: index }))
        .filter((item) => item?.isSelected == true);
      // console.log(selectedPosts);
      if (selectedPosts.length === 0) {
        toast("Please select at least one post to submit.", false);
        return;
      }
      for (const item of selectedPosts) {
        const i = item.originalIndex;
        if (!item?.data?.title || !item?.data?.text) {
          toast(`Please fill in the caption text for post ${i + 1}.`, false);
          scrollToPost(i);
          return;
        }
        if (
          !item.selectedAccounts ||
          Object.keys(item.selectedAccounts).length === 0
        ) {
          toast(`Please select at least one account for post ${i + 1}.`, false);
          scrollToPost(i);
          return;
        }
      }
    }
    const offsetMinutes = new Date().getTimezoneOffset();
    const offsetHours = -offsetMinutes / 60;
    const selectedTimeZone =
      timeZone.find((tz) => tz.offset === offsetHours) || null;
    const newPostData = [];
    for (const [index, post] of postData.entries()) {
      let pData = { ...post.data };
      if (pData.text) pData.text = pData.text.trim();
      if (pData.title) pData.title = pData.title.trim();
      if (pData.mediaType == "image") {
        for (const [key, val] of Object.entries(post.selectedAccounts)) {
          if (key === "youtube") {
            toast(
              "Image cannot be uploaded on youtube for post: " + (index + 1),
              false
            );
            return;
          }
        }
      }
      pData.id = post.id;
      pData.isSelected = post.isSelected;
      pData.type = type;
      if (type == "schedule") {
        pData.timeZone = selectedTimeZone;
      }
      pData.socialMediaAccounts = (platforms && post.selectedAccounts)
        ? platforms
          .filter(({ key }) => {
            const accounts = post.selectedAccounts[key];
            return Array.isArray(accounts) && accounts.length > 0;
          })
          .flatMap(({ key }) => {
            return post.selectedAccounts[key].map((item) => {
              const account = {
                type: key,
                _id:
                  ["pinterest", "facebook", "linkedin", "reddit"].includes(key)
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
          })
        : []
      newPostData.push(pData);
    }
    if (type == "draft") {
      let postData = [];
      for (let data of newPostData) {
        if (data.title?.trim() !== "" && data.text?.trim() !== "") {
          postData.push({ ...data });
        }
      }
      if (postData.length == 0) {
        toast("No valid post data for draft", false);
        return;
      }
      const response = await callApi({
        url: "users/addNewPost",
        method: "POST",
        data: {
          posts: postData,
          fromWhere: "bulk",
        },
      });
      if (response.status) {
        router.push("/user/draft");
      } else {
        toast(response.message || "Error in post", false);
      }
    }
    setSelPostData(newPostData);
    setPageToggle(type);
    return;
  };
  const scrollToPost = (index) => {
    setPageToggle("default");
    if (typeof window !== "undefined") {
      setTimeout(() => {
        const element = document.getElementById(`post-${index}`);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 400);
    }
  };

  const handleBulkSubmit = async (type) => {
    // console.log("coming", type, selPostData);
    let postData = [];
    for (let data of selPostData) {
      if (!data.isSelected) {
        if (data.title?.trim() !== "") {
          postData.push({ ...data, type: "draft" });
        }
      } else if (data.isSelected) {
        let schDate, d1;
        if (type == "schedule") {
          const { selectedDate, selectedTime, timeZone } = data;
          // console.log(selectedDate, selectedTime, timeZone);
          if (!selectedDate || !selectedTime) {
            toast("Please select both date and time to schedule the post.");
            return;
          }
          const scheduleMoment = moment(`${selectedDate}T${selectedTime}:00`);
          if (!scheduleMoment.isValid()) {
            toast("Invalid date/time format for scheduling.");
            return;
          }
          schDate = scheduleMoment.utcOffset(timeZone?.offset || 0).format();
          d1 = new Date(`${selectedDate}T${selectedTime}`);
          const now = new Date();
          if (d1 <= now) {
            toast("Scheduled time must be in the future.");
            return;
          }
          const offset = d1.getTimezoneOffset();
          if (timeZone?.offset > 0) {
            d1.setMinutes(d1.getMinutes() + offset + timeZone.offset * 60);
          } else {
            d1.setMinutes(d1.getMinutes() - timeZone.offset * 60 - offset);
          }
        }
        postData.push({
          ...data,
          scheduleDate: type === "post" ? new Date().toISOString() : schDate,
          postDate:
            type === "post" ? new Date().toISOString() : d1.toISOString(),
        });
      }
    }
    if (postData.length > 0) {
      try {
        const response = await callApi({
          url: "users/addNewPost",
          method: "POST",
          data: {
            posts: postData,
            fromWhere: "bulk",
          },
        });
        if (response.status) {
          router.push("/user/post");
        } else {
          toast(response.message || "Error in post", false);
        }
      } catch (err) {
        console.error("Error submitting posts", err);
      }
    } else {
      toast("No valid posts to submit.", false);
    }
  };

  if (loading) return <Loader />;
  return (
    <>
      {pageToggle == "default" ? (
        <div className="pxs_page_wrapper pxs_draftPost_wrapper">
          <div className="container-fluid">
            <div className="row">
              <div className="col-12">
                <div className="pxs_page_title">
                  <h6 className="fs_18 fw_700">
                    {words["Bulk Posts"] || "Bulk Posts"}
                  </h6>
                  <div className="pxs_page_title_inner">
                    {postData.length > 1 && (
                      <div className="pxs_draft_selectAll">
                        <input
                          id="selectAllPost"
                          type="checkbox"
                          checked={selectAll}
                          onChange={handleSelectAll}
                        />
                        <label htmlFor="selectAllPost" className="fs_14 fw_500">
                          {words["Select All"] || "Select All"}
                        </label>
                      </div>
                    )}
                    <a
                      onClick={() => handlePostSubmit("post")}
                      className={`fs_14 fw_500 pxs_btn btn_purple ${postData.filter((d) => d.isSelected == true).length ===
                        0
                        ? "disabled"
                        : ""
                        }`}
                    >
                      {words["Post Now"] || "Post Now"}
                    </a>
                    <a
                      onClick={() => handlePostSubmit("schedule")}
                      className={`fs_14 fw_500 pxs_btn ${postData.filter((d) => d.isSelected == true).length ===
                        0
                        ? "disabled"
                        : ""
                        }`}
                    >
                      {words["Bulk Schedule"] || "Bulk Schedule"}
                    </a>
                    <a
                      onClick={() => handlePostSubmit("draft")}
                      className={`fs_14 fw_500 pxs_btn btn_orange  `}
                    >
                      {words["Save as Draft"] || "Save as Draft"}
                    </a>
                  </div>
                </div>
              </div>
              {postData.map((section, index) => (
                <div
                  className="col-12"
                  key={section.id}
                  id={`post-${section.id}`}
                >
                  <CreatePost
                    index={index + 1}
                    showClose={postData.length > 1}
                    isbulkPost={true}
                    socialAccounts={socialAccounts}
                    predefinedContent={predefinedContent}
                    showSubmitBtn={false}
                    pData={postData[index] || { data: {}, selectedAccount: [] }}
                    setPData={(data) =>
                      setPostData((prev) => {
                        const updated = [...prev];
                        updated[index] = data;
                        return updated;
                      })
                    }
                    dataToggle={dataToggle}
                    addCallback={(type) => {
                      setModalType(type);
                      setSelectedIndex(index);
                    }}
                    handlePostSubmit={handlePostSubmit}
                    loading={loading}
                    setLoading={setLoading}
                    handleRemove={() => {
                      setPostData((prev) => {
                        return prev.filter((_, i) => i !== index);
                      });
                    }}
                    getSocialAccounts={getSocialAccounts}
                  />
                </div>
              ))}
              <div className="col-12">
                <button
                  className="pxs_btn fs_14 fw_600"
                  onClick={handleAddMore}
                >
                  + Add More
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      {pageToggle == "post" || pageToggle == "schedule" ? (
        <div className="pxs_page_wrapper pxs_bulkPost_wrapper">
          <div className="container-fluid">
            <div className="row ">
              <div className="col-12">
                <div className="pxs_page_title">
                  <h6 className="fs_18 fw_700">
                    <span
                      className="pxs_back_btn"
                      onClick={() => {
                        setPageToggle("default");
                      }}
                    >
                      {svg.app.ddArrow}
                    </span>
                    {words["Bulk Post"] || "Bulk Post"}
                  </h6>
                </div>
              </div>
              <div className={"col-xxl-12 col-md-10"}>
                <div className="pxs_section_box pxs_bulkPost_box">
                  <div className="row">
                    <div className="col-12">
                      <div className="pxs_sec_title">
                        <h6 className="fs_16 fw_600">
                          {words["Post For Publish"] || "Post For Publish"} (
                          {postData.length})
                        </h6>
                      </div>
                    </div>
                    <div className="col-12">
                      <ul className="pxs_bulkPost_list">
                        {selPostData.map((post, index) => {
                          if (post?.isSelected || 0)
                            return (
                              <li key={index}>
                                <div className="pxs_bulkPost_info">
                                  {post.thumb && (
                                    <img
                                      src={S3_ENDPOINT + post.thumb}
                                      alt="img"
                                    />
                                  )}
                                  <p
                                    className={`fs_14 fw_400 ${pageToggle === "post"
                                      ? ""
                                      : "pxs_text_full"
                                      }`}
                                  >
                                    {post.text}
                                  </p>
                                </div>
                                <div
                                  className={`pxs_bulkPost_view ${pageToggle == "Schedule"
                                    ? "pxs_view_schedule"
                                    : ""
                                    }`}
                                >
                                  {pageToggle == "schedule" && (
                                    <div className="pxs_schedule_inputs">
                                      <CustomSelect
                                        options={timeZone.map((tz, index) => ({
                                          ...tz,
                                          key: `${tz.value} -${index} `,
                                        }))}
                                        value={post.timeZone}
                                        onChange={(value) =>
                                          handleTimeZoneChange(value, index)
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
                                          value={post.selectedDate}
                                          onChange={(e) =>
                                            handleDateChange(e, index)
                                          }
                                          min={
                                            new Date()
                                              .toISOString()
                                              .split("T")[0]
                                          }
                                        />
                                      </div>
                                      <div className="pxs_main_input pxs_time">
                                        <input
                                          className="fs_14 fw_400"
                                          type="time"
                                          value={post.selectedTime}
                                          onChange={(e) =>
                                            handleTimeChange(e, index)
                                          }
                                        />
                                      </div>
                                    </div>
                                  )}
                                  <ul>
                                    {post.socialMediaAccounts.map((account) => (
                                      <li
                                        key={account._id}
                                        className={account.type}
                                      >
                                        {svg.app[account.type]}
                                      </li>
                                    ))}
                                  </ul>
                                  <button
                                    className="pxs_bulkPost_btn fs_14 fw_400"
                                    onClick={() => {
                                      scrollToPost(post.id);
                                    }}
                                  >
                                    {" "}
                                    {words["Edit"] || "Edit"}
                                  </button>
                                </div>
                              </li>
                            );
                        })}
                      </ul>
                    </div>
                    <p className="pxs_note fs_12 fw_400 mt_10">
                      <b>Note:</b> Posts that are not selected with content will
                      be saved as <i>drafts</i>.
                    </p>
                    <div className="col-12">
                      <div className="pxs_sec_title">
                        <button
                          onClick={() => handleBulkSubmit(pageToggle)}
                          className="fs_14 fw_500 pxs_btn "
                        >
                          {pageToggle == "post" ? "Post Now" : "Schedule Now"}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      <Modal
        isOpen={modalType === "uploadMedia"}
        onClose={() => {
          setModalType("");
        }}
        title={words["Media"] || "Media"}
        newClass={"pxs_uploadMedia_modal"}
        type="css"
      >
        {" "}
        <div className="row">
          <Medialibrary
            onSelectMedia={handleMediaSelect}
          />
        </div>
      </Modal>

      <Modal
        isOpen={modalType === "generateCaption"}
        onClose={() => {
          setModalType("");
        }}
        title={words["Generate Content"] || "Generate Content"}
        newClass={"pxs_ai_caption_modal"}
      >
        <div className="pxs_aiCaption_fileds">
          <div className="row">
            <div className="col-md-6">
              <div className="row">
                <div className="col-12">
                  <div className="pxs_main_input">
                    <label htmlFor="" className="fs_14 fw_600">
                      {words["Enter Content Idea Or Brief"] ||
                        "Enter Content Idea Or Brief"}
                    </label>
                    <textarea
                      className="fs_14 fw_400"
                      value={selectedPrompt || ""}
                      onChange={(e) => setSelectedPrompt(e.target.value)}
                      placeholder={
                        words["Write A Prompt To Generate Content.."] ||
                        "Write A Prompt To Generate Content.."
                      }
                    ></textarea>
                  </div>
                </div>
                <div className="col-md-12 col-sm-6">
                  <div className="pxs_main_input">
                    <label htmlFor="" className="fs_14 fw_600">
                      {words["Results Length (In Words)"] ||
                        "Results Length (In Words)"}
                    </label>
                    <input
                      className="fs_14 fw_400"
                      type="number"
                      value={wordLength || ""}
                      onChange={(e) => setWordLength(e.target.value)}
                      placeholder={words["Enter Number.."] || "Enter Number.."}
                    />
                  </div>
                </div>
                <div className="col-md-12 col-sm-6">
                  <div className="pxs_main_input">
                    <label htmlFor="" className="fs_14 fw_600">
                      {words["Content Tone"] || "Content Tone"}
                    </label>
                    <CustomSelect
                      enableSearch={false}
                      options={ContentTone}
                      value={selectedTone}
                      onChange={setSelectedTone}
                      placeholder={words["Select Tone"] || "Select Tone"}
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="col-md-6">
              <div className="pxs_main_input">
                <label htmlFor="" className="fs_14 fw_600">
                  {words["Generated Content"] || "Generated Content"}
                </label>
                <textarea
                  readOnly
                  className="fs_14 fw_400 pxs_generated_Caption"
                  value={generatedCaption || ""}
                ></textarea>
              </div>
            </div>
            <div className="col-12">
              <div className="pxs_generate_btn">
                <button
                  className="pxs_btn fs_14 fw_500"
                  onClick={() => generateCaption()}
                >
                  {svg.app.Magic}
                  {loader === "caption"
                    ? words?.["Generating..."] || "Generating..."
                    : words?.["Generate"] || "Generate"}
                </button>

                {generatedCaption && (
                  <button
                    className="pxs_btn fs_14 fw_500"
                    onClick={handleGenratedCaption}
                  >
                    {words["Save"] || "Save"}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Page;
