import React, { useCallback, useEffect, useRef, useState } from "react";
import Tabs from "../common/Tabs";
import svg from "@/app/assets/icons/svg";
import {
  callApi,
  processImage,
  processVideo,
  toast,
} from "@/utils/commanService";
import Skeleton from "../common/Skeleton";
import Modal from "../common/Modal";
import useStore from "@/store/useStore";

const Medialibrary = ({
  onSelectMedia = () => { },
  isAsset = false,
  onlyImage = false,
}) => {

  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const [activeKey, setActiveKey] = useState("myLibrary");
  const [imgAppsActiveKey, setImgAppsActiveKey] = useState("pixabay");
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [prompt, setPrompt] = useState("");
  const [generatedMedia, setGeneratedMedia] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [keyWordInput, setKeywordInput] = useState("");
  const [otherPlatformPage, setOtherPlatformPage] = useState(1);
  const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_PATH;
  const handleTabClick = (tab, type = "main") => {
    console.log("click");
    setKeywordInput("");
    setKeyword("");
    if (type === "main") {
      setActiveKey(tab.key);
      setSingleCatView("");
    } else if (type === "imgApps") {
      setOtherMediaType("image");
      setOtherPlatFormMedia({ data: [] });
      setImgAppsActiveKey(tab.key);
    }
  };
  // console.log(selectedMedia?.type?.startsWith("video"));
  const [mediaPreviewUrl, setMediaPreviewUrl] = useState("");

  const handleMediaUpload = async (event) => {
    const file = await event.target.files[0];
    if (file) {
      setSelectedMedia(file);
      const url = URL.createObjectURL(file);
      setMediaPreviewUrl(url);
      const sizeInBytes = file.size;
      const sizeInKB = sizeInBytes / 1024;
      const sizeInMB = sizeInKB / 1024;
      // console.log(sizeInMB, sizeInMB);
    }
  };

  const handleMediaRemove = () => {
    setSelectedMedia(null);
    setGeneratedMedia(null);
  };

  const handleAddToLibrary = async () => {
    try {
      setLoader("addimage");
      await addMediaToLibrary(
        {
          thumb: generatedMedia,
          url: generatedMedia,
          type: "image",
        },
        "aigenerated"
      );
    } catch (error) {
      toast("Error In Adding Media", false);
    } finally {
      setLoader("");
      setIsModalOpen("");
    }
  };

  const [mediaData, setMediaData] = useState({ data: [] });
  const [isFetchingNewMedia, setisFetchingNewMedia] = useState(false);
  const [otherMediaType, setOtherMediaType] = useState("image");
  const [otherPlatFormMedia, setOtherPlatFormMedia] = useState({ data: [] });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewMediaUrl, setPreviewMediaUrl] = useState(null);

  const getMedia = async (page = 1) => {
    setisFetchingNewMedia(true);
    let url = `admin/media/getMedia?limit=15&page=${page}&keyword=${keyword}`;
    console.log(onlyImage, "onlyimage");
    if (onlyImage) {
      url = url + "&mediaType=image";
    }
    const response = await callApi({
      method: "GET",
      url: url,
    });
    if (response.status) {
      setMediaData((prev) => {
        return page === 1
          ? response
          : {
            ...response,
            data: [...prev.data, ...response.data],
          };
      });
    }
    setisFetchingNewMedia(false);
  };

  const getMediaFromOtherPlatForm = async (page = 1, platform = null) => {
    setisFetchingNewMedia(true);
    if (page == 1) {
      setOtherPlatFormMedia({ data: [] });
    }
    let url = `users/searchImages?limit=15&page=${page}&keyword=${keyword}&platform=${platform || imgAppsActiveKey
      }&type=${otherMediaType}`;
    const response = await callApi({
      method: "GET",
      url: url,
    });
    if (response.status) {
      setOtherPlatFormMedia((prev) => {
        return page === 1
          ? response
          : {
            ...response,
            data: [...prev.data, ...response.data],
          };
      });
      setOtherPlatformPage(page);
    }
    setisFetchingNewMedia(false);
  };

  const [assetData, setAssetData] = useState([]);

  const getAsset = async (page = 1) => {
    setisFetchingNewMedia(true);
    const response = await callApi({
      method: "GET",
      url: `editor/get-assets-by-category?keyword=${keyword}`,
    });
    if (response.status) {
      setAssetData(response.data);
    }
    setisFetchingNewMedia(false);
  };
  const [singleCatView, setSingleCatView] = useState(false);
  const [sCatData, setSCatData] = useState({
    category: {},
    data: [],
  });
  const handleOpenCatAsset = async (catdata) => {
    setSCatData({
      category: catdata,
      data: [],
    });
    setSingleCatView(true);
    setisFetchingNewMedia(true);
    const response = await callApi({
      method: "GET",
      url: `admin/media/getAssets?limit=-1&categoryId=${catdata._id}`,
    });
    if (response.status) {
      setSCatData({
        category: catdata,
        data: response.data,
      });
    } else {
      toast("Error In Getting Assets", false);
      setSingleCatView(false);
    }
    setisFetchingNewMedia(false);
  };
  useEffect(() => {
    if (activeKey == "myLibrary") {
      getMedia(1);
    } else if (activeKey == "imgLib") {
      getMediaFromOtherPlatForm(1);
    } else if (activeKey == "asset") {
      getAsset(1);
    }
  }, [keyword, imgAppsActiveKey, otherMediaType, activeKey]);

  useEffect(() => {
    if (keyWordInput == "") {
      setKeyword("");
    }
  }, [keyWordInput]);
  const scrollContainerRef = useRef(null);
  const handleScroll = useCallback(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;
    if (
      scrollContainer.scrollTop + scrollContainer.clientHeight >=
      scrollContainer.scrollHeight - 100 &&
      !isFetchingNewMedia &&
      mediaData.pageCounts > mediaData.currentPage
    ) {
      getMedia(mediaData.currentPage + 1);
    }
  }, [isFetchingNewMedia, mediaData]);

  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    scrollContainer.addEventListener("scroll", handleScroll);
    return () => scrollContainer.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const handleSelect = (data) => {
    onSelectMedia(data);
  };
  const handleAssetSelect = (data, catData) => {
    let d = data;
    if (catData._id == "686267d060b9f8e58136034d") {
      d.isMask = true;
    }
    onSelectMedia(d);
  };
  const handleSubmit = async () => {
    if (!selectedMedia) {
      toast("Please select a media file before submitting.", false);
      return;
    }
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedMedia);
      const isVideo = selectedMedia?.type.startsWith("video");
      const isImage = selectedMedia?.type.startsWith("image");
      formData.append("mediaType", isImage ? "image" : isVideo ? "video" : "");
      if (isVideo) {
        try {
          let blobUrl = URL.createObjectURL(selectedMedia);
          let d = await processVideo(blobUrl);
          formData.append("thumb", d.thumb);
          formData.append("height", d.height);
          formData.append("width", d.width);
          formData.append("duration", d.duration);
        } catch (err) {
          toast("Error in uploading media.", false);
        }
      }
      if (isImage) {
        try {
          let blobUrl = URL.createObjectURL(selectedMedia);
          let d = await processImage(blobUrl);
          formData.append("height", d.height);
          formData.append("width", d.width);
        } catch (err) {
          toast("Error in uploading media.", false);
        }
      }
      const response = await callApi({
        method: "post",
        url: "users/addMediaToLibrary",
        data: formData,
        isFormdata: true,
      });
      if (response?.status === 1 && response?.data) {
        toast("Media uploaded successfully!", true);
        setSelectedMedia(null);
        getMedia(1, true);
        setTimeout(() => {
          setActiveKey("myLibrary");
          onSelectMedia(response.data);
        }, 200);
      } else {
        toast("Failed to upload media. Please try again.", false);
      }
    } catch (error) {
      console.error("Media Upload Error:", error);
      toast("An error occurred during media upload. Please try again.", false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePreviewVideo = (mediaUrl) => {
    setPreviewMediaUrl(mediaUrl);
    setIsModalOpen(true);
  };

  const addMediaToLibrary = async (data, platformType = null) => {
    toast("Please wait! while we are uploading media to your library", true);
    let uploadData = {
      thumb: data.thumb,
      url: data.url,
      platformType: platformType ? platformType : imgAppsActiveKey,
      mediaType: data.type,
    };
    const response = await callApi({
      method: "post",
      url: "users/saveImageToMedia",
      data: uploadData,
    });
    if (response?.status === 1 && response?.data) {
      setMediaData({ ...mediaData, data: [response.data, ...mediaData.data] });
      toast("Media uploaded successfully!", true);
      setSelectedMedia(null);
      setTimeout(() => {
        setActiveKey("myLibrary");
        onSelectMedia(response.data);
      }, 200);
    } else {
      toast("Failed to upload media. Please try again.", false);
      return;
    }
  };
  const [loader, setLoader] = useState("");
  const handleGenerateImage = async () => {
    setLoader("image");
    try {
      if (!prompt.trim()) {
        toast("Please enter a prompt before generating an image.", false);
        return;
      }
      let postdata = {
        prompt: prompt,
      };
      const response = await callApi({
        url: "users/generateImage",
        method: "POST",
        data: postdata,
      });
      console.log("✅ Simulating image generation with prompt:", prompt);
      if (response.status) {
        setGeneratedMedia(response.url);
        toast(response.message, true);
      } else {
        toast(response.message, false);
      }
    } catch (error) {
    } finally {
      setLoader("");
    }
  };

  const imgApps = [
    {
      key: "pixabay",
      title: <img src="/images/pixabay.png" alt="pixabay" />,
      content: imgAppsActiveKey === "pixabay" && (
        <ImageContainer
          type="pixabay"
          words={words}
          keyWordInput={keyWordInput}
          setKeyword={setKeyword}
          keyword={keyword}
          setKeywordInput={setKeywordInput}
          otherMediaType={otherMediaType}
          onlyImage={onlyImage}
          setOtherMediaType={setOtherMediaType}
          isFetchingNewOtherMedia={isFetchingNewMedia}
          otherPlatFormMedia={otherPlatFormMedia}
          addMediaToLibrary={addMediaToLibrary}
          handlePreviewVideo={handlePreviewVideo}
          getMediaFromOtherPlatForm={getMediaFromOtherPlatForm}
          otherPlatformPage={otherPlatformPage}
          setOtherPlatformPage={setOtherPlatformPage}
        />
      ),
    },
    {
      key: "pexels",
      title: <img src="/images/pexels.png" alt="pexels" />,
      content: imgAppsActiveKey === "pexels" && (
        <ImageContainer
          type="pexels"
          words={words}
          keyWordInput={keyWordInput}
          setKeyword={setKeyword}
          keyword={keyword}
          setKeywordInput={setKeywordInput}
          otherMediaType={otherMediaType}
          setOtherMediaType={setOtherMediaType}
          isFetchingNewOtherMedia={isFetchingNewMedia}
          otherPlatFormMedia={otherPlatFormMedia}
          onlyImage={onlyImage}
          addMediaToLibrary={addMediaToLibrary}
          handlePreviewVideo={handlePreviewVideo}
          S3_ENDPOINT={S3_ENDPOINT}
          getMediaFromOtherPlatForm={getMediaFromOtherPlatForm}
          otherPlatformPage={otherPlatformPage}
          setOtherPlatformPage={setOtherPlatformPage}
        />
      ),
    },
    {
      key: "unsplash",
      title: <img src="/images/unsplash.png" alt="unsplash" />,
      content: imgAppsActiveKey === "unsplash" && (
        <ImageContainer
          type="unsplash"
          words={words}
          keyWordInput={keyWordInput}
          setKeyword={setKeyword}
          keyword={keyword}
          setKeywordInput={setKeywordInput}
          otherMediaType={otherMediaType}
          setOtherMediaType={setOtherMediaType}
          isFetchingNewOtherMedia={isFetchingNewMedia}
          otherPlatFormMedia={otherPlatFormMedia}
          addMediaToLibrary={addMediaToLibrary}
          handlePreviewVideo={handlePreviewVideo}
          S3_ENDPOINT={S3_ENDPOINT}
          getMediaFromOtherPlatForm={getMediaFromOtherPlatForm}
          otherPlatformPage={otherPlatformPage}
          setOtherPlatformPage={setOtherPlatformPage}
        />
      ),
    },
  ];

  const tabs = [
    ...(isAsset
      ? [
        {
          key: "asset",
          title: words?.["Assets"] || "Assets",
          content: (
            <div className="row">
              <div className="col-12">
                <div className="sch-post-img-main">
                  {!singleCatView ? (
                    assetData?.map((catData, catIndex) => {
                      if (catData?.media?.length > 0)
                        return (
                          <div key={catIndex} className="sch-post-img-main">
                            <div className="sch-post-heading-flex">
                              <h2>{catData.title}</h2>
                              <h2>
                                <a
                                  onClick={() => handleOpenCatAsset(catData)}
                                >
                                  View All
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width={16}
                                    height={16}
                                    fill="currentColor"
                                    className="bi bi-chevron-right"
                                    viewBox="0 0 16 16"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"
                                    />
                                  </svg>
                                </a>
                              </h2>
                            </div>
                            <div className="row">
                              {catData?.media?.length > 0
                                ? catData?.media?.map(
                                  (assetData, assetIndex) => {
                                    return (
                                      <div
                                        key={assetIndex}
                                        className="col-sm-4"
                                      >
                                        <div className="pxs_upload_thumb">
                                          <img
                                            src={
                                              S3_ENDPOINT + assetData?.thumb
                                            }
                                            alt="Uploaded Preview"
                                            className="uploaded-media-preview"
                                          />
                                          <div className="pxs_upload_thumb_hover">
                                            <span
                                              className="add"
                                              onClick={() =>
                                                handleAssetSelect(
                                                  assetData,
                                                  catData
                                                )
                                              }
                                            >
                                              {svg.app.plus}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  }
                                )
                                : "No data Found"}
                            </div>
                          </div>
                        );
                    })
                  ) : (
                    <div className="sch-post-img-main">
                      <div className="sch-post-heading-flex">
                        <h2>
                          <a onClick={() => setSingleCatView(false)}>
                            Back
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width={16}
                              height={16}
                              fill="currentColor"
                              className="bi bi-chevron-right"
                              viewBox="0 0 16 16"
                            >
                              <path
                                fillRule="evenodd"
                                d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"
                              />
                            </svg>
                          </a>
                        </h2>
                        <h2>{sCatData?.category?.title}</h2>
                      </div>
                      <div className="row">
                        {sCatData?.data?.length > 0
                          ? sCatData?.data?.map((assetData, assetIndex) => {
                            return (
                              <div key={assetIndex} className="col-sm-4">
                                <div className="pxs_upload_thumb">
                                  <img
                                    src={S3_ENDPOINT + assetData?.thumb}
                                    alt="Uploaded Preview"
                                    className="uploaded-media-preview"
                                  />
                                  <div className="pxs_upload_thumb_hover">
                                    <span
                                      className="add"
                                      onClick={() =>
                                        handleAssetSelect(
                                          assetData,
                                          sCatData.category
                                        )
                                      }
                                    >
                                      {svg.app.plus}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            );
                          })
                          : !isFetchingNewMedia
                            ? "No data Found"
                            : null}
                      </div>
                    </div>
                  )}
                  <div className="row">
                    {isFetchingNewMedia &&
                      [...Array(3)].map((_, index) => (
                        <div key={`skeleton-${index}`} className="col-sm-4">
                          <Skeleton className="pxs_media_skt" />
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          ),
        },
      ]
      : []),
    // {
    //   key: "uploadMedia",
    //   title: words?.["Upload Media"] || "Upload Media",
    //   content: (
    //     <div className="row">

    //     </div>
    //   ),
    // },
    {
      key: "myLibrary",
      title: words?.["My Library"] || "My Library",
      content: (
        <>
          <div className="row">
            <div className={selectedMedia ? "col-sm-9" : "col-12"}>
              <div className="pxs_mediaUpload_wrapper">
                <input
                  type="file"
                  id="media_file"
                  accept="image/*, video/*"
                  onChange={handleMediaUpload}
                />
                <label htmlFor="media_file">
                  <span>{svg.app.upload}</span>
                  <p className="fs_14 fw_600">
                    {words["Upload or drop your file here"] ||
                      "Upload or drop your file here"}
                    <br />
                    <span className="fs_12 fw_400">
                      Supports: jpeg, jpg, png, svg, mp4, webm, flv, mkv, mov
                    </span>
                  </p>
                </label>
              </div>
            </div>
            {selectedMedia ? (
              <div className="col-3">
                <div className="pxs_upload_thumb">
                  <button
                    className="pxs_remove_media_btn"
                    onClick={handleMediaRemove}
                  >
                    {svg.app.closeIcon}
                  </button>
                  {selectedMedia.type.startsWith("image") ? (
                    <img
                      src={mediaPreviewUrl}
                      alt="Uploaded Preview"
                      className="uploaded-media-preview"
                    />
                  ) : (
                    <video
                      src={mediaPreviewUrl}
                      autoPlay
                      loop
                      controlsList="nodownload nofullscreen noremoteplayback"
                      className="uploaded-media-preview"
                    />
                  )}
                </div>
              </div>
            ) : null}

            <div className="col-12">
              <button
                className="pxs_btn"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? words["Submitting..."] || "Submitting..."
                  : words["Submit"] || "Submit"}
              </button>
            </div>
            {/* <div className="col-12">
              <div className="pxs_main_input">
                <input
                  className="fs_14 fw_400"
                  type="text"
                  name="search"
                  id="media-search"
                  value={keyWordInput}
                  onChange={(e) => setKeywordInput(e.target.value)}
                  placeholder={
                    words["Search Media Here...."] || "Search Media Here...."
                  }
                />
                <span className="pxs_search">{svg.app.search}</span>
              </div>
            </div> */}
            <div
              className=""
              ref={scrollContainerRef}
              style={{ maxHeight: 500, overflow: "auto" }}
            >
              {!isFetchingNewMedia && mediaData.data.length === 0 ? (
                <div className="">
                  <p className="fs_14 fw_400">
                    {words["No Media Found"] || "No Media Found"}
                  </p>
                </div>
              ) : (
                <div className="col-12">
                  <div className="pxs_media_list">
                    {mediaData.data.map((mediaItem, mediaIndex) => (
                      <div key={mediaIndex} className="pxs_media_item">
                        <div className="pxs_upload_thumb">
                          <img
                            src={S3_ENDPOINT + mediaItem?.thumb}
                            alt="Uploaded Preview"
                            className="uploaded-media-preview"
                          />
                          <div className="pxs_upload_thumb_hover">
                            <span
                              className="add"
                              onClick={() => handleSelect(mediaItem)}
                            >
                              {svg.app.plus}
                            </span>
                            {mediaItem?.type === "video" && (
                              <span
                                className="play"
                                onClick={() =>
                                  handlePreviewVideo(
                                    S3_ENDPOINT + mediaItem?.path
                                  )
                                }
                              >
                                <img alt="play" src="/images/Playbtn.svg" />
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {isFetchingNewMedia &&
                      [...Array(3)].map((_, index) => (
                        <div
                          key={`skeleton-${index}`}
                          className="pxs_media_item"
                        >
                          <Skeleton className="pxs_media_skt" />
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      ),
    },
    {
      key: "uploadAi",
      title: words?.["AI Create"] || "AI Create",
      content: (
        <div className="row">
          <div className="col-12">
            <div className="pxs_main_input">
              <label className="fs_14 fw_600" htmlFor="genImg">
                {words["Create an image from text prompt"] ||
                  "Create an image from text prompt"}
              </label>
              <textarea
                className="fs_14 fw_400"
                id="genImg"
                placeholder={
                  words["Describe What You Want To See..."] ||
                  "Describe What You Want To See..."
                }
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              ></textarea>
            </div>
          </div>

          <div className="col-12">
            <div className="pxs_generate_btn">
              <button
                className="pxs_btn fs_14 fw_500"
                onClick={handleGenerateImage}
                disabled={loader === "image" ? true : false}
              >
                {svg.app?.Magic}
                {loader === "image"
                  ? words?.["Generating..."] || "Generating..."
                  : words?.["Generate"] || "Generate"}
              </button>
            </div>
          </div>

          {generatedMedia && (
            <>
              <div className="col-12">
                <div className="pxs_upload_thumb pxs_generated_media">
                  <img src={generatedMedia} alt="Generated Media" />
                  <button
                    className="pxs_remove_media_btn"
                    onClick={handleMediaRemove}
                  >
                    {svg.app?.closeIcon}
                  </button>
                </div>
              </div>

              <div className="col-12">
                <div className="pxs_generate_btn">
                  <button
                    className="pxs_btn fs_14 fw_500"
                    onClick={handleAddToLibrary}
                  >
                    {loader === "addimage"
                      ? words?.["Adding..."] || "Adding..."
                      : words?.["Add to Library"] || "Add to Library"}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      ),
    },
    {
      key: "imgLib",
      title: words?.["Apps"] || "Apps",
      content: (
        <div className="row">
          <div className="col-12">
            <Tabs
              tabs={imgApps}
              tabClass="pxs_imgApps_tab"
              activeKey={imgAppsActiveKey}
              onTabClick={(tab) => handleTabClick(tab, "imgApps")}
            />
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="col-12">
      <Tabs
        tabs={tabs}
        tabClass="pxs_Medialibrary_tab"
        activeKey={activeKey}
        onTabClick={handleTabClick}
      />
      <Modal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setPreviewMediaUrl(null);
        }}
        title="Preview"
      >
        <div className="pxs_PostPreview_img">
          {previewMediaUrl && (
            <video controls>
              <source src={previewMediaUrl} type="video/mp4" />
            </video>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default Medialibrary;

const ImageContainer = ({
  type = "pixabay",
  words = {},
  keyWordInput = "",
  keyword = "",
  setKeywordInput = () => { },
  setKeyword = () => { },
  otherMediaType,
  setOtherMediaType = () => { },
  isFetchingNewOtherMedia,
  otherPlatFormMedia,
  addMediaToLibrary,
  handlePreviewVideo,
  onlyImage,
  setOtherPlatformPage = () => { },
  otherPlatformPage = 1,
  getMediaFromOtherPlatForm = () => { },
}) => {
  const containerRef = useRef();
  const handleScroll = () => {
    const container = containerRef.current;
    if (
      container &&
      container.scrollTop + container.clientHeight >=
      container.scrollHeight - 100 &&
      !isFetchingNewOtherMedia
    ) {
      getMediaFromOtherPlatForm(otherPlatformPage + 1);
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
      return () => container.removeEventListener("scroll", handleScroll);
    }
  }, [handleScroll, isFetchingNewOtherMedia, otherPlatformPage]);

  return (
    <>
      <div className="row">
        {/* Search and type toggle */}
        <div className="col-12">
          <div className="pxs_main_input">
            <input
              className="fs_14 fw_400"
              type="text"
              value={keyWordInput}
              placeholder="Search Here..."
              onChange={(e) => setKeywordInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setKeyword(e.target.value);
                }
              }}
            />
            <span className="pxs_search">{svg.app.search}</span>
          </div>
        </div>

        {type !== "unsplash" && !onlyImage && (
          <div className="col-12">
            <div className="pxs_media_group">
              <input
                type="radio"
                name={`mediaType-${type}`}
                id={`${type}-image`}
                checked={otherMediaType === "image"}
                onChange={() => {
                  setOtherMediaType("image");
                  setKeyword("");
                  setKeywordInput("");
                }}
              />
              <label htmlFor={`${type}-image`} className="fs_14 fw_500">
                {words["Image"] || "Image"}
              </label>
              <input
                type="radio"
                id={`${type}-video`}
                name={`mediaType-${type}`}
                checked={otherMediaType === "video"}
                onChange={() => {
                  setOtherMediaType("video");
                  setKeyword("");
                  setKeywordInput("");
                }}
              />
              <label htmlFor={`${type}-video`} className="fs_14 fw_500">
                {words["Video"] || "Video"}
              </label>
            </div>
          </div>
        )}

        {/* Media content */}
        <div
          className="row"
          ref={containerRef}
          style={{ maxHeight: 400, overflow: "auto" }}
        >
          {otherPlatFormMedia.data.length > 0 ? (
            <div className="pxs_media_list">
              {otherPlatFormMedia.data.map((mediaData, index) => (
                <div key={`${type}-media-${index}`} className="pxs_media_item">
                  <div className="pxs_upload_thumb">
                    <img
                      src={mediaData?.thumb}
                      alt="Media Preview"
                      className="uploaded-media-preview"
                    />
                    <div className="pxs_upload_thumb_hover">
                      <span
                        className="add"
                        onClick={() => addMediaToLibrary(mediaData)}
                      >
                        {svg.app.plus}
                      </span>
                      {mediaData?.type === "video" && (
                        <span
                          className="play"
                          onClick={() => handlePreviewVideo(mediaData?.url)}
                        >
                          <img alt="play" src="/images/Playbtn.svg" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : !isFetchingNewOtherMedia && keyword.trim().length > 0 ? (
            <div className="col-12">
              <p className="fs_14 fw_400">
                {words["No Media Found"] || "No Media Found"}
              </p>
            </div>
          ) : null}
          {isFetchingNewOtherMedia
            ? [...Array(3)].map((_, index) => (
              <div key={`skeleton-${index}`} className="col-sm-4">
                <Skeleton className="pxs_media_skt" />
              </div>
            ))
            : null}
        </div>
      </div>
    </>
  );
};
