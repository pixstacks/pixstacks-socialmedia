export const formateDate = (isoDate, type = 0) => {
    // Handle DD-MM-YYYY format

    const dateObj = new Date(isoDate);
    if (isNaN(dateObj)) return "Invalid Date";

    const day = dateObj.getDate();
    const month = dateObj.toLocaleString('en-US', { month: 'short' });
    const year = dateObj.getFullYear();
    const hours = dateObj.getHours();
    const minutes = dateObj.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';

    const formattedHours = hours % 12 === 0 ? 12 : hours % 12;
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
    const time = `${formattedHours}:${formattedMinutes} ${ampm}`;
    const finalOutput = `${day} ${month}-${year} ${time}`;

    return finalOutput;
};
export const formateOnlyDate = (isoDate, type = 0) => {
    if (/^\d{2}-\d{2}-\d{4}$/.test(isoDate)) {
        const [day, month, year] = isoDate.split("-");
        isoDate = `${year}-${month}-${day}`;
    }
    const dateObj = new Date(isoDate);
    const day = dateObj.getDate();
    const month = dateObj.toLocaleString('en-US', { month: 'short' });
    const year = dateObj.getFullYear();
    const hours = dateObj.getHours();
    const minutes = dateObj.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';

    const formattedHours = hours % 12 === 0 ? 12 : hours % 12;
    const formattedMinutes = minutes < 10 ? '0' + minutes : minutes;
    const time = `${formattedHours}:${formattedMinutes} ${ampm}`;
    const finalOutput = `${day} ${month} ${year}`;

    return finalOutput;  // e.g., "26 Dec-2024 5:58 PM"
}
export async function getImageDimensions(url) {
    // console.log("Checking URL:", url);
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            // extract file type by looking at URL extension
            let type = null;
            const match = url.match(/\.(png|jpg|jpeg|gif|webp)$/i);
            if (match) {
                type = match[1].toLowerCase();
            }

            resolve({
                width: img.naturalWidth,
                height: img.naturalHeight,
                type: type
            });
        };

        img.onerror = () => {
            console.log("Failed to load image:", url);
            resolve(null);
        };

        img.src = url;
    });
}

export async function getVideoMetadata(url) {
    console.log("Checking video URL:", url);
    return new Promise((resolve) => {
        const video = document.createElement('video');

        video.onloadedmetadata = () => {
            // extract file type from URL
            let type = null;
            const match = url.match(/\.(mp4|mov|webm|avi|flv|mkv)$/i);
            if (match) {
                type = match[1].toLowerCase();
            }

            resolve({
                width: video.videoWidth,
                height: video.videoHeight,
                duration: video.duration,
                type: type
            });
        };

        video.onerror = () => {
            console.log("Failed to load video metadata:", url);
            resolve(null);
        };

        video.src = url;
        // required for some browsers to trigger loading metadata
        video.load();
    });
}
const S3_ENDPOINT = process.env.NEXT_PUBLIC_S3_PATH;
export async function getUrlMetaData(url, type, selectedUrlMetaData = null, setSelectedUrlMetaData = null) {
    if (selectedUrlMetaData && selectedUrlMetaData?.url === url) {
        console.log("Using cached metadata:", selectedUrlMetaData);
        return selectedUrlMetaData;
    }
    let metaData;
    if (type === "video") {
        metaData = await getVideoMetadata(url);
    } else {
        metaData = await getImageDimensions(url);
    }
    if (setSelectedUrlMetaData && metaData) {
        setSelectedUrlMetaData({ url, ...metaData });
    }
    return { url, ...metaData };
}
export async function checkSocialValidation({ text = "", mediaType = "", url = "" }, selectedUrlMetaData, setSelectedUrlMetaData) {
    const valid = {
        "FACEBOOK": {
            "caption": 63206,
            "VIDEO": { FILE_TYPE: ["mp4", "quicktime"], duration: 600 },
            "IMAGE": { FILE_TYPE: ["png", "jpg", "jpeg", "gif"] }
        },
        "INSTAGRAM": {
            "caption": 2200,
            "VIDEO": { FILE_TYPE: ["mp4"], duration: 90 },
            "IMAGE": { ratio: [0.7, 1.5], FILE_TYPE: ["png", "jpg", "jpeg", "gif"] }
        },
        "LINKEDIN": {
            "caption": 3000,
            "VIDEO": { FILE_TYPE: ["flv", "mp4", "mkv", "webm", "avc"], duration: 600 },
            "IMAGE": { FILE_TYPE: ["png", "jpg", "jpeg", "gif"] }
        },
        "PINTEREST": {
            "caption": 800,
            "VIDEO": { FILE_TYPE: ["mp4", "quicktime"], duration: 600 },
            "IMAGE": { FILE_TYPE: ["png", "jpg", "jpeg", "gif"] }
        },
        "YOUTUBE": {
            "caption": 5000,
            "VIDEO": { FILE_TYPE: ["flv", "mp4", "mov", "webm", "avi"], duration: 600 }
        },
        "Reddit": {
            "caption": 300,
            "VIDEO": { FILE_TYPE: ["flv", "mp4", "mov", "webm", "avi"], duration: 30 },
            "IMAGE": { FILE_TYPE: ["png", "jpg", "jpeg", "gif"] }
        }
    };

    let validPlatforms = [];

    if (!text || text.trim() === "") {
        return validPlatforms;
    }
    const captionLength = text.length;
    let fileMeta = null;
    let isVideo = mediaType === "video";

    if (!url || url.length === 0) {
        delete valid["INSTAGRAM"];
        delete valid["PINTEREST"];
        delete valid["YOUTUBE"];
    } else {
        if (mediaType == "image") {
            delete valid["YOUTUBE"];
        }
        if (selectedUrlMetaData && setSelectedUrlMetaData) {
            fileMeta = await getUrlMetaData(S3_ENDPOINT + url, isVideo ? "video" : "image", selectedUrlMetaData, setSelectedUrlMetaData)
        } else {
            fileMeta = await getUrlMetaData(S3_ENDPOINT + url, isVideo ? "video" : "image", null, null)
        }
    }
    for (let platform in valid) {
        let rules = valid[platform];
        let isValid = true;
        if (captionLength > rules.caption) {
            isValid = false;
        }
        if (url && fileMeta) {
            if (isVideo) {
                if (!rules.VIDEO.FILE_TYPE.includes(fileMeta.type)) {
                    isValid = false;
                }
                if (fileMeta.duration > rules.VIDEO.duration) {
                    isValid = false;
                }
            } else {
                if (!rules.IMAGE.FILE_TYPE.includes(fileMeta.type)) {
                    isValid = false;
                }
                if (rules.IMAGE.ratio) {
                    let ratio = fileMeta.height / fileMeta.width;
                    if (ratio < rules.IMAGE.ratio[0] || ratio > rules.IMAGE.ratio[1]) {
                        isValid = false;
                    }
                }
            }
        }
        if (isValid) {
            validPlatforms.push(platform.toLowerCase());
        }
    }
    return validPlatforms;
}