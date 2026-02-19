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
import { useRouter, useSearchParams } from "next/navigation";
import moment from "moment";
import timeZone from "@/app/assets/data/timeZone";

const Page = () => {
  const { selectedLang, userdata } = useStore();
  const words = selectedLang?.words || {};
  const platforms = SocialMedia
    .filter((platform) => { if (userdata?.email !== "aditya.vishwakarma@pixelnx.com" && platform.value === "pinterest") { return false; } return true; })
    .map((platform) => ({
      name: platform.label,
      key: platform.value,
    }));
  const today = new Date();
  const formattedDate = dayjs(today).format("YYYY-MM-DD");
  const formattedTime = dayjs(today).format("HH:mm");
  const offsetMinutes = new Date().getTimezoneOffset();
  const offsetHours = -offsetMinutes / 60;
  const selectedTimeZone =
    timeZone.find((tz) => tz.offset === offsetHours) || null;
  const [socialAccounts, setSocialAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitType, setSubmitType] = useState(""); // can be "", "post", "schedule", "draft"
  const [modalType, setModalType] = useState("");
  const router = useRouter();
  const [selectedPrompt, setSelectedPrompt] = useState(null);
  const [wordLength, setWordLength] = useState("");
  const [selectedTone, setSelectedTone] = useState(null);
  const [generatedCaption, setgeneratedCaption] = useState("");
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const [postData, setPostData] = useState([
    {
      id: Date.now(),
      isSelected: true,
      data: {
        title: "",
        text: "",
        selectedTime: formattedTime,
        selectedDate: formattedDate,
        timeZone: selectedTimeZone,
        mediaType: "",
        url: "",
        thumb: "",
      },
      selectedAccounts: {},
    },
  ]);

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


  const transformToSelectedAccounts = (socialMediaAccounts = []) => {
    const selectedAccounts = {};
    socialMediaAccounts.forEach((account) => {
      const { type, _id, data } = account;
      if (["pinterest", "facebook", "linkedin", "reddit"].includes(type)) {
        const propertyName =
          type === "pinterest"
            ? "boards"
            : type === "facebook"
              ? "facebookPages"
              : type === "linkedin"
                ? "pages"
                : "subreddits";
        const items = data?.[propertyName] || [];
        if (!selectedAccounts[type]) selectedAccounts[type] = [];
        selectedAccounts[type].push({
          parentId: _id,
          ids: items.map(({ id }) => id),
        });
      } else {
        if (!selectedAccounts[type]) selectedAccounts[type] = [];
        selectedAccounts[type].push(_id);
      }
    });
    return selectedAccounts;
  };
  const [predefinedContent, setPredefinedContent] = useState([]);
  const handleGenratedCaption = () => {
    setTimeout(() => {
      setPostData((prev) => {
        const updated = [...prev];
        updated[selectedIndex] = {
          ...updated[selectedIndex],
          data: {
            ...updated[selectedIndex].data,
            text: generatedCaption,
          },
        };
        return updated;
      });
      setSelectedPrompt("");
      setgeneratedCaption("");
      setSelectedTone(null);
      setSelectedPrompt(null);
      setModalType(false);
      toast("Caption saved successfully!", true);
      setDataToggle(!dataToggle)
    }, 0);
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
      console.error("Error fetching user data:", error);
      toast("Error fetching user data.", false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    getSocialAccounts();
  }, []);
  const [dataToggle, setDataToggle] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(null);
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
    setDataToggle(!dataToggle);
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

  const searchParams = useSearchParams();
  const postid = searchParams.get("id");
  const date = searchParams.get("date");

  useEffect(() => {
    if (postid) {
      getPostsdata(postid);
    }
    if (date) {
      const formattedDate = dayjs(date).format("YYYY-MM-DD");
      setPostData((prev) => {
        const updated = [...prev];
        if (updated[0]?.data) {
          updated[0].data.selectedDate = formattedDate;
          updated[0].data.timeZone = selectedTimeZone;
        }
        return updated;
      });
      setScheduleOpen(true);
      const params = new URLSearchParams(window.location.search);
      params.delete("date");
      router.replace(`/user/create-post?${params.toString()}`);
    }
  }, [postid]);
  const getPostsdata = async (postid) => {
    setLoading(true);
    try {
      const response = await callApi({
        method: "POST",
        url: "users/getPostData",
        data: { posts: [postid] },
      });
      let postData = response.data.map((item) => ({
        id: item._id || Date.now(),
        isSelected: true,
        data: {
          _id: item._id,
          title: item.title || "",
          text: item.text || "",
          selectedTime: item.scheduleDate
            ? dayjs(item.scheduleDate).format("YYYY-MM-DD")
            : formattedDate,
          selectedDate: item.scheduleDate
            ? dayjs(item.scheduleDate).format("HH:mm")
            : formattedTime,
          timeZone: item.timeZone || null,
          mediaType: item.mediaType || "",
          url: item.url || "",
          thumb: item.thumb || "",
        },
        selectedAccounts: transformToSelectedAccounts(item.socialMediaAccounts),
      }));
      setPostData(postData);
    } catch (error) {
      console.error("Failed to fetch social accounts:", error);
    } finally {
      setLoading(false);
    }
  };

  const handlePostSubmit = async (type, where = "create") => {
    setSubmitType(type);
    for (const [i, item] of postData.entries()) {
      if (!item?.data?.title || !item?.data?.text) {
        toast(`Please fill in the caption text for post.`, false);
        setSubmitType("");
        return;
      }
    }
    if (type === "post" || type === "schedule") {
      for (const [i, item] of postData.entries()) {
        if (!item?.data?.title || !item?.data?.text) {
          toast(`Please fill in the caption text for post.`, false);
          setSubmitType("");
          return;
        }
        if (
          !item.selectedAccounts ||
          Object.keys(item.selectedAccounts).length === 0
        ) {
          toast(`Please select at least one account for post.`, false);
          setSubmitType("");
          return;
        }
      }
    }
    const newPostData = [];
    for (const post of postData) {
      let pData = { ...post.data };
      if (pData.text) pData.text = pData.text.trim();
      if (pData.title) pData.title = pData.title.trim();
      pData.type = type;
      if (pData.mediaType === "image") {
        for (const [key, val] of Object.entries(post.selectedAccounts)) {
          if (key === "youtube") {
            toast("Image cannot be uploaded on youtube.", false);
            setSubmitType("");
            return; // exit handlePostSubmit immediately
          }
        }
      }
      let schDate;
      const { selectedDate, selectedTime, timeZone } = post.data;
      if (type === "schedule") {
        // console.log(
        //   "Scheduling post with date:",
        //   selectedDate,
        //   "and time:",
        //   selectedTime
        // );
        if (!selectedDate || !selectedTime) {
          toast(
            "Please select both date and time to schedule the post.",
            false
          );
          setSubmitType("");
          return;
        }
        let scheduleMoment = moment(`${selectedDate}T${selectedTime}:00`);
        if (!scheduleMoment.isValid()) {
          toast("Invalid date/time format for scheduling.", false);
          setSubmitType("");
          return;
        }
        schDate = scheduleMoment.utcOffset(timeZone?.offset || 0).format();
      }
      pData.scheduleDate = type === "post" ? new Date().toISOString() : schDate;
      newPostData.push(pData);
    }
    // console.log(postData[0].selectedAccounts);
    try {
      const payload = {
        posts: newPostData,
        socialMediaAccounts:
          platforms && postData[0].selectedAccounts
            ? platforms
              .filter(
                ({ key }) =>
                  Array.isArray(postData[0].selectedAccounts[key]) &&
                  postData[0].selectedAccounts[key].length > 0
              )
              .flatMap(({ key }) => {
                return postData[0].selectedAccounts[key].map((item) => {
                  const account = {
                    type: key,
                    _id: [
                      "pinterest",
                      "facebook",
                      "linkedin",
                      "reddit",
                    ].includes(key)
                      ? item.parentId || item.id
                      : item || "",
                  };
                  if (
                    ["pinterest", "facebook", "linkedin", "reddit"].includes(
                      key
                    )
                  ) {
                    const propMap = {
                      pinterest: "boards",
                      facebook: "facebookPages",
                      linkedin: "pages",
                      reddit: "subreddits",
                    };
                    const prop = propMap[key];
                    const idsArray = Array.isArray(item.ids)
                      ? item.ids
                      : [item.ids];
                    account.data = {
                      [prop]: idsArray.map((id) => ({ id })),
                    };
                  }
                  return account;
                });
              })
            : [],
        stype:
          type === "post" ? "post" : type === "schedule" ? "schedule" : "draft",
        fromWhere: where,
      };
      // console.log(
      //   "socialMediaAccounts",
      //   payload.posts,
      //   payload.socialMediaAccounts
      // );
      const response = await callApi({
        url: "users/addNewPost",
        method: "POST",
        data: payload,
      });
      if (response.status) {
        toast(response.message, true);
        setLoading(false);
        router.push(
          type === "post" || type === "schedule" ? "/user/post" : "/user/draft"
        );
      } else {
        setLoading(false);
        toast(response.message || "Something went wrong.", false);
      }
    } catch (error) {
      console.error("Error creating post:", error);
      toast("Failed to create post. Please try again.", false);
    } finally {
      setSubmitType("");
    }
  };

  if (loading) return <Loader />;
  return (
    <>
      <div className="pxs_page_wrapper pxs_createPost_wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_page_title">
                <h6 className="fs_18 fw_700">
                  {words["Create Post"] || "Create Post"}
                </h6>
              </div>
            </div>
            {postData.map((section, index) => (
              <div key={section.id} className="col-12">
                <CreatePost
                  index={index + 1}
                  isbulkPost={false}
                  socialAccounts={socialAccounts}
                  predefinedContent={predefinedContent}
                  schOpen={scheduleOpen}
                  pData={postData[index] || { data: {}, selectedAccount: [] }}
                  dataToggle={dataToggle}
                  setPData={(data) =>
                    setPostData((prev) => {
                      const updated = [...prev];
                      updated[index] = data;
                      return updated;
                    })
                  }
                  addCallback={(type) => {
                    setModalType(type);
                    setSelectedIndex(index);
                  }}
                  handlePostSubmit={handlePostSubmit}
                  loading={loading}
                  setLoading={setLoading}
                  submitType={submitType}
                  getSocialAccounts={getSocialAccounts}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <Modal
        isOpen={modalType === "uploadMedia"}
        onClose={() => {
          setModalType("");
        }}
        title={words["Media"] || "Media"}
        newClass={"pxs_uploadMedia_modal"}
        type="css"
      >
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
