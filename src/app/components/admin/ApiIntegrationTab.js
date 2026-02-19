import svg from "@/app/assets/icons/svg";
import React, { useEffect, useState } from "react";
import { callApi, toast } from "@/utils/commanService";

const ApiIntegrationTab = ({ words }) => {
  const [submit, setSubmit] = useState("");
  const [apiKeys, setApiKeys] = useState({
    openaiKey: "",
    pixabayKey: "",
    pexelsKey: "",
    unsplashKey: "",
  });

  useEffect(() => {
    getDetails();
  }, []);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setApiKeys((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const getDetails = async () => {
    try {
      const resp = await callApi({
        method: "GET",
        url: "admin/getServices?type=apikey",
      });
      if (resp?.data?.data) {
        setApiKeys((prev) => ({
          ...prev,
          ...resp.data.data,
        }));
      }
    } catch (err) {
      console.error("Error fetching API keys:", err);
    }
  };

  const handleSaveService = async () => {
    const keys = Object.keys(apiKeys);

    for (let key of keys) {
      if (!apiKeys[key]?.trim()) {
        toast(
          `${key.replace(/Key$/, "").toUpperCase()} Key is required.`,
          false
        );
        return;
      }
    }

    setSubmit("saving");

    try {
      const response = await callApi({
        method: "POST",
        url: "admin/saveService",
        data: {
          type: "apikey",
          data: apiKeys,
        },
      });

      if (response.status === 1) {
        toast(response.message || "Details saved successfully.", true);
      } else {
        toast(response.message || "Failed to save details.", false);
      }
    } catch (error) {
      console.error("Error saving service details:", error);
      toast("Something went wrong while saving.", false);
    } finally {
      setSubmit("");
    }
  };

  return (
    <div className="pxs_ApiInt_wrapper">
      <div className="row">
        <div className="col-12">
          <ul className="payIntHeader">
            <li>
              <h6 className="fs_16 fw_700">
                {words["API Settings"] || "API Settings"}
              </h6>
            </li>
          </ul>
        </div>

        <div className="col-12">
          <div className="payIntBody">
            <div className="row">
              {Object.entries(apiKeys).map(([key, value]) => (
                <div className="col-12" key={key}>
                  <div className="pxs_main_input">
                    <label htmlFor={key} className="fs_14 fw_600">
                      {words[`${key.replace("Key", "")} Key`] ||
                        `${key.replace("Key", "")} Key`}
                    </label>
                    <input
                      type="text"
                      id={key}
                      className="fs_14 fw_400"
                      value={value}
                      onChange={handleChange}
                      placeholder={
                        words["Please Enter Authorization Key"] ||
                        "Please Enter Authorization Key"
                      }
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="payIntFooter">
            <button
              className="pxs_btn fs_14 fw_500"
              onClick={handleSaveService}
              disabled={!!submit}
            >
              {submit === "saving"
                ? words["Saving..."] || "Saving..."
                : words["Save"] || "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApiIntegrationTab;
