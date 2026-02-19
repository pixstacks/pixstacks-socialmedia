"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
import svg from "@/app/assets/icons/svg";
import Modal from "@/app/components/common/Modal";
import Skeleton from "@/app/components/common/Skeleton";
import CustomSelect from "@/app/components/common/CustomSelect";
import { callApi, toast } from "@/utils/commanService";
import useStore from "@/store/useStore";
import Loader from "@/app/components/common/Loader";

const Page = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const router = useRouter();

  const [designData, setDesignData] = useState({ data: [] });
  const [catData, setCatData] = useState([]);
  const [selCategoryForFilter, setSelCategoryForFilter] = useState(null);
  const [keyWordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [isFetching, setIsFetching] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState("");
  const [selDataId, setSelDataId] = useState("");
  const [isLoader, setIsLoader] = useState(true);
  const [loading, setLoading] = useState("");
  const [newDesignContent, setNewDesignContent] = useState({ title: "" });

  const [userAccess, setUserAccess] = useState({
    ai_image_generate: false,
    ai_text_generate: false,
    editor_access: false,
  });

  const categoryOptions = [
    { label: "All", value: null },
    ...catData.map((d) => ({ label: d.title, value: d._id })),
  ];

  // Debounced search
  useEffect(() => {
    const timeout = setTimeout(() => setKeyword(keyWordInput), 500);
    return () => clearTimeout(timeout);
  }, [keyWordInput]);

  // Fetch user access
  const checkUserAccess = async () => {
    try {
      const resp = await callApi({
        method: "Post",
        data: {},
        url: "users/checkUserAccess",
      });
      if (resp?.status === 1 && resp?.data?.access) {
        const access = resp.data.access;
        Cookies.set("editorAccess", access.editor_access);
        setUserAccess(access);
      }
    } catch (error) {
      console.error("Error fetching user access:", error);
      toast("Error fetching user access.", false);
    } finally {
      setIsLoader(false);
    }
  };

  // Fetch designs
  const getDesigns = async (page = 1, limit = 15) => {
    setIsFetching(true);
    try {
      let url = `editor/get-designs?page=${page}&limit=${limit}&designType=template`;
      if (keyword) url += `&keyword=${keyword}`;
      if (selCategoryForFilter?.value)
        url += `&categoryId=${selCategoryForFilter.value}`;

      const response = await callApi({ method: "GET", url });
      if (response?.data) {
        setDesignData((prev) =>
          page === 1
            ? response
            : { ...response, data: [...prev.data, ...response.data] }
        );
      }
    } catch (error) {
      console.error("Error fetching designs:", error);
    } finally {
      setIsFetching(false);
    }
  };

  // Fetch categories
  const getCategories = async () => {
    try {
      const res = await callApi({
        method: "GET",
        url: `admin/category/getCategory?page=1&limit=200&keyword=${keyword}&type=template`,
      });
      if (res?.status === 1) {
        setCatData(res.data);
      }
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  // Infinite scroll handler
  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 &&
      !isFetching &&
      designData.pageCounts > designData.currentPage
    ) {
      getDesigns(designData.currentPage + 1);
    }
  }, [isFetching, designData]);

  const closeModal = () => {
    setIsModalOpen("");
    setSelDataId(null);
  };

  const addNewDesign = async () => {

    setLoading("add-design");
    try {
      const res = await callApi({
        method: "POST",
        url: "editor/use-template",
        data: { title: newDesignContent.title, templateId: selDataId },
      });

      if (res?.status === 1) {
        window.location.href = `/user/design/${res.data._id}`;
      }else{
        toast(res?.message || "Failed to create design.", false);
      }
    } catch (err) {
      console.error("Error creating design:", err);
      toast("Failed to create design.", false);
    } finally {
      setLoading("");
    }
  };

  const actionClick = (action, index) => {
    const template = designData.data[index];
    if (action === "use") {
      setSelDataId(template._id);
      setIsModalOpen("use");
    }
  };

  // Effects
  useEffect(() => {
    checkUserAccess();
    getCategories();
  }, []);

  useEffect(() => {
    getDesigns(1);
  }, [keyword, selCategoryForFilter]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  if (isLoader) return <Loader />;

  return (
    <>
      <div className="pxs_page_wrapper pxs_designs_wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_page_title">
                <h6 className="fs_18 fw_700">
                  {words["Templates"] || "Templates"}
                </h6>
                <div className="pxs_page_title_inner">
                  <CustomSelect
                    options={categoryOptions}
                    value={selCategoryForFilter}
                    onChange={setSelCategoryForFilter}
                    placeholder={words["Select category"] || "Select category"}
                  />
                  <div className="pxs_main_input">
                    <input
                      className="fs_14 fw_400"
                      type="text"
                      placeholder={
                        words["Search Here...."] || "Search Here...."
                      }
                      value={keyWordInput}
                      onChange={(e) => setKeywordInput(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && setKeyword(keyWordInput)
                      }
                    />
                    <span className="pxs_search">{svg.app.search}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Templates Section */}
            <div className="col-12">
              <div className="pxs_allDesigns_list">
                {designData.data.length > 0 ? (
                  designData.data.map((template, index) => (
                    <Design
                      key={index}
                      data={template}
                      index={index}
                      actionClick={actionClick}
                    />
                  ))
                ) : !isFetching ? (
                  <p>No Template found</p>
                ) : null}
              </div>
            </div>

            {/* Skeleton Loaders */}
            {isFetching && (
              <div className="col-12">
                <div className="pxs_allDesigns_list">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Skeleton key={i} className="pxs_post_skt" />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Use Template Modal */}
      <Modal
        isOpen={isModalOpen === "use"}
        onClose={closeModal}
        title="Create Design"
      >
        <div className="row">
          <div className="col-12">
            <div className="pxs_main_input">
              <label className="fs_14 fw_600">Title</label>
              <input
                type="text"
                className="fs_14 fw_400"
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
            <button onClick={addNewDesign} className="pxs_btn fs_14 fw_500">
              {words[loading === "add-design" ? "Creating..." : "Create"] ||
                (loading === "add-design" ? "Creating..." : "Create")}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};

// Template Card
const Design = ({ data, index, actionClick }) => {
  const [toggle, setToggle] = useState(false);
  const imageUrl = data?.files?.original?.path
    ? `${process.env.NEXT_PUBLIC_S3_PATH}${data.files.original.path}`
    : "/images/placeholder_img.svg";

  return (
    <div className="pxs_design_item">
      <div className="pxs_design_box">
        <div className="pxs_design_img">
          <img src={imageUrl} alt="Template" />
          <div className="pxs_temp_action">
            <a
              className="pxs_btn fs_14 fw_400"
              onClick={() => actionClick("use", index)}
            >
              Use This Template
            </a>
          </div>
        </div>
        <div className="pxs_design_body">
          <h6 className="fs_14 fw_600">{data.title}</h6>
        </div>
      </div>
    </div>
  );
};

export default Page;
