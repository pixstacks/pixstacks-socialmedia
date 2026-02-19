"use client";

import svg from "@/app/assets/icons/svg";
import Loader from "@/app/components/common/Loader";
import useStore from "@/store/useStore";
import { callApi } from "@/utils/commanService";
import moment from "moment";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";

const PostDetail = () => {
  const { selectedLang } = useStore();
  const words = selectedLang?.words || {};

  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState(null);
  const searchParams = useSearchParams();
  const postid = searchParams.get("id");

  const getPostById = async (id) => {
    setLoading(true);
    try {
      const response = await callApi({
        method: "POST",
        url: "users/getCalendarPost",
        data: { postid: id },
      });

      if (response?.data?.length) {
        setPost(response.data[0]);
      }
    } catch (error) {
      console.error("Failed to fetch post:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (postid) {
      getPostById(postid);
    }
  }, [postid]);

  if (loading) return <Loader />;

  const PlatformsList = [
    ...new Set(post?.socialMediaAccounts?.map((acc) => acc?.type)),
  ];

  return (
    <div className="pxs_page_wrapper pxs_PostDetail_wrapper">
      <div className="container-fluid">
        <div className="row">
          <div className="col-12">
            <div className="pxs_page_title">
              <h6 className="fs_18 fw_700">
                <Link href="/user/post" className="pxs_back_btn">
                  {svg.app.ddArrow}
                </Link>
                {words["Post Information"] || "Post Information"}
              </h6>
            </div>
          </div>
          <div className="col-xxl-6 col-lg-7">
            <div className="pxs_section_box pxs_view_post_box">
              <div className="row">
                {/* Account Info */}
                <div className="col-12">
                  <div className="pxs_sec_title">
                    <h6 className="fs_16 fw_600">
                      {words["Account Info"] || "Account Info"}
                    </h6>
                  </div>
                </div>
                <div className="col-12">
                  <ul className="pxs_post_info_list">
                    {post?.socialMediaAccounts?.map((acc, i) => (
                      <li key={i}>
                        <div className="pxs_post_info_user">
                          <img
                            src={
                              acc?.details?.profile_image ||
                              "/images/user_img.svg"
                            }
                            alt=""
                          />
                          <h6 className="fs_14 fw_500">{acc?.details?.name}</h6>
                        </div>
                        <div className="pxs_post_info_platform">
                          <span className={acc?.type}>
                            {svg.app[acc?.type]}
                          </span>
                          <h6 className="fs_12 fw_500">{acc?.type}</h6>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Basic Info */}
                <div className="col-12">
                  <div className="pxs_sec_title">
                    <h6 className="fs_16 fw_600">
                      {words["Basic Information"] || "Basic Information"}
                    </h6>
                  </div>
                </div>
                <div className="col-12">
                  <ul className="pxs_post_basic_info">
                    <li>
                      <p className="fs_14 fw_600">
                        {words["Platform"] || "Platform"}
                      </p>
                      <span className="fs_14 fw_400">
                        {PlatformsList.join(", ")}
                      </span>
                    </li>
                    <li>
                      <p className="fs_14 fw_600">
                        {words["Schedule Time"] || "Schedule Time"}
                      </p>
                      <span className="fs_14 fw_400">
                        {post?.type === "schedule"
                          ? `Scheduled (${moment(post?.scheduleDate).format(
                            "MMMM D, YYYY h:mm A"
                          )})`
                          : words["Not Schedule"] || "Not Schedule"}
                      </span>
                    </li>
                    <li>
                      <p className="fs_14 fw_600">
                        {words["Status"] || "Status"}
                      </p>
                      <span className="fs_14 fw_400">{post?.status}</span>
                    </li>
                    <li>
                      <p className="fs_14 fw_600">
                        {words["Post Type"] || "Post Type"}
                      </p>
                      <span className="fs_14 fw_400">
                        {post?.mediaType || "text"}
                      </span>
                    </li>
                  </ul>
                </div>
                {/* Post Information */}
                <div className="col-12">
                  <div className="pxs_sec_title post_info">
                    <h6 className="fs_16 fw_600">
                      {words["Post Information"] || "Post Information"}
                    </h6>
                  </div>
                </div>
                <div className="col-12">
                  <ul className="pxs_post_basic_info">
                    <li>
                      <p className="fs_14 fw_600">
                        {words["Content"] || "Content"}
                      </p>
                      <span className="fs_14 fw_400">{post?.text}</span>
                    </li>
                    <li>
                      <p className="fs_14 fw_600">
                        {words["Post on"] || "Post on"}
                      </p>
                      <span className="fs_14 fw_400">
                        {moment(post?.postDate).format("D MMMM YYYY, h:mm A")}
                      </span>
                    </li>
                    <li>
                      <p className="fs_14 fw_600">
                        {words["Created on"] || "Created on"}
                      </p>
                      <span className="fs_14 fw_400">
                        {moment(post?.createdAt).format("D MMMM YYYY, h:mm A")}
                      </span>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostDetail;
