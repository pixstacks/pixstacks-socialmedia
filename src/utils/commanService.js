import useStore from "@/store/useStore";
import Cookies from "js-cookie";
import { jwtDecode } from "jwt-decode";

const store = useStore.getState();

const APP_URL =
  typeof window !== "undefined" ? window.location.origin + "/" : "";

function createRequestOptions({ method, data, isFormdata }) {
  const requestOptions = {
    method,
    headers: new Headers(),
    redirect: "follow",
  };

  if (["post", "delete", "put", "patch"].includes(method.toLowerCase())) {
    if (isFormdata) {
      requestOptions.body = data;
    } else {
      requestOptions.body = JSON.stringify(data);
      requestOptions.headers.append("Content-Type", "application/json");
    }
  }

  return requestOptions;
}

function addAuthorizationHeader(headers) {
  const token = Cookies.get("authToken", { secure: true });

  if (token) {
    let tokendata = jwtDecode(token);
    if (tokendata) {
      headers.append("Authorization", token);
      return headers;
    } else {
      window.location.href("/");
    }
  }
}

async function callApi({
  url,
  data,
  method = "GET",
  checkToken = true,
  isFormdata = false,
  isSuccessToast = false,
}) {
  const requestOptions = createRequestOptions({ method, data, isFormdata });

  if (checkToken) {
    requestOptions.headers = addAuthorizationHeader(requestOptions.headers);
  }

  try {
    const response = await fetch(`${APP_URL + "api/" + url}`, requestOptions);
    const responseJson = await response.json();
    if (responseJson.valid == false && responseJson.message == "Invalid User token") {
      Cookies.remove("authToken", { secure: true });
      if (typeof window !== "undefined") window.location.href = "/";
    }
    let status;

    if (responseJson.message && typeof responseJson.message === "string") {
      responseJson.status == 1 ? (status = true) : (status = false);
      if (isSuccessToast) {
        store.update("toast", {
          open: true,
          status: status,
          message: responseJson.message,
        });
      }
    }

    if (!status && responseJson?.data?.code === "InvalidToken") {
      Cookies.remove("authToken", { secure: true });
    }
    return responseJson;
  } catch (error) {
    console.error("API Call Error:", error);
    return {
      status: false,
      message: "Something went wrong. Please try again.",
    };
  }
}

function toast(message, status) {
  store.update("toast", {
    open: true,
    status,
    message,
  });
}
let dataURItoBlob = (dataURI) => {
  let byteString = atob(dataURI.split(",")[1]);
  let mimeString = dataURI.split(",")[0].split(":")[1].split(";")[0];
  let ab = new ArrayBuffer(byteString.length);
  let ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  let blob = new Blob([ab], { type: mimeString });
  return blob;
};

let processVideo = (url) => {
  return new Promise((resolve, reject) => {
    try {
      const v = document.createElement("video");
      v.src = url;
      v.muted = true;
      v.crossOrigin = "anonymous"; // Important for CORS

      let duration = 0;
      let height, width;

      v.onerror = (e) => {
        console.error("Video load error:", e, v.error);
        reject(new Error("Failed to load video"));
      };

      v.onloadedmetadata = () => {
        try {
          duration = v.duration;
          width = v.videoWidth;
          height = v.videoHeight;

          // Dynamically calculate target time for thumbnail
          let targetTime;
          if (duration <= 10) {
            targetTime = Math.min(2, duration - 0.5); // Avoid very end
          } else if (duration <= 60) {
            targetTime = duration * 0.15;
          } else {
            targetTime = duration * 0.1;
          }
          v.currentTime = parseFloat(targetTime.toFixed(3));
        } catch (err) {
          console.error("Metadata processing error:", err);
          reject(err);
        }
      };

      v.onseeked = () => {
        try {
          const thumbCanvas = document.createElement("canvas");
          thumbCanvas.width = v.videoWidth;
          thumbCanvas.height = v.videoHeight;
          const thumbCtx = thumbCanvas.getContext("2d");
          thumbCtx.drawImage(v, 0, 0, thumbCanvas.width, thumbCanvas.height);
          const thumb = dataURItoBlob(thumbCanvas.toDataURL("image/jpeg"));
          const thumbUrl = URL.createObjectURL(thumb);
          // console.log("processed video");
          resolve({ thumb, thumbUrl, height, width, duration });
        } catch (err) {
          console.error("Thumbnail generation error:", err);
          reject(err);
        }
      };
    } catch (error) {
      console.error("Unexpected processVideo error:", error);
      reject(error);
    }
  });
};
const processImage = (url) => {
  return new Promise((resolve, reject) => {
    let height, width;
    let image = document.createElement("img");
    image.src = url;
    image.onload = (e) => {
      height = image.height;
      width = image.width;
      resolve({ height, width });
    };
  });
};

let getFileName = (filename) => {
  return filename.replace(/\.[^/.]+$/, "");
};

function aspect_ratio(val) {
  let lim = 50;
  var lower = [0, 1];
  var upper = [1, 0];

  while (true) {
    var mediant = [lower[0] + upper[0], lower[1] + upper[1]];

    if (val * mediant[1] > mediant[0]) {
      if (lim < mediant[1]) {
        return upper;
      }
      lower = mediant;
    } else if (val * mediant[1] == mediant[0]) {
      if (lim >= mediant[1]) {
        return mediant;
      }
      if (lower[1] < upper[1]) {
        return lower;
      }
      return upper;
    } else {
      if (lim < mediant[1]) {
        return lower;
      }
      upper = mediant;
    }
  }
}

const DateFormatter = (date) => {
  const dat = new Date(date);
  const optionsDate = {
    // year: "numeric",
    month: "short",
    day: "numeric",
  };
  const optionsTime = { hour: "2-digit", minute: "2-digit", hour12: true };
  const formattedDate = dat.toLocaleDateString("en-US", optionsDate);
  const formattedTime = dat.toLocaleTimeString("en-US", optionsTime);

  return `${formattedDate}, ${formattedTime}`;
};

function setMyState(setQuery, params) {
  for (const key in params) {
    setQuery((prevState) => ({
      ...prevState,
      [key]: params[key],
    }));
  }
}

function NoDataWrapper(props) {
  let myLoader = {
    cateListInAdmin: <BulletList />,

    blocks: (
      <>
        {props.blockCount
          ? Array.from(Array(parseInt(props.blockCount)).keys()).map((i) => {
            let manageSml = 65,
              height = props.height ? props.height - manageSml : 360,
              width = props.width ? props.width : 360;
            return (
              <ContentLoader
                viewBox={`0 0 ${width} ${parseInt(height) + parseInt(manageSml)
                  }`}
                speed="2"
                backgroundColor={"#fff"}
                className={props.className}
                key={i}
              >
                <rect
                  x="0"
                  y="0"
                  rx="5"
                  ry="5"
                  width={width}
                  height={height}
                  className="bg-light"
                />
              </ContentLoader>
            );
          })
          : ""}
      </>
    ),
    media: (
      <>
        {props.blockCount
          ? Array.from(Array(parseInt(props.blockCount)).keys()).map((i) => {
            let manageSml = 65,
              height = props.height ? props.height - manageSml : 360,
              width = props.width ? props.width : 360;
            return (
              <ContentLoader
                viewBox={`0 0 ${width} ${parseInt(height) + parseInt(manageSml)
                  }`}
                speed="2"
                backgroundColor={"#dedede"}
                className={props.className}
                key={i}
              >
                <rect
                  x="0"
                  y="0"
                  rx="5"
                  ry="5"
                  width={props.width}
                  height={props.height}
                  className=" bg-light"
                />
              </ContentLoader>
            );
          })
          : ""}
      </>
    ),
    editor: (
      <>
        <ContentLoader
          viewBox={`0 0 ${props.width} ${parseInt(props.height)}`}
          speed="2"
          backgroundColor={"#dedede"}
          className={props.className}
        >
          <rect
            x="0"
            y="0"
            rx="5"
            ry="5"
            width={"1200px"}
            height={"70px"}
            className=" bg-light"
          />
          <rect
            x="0"
            y="95"
            rx="150"
            ry="0"
            width={"150px"}
            height={"650px"}
            className=" bg-light"
          />
          <rect
            x="170"
            y="95"
            rx="750"
            ry="0"
            width={"650px"}
            height={"650px"}
            className=" bg-light"
          />
          <rect
            x="850"
            y="95"
            rx="350"
            ry="0"
            width={"350px"}
            height={"650px"}
            className=" bg-light"
          />
        </ContentLoader>
      </>
    ),
    table: (
      <tr>
        <td colSpan={props.colspan}>
          <ContentLoader viewBox="0 0 1100 70" backgroundColor={"#dedede"}>
            <rect x="0" y="15" rx="5" ry="5" width="100%" height="25px" />
            <rect x="0" y="45" rx="5" ry="5" width="100%" height="25px" />
            <rect x="0" y="95" rx="5" ry="5" width="100%" height="25px" />
          </ContentLoader>
        </td>
      </tr>
    ),
  };

  return (
    <>
      {props.isLoading ? (
        myLoader[props.section]
      ) : props.dataCount ? (
        <></>
      ) : props.section == "table" ? (
        <tr>
          <td colSpan={props.colspan}> Data not found.</td>
        </tr>
      ) : props.section == "cateListInAdmin" ? (
        <p className="spv-dataNotFound_dv"> Data not found.</p>
      ) : (
        <div className="spv-no-ticket-wrapper pt-5 pb-5 ">
          <div className="spv-blnk-ticket-info text-center">
            <img src="/assets/images/Noresults.png" alt="" />
            <h4>{props.title ? props.title : "Data not found."}</h4>
            <p>{props.subTitle ? props.subTitle : ""}</p>
          </div>
        </div>
      )}
    </>
  );
}

export {
  callApi,
  toast,
  dataURItoBlob,
  processVideo,
  processImage,
  getFileName,
  aspect_ratio,
  setMyState,
  DateFormatter,
  NoDataWrapper,
};
