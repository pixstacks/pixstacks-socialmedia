"use client";
import React, { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";

import svg from "@/app/assets/icons/svg";
import Loader from "@/app/components/common/Loader";
import Modal from "@/app/components/common/Modal";
import PostCard from "@/app/components/user/PostCard";
import Skeleton from "@/app/components/common/Skeleton";
import Tabs from "@/app/components/common/Tabs";

import FacebookCard from "@/app/components/user/FacebookCard";
import InstagramCard from "@/app/components/user/InstagramCard";
import LinkedinCard from "@/app/components/user/LinkedinCard";
import YoutubeCard from "@/app/components/user/YoutubeCard";
import PinterestCard from "@/app/components/user/PinterestCard";

import useStore from "@/store/useStore";
import { callApi } from "@/utils/commanService";
import RedditCard from "@/app/components/user/RedditCard";

const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_PATH;

const Draft = () => {
  const store = useStore();
  const { selectedLang } = store;
  const words = selectedLang?.words || {};

  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [isFetching, setIsFetching] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [actionOpen, setActionOpen] = useState(null);
  const [selectAll, setSelectAll] = useState(false);
  const [selectedPosts, setSelectedPosts] = useState([]);
  const [isDeleteModal, setIsDeleteModal] = useState(false);
  const [isPreviewModal, setIsPreviewModal] = useState(false);
  const [postPreview, setPostPreview] = useState(null);

  const scrollRef = useRef(null);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
      setPage(1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch posts
  const getAllPost = async (keyword = "") => {
    setIsFetching(true);
    try {
      const response = await callApi({
        method: "GET",
        url: `users/getPostList?page=${page}&limit=15&type=draft&keyword=${encodeURIComponent(
          keyword
        )}`,
      });

      if (response?.data) {
        setPosts((prev) =>
          page === 1 ? response.data : [...prev, ...response.data]
        );
        setHasMore(response.data.length >= 15);
      }
    } catch (error) {
      console.error("Failed to fetch posts:", error);
    } finally {
      setIsFetching(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    getAllPost(debouncedSearchTerm);
  }, [page, debouncedSearchTerm]);

  // Infinite Scroll
  const handleScroll = useCallback(() => {
    const scrollPosition =
      window.innerHeight + document.documentElement.scrollTop;
    const bottomPosition = document.documentElement.offsetHeight;

    if (scrollPosition >= bottomPosition - 100 && !isFetching && hasMore) {
      setPage((prev) => prev + 1);
    }
  }, [isFetching, hasMore]);

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setPosts([]);
    setPage(1);
  };

  const handlePostAction = (postId) =>
    setActionOpen((prev) => (prev === postId ? null : postId));

  const openPreviewModal = (postId) => {
    const post = posts.find((p) => p._id === postId);
    setPostPreview(post);
    setIsPreviewModal(true);
  };

  const closePreviewModal = () => {
    setIsPreviewModal(false);
    setPostPreview(null);
  };

  const openDeleteModal = () => setIsDeleteModal(true);
  const closeDeleteModal = () => {
    setIsDeleteModal(false);
    setSelectedPosts([]);
  };

  const deletePost = async (postId) => {
    try {
      const response = await callApi({
        method: "DELETE",
        url: `users/deletePost?target=${postId}`,
      });

      if (response.status === 1) {
        setPosts((prev) => prev.filter((post) => post._id !== postId));
      }
    } catch (error) {
      console.error("Error deleting post:", error);
    }
  };

  const deleteSelectedPosts = async () => {
    try {
      const response = await callApi({
        method: "DELETE",
        url: `users/deletePosts`,
        data: { posts: selectedPosts },
      });

      if (response.status === 1) {
        setPosts((prev) =>
          prev.filter((post) => !selectedPosts.includes(post._id))
        );
        setSelectedPosts([]);
        setSelectAll(false);
      }
    } catch (error) {
      console.error("Error deleting selected posts:", error);
    }
  };

  const handlePostSelection = (postId) => {
    setSelectedPosts((prev) =>
      prev.includes(postId)
        ? prev.filter((id) => id !== postId)
        : [...prev, postId]
    );
  };

  const handleSelectAll = () => {
    const newSelectAll = !selectAll;
    setSelectAll(newSelectAll);
    setSelectedPosts(newSelectAll ? posts.map((p) => p._id) : []);
  };

  const handlePostNow = (type) => {
    store.update("selectedPosts", selectedPosts);
    store.update("selectedPostsType", type);
  };

  const DraftPosts = posts.filter((post) => post?.type === "draft");

  const accounts =
    postPreview?.socialMediaAccounts?.length > 0
      ? postPreview.socialMediaAccounts
      : [{ _id: "default_facebook", type: "facebook" }];

  const previewTabs = accounts.map((account) => ({
    title: (
      <span className={account.type || "facebook"}>
        {svg.app[account.type] || svg.app.facebook}
      </span>
    ),
    content: (
      <div className={`pxs_PostPreview_box ${account.type}`}>
        {account.type === "facebook" ? (
          <FacebookCard {...previewProps()} />
        ) : account.type === "instagram" ? (
          <InstagramCard {...previewProps()} />
        ) : account.type === "linkedin" ? (
          <LinkedinCard {...previewProps()} />
        ) : account.type === "youtube" ? (
          <YoutubeCard {...previewProps()} />
        ) : account.type === "pinterest" ? (
          <PinterestCard {...previewProps()} />
        ) : account.type === "reddit" ? (
          <RedditCard {...previewProps()} />
        ) : null}
      </div>
    ),
    key: account._id,
  }));

  function previewProps() {
    return {
      selectedCaption: postPreview?.text,
      selectedMedia: postPreview,
      S3_ENDPOINT,
    };
  }

  if (loading) return <Loader />;

  return (
    <>
      <div className="pxs_page_wrapper pxs_draftPost_wrapper">
        <div className="container-fluid">
          <div className="row">
            <div className="col-12">
              <div className="pxs_page_title">
                <h6 className="fs_18 fw_700">
                  {words["Draft Posts"] || "Draft Posts"}
                </h6>
                <div className="pxs_page_title_inner">
                  {DraftPosts.length > 1 && (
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
                  <div className="pxs_main_input">
                    <input
                      className="fs_14 fw_400"
                      type="text"
                      placeholder={
                        words["Search Here...."] || "Search Here...."
                      }
                      value={searchTerm}
                      onChange={handleSearchChange}
                    />
                    <span className="pxs_search">{svg.app.search}</span>
                  </div>
                  <button
                    className="fs_14 fw_500 pxs_btn btn_red"
                    onClick={openDeleteModal}
                    disabled={selectedPosts.length === 0}
                  >
                    {words["Delete"] || "Delete"}
                  </button>
                  <Link
                    href="/user/draft/bulk-post"
                    onClick={() => handlePostNow("post")}
                    className={`fs_14 fw_500 pxs_btn btn_purple ${
                      selectedPosts.length === 0 ? "disabled" : ""
                    }`}
                  >
                    {words["Post Now"] || "Post Now"}
                  </Link>
                  <Link
                    href="/user/draft/bulk-post"
                    onClick={() => handlePostNow("schedule")}
                    className={`fs_14 fw_500 pxs_btn ${
                      selectedPosts.length === 0 ? "disabled" : ""
                    }`}
                  >
                    {selectedPosts.length > 1
                      ? words["Bulk Schedule"] || "Bulk Schedule"
                      : words["Schedule Post"] || "Schedule Post"}
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-12">
              <div className="pxs_allPost_list">
                {isFetching && page === 1 ? (
                  [...Array(5)].map((_, i) => (
                    <Skeleton className="pxs_post_skt" key={i} />
                  ))
                ) : DraftPosts.length === 0 ? (
                  <p>No posts found</p>
                ) : (
                  DraftPosts.map((post, i) => (
                    <PostCard
                      key={`${post?._id}-${i}`}
                      post={post}
                      actionOpen={actionOpen}
                      handlePostAction={handlePostAction}
                      deletePost={deletePost}
                      openDeleteModal={openDeleteModal}
                      openPreviewModal={openPreviewModal}
                      handlePostSelection={handlePostSelection}
                      isSelected={selectedPosts.includes(post._id)}
                      words={words}
                    />
                  ))
                )}
              </div>

              {isFetching && page > 1 && (
                <div className="pxs_allPost_list pxs_allPost_skt">
                  {[...Array(5)].map((_, i) => (
                    <Skeleton className="pxs_post_skt" key={i} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Preview Modal */}
      <Modal
        isOpen={isPreviewModal}
        onClose={closePreviewModal}
        title={words["Post Preview"] || "Post Preview"}
        newClass="pxs_postPreview_box"
      >
        <div className="row">
          <div className="col-12">
            <Tabs tabs={previewTabs} tabClass="pxs_postPreview_tab" />
          </div>
        </div>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={isDeleteModal}
        onClose={closeDeleteModal}
        isDeleteModal
        onDeleteConfirm={deleteSelectedPosts}
      />
    </>
  );
};

export default Draft;
