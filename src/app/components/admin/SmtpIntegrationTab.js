import svg from "@/app/assets/icons/svg";
import React, { useEffect, useState } from "react";
import CustomSelect from "../common/CustomSelect";
import { callApi, toast } from "@/utils/commanService";

const SmtpIntegrationTab = ({ words }) => {
  const [smtpCrypto, setSmtpCrypto] = useState({ label: "SSL", value: "ssl" });
  const [submit, setSubmit] = useState("");
  const [state, setState] = useState({
    enable: true,
    email: "",
    hostname: "",
    port: "",
    username: "",
    password: "",
  });

  useEffect(() => {
    getDetails();
  }, []);

  const changeValue = ({ target: { id, value } }) => {
    setState((prev) => ({
      ...prev,
      [id]: value,
    }));
  };

  const validateForm = () => {
    for (const key in state) {
      if (typeof state[key] !== "boolean" && state[key].trim() === "") {
        toast(`${key.split("_").join(" ")} is required.`, false);
        return false;
      }
    }
    return true;
  };

  const saveSmtpDetails = async () => {
    if (!validateForm()) return;

    setSubmit("saving");

    try {
      const resp = await callApi({
        method: "POST",
        url: "admin/saveSmtp",
        data: { ...state },
      });

      if (resp.status) {
        toast("SMTP details updated successfully", true);
      } else {
        toast("Failed to update SMTP details", false);
      }
    } catch (error) {
      toast("An error occurred while saving SMTP details", false);
    } finally {
      setSubmit("");
    }
  };

  const getDetails = async () => {
    try {
      const resp = await callApi({
        method: "GET",
        url: "admin/getServices?type=smtp",
      });

      if (resp?.data?.data) {
        setState((prev) => ({
          ...prev,
          ...resp.data.data,
        }));
      }
    } catch (err) {
      console.error("Failed to fetch SMTP details", err);
    }
  };

  return (
    <div className="pxs_SmtpInt_wrapper">
      <div className="row">
        <div className="col-12">
          <ul className="payIntHeader">
            <li>
              <h6 className="fs_16 fw_700">
                {words["SMTP Configuration"] || "SMTP Configuration"}
              </h6>
              <input
                type="checkbox"
                checked={state.enable}
                onChange={() =>
                  setState((prev) => ({ ...prev, enable: !prev.enable }))
                }
                id="smtp"
              />
              <label htmlFor="smtp" className="fs_14 fw_400">
                {svg.app.check}{" "}
                {words["Enable SMTP (Simple Mail Transfer Protocol)"] ||
                  "Enable SMTP (Simple Mail Transfer Protocol)"}
              </label>
            </li>
          </ul>
        </div>

        <div className="col-12">
          <div className="payIntBody">
            <div className="row">
              <div className="col-12">
                <div className="pxs_main_input">
                  <label htmlFor="hostname" className="fs_14 fw_600">
                    {words["SMTP Host"] || "SMTP Host"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    type="text"
                    id="hostname"
                    value={state.hostname}
                    onChange={changeValue}
                    className="fs_14 fw_400"
                    placeholder={words["SMTP Host"] || "SMTP Host"}
                  />
                </div>
              </div>

              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="port" className="fs_14 fw_600">
                    {words["SMTP Port"] || "SMTP Port"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    type="text"
                    id="port"
                    value={state.port}
                    onChange={changeValue}
                    className="fs_14 fw_400"
                    placeholder={words["SMTP Port"] || "SMTP Port"}
                  />
                </div>
              </div>

              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="username" className="fs_14 fw_600">
                    {words["SMTP Username"] || "SMTP Username"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    type="text"
                    id="username"
                    value={state.username}
                    onChange={changeValue}
                    className="fs_14 fw_400"
                    placeholder={words["SMTP Username"] || "SMTP Username"}
                  />
                </div>
              </div>

              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="password" className="fs_14 fw_600">
                    {words["SMTP Password"] || "SMTP Password"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    type="password"
                    id="password"
                    value={state.password}
                    onChange={changeValue}
                    className="fs_14 fw_400"
                    placeholder="************"
                  />
                </div>
              </div>

              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="smtpCrypto" className="fs_14 fw_600">
                    {words["SMTP Crypto"] || "SMTP Crypto"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <CustomSelect
                    options={[
                      { label: "SSL", value: "ssl" },
                      { label: "TPP", value: "tpp" },
                    ]}
                    value={smtpCrypto}
                    onChange={setSmtpCrypto}
                    placeholder={words["SMTP Crypto"] || "SMTP Crypto"}
                    enableSearch={false}
                  />
                </div>
              </div>
              <div className="col-sm-6">
                <div className="pxs_main_input">
                  <label htmlFor="email" className="fs_14 fw_600">
                    {words["From Mail"] || "From Mail"}{" "}
                    <span className="pxs_required">*</span>
                  </label>
                  <input
                    type="email"
                    id="email"
                    value={state.email}
                    onChange={changeValue}
                    className="fs_14 fw_400"
                    placeholder={words["Email Here"] || "Email Here"}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-12">
          <div className="payIntFooter">
            <button
              className="pxs_btn fs_14 fw_500"
              type="button"
              onClick={saveSmtpDetails}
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

export default SmtpIntegrationTab;
