import React, { useEffect, useState } from "react";
import { callApi, toast } from "@/utils/commanService";
import { freeUserSettings } from "@/app/assets/data/constants";

const InputField = ({ id, label, value, onChange, placeholder }) => (
  <div className="pxs_main_input">
    <label htmlFor={id} className="fs_14 fw_600">
      {label}
    </label>
    <input
      type="number"
      id={id}
      className="fs_14 fw_400"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      min={0}
    />
  </div>
);

const accessOptions = [
  {
    id: "aiTextGeneration",
    name: "ai_text_generate",
    label: "AI Text Generation",
  },
  {
    id: "aiImageGeneration",
    name: "ai_image_generate",
    label: "AI Image Generation",
  },
  {
    id: "thirdparty_image_app",
    name: "thirdparty_image_app",
    label: "Third Party Image Apps",
  },
  { id: "editor_access", name: "editor_access", label: "Editor Access" },
  { id: "template_access", name: "template_access", label: "Template Access" },
];

const FreeUserSignUp = ({ words }) => {
  const [setting, setSetting] = useState(freeUserSettings);
  const [submit, setSubmit] = useState("");

  useEffect(() => {
    getDetails();
  }, []);

  const getDetails = async () => {
    try {
      const resp = await callApi({
        method: "GET",
        url: "admin/getServices?type=freeUserSignUp",
      });
      if (resp?.data?.data) {
        setSetting(resp.data.data);
      }
    } catch (err) {
      console.error("Error fetching details:", err);
    }
  };

  const handleSaveService = async () => {
    setSubmit("saving");
    try {
      const payload = {
        ...setting,
        timePeriod: parseInt(setting.timePeriod) || 0,
        totalPost: parseInt(setting.totalPost) || 0,
        totalDesign: parseInt(setting.totalDesign) || 0,
        totalIntegration: parseInt(setting.totalIntegration) || 0,
        totalCredit: parseInt(setting.totalCredit) || 0,
      };

      const response = await callApi({
        method: "POST",
        url: "admin/saveService",
        data: { type: "freeUserSignUp", data: payload },
      });

      toast(
        response.message ||
          (response.status === 1
            ? "Details saved successfully."
            : "Failed to save details."),
        response.status === 1
      );
    } catch (error) {
      console.error("Error saving service details:", error);
      toast("Something went wrong while saving.", false);
    } finally {
      setSubmit("");
    }
  };

  const handleNumberChange = (field) => (e) => {
    const value = e.target.value;
    setSetting((prev) => ({ ...prev, [field]: value }));
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setSetting((prev) => ({
      ...prev,
      access: { ...prev.access, [name]: checked },
    }));
  };

  return (
    <div className="pxs_ApiInt_wrapper">
      <div className="row">
        <div className="col-12">
          <ul className="payIntHeader">
            <li>
              <h6 className="fs_16 fw_700">
                {words["Free User Sign Up Settings"] ||
                  "Free User Sign Up Settings"}
              </h6>
            </li>
          </ul>
        </div>

        <div className="col-12">
          <div className="payIntBody">
            <div className="row">
              <div className="col-12">
                <InputField
                  id="timePeriod"
                  label={
                    words["Free Time Period (in days)"] ||
                    "Free Time Period (in days)"
                  }
                  value={setting.timePeriod}
                  onChange={handleNumberChange("timePeriod")}
                  placeholder={
                    words["Please Enter Time Period"] ||
                    "Please Enter Time Period"
                  }
                />
              </div>
              <div className="col-12">
                <InputField
                  id="totalPost"
                  label={words["Total Post"] || "Total Post"}
                  value={setting.totalPost}
                  onChange={handleNumberChange("totalPost")}
                  placeholder={
                    words["Please Enter Post Count"] ||
                    "Please Enter Post Count"
                  }
                />
              </div>
              <div className="col-12">
                <InputField
                  id="totalIntegration"
                  label={
                    words["Total Social Accounts"] || "Total Social Accounts"
                  }
                  value={setting.totalIntegration}
                  onChange={handleNumberChange("totalIntegration")}
                  placeholder={
                    words["Please Enter Social Account Count"] ||
                    "Please Enter Social Account Count"
                  }
                />
              </div>
              <div className="col-12">
                <InputField
                  id="totalDesign"
                  label={
                    words["Total Designs (if access)"] ||
                    "Total Designs (if access)"
                  }
                  value={setting.totalDesign}
                  onChange={handleNumberChange("totalDesign")}
                  placeholder={
                    words["Please Enter Design Count"] ||
                    "Please Enter Design Count"
                  }
                />
              </div>
              <div className="col-12">
                <InputField
                  id="totalCredit"
                  label={
                    words["Total Credit For AI Image Generation (if access)"] ||
                    "Total Credit For AI Image Generation (if access)"
                  }
                  value={setting.totalCredit}
                  onChange={handleNumberChange("totalCredit")}
                  placeholder={
                    words["Please Enter Credit Count"] ||
                    "Please Enter Credit Count"
                  }
                />
              </div>

              <div className="col-12">
                <div className="pxs_main_input">
                  <label className="fs_14 fw_600">
                    {words["Access"] || "Access"}
                  </label>
                </div>
                <div className="pxs_createPlan_access">
                  {accessOptions.map(({ id, name, label }) => (
                    <div className="pxs_main_input" key={name}>
                      <input
                        type="checkbox"
                        id={id}
                        name={name}
                        checked={!!setting.access?.[name]}
                        onChange={handleCheckboxChange}
                      />
                      <label htmlFor={id} className="fs_14 fw_400">
                        {words[label] || label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="payIntFooter">
            <button
              className="pxs_btn fs_14 fw_500"
              onClick={handleSaveService}
              disabled={submit === "saving"}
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

export default FreeUserSignUp;
