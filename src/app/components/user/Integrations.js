import React, { useEffect, useState } from "react";
import Tabs from "../common/Tabs";
import svg from "../../assets/icons/svg";
import useStore from "@/store/useStore";
import { callApi, toast } from "@/utils/commanService";
import Skeleton from "../common/Skeleton";
import { useRouter, useSearchParams } from "next/navigation";
import { SocialMedia } from "../../assets/data/constants";
import Modal from "../common/Modal";

const Integrations = () => {
  const { selectedLang, userdata } = useStore();
  console.log(userdata?.email);
  const platforms = SocialMedia.map((platform) => ({
    name: platform.label,
    key: platform.value,
  }));

  const router = useRouter();
  const searchParams = useSearchParams();
  const platform = searchParams.get("platform");

  const [isRemoveAction, setIsRemoveAction] = useState(false);
  const [selectedAcc, setSelectedAcc] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [socialAccounts, setSocialAccounts] = useState([]);

  const words = selectedLang?.words || {};

  useEffect(() => {
    getSocialAccounts();
  }, []);
  const [loader, setLoader] = useState(false);
  const openLoginPAge = async (accName) => {
    setLoader("connecting");
    const resp = await callApi({
      method: "Post",
      url: "users/checkUserAccess",
      data: { type: "integration" },
    });
    if (!resp.status) {
      setLoader("");
      toast(resp.message, false);
      return;
    }
    const fromURL = window.location.origin;
    const state = JSON.stringify({ userid: userdata.id, fromURL, social: accName.toLowerCase() });
    if (accName === "YouTube") {
      const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
      const SCOPES = process.env.NEXT_PUBLIC_YOUTUBE_GOOGLE_SCOPES;
      const REDIRECT_URI = process.env.NEXT_PUBLIC_YOUTUBE_REDIRECT_URL;
      const oauth2Url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams(
        {
          client_id: CLIENT_ID,
          redirect_uri: REDIRECT_URI,
          response_type: "code",
          scope: SCOPES,
          access_type: "offline",
          prompt: "consent",
          state: state,
        }
      )}`;
      if (typeof window !== "undefined") {
        window.location.href = oauth2Url;
      } else {
        console.error("window is not defined, cannot redirect");
      }
    } else if (accName === "Facebook") {
      const clientId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID;
      const redirectUri = process.env.NEXT_PUBLIC_FACEBOOK_REDIRECT_URL;
      const facebookLoginUrl = `https://www.facebook.com/v23.0/dialog/oauth?client_id=${clientId}&state=${state}&redirect_uri=${redirectUri}&response_type=code&scope=business_management,pages_read_engagement,pages_manage_posts,pages_show_list,public_profile,email,pages_read_user_content`;
      window.location.href = facebookLoginUrl;
    } else if (accName === "LinkedIn") {
      const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID;
      let redirectUri = encodeURIComponent(process.env.NEXT_PUBLIC_LINKEDIN_REDIRECT_URL);
      const scope =
        "openid profile w_member_social r_organization_social rw_organization_admin w_organization_social";
      const linkedinRedirectUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&scope=${encodeURIComponent(
        scope
      )}&state=${encodeURIComponent(state)}`;
      if (typeof window !== "undefined") {
        window.location.href = linkedinRedirectUrl;
      } else {
        console.error("window is not defined, cannot redirect");
      }
    } else if (accName === "Pinterest") {
      const clientId = process.env.NEXT_PUBLIC_PINTEREST_APP_ID;
      const redirectUri = process.env.NEXT_PUBLIC_PINTEREST_REDIRECT_URL;
      const scope = `boards:write,boards:write_secret,boards:read,boards:read_secret,pins:read,pins:read_secret,pins:write,pins:write_secret,user_accounts:read`;
     
      const pinterestAuthUrl = `https://www.pinterest.com/oauth/?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&state=${state}`;
      if (typeof window !== "undefined") {
        window.location.href = pinterestAuthUrl;
      } else {
        console.error("window is not defined, cannot redirect");
      }
    } else if (accName === "Instagram") {
      const clientId = process.env.NEXT_PUBLIC_INSTAGRAM_APP_ID;
      const redirectUri = process.env.NEXT_PUBLIC_INSTAGRAM_REDIRECT_URL;
      const loginUrl = `https://www.instagram.com/oauth/authorize?force_reauth=true&client_id=${clientId}&state=${state}&redirect_uri=${redirectUri}&response_type=code&scope=instagram_business_basic%2Cinstagram_business_content_publish`;
      if (typeof window !== "undefined") {
        window.location.href = loginUrl;
      } else {
        console.error("window is not defined, cannot redirect");
      }
    } else if (accName === "Reddit") {
      const clientId = process.env.NEXT_PUBLIC_REDDIT_CLIENT_ID;
      const redirectUri = process.env.NEXT_PUBLIC_REDDIT_REDIRECT_URL;
      const scope = "identity submit read mysubreddits";
       const redditAuthUrl = `https://www.reddit.com/api/v1/authorize?${new URLSearchParams(
        {
          client_id: clientId,
          response_type: "code",
          state,
          redirect_uri: redirectUri,
          duration: "permanent",
          scope,
        }
      )}`;
      if (typeof window !== "undefined") {
        window.location.href = redditAuthUrl;
      } else {
        console.error("window is not defined, cannot redirect");
      }
    }
  };
  const getSocialAccounts = async () => {
    setIsLoading(true);
    try {
      const resp = await callApi({
        method: "GET",
        url: "users/getSocialAccount",
        data: { action: "getSocial" },
      });
      setIsLoading(false);
      if (resp.status) {
        const socialAccounts = resp.data || [];
        setSocialAccounts(socialAccounts);
      }
    } catch (error) {
      setIsLoading(false);
      console.error("Error fetching social accounts:", error);
      alert("Failed to fetch social accounts. Please try again later.");
    }
  };

  const handleDeleteSocialAcc = (row) => {
    setSelectedAcc(row);
    setIsRemoveAction(true);
  };

  const closeDeleteModal = () => {
    setIsRemoveAction(false);
    setSelectedAcc("");
  };

  const deleteSocialAcc = async () => {
    setLoader("deleting");
    const response = await callApi({
      method: "DELETE",
      url: "social/deleteSocial",
      data: { postid: selectedAcc._id },
    });
    if (response.status === 1) {
      setLoader("");
      setSocialAccounts((prev) =>
        prev.filter((acc) => acc._id !== selectedAcc._id)
      );
    } else {
      toast(response.message, false);
    }
  };

  const tabs = platforms.map(({ name, key }) => ({
    key,
    title: <span className={key}>{svg.app[key]}</span>,
    content: (
      <div className="pxs_integrated_acc">
        <h6 className="fs_16 fw_600">
          {words[name] || name} {words["Accounts"] || "Accounts"}
        </h6>
        <ul className="pxs_integrated_acc_list">
          {isLoading ? (
            <li>
              <Skeleton className="pxs_welcome_acc_skt" />
            </li>
          ) : (
            socialAccounts
              .filter((account) => account.type === key)
              .map((account, index) => (
                <li key={index}>
                  <div className="pxs_integrated_user">
                    <img
                      src={
                        account.data?.profile_image ||
                        "https://placehold.co/50x50"
                      }
                      alt="user"
                    />
                    <p className="fs_16 fw_500">
                      {account.name || account.data?.name}
                    </p>
                  </div>
                  <div className="pxs_integrated_action">
                    <button
                      className="refresh"
                      onClick={() => openLoginPAge(name)}
                    >
                      {svg.app.regenerate}
                      <p className="pxs_tt">{words["Refresh"] || "Refresh"}</p>
                    </button>
                    <button
                      className="delete"
                      onClick={() => handleDeleteSocialAcc(account)}
                    >
                      {" "}
                      {svg.app.delete}
                      <p className="pxs_tt">{words["Delete"] || "Delete"}</p>
                    </button>
                  </div>
                </li>
              ))
          )}
        </ul>
        <div className="pxs_integrated_btn">
          <button
            className="pxs_btn fs_16 fw_500"
            onClick={() => openLoginPAge(name)}
            disabled={loader === "connecting" || loader === "deleting"}
          >
            {loader === "connecting" ? (
              "Processing..."
            ) : loader === "deleting" ? (
              "Deleting..."
            ) : (
              <>
                {" "}
                {svg.app.plus} {words["Add New Account"] || "Add New Account"}
              </>
            )}
          </button>
        </div>
      </div>
    ),
  }));

  const handleTabClick = (platformKey) => {
    router.push(`?platform=${encodeURIComponent(platformKey)}`);
  };

  return (
    <>
      <div className="pxs_integration_box">
        <div className="pxs_integration_box_title">
          <h6 className="fs_16 fw_700">
            {words["Let’s link your social media accounts"] ||
              "Let’s link your social media accounts"}
          </h6>
          <p className="fs_14 fw_400">
            {words[
              "All scheduled posts will be published on these social platforms."
            ] ||
              "All scheduled posts will be published on these social platforms."}
          </p>
        </div>
        <Tabs
          tabs={tabs}
          tabClass="pxs_integration_tab"
          onTabClick={(tab) => handleTabClick(tab.key)}
          activeKey={platform}
        />
      </div>
      <Modal
        isOpen={isRemoveAction}
        onClose={closeDeleteModal}
        isDeleteModal={true}
        onDeleteConfirm={deleteSocialAcc}
      />
    </>
  );
};

export default Integrations;
