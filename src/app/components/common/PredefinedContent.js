"use client";
import React, { useEffect, useState } from "react";
import CustomSelect from "./CustomSelect";
import svg from "@/app/assets/icons/svg";
import Table from "./Table";
import { callApi, toast } from "@/utils/commanService";
import Modal from "./Modal";
import useStore from "@/store/useStore";
import Loader from "./Loader";

const PredefinedContent = () => {
  const { userdata, selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const [keyword, setKeyword] = useState("");
  const [keywordInput, setKeywordInput] = useState("");
  const [predefinedContent, setPredefinedContent] = useState({ data: [] });
  const [isLoader, setIsLoader] = useState(true);
  const [isFetching, setisFetching] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedDeleteItem, setSelectedDeleteItem] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("User");
  useEffect(() => {
    setActiveTab(userdata?.role || "User");
  }, []);
  const [selectedViewContent, setSelectedViewContent] = useState({
    title: "",
    description: "",
    status: "Active",
  });
  const [newContent, setNewContent] = useState({
    title: "",
    description: "",
    target: null,
    status: "Active",
  });

  const [state, setState] = useState({
    rowsPerPage: 10,
    total: 0,
    page: 1,
  });
  const getContentList = async () => {
    setisFetching(true);
    try {
      const response = await callApi({
        method: "GET",
        url: `users/getpredefinedcontent?page=${state.page}&limit=${state.rowsPerPage}&keyword=${keyword}&contentType=${activeTab}`,
      });
      if (response.status === 1 && typeof response.data === "object") {
        setPredefinedContent(response);
        setState({ ...state, total: response.totalRecords });
      }
    } catch (err) {
      console.error("Failed to fetch content:", err);
    } finally {
      setisFetching(false);
      setIsLoader(false);
    }
  };

  useEffect(() => {
    getContentList();
  }, [keyword, state.page, state.rowsPerPage, activeTab]);

  useEffect(() => {
    const h = setTimeout(() => {
      setKeyword(keywordInput);
    }, 1000);
    return () => {
      clearTimeout(h);
    };
  }, [keywordInput]);
  const handleTableRow = (selectedOption) => {
    setState((prev) => ({
      ...prev,
      rowsPerPage: selectedOption.value,
      page: 1,
    }));
  };
  const handleEditContent = (row) => {
    setIsEditing(true);
    setIsModalOpen(true);
    setNewContent({
      title: row.title,
      description: row.description,
      target: row._id,
      status: row.status,
    });
  };

  const handleDeleteContent = (row) => {
    setSelectedDeleteItem(row);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSelectedDeleteItem(null);
  };

  const deleteContent = async () => {
    if (!selectedDeleteItem) return;
    setisFetching(true);
    try {
      const response = await callApi({
        url: `users/deletePredefinedContent?target=${selectedDeleteItem._id}`,
        method: "DELETE",
      });
      if (response.status === 1) {
        toast("Deleted successfully.", true);
        setIsDeleteModalOpen(false);
        setSelectedDeleteItem(null);
        getContentList();
      } else {
        toast(response.message || "Failed to delete.", false);
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast("Something went wrong while deleting.", false);
    } finally {
      setisFetching(false);
    }
  };

  const handleViewContent = (row) => {
    setSelectedViewContent({
      title: row.title,
      description: row.description,
    });
    setIsViewModalOpen(true);
  };

  const changeContentStatus = async (id, newStatus) => {
    try {
      const response = await callApi({
        method: "POST",
        url: "admin/updatePredefinedStatus",
        data: { _id: id, status: !newStatus },
      });
      if (response.status === 1) {
        console.log("running");
        let newData = predefinedContent.data.map((d) =>
          d._id == id ? { ...d, status: !d.status } : d
        );
        console.log("newData", newData);
        setPredefinedContent({ ...predefinedContent, data: newData });
      }
    } catch (err) {
      console.error("Status update error:", err);
    }
  };
  const handleAddToUser = async (row) => {
    const response = await callApi({
      url: "users/copyPredefinedContent",
      method: "POST",
      data: {
        userId: userdata.id,
        contentId: row._id,
      },
    });
    if (response.status) {
      setPredefinedContent({
        ...predefinedContent,
        data: [response.data, ...predefinedContent.data],
      });
      setActiveTab("User");
    }
  };
  const [loading, setLoading] = useState("");
  const handleAddOrUpdateContent = async () => {
    const { title, description, target } = newContent;
    if (!title || !description) {
      return toast("Title and Content are required.", false);
    }
    setLoading("create-update");
    try {
      const response = await callApi({
        url: "users/createpredefinedContent",
        method: "POST",
        data: {
          title,
          description,
          status: newContent.status,
          ...(target ? { target } : {}),
        },
      });
      if (response.status === 1) {
        toast(response.message, true);
        setIsModalOpen(false);
        setNewContent({
          title: "",
          description: "",
          target: null,
          status: "Active",
        });
        setLoading("");
        if (target) {
          setPredefinedContent((prev) => ({
            ...prev,
            data: prev.data.map((d) => (d._id === target ? response.data : d)),
          }));
        } else {
          getContentList();
        }
      } else {
        toast(response.message || "Failed to save content.", false);
      }
    } catch (err) {
      toast("Something went wrong while saving.", false);
    } finally {
      setisFetching(false);
    }
  };
  const filterTableColumns = () => {
    let columns = [
      {
        header: words["S.No."] || "S.No.",
        accessor: "sno",
        className: "sno",
        render: (value, row, index) => (
          <span className="fs_14">{(state.page - 1) * 10 + index + 1}</span>
        ),
      },
      {
        header: words["Title"] || "Title",
        accessor: "title",
        className: "title",
        render: (value, row) => <h6 className="fs_14 fw_500">{row.title}</h6>,
      },
      {
        header: words["Content"] || "Content",
        accessor: "content",
        className: "content",
        render: (value, row) => (
          <p className="fs_14 fw_400">{row.description}</p>
        ),
      },
      {
        header: words["Actions"] || "Actions",
        accessor: "actions",
        className: "action",
        render: (value, row) => {
          const isOwner =
            (userdata.role === "Admin" && row.role === "Admin") ||
            (userdata.role === "User" && row.role === "User");
          return (
            <>
              <button onClick={() => handleViewContent(row)}>
                {svg.app.vieweye}
              </button>
              {userdata.role === "User" && row.role === "Admin" ? (
                <button onClick={() => handleAddToUser(row)}>
                  {svg.app.plus}
                </button>
              ) : null}
              {isOwner && (
                <>
                  <button onClick={() => handleEditContent(row)}>
                    {svg.app.editPen}
                  </button>
                  <button onClick={() => handleDeleteContent(row)}>
                    {svg.app.delete}
                  </button>
                </>
              )}
            </>
          );
        },
      },
    ];
    if (userdata.role == activeTab) {
      columns.splice(3, 0, {
        header: words["Status"] || "Status",
        accessor: "status",
        className: "status",
        render: (value, row) => {
          const isOwner =
            (userdata.role === "Admin" && row.role === "Admin") ||
            (userdata.role === "User" && row.role === "User");
          return isOwner ? (
            <>
              <input
                id={`user_status_${row._id}`}
                type="checkbox"
                checked={row.status}
                onChange={() => changeContentStatus(row._id, row.status)}
              />
              <label htmlFor={`user_status_${row._id}`} className="switch">
                <span className="slider round"></span>
              </label>
            </>
          ) : (
            <span className="fs_14 fw_400">{row.status}</span>
          );
        },
      });
    }
    return columns;
  };

  const filterTableData = () => {
    let filterData =
      predefinedContent.data[activeTab === "User" ? "user" : "admin"];
    return filterData;
  };

  if (isLoader) return <Loader />;

  return (
    <>
      <div className="col-12">
        <div className="pxs_page_title">
          <h6 className="fs_18 fw_700">
            {words["Manage Predefined Content"] || "Manage Predefined Content"}
          </h6>
          <div className="pxs_page_title_inner">
            <div className="pxs_main_input pxs_row_select">
              <span className="fs_14 fw_400">
                {words["Rows Per Page"] || "Rows Per Page"}
              </span>
              <CustomSelect
                options={[
                  { label: "10", value: 10 },
                  { label: "20", value: 20 },
                  { label: "50", value: 50 },
                ]}
                value={{
                  label: state.rowsPerPage,
                  value: state.rowsPerPage,
                }}
                onChange={handleTableRow}
                enableSearch={false}
              />
            </div>
            <div className="pxs_main_input">
              <input
                className="fs_14 fw_400"
                type="text"
                placeholder={words["Search Here...."] || "Search Here...."}
                value={keywordInput}
                onChange={(e) => {
                  setKeywordInput(e.target.value);
                }}
              />
              <span className="pxs_search">{svg.app.search}</span>
            </div>
            <button
              className="pxs_btn fs_14 fw_400"
              onClick={() => {
                setIsEditing(false);
                setNewContent({
                  title: "",
                  description: "",
                  target: null,
                  status: "Active",
                });
                setIsModalOpen(true);
              }}
            >
              <span>{svg.app.plus}</span>
              {words["Create New"] || "Create New"}
            </button>
          </div>
        </div>
      </div>
      {userdata.role === "User" && (
        <div className="col-12">
          <div className="pxs_predefined_tab">
            <button
              className={`pxs_tab_link fs_14 fw_400 ${
                activeTab === "User" ? "active" : ""
              }`}
              onClick={() => {
                setActiveTab("User");
                setState((prev) => ({ ...prev, page: 1, total: 0 }));
              }}
            >
              {words["My Content"] || "My Content"}
            </button>
            <button
              className={`pxs_tab_link fs_14 fw_400 ${
                activeTab === "Admin" ? "active" : ""
              }`}
              onClick={() => {
                setActiveTab("Admin");
                setState((prev) => ({ ...prev, page: 1, total: 0 }));
              }}
            >
              {words["Admin Content"] || "Admin Content"}
            </button>
          </div>
        </div>
      )}
      <div className="col-12">
        <Table
          newClass={
            activeTab !== "User" && userdata.role == "User"
              ? "pxs_predefined_adminTable"
              : "pxs_predefined_table"
          }
          columns={filterTableColumns()}
          data={predefinedContent.data}
          state={state}
          setstate={setState}
          onPageChange={""}
          totalPages={Math.ceil(state.total / state.rowsPerPage)}
          isLoading={isFetching}
        />
      </div>
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          isEditing
            ? words["Edit"] || "Edit"
            : words["Create New"] || "Create New"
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
                type="text"
                value={newContent.title}
                onChange={(e) =>
                  setNewContent({ ...newContent, title: e.target.value })
                }
                placeholder={words["Enter Title Name"] || "Enter Title Name"}
              />
            </div>
          </div>
          <div className="col-12">
            <div className="pxs_main_input">
              <label className="fs_14 fw_600">
                {words["Content"] || "Content"}{" "}
                <span className="pxs_required">*</span>
              </label>
              <textarea
                value={newContent.description}
                onChange={(e) =>
                  setNewContent({
                    ...newContent,
                    description: e.target.value,
                  })
                }
                placeholder={words["Content"] || "Content"}
              />
            </div>
          </div>
          <div className="col-12">
            <button
              disabled={loading == "create-update"}
              className="pxs_btn fs_14 fw_500"
              onClick={handleAddOrUpdateContent}
            >
              {isEditing
                ? loading !== "create-update"
                  ? words["Update Content"] || "Update Content"
                  : "Updating..."
                : loading !== "create-update"
                ? words["Create Content"] || "Create Content"
                : "Creating..."}
            </button>
          </div>
        </div>
      </Modal>
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => setIsViewModalOpen(false)}
        title={selectedViewContent.title}
      >
        {" "}
        <p>{selectedViewContent.description}</p>
      </Modal>
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={closeDeleteModal}
        isDeleteModal
        onDeleteConfirm={deleteContent}
      />
    </>
  );
};
export default PredefinedContent;
