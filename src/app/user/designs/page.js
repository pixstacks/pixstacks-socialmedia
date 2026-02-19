"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";

import svg from "@/app/assets/icons/svg";
import Loader from "@/app/components/common/Loader";
import Modal from "@/app/components/common/Modal";
import Skeleton from "@/app/components/common/Skeleton";
import CustomSelect from "@/app/components/common/CustomSelect";
import { callApi, toast } from "@/utils/commanService";
import useStore from "@/store/useStore";
import { dimensionOption } from "@/app/assets/data/constants";
import Link from "next/link";


const Page = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const router = useRouter();

  const [designData, setDesignData] = useState({
    data: [],
    currentPage: 1,
    pageCounts: 1,
  });
  const [isLoader, setIsLoader] = useState(true);
  const [loading, setLoading] = useState("");
  const [isModalOpen, setIsModalOpen] = useState("");
  const [imageView, setImageView] = useState("");
  const [keyWordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [selDataId, setSelDataId] = useState("");
  const [isFetching, setIsFetching] = useState(false);

  const [newDesignContent, setNewDesignContent] = useState({
    title: "",
    dimension: dimensionOption[0].value,
  });

  const [userAccess, setUserAccess] = useState({
    ai_image_generate: false,
    ai_text_generate: false,
    editor_access: false,
  });

  useEffect(() => {
    const fetchAccess = async () => {
      try {
        const resp = await callApi({
          method: "Post",
          data: {},
          url: "users/checkUserAccess",
        });
        if (resp?.status === 1 && resp.data?.access) {
          const access = resp.data.access;
          Cookies.set("editorAccess", access.editor_access);
          setUserAccess(access);
        }
      } catch (error) {
        toast("Error fetching user data.", false);
      } finally {
        setIsLoader(false);
      }
    };
    fetchAccess();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => setKeyword(keyWordInput), 500);
    return () => clearTimeout(delayDebounce);
  }, [keyWordInput]);

  useEffect(() => {
    getDesigns(1);
  }, [keyword]);

  const getDesigns = async (page = 1, limit = 15) => {
    setIsFetching(true);
    try {
      let url = `editor/get-designs?page=${page}&limit=${limit}&designType=designs`;
      if (keyword) url += `&keyword=${keyword}`;
      const response = await callApi({ method: "GET", url });
      if (response.data) {
        setDesignData((prev) =>
          page === 1
            ? response
            : { ...response, data: [...prev.data, ...response.data] }
        );
      }
    } catch (error) {
      toast("Error fetching designs", false);
    } finally {
      setIsFetching(false);
    }
  };

  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 &&
      !isFetching &&
      designData.pageCounts > designData.currentPage
    ) {
      getDesigns(designData.currentPage + 1);
    }
  }, [designData, isFetching]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const closeModal = () => {
    setIsModalOpen("");
    setSelDataId("");
  };

  const onDeleteConfirm = async () => {
    try {
      const response = await callApi({
        method: "DELETE",
        url: "editor/delete-design",
        data: { id: selDataId },
      });
      if (response.status) {
        getDesigns(1);
        closeModal();
      }
    } catch {
      toast("Failed to delete design", false);
    }
  };

  const addNewDesign = async () => {
    // if (!userAccess.editor_access)
    //   return toast("You do not have access to the editor.", false);
    if (!newDesignContent.title.trim())
      return toast("Title is required", false);

    setLoading("add-design");
    try {
      const response = await callApi({
        method: "POST",
        url: "editor/create-new-design",
        data: newDesignContent,
      });
      if (response.status) {
        window.location.href = `/user/design/${response.data._id}`;
      } else {
        toast(response.message, false);
      }
    } finally {
      setLoading("");
    }
  };

  const actionClick = (action, index, preview) => {
    const design = designData.data[index];
    switch (action) {
      case "delete":
        setSelDataId(design._id);
        setIsModalOpen("delete");
        break;
      case "edit":
        if (!userAccess.editor_access) {
          toast("You do not have access to the editor.", false);
        } else {
          window.location.href = `/user/design/${design._id}`;
        }
        break;
      case "preview":
        setIsModalOpen("preview");
        setImageView(preview)
        break;
    }
  };


  function getDimensionsString(dimensions) {
    if (!dimensions) return "0x0";
    // Convert width and height to strings if they exist
    const widthStr = dimensions.width?.toString() || "0";
    const heightStr = dimensions.height?.toString() || "0";
    // Remove "px" if present and parse as integer
    const width = parseInt(widthStr.replace("px", ""), 10) || 0;
    const height = parseInt(heightStr.replace("px", ""), 10) || 0;
    return `${width}x${height}`;
  }

  if (isLoader) return <Loader />;

  return (
    <>
      <div className="pxs_page_wrapper pxs_designs_wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_page_title">
                <h6 className="fs_18 fw_700">
                  {words["All Designs"] || "All Designs"}
                </h6>
                <div className="pxs_page_title_inner">
                  <div className="pxs_main_input">
                    <input
                      className="fs_14 fw_400"
                      type="text"
                      placeholder={
                        words["Search Here...."] || "Search Here...."
                      }
                      value={keyWordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                    />
                    <span className="pxs_search">{svg.app.search}</span>
                  </div>
                  <button
                    onClick={() => setIsModalOpen("add")}
                    className="pxs_btn fs_14 fw_500"
                  >
                    <span>{svg.app.plus}</span>
                    {words["Create New"] || "Create New"}
                  </button>
                </div>
              </div>
            </div>

            <div className="col-12">
              <div
                className={`pxs_allDesigns_list ${isFetching ? "pxs_allPost_skt" : ""
                  }`}
              >
                {isFetching && designData.data.length === 0 ? (
                  [...Array(5)].map((_, i) => (
                    <Skeleton key={i} className="pxs_post_skt" />
                  ))
                ) : designData.data.length ? (
                  designData.data.map((design, index) => {
                    const dimension = getDimensionsString(design.dimension);
                    const imageUrl = design.files?.original?.path
                      ? `${process.env.NEXT_PUBLIC_S3_PATH}${design.files.original.path}`
                      : `https://placehold.co/${dimension}`;

                    return (
                      <div key={design._id} className="pxs_design_item">
                        <div className="pxs_design_box">
                          <div className="pxs_design_img">
                            <img alt="Design" src={imageUrl} />

                            <div className="pxs_edit_view_btn_wrapper">
                              <Link
                                href={`/user/design/${design._id}`}
                                className="pxs_temp_edit pxs_btn"
                              >
                                {svg.app.editPen}
                              </Link>
                              <a
                                onClick={() => actionClick("preview", index, imageUrl)}
                                className="pxs_temp_edit pxs_btn"
                              >
                                {svg.app.vieweye}
                              </a>
                            </div>
                          </div>
                          <div className="pxs_design_body">
                            <h6 className="fs_14 fw_600">{design.title}</h6>
                            <button
                              onClick={() => actionClick("delete", index)}
                              className="pxs_temp_del"
                            >
                              {svg.app.delete}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p>No posts found</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Modal
        isOpen={isModalOpen === "preview"}
        onClose={closeModal}
      >
        <img src={imageView} alt="Preview" />
      </Modal>
      {/* Delete Modal */}
      <Modal
        isOpen={isModalOpen === "delete"}
        onClose={closeModal}
        isDeleteModal
        onDeleteConfirm={onDeleteConfirm}
      />

      {/* Add Design Modal */}
      <Modal
        isOpen={isModalOpen === "add"}
        onClose={closeModal}
        title={words["Create Design"] || "Create Design"}
      >
        <div className="row">
          <div className="col-12">
            <div className="pxs_main_input">
              <label className="fs_14 fw_600">
                {words["Title"] || "Title"}{" "}
                <span className="pxs_required">*</span>
              </label>
              <input
                className="fs_14 fw_400"
                type="text"
                placeholder={words["Enter Title"] || "Enter Title"}
                value={newDesignContent.title}
                onChange={(e) =>
                  setNewDesignContent({
                    ...newDesignContent,
                    title: e.target.value,
                  })
                }
              />
            </div>
          </div>
          <div className="col-12">
            <div className="pxs_main_input">
              <label className="fs_14 fw_600">
                {words["Layout"] || "Layout"}{" "}
                <span className="pxs_required">*</span>
              </label>
              <CustomSelect
                options={dimensionOption}
                value={dimensionOption.find(
                  (opt) =>
                    JSON.stringify(opt.value) ===
                    JSON.stringify(newDesignContent.dimension)
                )}
                onChange={(option) =>
                  setNewDesignContent({
                    ...newDesignContent,
                    dimension: option.value,
                  })
                }
              />
            </div>
          </div>
          <div className="col-12">
            <button
              onClick={addNewDesign}
              className="pxs_btn fs_14 fw_500"
              disabled={loading === "add-design"}
            >
              {loading === "add-design"
                ? words["Creating.."] || "Creating.."
                : words["Create"] || "Create"}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default Page;
