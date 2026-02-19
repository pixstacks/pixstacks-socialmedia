"use client";
import useStore from "@/store/useStore";
import React, { useCallback, useEffect, useState } from "react";
import svg from "@/app/assets/icons/svg";
import Table from "@/app/components/common/Table";
import { callApi, processImage, toast } from "@/utils/commanService";
import Modal from "@/app/components/common/Modal";
import CustomSelect from "@/app/components/common/CustomSelect";
import Skeleton from "@/app/components/common/Skeleton";
import CategoryEditor from "@/app/components/common/CategoryEditor";
import Loader from "@/app/components/common/Loader";

const Assets = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};

  const [isModalOpen, setIsModalOpen] = useState("");
  const [activeTab, setActiveTab] = useState("Assets");
  const [catData, setCatData] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [isLoader, setIsLoader] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const [mediaData, setMediaData] = useState({ data: [] });
  const [selCategoryForFilter, setSelCategoryForFilter] = useState(null);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [selCat, setSelCat] = useState(null);
  const [tags, setTags] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedAssetId, setSelectedAssetId] = useState(null);
  const [newCategory, setNewCategory] = useState({
    title: "",
    status: 1,
    type: "asset",
  });

  const [state, setState] = useState({
    rowsPerPage: 100,
    total: 0,
    page: 1,
  });

  useEffect(() => {
    getCategories();
  }, [state.rowsPerPage, state.page, keyword, activeTab]);

  const getCategories = async () => {
    try {
      setIsFetching(true);
      const response = await callApi({
        url: `admin/category/getCategory?page=${state.page}&limit=${state.rowsPerPage}
        &keyword=${keyword}&type=asset`,
        method: "GET",
      });

      console.log("getCategories:", response.data);

      if (response.status === 1) {
        setCatData(response.data);

        setState((prev) => ({ ...prev, total: response.totalRecords }));
      }
    } catch (err) {
      console.error("API Error:", err);
    } finally {
      setIsFetching(false);
    }
  };

  const columns = [
    {
      header: words["S.No."] || "S.No.",
      accessor: "sno",
      className: "sno",
      render: (value, row, index) => index + 1,
    },
    {
      header: words["Category"] || "Category",
      accessor: "title",
      className: "category",
    },
    {
      header: words["Actions"] || "Actions",
      accessor: "actions",
      className: "action",
      render: (value, row) => (
        <button onClick={() => handleEditCategory(row)}>
          {svg.app.editPen}
        </button>
      ),
    },
  ];

  const handleEditCategory = (row) => {
    setIsEditing(true);
    setSelectedCategory(row);
    setNewCategory(row);
    setIsModalOpen(`add ${activeTab}`);
  };

  const handlePageChange = (newPage) => {
    if (newPage !== state.page) {
      setState((prev) => ({ ...prev, page: newPage }));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewCategory((prev) => ({ ...prev, [name]: value }));
  };

  const handleUpdatePopupClose = () => {
    setNewCategory({ title: "", status: 1, type: "asset" });
    setIsEditing(false);
    setIsModalOpen("");
  };

  const handleAddOrUpdateCategory = async () => {
    try {
      const isEdit = isEditing;
      const title = newCategory?.title?.trim();

      if (!title) {
        return toast("Title is required.", false);
      }

      const payload = {
        ...newCategory,
        title,
      };

      if (isEdit && selectedCategory?._id) {
        payload.target = selectedCategory._id;
      }
      payload.type = "asset"
      setIsSubmitting(true);

      const response = await callApi({
        method: "POST",
        url: "admin/category/addUPdateCategory",
        data: payload,
      });

      if (response.status === 1) {
        const successMessage = isEdit
          ? "Category updated successfully"
          : "Category created successfully";

        toast(successMessage, true);
        setIsSubmitting(false);

        if (isEdit && response.data?._id) {
          setCatData((prev) =>
            prev.map((cat) =>
              cat._id === response.data._id ? { ...cat, ...response.data } : cat
            )
          );
        } else {
          setCatData((prev) => [response.data, ...prev]);
        }

        handleUpdatePopupClose();
        getCategories();
      } else {
        toast(response.message || "Something went wrong.", false);
      }
    } catch (error) {
      console.error("Error adding/updating category:", error);
      toast("Something went wrong!", false);
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    const h = setTimeout(() => {
      setKeyword(keywordInput);
      setState((prev) => ({ ...prev, page: 1 }));
    }, 500);
    return () => clearTimeout(h);
  }, [keywordInput]);

  const getMedia = async (page = 1) => {
    setIsFetching(true);
    let url = `admin/media/getAssets?limit=50&page=${page}&keyword=${keyword}`;
    if (selCategoryForFilter?.value) {
      url += `&categoryId=${selCategoryForFilter.value}`;
    }

    try {
      const response = await callApi({ method: "GET", url });
      if (response.status) {
        const mediaD =
          page === 1
            ? response
            : { ...response, data: [...mediaData.data, ...response.data] };

        setMediaData(mediaD);
      }
    } catch (err) {
      console.error("getMedia error:", err);
    } finally {
      setIsFetching(false);
      setIsLoader(false);
    }
  };

  useEffect(() => {
    getMedia(1);
  }, [selCategoryForFilter, activeTab]);

  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 &&
      !isFetching &&
      mediaData.pageCounts > mediaData.currentPage
    ) {
      getMedia(mediaData.currentPage + 1);
    }
  }, [isFetching, mediaData]);

  useEffect(() => {
    if (activeTab === "Assets") {
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, [handleScroll, activeTab]);

  const handleMediaUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedMedia(file);
    }
  };

  const handleMediaRemove = () => {
    setSelectedMedia(null);
  };

  const handleSubmit = async () => {
    if (!selectedMedia) {
      toast("Please select a media file before submitting.", false);
      return;
    }
    if (!selCat) {
      toast("Please select a category before submitting.", false);
      return;
    }
    setIsSubmitting(true);
    try {
      const formData = new FormData();
      if (!selectedMedia?.type.startsWith("image")) {
        toast("Invalid asset type.", false);
      }
      try {
        let d = processImage(selectedMedia)
        formData.append("height", d.height);
        formData.append("width", d.width);
      } catch (err) {
        toast("Error in uploading assets.", false);
      }
      formData.append("file", selectedMedia);
      formData.append("tags", JSON.stringify(tags));
      formData.append("isAssets", "true");
      formData.append("categoryId", selCat.value);
      formData.append("mediaType", selectedMedia?.type.startsWith("image") ? "image" : "video"
      );

      const response = await callApi({
        method: "post",
        url: "users/addMediaToLibrary",
        data: formData,
        isFormdata: true,
      });

      if (response?.status === 1 && response?.data) {
        toast("Media uploaded successfully!", true);
        setSelectedMedia(null);
        setIsModalOpen("");
        getMedia(1);
        setSelCat(null);
      } else {
        toast("Failed to upload media. Please try again.", false);
        return;
      }
    } catch (error) {
      console.error("Media Upload Error:", error);
      toast("An error occurred during media upload. Please try again.", false);
      return;
    } finally {
      setIsSubmitting(false);
      setTags([]);
    }
  };

  const handleChangeAssetStatus = async (index) => {
    try {
      const selectedAsset = mediaData.data[index];
      const response = await callApi({
        method: "POST",
        url: "admin/media/changeAssetStatus",
        data: {
          target: selectedAsset._id,
          status: selectedAsset.status ? 0 : 1,
        },
      });
      if (response.status) {
        const updatedData = [...mediaData.data];
        updatedData[index] = {
          ...updatedData[index],
          status: updatedData[index].status ? 0 : 1,
        };
        setMediaData({ ...mediaData, data: updatedData });
        toast("Status changed successfully", true);
      } else {
        toast("Failed to change status", false);
      }
    } catch (error) {
      console.error("Error changing asset status:", error);
      toast("Something went wrong", false);
    }
  };

  const handleDelAsset = (id) => {
    setSelectedAssetId(id);
    setIsModalOpen("delete");
  };

  const onDeleteConfirm = async () => {
    if (!selectedAssetId) {
      toast("No asset selected for deletion", false);
      return;
    }
    try {
      const resp = await callApi({
        method: "get",
        url: `users/deleteMediaFromLibrary?target=${selectedAssetId}`,
      });
      if (resp.status === 1) {
        toast("Asset deleted successfully", true);
        getMedia(1);
      } else {
        toast(resp.message || "Failed to delete asset", false);
      }
    } catch (error) {
      console.error("Error deleting asset:", error);
      toast("Something went wrong while deleting the asset", false);
    } finally {
      closeDeleteModal();
    }
  };

  const closeDeleteModal = () => {
    setIsModalOpen("");
    setSelectedAssetId(null);
  };

  const categoryOption = catData.map((d) => ({ label: d.title, value: d._id }));

  if (isLoader) return <Loader />;

  return (
    <>
      <div className="pxs_page_wrapper pxs_assets_wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_page_title">
                <div className="pxs_tab_nav">
                  {["Assets", "Category"].map((tab) => (
                    <button
                      key={tab}
                      className={`fs_14 fw_400 pxs_tab_link ${activeTab === tab ? "active" : ""
                        } `}
                      onClick={() => {
                        setActiveTab(tab);
                        setKeyword("");
                        setKeywordInput("");
                      }}
                    >
                      {words[tab] || tab}
                    </button>
                  ))}
                </div>
                <div className="pxs_page_title_inner">
                  {activeTab === "Assets" ? (
                    <CustomSelect
                      options={[
                        { label: "All", value: null },
                        ...categoryOption,
                      ]}
                      value={selCategoryForFilter}
                      onChange={(option) => {
                        setSelCategoryForFilter(option);
                      }}
                      placeholder={
                        words["Select category"] || "Select category"
                      }
                    />
                  ) : (
                    <div className="pxs_main_input">
                      <input
                        className="fs_14 fw_400"
                        type="text"
                        placeholder={
                          words["Search Here...."] || "Search Here...."
                        }
                        value={keywordInput}
                        onChange={(e) => setKeywordInput(e.target.value)}
                      />
                      <span className="pxs_search">{svg.app.search}</span>
                    </div>
                  )}
                  <button
                    className="pxs_btn fs_14 fw_400"
                    onClick={() => setIsModalOpen(`add ${activeTab}`)}
                  >
                    <span>{svg.app.plus}</span>
                    {words[`Add New ${activeTab}`] || `Add New ${activeTab} `}
                  </button>
                </div>
              </div>
            </div>

            {activeTab === "Assets" && (
              <>
                <div className="col-12">
                  <div
                    className={`pxs_assets_list ${isFetching && mediaData.data.length === 0
                      ? "pxs_allPost_skt"
                      : ""
                      }`}
                  >
                    {isFetching && mediaData.data.length === 0 ? (
                      [...Array(6)].map((_, index) => (
                        <Skeleton className="pxs_post_skt" key={index} />
                      ))
                    ) : mediaData?.data?.length > 0 ? (
                      mediaData.data.map((mediaItem, mediaIndex) => {
                        return (
                          <div key={mediaIndex} className="pxs_assets_item">
                            <div className="pxs_assets_box">
                              <div className="pxs_assets_box_inr">
                                <div className="pxs_assets_img">
                                  <img
                                    src={`${process.env.NEXT_PUBLIC_S3_PATH}${mediaItem.path}`}
                                    alt=""
                                  />
                                </div>
                                <input
                                  type="checkbox"
                                  checked={mediaItem.status}
                                  onChange={() =>
                                    handleChangeAssetStatus(mediaIndex)
                                  }
                                  id={`assets${mediaIndex}`}
                                />
                                <label
                                  htmlFor={`assets${mediaIndex}`}
                                  className="switch"
                                >
                                  <span className="slider-asset round"></span>
                                </label>
                                <button
                                  className="pxs_asset_del"
                                  onClick={() => handleDelAsset(mediaItem._id)}
                                >
                                  {svg.app.delete}
                                </button>
                              </div>
                            </div>
                          </div>
                        )
                      })
                    ) : !isFetching ? (
                      <p>{words["No Assets Found"] || "No Assets Found"}</p>
                    ) : null}
                  </div>
                </div>

                {isFetching && mediaData.data.length > 0 && (
                  <div className="col-12">
                    <div className="pxs_assets_list">
                      {[...Array(6)].map((_, index) => (
                        <Skeleton className="pxs_post_skt" key={index} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {activeTab == "Category" ? (
              <div className="row">
                <div className="col-12">
                  <Table
                    newClass="pxs_categories_table"
                    columns={columns}
                    data={catData}
                    state={state}
                    setstate={setState}
                    onPageChange={handlePageChange}
                    totalPages={Math.ceil(state.total / state.rowsPerPage)}
                    isLoading={isFetching}
                  />
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
      <Modal
        isOpen={isModalOpen == "add Category"}
        onClose={handleUpdatePopupClose}
        title={
          isEditing
            ? words["Update Category"] || "Update Category"
            : words["Add Category"] || "Add Category"
        }
        newClass=""
      >
        <div className="pxs_createPlan_fileds">
          <div className="row">
            <div className="col-sm-12">
              <div className="pxs_main_input">
                <label htmlFor="" className="fs_14 fw_600">
                  {words["Title"] || "Title"}{" "}
                  <span className="pxs_required">*</span>
                </label>
                <input
                  className="fs_14 fw_400"
                  type="text"
                  name="title"
                  value={newCategory.title}
                  onChange={handleInputChange}
                  placeholder={words["Enter Title Name"] || "Enter Title Name"}
                />
              </div>
            </div>

            <div className="col-12">
              <div className="pxs_userAdd_btn">
                <button
                  className="pxs_btn fs_14 fw_500"
                  onClick={handleAddOrUpdateCategory}
                  disabled={isSubmitting}
                >
                  {isEditing
                    ? isSubmitting
                      ? "Updating..."
                      : words["Update Category"] || "Update Category"
                    : isSubmitting
                      ? "Creating..."
                      : words["Create Category"] || "Create Category"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Modal>
      <Modal
        isOpen={isModalOpen == "delete"}
        onClose={closeDeleteModal}
        isDeleteModal={true}
        slug="asset"
        onDeleteConfirm={onDeleteConfirm}
      />
      <Modal
        isOpen={isModalOpen == "add Assets"}
        onClose={() => {
          setIsModalOpen("");
          setSelectedMedia(null);
          setTags([]);
          setSelCat(null);
          setIsSubmitting(false);
        }}
        title={words["Add Asset"] || "Add Asset"}
        newClass=""
      >
        <div className="row">
          <div className={selectedMedia ? "col-sm-9" : "col-12"}>
            <div className="pxs_mediaUpload_wrapper">
              <input
                type="file"
                id="media_file"
                accept="image/*, video/*"
                onChange={handleMediaUpload}
              />
              <label className="fs_12 fw_500" htmlFor="media_file">
                <span>{svg.app.upload}</span>
                <p className="fs_14 fw_500">
                  {words["Upload or drop your file here"] ||
                    "Upload or drop your file here"}
                </p>
              </label>
            </div>
          </div>

          {selectedMedia && (
            <div className="col-sm-3">
              <div className="pxs_upload_thumb">
                <button
                  className="pxs_remove_media_btn"
                  onClick={handleMediaRemove}
                >
                  {svg.app.closeIcon}
                </button>

                {selectedMedia.type.startsWith("image") ? (
                  <img
                    src={URL.createObjectURL(selectedMedia)}
                    alt="Uploaded Preview"
                    className="uploaded-media-preview"
                  />
                ) : (
                  <video
                    src={URL.createObjectURL(selectedMedia)}
                    autoPlay
                    loop
                    controls
                    controlsList="nodownload nofullscreen noremoteplayback"
                    className="uploaded-media-preview"
                  />
                )}
              </div>
            </div>
          )}

          <div className="col-12">
            <div className="pxs_main_input">
              <label className="fs_14 fw_600">
                {words["Category"] || "Category"}{" "}
                <span className="pxs_required">*</span>
              </label>
              <CustomSelect
                options={categoryOption}
                value={selCat}
                onChange={(option) => {
                  setSelCat(option);
                }}
                placeholder={words["Select category"] || "Select category"}
              />
            </div>
          </div>
          <div className="col-12">
            <div className="pxs_main_input">
              <label className="fs_14 fw_600">{words["Tag"] || "Tag"}</label>
              <CategoryEditor
                value={tags}
                onChange={(v) => {
                  setTags(v);
                }}
                placeholder={words["Please enter tag"] || "Please enter tag"}
              />
              <p className="pxs_note fs_12 fw_400 mt_10">
                <b>Note:</b> Enter a tag and press Enter or "," to add it to the
                list.
              </p>
            </div>
          </div>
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
        </div>
      </Modal>
    </>
  );
};

export default Assets;
