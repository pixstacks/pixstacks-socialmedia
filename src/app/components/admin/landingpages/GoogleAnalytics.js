import svg from "@/app/assets/icons/svg";
import React, { useEffect, useState } from "react";
import { callApi, toast } from "@/utils/commanService";

const CopyRight = ({ googleAnalytics, words }) => {
  const [loader, setLoader] = useState("");
  const [measurementId, setMeasurementId] = useState("");

  useEffect(() => {
    if (googleAnalytics) {
      setMeasurementId(googleAnalytics?.measurementId);
    }
  }, [googleAnalytics]);

  const saveWebSettings = async (e) => {
    if (measurementId.trim() == "") {
      toast("Fields are required.", false);
      return;
    }
    setLoader("saveseo");
    let formData = new FormData();
    formData.append("measurementId", measurementId);
    formData.append("type", "googleanalytics");

    try {
      const response = await callApi({
        method: "POST",
        url: "admin/createLandingPage",
        data: formData,
        isFormdata: true,
      });
      if (response.status === 1) {
        toast("Settings saved successfully!", true);
      } else {
        toast("Failed to save settings. Please try again.", false);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast("An error occurred. Please try again later.", false);
    } finally {
      setLoader("");
    }
  };

  return (
    <div className="pxs_webSetting_content">
      <div className="row">
        <div className="col-12">
          <h6 className="fs_16 fw_700">
            {words["Google Analytics"] || "Google Analytics"}
          </h6>
        </div>
        <div className="col-12">
          <div className="pxs_main_input">
            <label htmlFor="smtpHost" className="fs_14 fw_600">
              {words["Enter Analytics Measurement ID"] ||
                "Enter Analytics Measurement ID"}
            </label>
            <input
              type="text"
              id="header"
              value={measurementId || ""}
              onChange={(e) => setMeasurementId(e.target.value)}
              className="fs_14 fw_400"
              placeholder={
                words["Enter Measurement ID here"] ||
                "Enter Measurement ID here"
              }
            />
          </div>
        </div>
        <div className="col-12">
          <div className="pxs_webSetting_footer">
            <button
              className="pxs_btn fs_14 fw_500"
              type="button"
              disabled={loader === "saveseo"}
              onClick={saveWebSettings}
            >
              {loader === "saveseo"
                ? words["Saving..."] || "Saving..."
                : words["Save"] || "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CopyRight;

// import svg from "@/app/assets/icons/svg";
// import React, { useEffect, useState } from "react";
// import CustomSelect from "../../common/CustomSelect";
// import { callApi, toast } from "@/utils/commanService";

// const CopyRight = ({ googleAnalytics, words }) => {
//   const [loader, setLoader] = useState("");
//   const [headerScript, setHeaderScript] = useState("");
//   const [footerScript, setFooterScript] = useState("");

//   useEffect(() => {
//     if (googleAnalytics) {
//       setHeaderScript(googleAnalytics?.headerScript);
//       setFooterScript(googleAnalytics?.footerScript);
//     }
//   }, [googleAnalytics]);

//   const saveWebSettings = async (e) => {
//     setLoader("saveseo");
//     let formData = new FormData();

//     formData.append("headerScript", headerScript);
//     formData.append("footerScript", footerScript);
//     formData.append("type", "googleanalytics");

//     if (headerScript == "" || footerScript == "") {
//       toast("Fields are required.", false);
//       return;
//     }

//     try {
//       const response = await callApi({
//         method: "POST",
//         url: "admin/createLandingPage",
//         data: formData,
//         isFormdata: true,
//       });

//       if (response.status === 1) {
//         toast("Settings saved successfully!", true);
//       } else {
//         toast("Failed to save settings. Please try again.", false);
//       }
//     } catch (error) {
//       console.error("Error updating status:", error);
//       toast("An error occurred. Please try again later.", false);
//     } finally {
//       setLoader("");
//     }
//   };

//   return (
//     <div className="pxs_webSetting_content">
//       <div className="row">
//         <div className="col-12">
//           <h6 className="fs_16 fw_700">
//             {words["Google Analytics"] || "Google Analytics"}
//           </h6>
//         </div>

//         <div className="col-12">
//           <div className="pxs_main_input">
//             <label htmlFor="smtpHost" className="fs_14 fw_600">
//               {words["Add Header Script"] || "Add Header Script"}
//             </label>
//             <textarea
//               type="text"
//               id="header"
//               value={headerScript || ""}
//               onChange={(e) => setHeaderScript(e.target.value)}
//               className="fs_14 fw_400"
//               placeholder={
//                 words["Enter header script here"] || "Enter header script here"
//               }
//             />
//           </div>
//         </div>

//         <div className="col-12">
//           <div className="pxs_main_input">
//             <label htmlFor="smtpHost" className="fs_14 fw_600">
//               {words["Add Footer Script"] || "Add Footer Script"}
//             </label>
//             <textarea
//               type="text"
//               id="footer"
//               value={footerScript || ""}
//               onChange={(e) => setFooterScript(e.target.value)}
//               className="fs_14 fw_400"
//               placeholder={
//                 words["Enter footer script here"] || "Enter footer script here"
//               }
//             />
//           </div>
//         </div>

//         <div className="col-12">
//           <div className="pxs_webSetting_footer">
//             <button
//               className="pxs_btn fs_14 fw_500"
//               type="button"
//               disabled={loader === "saveseo"}
//               onClick={saveWebSettings}
//             >
//               {loader === "saveseo"
//                 ? words["Saving..."] || "Saving..."
//                 : words["Save"] || "Save"}
//             </button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };
// export default CopyRight;
