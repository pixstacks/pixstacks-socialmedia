"use client";
import React, { useEffect, useState, useCallback, useRef } from "react";
import svg from "@/app/assets/icons/svg";
import Loader from "@/app/components/common/Loader";
import Modal from "@/app/components/common/Modal";
import Skeleton from "@/app/components/common/Skeleton";
import Table from "@/app/components/common/Table";
import useStore from "@/store/useStore";
import { callApi, toast } from "@/utils/commanService";
import CustomSelect from "@/app/components/common/CustomSelect";
import CategoryEditor from "@/app/components/common/CategoryEditor";
import { dimensionOption } from "@/app/assets/data/constants";
import Link from "next/link";

const Templates = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};

  const [selDataId, setSelDataId] = useState("");
  const [activeTab, setActiveTab] = useState("Templates");
  const [loading, setLoading] = useState("redirect");
  const [designData, setDesignData] = useState({ data: [] });
  const [isFetchingNewPosts, setIsFetchingNewPosts] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState("");
  const [imageView, setImageView] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const [fetchData, setFetchData] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isCloning, setIsCloning] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [catData, setCatData] = useState([]);
  const [selCategoryForFilter, setSelCategoryForFilter] = useState(null);
  const [state, setState] = useState({ rowsPerPage: 100, total: 0, page: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [newDesignContent, setNewDesignContent] = useState({
    title: "",
    dimension: { width: "500px", height: "500px", layout: "Square" },
    tags: [],
    categoryId: null,
  });
  const [newCategory, setNewCategory] = useState({
    title: "",
    status: 1,
    type: "template",
  });

  const categoryOption = catData.map((d) => ({
    label: d.title,
    value: d._id,
  }));

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      setKeyword(keywordInput);
      setState((prev) => ({ ...prev, page: 1 }));
    }, 500);
    return () => clearTimeout(delayDebounce);
  }, [keywordInput]);

  useEffect(() => {
    if (fetchData) {
      if (activeTab === "Templates") getDesigns(1);
      else if (activeTab === "Category") getCategories(1);
    }
  }, [keyword, state.page, state.rowsPerPage, activeTab, selCategoryForFilter]);

  useEffect(() => {
    getD();
    setLoading("");
  }, []);

  const getD = async () => {
    try {
      await getDesigns(1);
      await getCategories(1);
      setFetchData(true);
    } catch (err) {
      console.error("Error in getD:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const getDesigns = async (page = 1, limit = 15) => {
    setIsFetchingNewPosts(true);
    try {
      let url = `editor/get-designs?page=${page}&limit=${limit}&designType=template`;
      if (selCategoryForFilter?.value) {
        url += `&categoryId=${selCategoryForFilter?.value}`;
      }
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
      console.error("Error fetching posts:", error);
    } finally {
      setIsFetchingNewPosts(false);
    }
  };

  const getCategories = async () => {
    try {
      setIsFetchingNewPosts(true);
      const response = await callApi({
        url: `admin/category/getCategory?page=${state.page}&limit=${state.rowsPerPage}&keyword=${keyword}&type=template`,
        method: "GET",
      });
      if (response.status === 1) {
        setCatData(response.data);
        setState((prev) => ({ ...prev, total: response.totalRecords }));
      }
    } catch (err) {
      console.error("API Error:", err);
    } finally {
      setIsFetchingNewPosts(false);
    }
  };

  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 &&
      !isFetchingNewPosts &&
      designData.pageCounts > designData.currentPage
    ) {
      getDesigns(designData.currentPage + 1);
    }
  }, [isFetchingNewPosts, designData]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const actionClick = async (action, index, preview) => {
    console.log(action, index, preview);
    const d = designData.data[index];
    switch (action) {
      case "setting":
        setIsEditing(true);
        setIsModalOpen("add");
        setSelDataId(d._id);
        setNewDesignContent({
          title: d.title,
          dimension: d.dimension,
          tags: d.tags || [],
          categoryId: d.categoryId,
        });
        break;

      case "delete":
        setIsModalOpen("delete");
        setSelDataId(d._id);
        break;



      case "status":
        try {
          const resp = await callApi({
            url: `editor/change-design-status`,
            method: "POST",
            data: {
              id: d._id,
              status: d.status ? 0 : 1,
            },
          });
          if (resp.status) {
            const updatedDesigns = [...designData.data];
            updatedDesigns[index].status = d.status ? 0 : 1;
            setDesignData({ ...designData, data: updatedDesigns });
            toast("Status updated successfully.", true);
          } else {
            toast(`Failed to update status: ${resp.message}`, false);
          }
        } catch (error) {
          toast("An error occurred while updating status.", false);
          console.error("Status update error:", error);
        }
        break;

      case "preview":
        setIsModalOpen("preview");
        setImageView(preview)
        break;

      case "clone":
        const clonedTemplate = {
          title: `${d.title} (Copy)`,
          dimension: d.dimension,
          categoryId: d.categoryId,
          tags: d.tags || [],
          templateId: d._id
        };
        setIsEditing(false);
        setIsCloning(true);
        setSelDataId(null);
        setNewDesignContent(clonedTemplate);
        setIsModalOpen("add");
        break;

      default:
        break;
    }
  };

  const onDeleteConfirm = async () => {
    setIsLoading(true);
    const response = await callApi({
      method: "DELETE",
      url: "editor/delete-design",
      data: { id: selDataId },
    });
    if (response.status) {
      setIsModalOpen("");
      await getDesigns(1);
    }
    setIsLoading(false);
  };

  const addNewDesign = async () => {
    if (newDesignContent.title.trim() === "") {
      return toast("Title is required", false);
    }
    if (
      !newDesignContent.categoryId ||
      newDesignContent.categoryId.trim() === ""
    ) {
      return toast("Category is required", false);
    }

    setLoading("add-template");
    let response;
    if (isEditing && selDataId) {
      const formData = new FormData();
      formData.append("target", selDataId);
      formData.append("title", newDesignContent.title);
      formData.append("tags", JSON.stringify(newDesignContent.tags));
      let resp = await callApi({
        method: "POST",
        url: "editor/update-design",
        data: formData,
        isFormdata: true,
      });
      if (resp.status) { toast("Template updated successfully.", true); setSelDataId(null); setIsEditing(false); setIsModalOpen(""); }
      else toast("Failed to update template.", false);
      setLoading("");
      return
    } else {
      response = await callApi({
        method: "POST",
        url: "editor/create-new-design",
        data: newDesignContent,
      });
    }
    if (response.status) {
      setLoading("redirect");
      if (typeof window !== "undefined") {
        window.location.href = "/admin/template/" + response.data._id;
      }
    } else {
      toast(response.message, false);
      setLoading("");
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewCategory((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditPlan = (row) => {
    setSelectedCategory(row);
    setNewCategory(row);
    setIsEditing(true);
    setIsModalOpen("add Category");
  };

  const handleUpdatePopupClose = () => {
    setIsEditing(false);
    setNewCategory({ title: "", status: 1, type: "template" });
    setSelectedCategory(null);
    setIsModalOpen("");
  };

  const handleAddOrUpdateCategory = async () => {
    const requiredFields = Object.keys(newCategory);
    if (!isEditing) {
      for (let i = 0; i < requiredFields.length; i++) {
        const value = newCategory[requiredFields[i]];
        if (!value || (typeof value === "string" && value.trim() === "")) {
          let fieldName = requiredFields[i].split("_").join(" ");
          fieldName = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
          toast(`${fieldName} is Required`, false);
          return;
        }
      }
    }
    setIsLoading(true);
    const data = isEditing
      ? { ...newCategory, target: selectedCategory._id }
      : { ...newCategory };
    data.type = "template";
    try {
      const response = await callApi({
        url: "admin/category/addUPdateCategory",
        data,
        method: "POST",
      });
      if (response.status === 1) {
        toast(
          isEditing
            ? "Category updated successfully"
            : "Category created successfully",
          true
        );
        if (isEditing) {
          setCatData((prevState) =>
            prevState.map((category) =>
              category._id === response.data._id
                ? { ...category, ...response.data }
                : category
            )
          );
        } else {
          setCatData((prevState) => [{ ...response.data }, ...prevState]);
        }
        setIsEditing(false);
        setSelectedCategory(null);
        setIsModalOpen(false);
        setNewCategory({ title: "", status: 1, type: "template" });
        getCategories();
      }
    } catch (error) {
      if (error.response?.status === 409) {
        toast("Category already exists", false);
        const existingCategory = error.response.data?.data;
        if (existingCategory) {
          setSelectedCategory(existingCategory);
          setIsEditing(true);
          setNewCategory({
            title: existingCategory.title,
            status: existingCategory.status,
          });
          setIsModalOpen(true);
        }
      } else {
        toast("An error occurred while processing your request", false);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const columns = [
    {
      header: words["S.No."] || "S.No.",
      accessor: "sno",
      className: "sno",
      render: (value, row, index) => <span>{index + 1}</span>,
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
        <button onClick={() => handleEditPlan(row)}>{svg.app.editPen}</button>
      ),
    },
  ];

  if (loading == "redirect" || isLoading) {
    return <Loader />;
  }

  return (
    <>
      <div className="pxs_page_wrapper pxs_assets_wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_page_title">
                <div className="pxs_tab_nav">
                  {["Templates", "Category"].map((tab) => (
                    <button
                      key={tab}
                      className={`fs_14 fw_400 pxs_tab_link ${activeTab === tab ? "active" : ""
                        }`}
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
                  {activeTab === "Templates" ? (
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
                    onClick={() => {
                      // ✅ Reset edit mode and form state before opening modal
                      setIsEditing(false);
                      setSelDataId(null);
                      setNewDesignContent({
                        title: "",
                        dimension: {
                          width: "500px",
                          height: "500px",
                          layout: "Square",
                        },
                        categoryId: "",
                        tags: [],
                      });

                      // ✅ Open correct modal based on active tab
                      setIsModalOpen(
                        `add${activeTab === "Category" ? " Category" : ""}`
                      );
                    }}
                    className="pxs_btn fs_14 fw_500"
                  >
                    <span>{svg.app.plus}</span>
                    {words[`Add New ${activeTab}`] || `Add New ${activeTab}`}
                  </button>
                </div>
              </div>
            </div>
            {activeTab === "Templates" && (
              <>
                <div className="col-12">
                  <div
                    className={`pxs_allDesigns_list ${isFetchingNewPosts && designData.data.length === 0
                      ? "pxs_allPost_skt"
                      : ""
                      }`}
                  >
                    {isFetchingNewPosts && designData.data.length === 0 ? (
                      [...Array(5)].map((_, index) => (
                        <Skeleton className="pxs_post_skt" key={index} />
                      ))
                    ) : designData?.data?.length > 0 ? (
                      designData.data.map((data, index) => (
                        <Design
                          key={index}
                          data={data}
                          actionClick={actionClick}
                          index={index}
                          words={words}
                        />
                      ))
                    ) : !isFetchingNewPosts ? (
                      <p>No Template found</p>
                    ) : null}
                  </div>
                </div>

                {isFetchingNewPosts && designData.data.length > 0 && (
                  <div className="col-12">
                    <div className="pxs_allDesigns_list">
                      {[...Array(5)].map((_, index) => (
                        <Skeleton className="pxs_post_skt" key={index} />
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {activeTab === "Category" && (
              <div className="col-12">
                <Table
                  newClass="pxs_categories_table"
                  columns={columns}
                  data={catData}
                  state={state}
                  setstate={setState}
                  onPageChange={(newPage) =>
                    setState((prev) => ({ ...prev, page: newPage }))
                  }
                  totalPages={Math.ceil(state.total / state.rowsPerPage)}
                  isLoading={isFetchingNewPosts}
                />
              </div>
            )}
          </div>
        </div>
      </div>
      <Modal
        isOpen={isModalOpen === "delete"}
        onClose={() => setIsModalOpen("")}
        isDeleteModal
        onDeleteConfirm={onDeleteConfirm}
        slug="template"
      />
      <Modal
        title={
          isEditing
            ? words["Update Template"] || "Update Template"
            : words["Create New Template"] || "Create New Template"
        }
        isOpen={isModalOpen === "add"}
        onClose={() => {
          setIsModalOpen("");
          setIsEditing(false);
          setIsCloning(false); // ✅ reset
          setSelDataId(null);
          setNewDesignContent({
            title: "",
            dimension: { width: "500px", height: "500px", layout: "Square" },
            categoryId: "",
            tags: [],
          });
        }}
      >
        <div className="row">
          {/* Title Field */}
          <div className="col-12">
            <div className="pxs_main_input">
              <label className="fs_14 fw_600">
                {words["Title"] || "Title"}{" "}
                <span className="pxs_required">*</span>
              </label>
              <input
                className="fs_14 fw_400"
                type="text"
                placeholder={words["Enter Title Name"] || "Enter Title Name"}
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

          {/* Dimension Field (only hidden in edit mode) */}
          {!isEditing && (
            <div className="col-12">
              <div className="pxs_main_input">
                <label className="fs_14 fw_600">
                  {words["Dimension"] || "Dimension"}{" "}
                  <span className="pxs_required">*</span>
                </label>
                <CustomSelect
                  options={dimensionOption}
                  value={dimensionOption.find(
                    (option) =>
                      option.value.width === newDesignContent.dimension.width &&
                      option.value.height ===
                      newDesignContent.dimension.height &&
                      option.value.layout === newDesignContent.dimension.layout
                  )}
                  onChange={(option) => {
                    setNewDesignContent({
                      ...newDesignContent,
                      dimension: option.value,
                    });
                  }}
                />
              </div>
            </div>
          )}

          {/* Category Field – show only if not cloning */}
          {!isEditing && !isCloning && (
            <div className="col-12">
              <div className="pxs_main_input">
                <label className="fs_14 fw_600">
                  {words["Category"] || "Category"}{" "}
                  <span className="pxs_required">*</span>
                </label>
                <CustomSelect
                  options={categoryOption}
                  value={categoryOption.find(
                    (option) => option.value === newDesignContent.categoryId
                  )}
                  onChange={(option) => {
                    setNewDesignContent({
                      ...newDesignContent,
                      categoryId: option.value,
                    });
                  }}
                  placeholder={words["Select category"] || "Select category"}
                />
              </div>
            </div>
          )}

          {/* Tag Field – show only if not cloning */}
          {!isCloning && (
            <div className="col-12">
              <div className="pxs_main_input">
                <label className="fs_14 fw_600">{words["Tag"] || "Tag"}</label>
                <CategoryEditor
                  value={newDesignContent.tags}
                  onChange={(v) => {
                    setNewDesignContent({ ...newDesignContent, tags: v });
                  }}
                  placeholder={words["Please enter tag"] || "Please enter tag"}
                />
                <p className="pxs_note fs_12 fw_400 mt_10">
                  <b>Note:</b> Enter a tag and press Enter or "," to add it to
                  the list.
                </p>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="col-12">
            <button
              onClick={addNewDesign}
              disabled={loading === "add-template"}
              className="pxs_btn fs_14 fw_500"
            >
              {loading === "add-template"
                ? words["Updating.."] ||
                (isEditing ? "Updating.." : "Creating..")
                : isEditing
                  ? words["Update"] || "Update"
                  : words["Create"] || "Create"}
            </button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={isModalOpen === "add Category"}
        onClose={handleUpdatePopupClose}
        title={
          isEditing
            ? words["Update Category"] || "Update Category"
            : words["Add Category"] || "Add Category"
        }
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
                name="title"
                value={newCategory.title}
                onChange={handleInputChange}
                placeholder={words["Enter Title Name"] || "Enter Title Name"}
              />
            </div>
          </div>
          <div className="col-12">
            <button
              onClick={handleAddOrUpdateCategory}
              className="pxs_btn fs_14 fw_500"
            >
              {isEditing
                ? words["Update Category"] || "Update Category"
                : words["Add Category"] || "Add Category"}
            </button>
          </div>
        </div>
      </Modal>
      <Modal
        isOpen={isModalOpen === "preview"}
        onClose={handleUpdatePopupClose}
      >
        <img src={imageView} alt="Preview" />
      </Modal>
    </>
  );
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

const Design = ({ words, data, actionClick = () => { }, index }) => {
  const [actionOpen, setActionOpen] = useState(false);
  const actionRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (actionRef.current && !actionRef.current.contains(event.target)) {
        setActionOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [actionOpen]);

  let dimensionString = getDimensionsString(
    data?.dimension || { height: "500px", width: "500px" }
  );
  const imageUrl = data?.files?.original?.path
    ? `${process.env.NEXT_PUBLIC_S3_PATH}${data.files.original.path}`
    : `https://placehold.co/${dimensionString}`;
  return (
    <div key={index} className="pxs_design_item">
      <div className="pxs_design_box">
        <div className="pxs_design_img">
          <img alt="design Image" src={imageUrl} />
          <input
            type="checkbox"
            checked={data.status}
            onChange={() => { actionClick("status", index) }}
            id={`temp${index}`}
          />
          <label htmlFor={`temp${index}`} className="switch">
            <span className="slider round"></span>
          </label>
          <div className="pxs_edit_view_btn_wrapper">
            <Link
              href={"/admin/template/" + data._id}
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
          <div className="pxs_design_text">
            <h6 className="fs_14 fw_600">{data.title}</h6>
          </div>
          <div className="pxs_temp_dd" ref={actionRef}>
            <button onClick={() => setActionOpen((prev) => !prev)}>
              {svg.app.actiondots}
            </button>
            <ul className={`pxs_post_action_list ${actionOpen ? "open" : ""}`}>
              <li>
                <button onClick={() => actionClick("clone", index)}>
                  <h6 className="fs_13 fw_600">clone</h6>
                </button>
              </li>

              <li>
                <button onClick={() => actionClick("setting", index)}>
                  <h6 className="fs_13 fw_600">setting</h6>
                </button>
              </li>
              <li>
                <button
                  onClick={() => actionClick("delete", index)}
                  className="pxs_temp_del"
                >
                  <h6 className="fs_13 fw_600">delete</h6>
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Templates;
