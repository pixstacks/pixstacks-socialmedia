"use client";
import svg from "@/app/assets/icons/svg";
import Loader from "@/app/components/common/Loader";
import Modal from "@/app/components/common/Modal";
import PostCard from "@/app/components/user/PostCard";
import Skeleton from "@/app/components/common/Skeleton";
import { callApi } from "@/utils/commanService";
import Link from "next/link";
import React, { useEffect, useState, useCallback } from "react";
import CustomSelect from "@/app/components/common/CustomSelect";
import useStore from "@/store/useStore";
import { SocialMedia } from "@/app/assets/data/constants";

const statusOption = [
  { label: "Pending", value: "pending" },
  { label: "Success", value: "Success" },
  { label: "Failed", value: "Failed" },
  { label: "Scheduled", value: "scheduled" },
];
const AllPost = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};
  const [actionOpen, setActionOpen] = useState(null);
  const [isLoader, setIsLoader] = useState(true);
  const [postData, setPostData] = useState({ data: [] });
  const [isFetching, setisFetching] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [postToDelete, setPostToDelete] = useState(null);
  const [selectedPlatform, setSelectedPlatform] = useState({});
  const [selectedStatus, setSelectedStatus] = useState({});
  const [keyword, setKeyword] = useState("");
  const [keyWordInput, setKeywordInput] = useState("");

  const getAllPost = async (page = 1, limit = 15) => {
    setisFetching(true);
    try {
      let url = `users/getPostList?page=${page}&limit=${limit}`;
      if (selectedPlatform?.value) url += `&platform=${selectedPlatform.value}`;
      if (keyword) url += `&keyword=${keyword}`;
      if (selectedStatus?.value) url += `&status=${selectedStatus.value}`;

      const response = await callApi({ method: "GET", url });

      if (response && response.status === 1 && Array.isArray(response.data)) {
        setPostData((prev) =>
          page === 1
            ? response
            : {
              ...response,
              data: [...prev.data, ...response.data],
            }
        );
      } else {
        console.error("Invalid response:", response);
      }
    } catch (error) {
      console.error("Error fetching posts:", error);
    } finally {
      setisFetching(false);
      setIsLoader(false);
    }
  };

  useEffect(() => {
    const h = setTimeout(() => setKeyword(keyWordInput), 500);
    return () => clearTimeout(h);
  }, [keyWordInput]);

  useEffect(() => {
    getAllPost(1);
  }, [selectedPlatform, selectedStatus, keyword]);

  const handlePostAction = (postId) => {
    setActionOpen((prevState) => (prevState === postId ? null : postId));
  };

  const openDeleteModal = (postId) => {
    setPostToDelete(postId);
    setIsModalOpen(true);
  };

  const closeDeleteModal = () => {
    setIsModalOpen(false);
    setPostToDelete(null);
  };

  const onDeleteConfirm = () => {
    deletePost(postToDelete);
    closeDeleteModal();
  };
  const deletePost = async (postId) => {
    try {
      const response = await callApi({
        method: "DELETE",
        url: `users/deletePosts`,
        data: { posts: [postId] },
      });
      if (response.status === 1) {
        setPostData((prev) => ({
          ...prev,
          data: prev.data.filter((post) => post._id !== postId),
        }));
      } else {
        console.error("Failed to delete post:", response.statusText);
      }
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  const handleChangeStatus = (option) => {
    setSelectedStatus(option);
  };

  const handleChangePlatform = (option) => {
    setSelectedPlatform(option);
  };

  const handleClearFilter = () => {
    setSelectedPlatform({});
    setSelectedStatus({});
    setKeyword("");
    setKeywordInput("");
  };

  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 &&
      !isFetching &&
      postData.pageCounts > postData.currentPage
    ) {
      getAllPost(postData.currentPage + 1);
    }
  }, [isFetching, postData]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  if (isLoader) return <Loader />;
  // console.log("postData", postData);
  return (
    <>
      <div className="pxs_page_wrapper pxs_allPost_wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_page_title">
                <h6 className="fs_18 fw_700">
                  {words["All Post"] || "All Post"}
                </h6>
                <div className="pxs_page_title_inner">
                  <CustomSelect
                    enableSearch={false}
                    options={SocialMedia}
                    value={selectedPlatform}
                    onChange={handleChangePlatform}
                    placeholder={words["Platform"] || "Platform"}
                  />
                  <CustomSelect
                    enableSearch={false}
                    options={statusOption}
                    value={selectedStatus}
                    onChange={handleChangeStatus}
                    placeholder={words["Status"] || "Status"}
                  />
                  <div className="pxs_main_input">
                    <input
                      className="fs_14 fw_400"
                      type="text"
                      placeholder={
                        words["Search Here...."] || "Search Here...."
                      }
                      value={keyWordInput}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") setKeyword(keyWordInput);
                      }}
                      onChange={(e) => setKeywordInput(e.target.value)}
                    />
                    <span className="pxs_search">{svg.app.search}</span>
                  </div>
                  <button
                    onClick={handleClearFilter}
                    className="pxs_btn fs_14 fw_500"
                  >
                    {svg.app.ClearFilter}
                    <p className="pxs_tt">
                      {words["Clear Filter"] || "Clear Filter"}
                    </p>
                  </button>
                  <Link
                    href="/user/create-post"
                    className="pxs_btn fs_14 fw_500"
                  >
                    <span>{svg.app.plus}</span>
                    {words["Single Post"] || "Single Post"}
                  </Link>
                  <Link href="/user/bulk-post" className="pxs_btn fs_14 fw_500">
                    <span>{svg.app.plus}</span>
                    {words["Bulk Post"] || "Bulk Post"}
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-12">
              <div className="pxs_allPost_list">
                {!isFetching && postData.data.length === 0 ? (
                  <p>No posts found</p>
                ) : (
                  postData.data.map((post, index) => {
                    const platforms = post?.socialMediaAccounts
                      ? post.socialMediaAccounts.map((account) => ({
                        type: account.type,
                      }))
                      : [];
                    return (
                      <PostCard
                        key={`${post?._id}-${index}`}
                        post={post}
                        platforms={platforms}
                        actionOpen={actionOpen}
                        handlePostAction={handlePostAction}
                        openDeleteModal={openDeleteModal}
                        words={words}
                      />
                    );
                  })
                )}
              </div>

              {isFetching && (
                <div className="pxs_allPost_list pxs_allPost_skt">
                  {[...Array(5)].map((_, index) => (
                    <Skeleton className="pxs_post_skt" key={index} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={closeDeleteModal}
        isDeleteModal={true}
        onDeleteConfirm={onDeleteConfirm}
      />
    </>
  );
};

export default AllPost;
