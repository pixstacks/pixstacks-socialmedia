import svg from "@/app/assets/icons/svg";
import { callApi, toast } from "@/utils/commanService";
import { useEffect, useState } from "react";

const PayIntegrationFields = ({ keyName, details, words }) => {
  const [payEnable, setPayEnable] = useState(false);
  const [liveMode, setLiveMode] = useState(false);
  const [payEmail, setPayEmail] = useState("");
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [submit, setSubmit] = useState("");

  useEffect(() => {
    if (details?.length > 0) {
      const info = details[0];
      setPayEmail(info?.email || "");
      setLiveMode(info?.mode || false);
      setPayEnable(info?.payEnable || false);
      setClientId(info?.client_id || "");
      setClientSecret(info?.secret_key || "");
    }
  }, [details]);

  const validateForm = () => {
    if (!payEmail) {
      toast("Email is required.", false);
      return false;
    }

    const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
    if (!emailRegex.test(payEmail)) {
      toast("Email should be valid.", false);
      return false;
    }

    if (!clientId) {
      toast("Client Id is required.", false);
      return false;
    }

    if (!clientSecret) {
      toast("Client secret is required.", false);
      return false;
    }

    return true;
  };

  const handleAddPayment = async () => {
    if (!validateForm()) return;

    setSubmit("saving");

    const body = {
      enable: payEnable,
      liveMode,
      email: payEmail,
      client_id: clientId,
      secret_key: clientSecret,
      type: keyName,
    };

    try {
      const resp = await callApi({
        method: "POST",
        url: "admin/addPaymentDetails",
        data: body,
      });

      if (resp.status === 1) {
        toast(`${keyName} details saved successfully.`, true);
      } else {
        toast(resp?.message || "Failed to save details.", false);
      }
    } catch (err) {
      toast(err?.message || "Something went wrong.", false);
    } finally {
      setSubmit("");
    }
  };

  return (
    <div className="row">
      <div className="col-12">
        <ul className="payIntHeader">
          <li>
            <h6 className="fs_16 fw_500">
              {words[`Show ${keyName} option to users`] ||
                `Show ${keyName} option to users`}
            </h6>
            <input
              type="checkbox"
              id={`show${keyName}`}
              checked={payEnable}
              onChange={() => setPayEnable(!payEnable)}
            />
            <label htmlFor={`show${keyName}`} className="fs_14 fw_400">
              {svg.app.check}{" "}
              {words[`Check / Uncheck to Show ${keyName} option to users`] ||
                `Check / Uncheck to Show ${keyName} option to users`}{" "}
            </label>
          </li>

          {/* Uncomment to enable liveMode toggle:
          <li>
            <h6 className="fs_16 fw_500">
              {words[`Is ${keyName} Live Credentials`] || `Is ${keyName} Live Credentials`}
            </h6>
            <input
              type="checkbox"
              id={`live${keyName}`}
              checked={liveMode}
              onChange={() => setLiveMode(!liveMode)}
            />
            <label htmlFor={`live${keyName}`} className="fs_14 fw_400">
              {svg.app.check}{" "}
              {words["Check / Uncheck to Live by default sandbox."] ||
                "Check / Uncheck to Live by default sandbox."}
            </label>
          </li>
          */}
        </ul>
      </div>

      <div className="col-12">
        <div className="payIntBody">
          <div className="row">
            <div className="col-12">
              <div className="pxs_main_input">
                <label htmlFor={`email-${keyName}`} className="fs_14 fw_600">
                  {words["Email"] || "Email"}{" "}
                  <span className="pxs_required">*</span>
                </label>
                <input
                  type="email"
                  id={`email-${keyName}`}
                  className="fs_14 fw_400"
                  value={payEmail}
                  onChange={(e) => setPayEmail(e.target.value)}
                  placeholder={
                    words[`Enter ${keyName} Email`] || `Enter ${keyName} Email`
                  }
                />
              </div>
            </div>

            <div className="col-12">
              <div className="pxs_main_input">
                <label htmlFor={`clientId-${keyName}`} className="fs_14 fw_600">
                  {words[`${keyName} Client Id`] || `${keyName} Client Id`}{" "}
                  <span className="pxs_required">*</span>
                </label>
                <input
                  type="text"
                  id={`clientId-${keyName}`}
                  className="fs_14 fw_400"
                  value={clientId}
                  onChange={(e) => setClientId(e.target.value)}
                  placeholder={
                    words[`${keyName} Client ID`] || `${keyName} Client ID`
                  }
                />
              </div>
            </div>

            <div className="col-12">
              <div className="pxs_main_input">
                <label
                  htmlFor={`clientSecret-${keyName}`}
                  className="fs_14 fw_600"
                >
                  {words[`${keyName} Client Secret`] ||
                    `${keyName} Client Secret`}{" "}
                  <span className="pxs_required">*</span>
                </label>
                <input
                  type="text"
                  id={`clientSecret-${keyName}`}
                  className="fs_14 fw_400"
                  value={clientSecret}
                  onChange={(e) => setClientSecret(e.target.value)}
                  placeholder={
                    words[`${keyName} Client Secret`] ||
                    `${keyName} Client Secret`
                  }
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="col-12">
        <div className="payIntFooter">
          <button
            type="button"
            className="pxs_btn fs_14 fw_500"
            onClick={handleAddPayment}
            disabled={!!submit}
          >
            {submit === "saving"
              ? words["Saving..."] || "Saving..."
              : words["Save"] || "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PayIntegrationFields;
