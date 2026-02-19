import path from "path";
import axios from "axios"
import planModel from "@/models/planModel";
export async function downloadMediaFile(fileUrl) {
    try {
        if (!fileUrl) throw new Error("File URL is required.");

        const response = await axios({
            url: fileUrl,
            method: "GET",
            responseType: "arraybuffer",
        });

        const buffer = Buffer.from(response.data);
        const contentType =
            response.headers["content-type"]?.split(";")[0].trim() || null;

        return { buffer, contentType };
    } catch (error) {
        console.error("Error downloading the file buffer:", error.message);
        throw error;
    }
}

export function detectFileType(buffer) {
    if (!buffer || buffer.length < 4) {
        return { ext: "jpg", mime: "image/jpeg" };
    }

    // Hex signature
    const header = buffer.toString("hex", 0, 4);

    // JPEG
    if (header.startsWith("ffd8")) {
        return { ext: "jpg", mime: "image/jpeg" };
    }

    // PNG
    if (header === "89504e47") {
        return { ext: "png", mime: "image/png" };
    }

    // WEBP (RIFF....WEBP)
    if (header === "52494646") {
        return { ext: "webp", mime: "image/webp" };
    }

    // SVG (plain XML text check)
    const textStart = buffer.toString("utf8", 0, 200).toLowerCase();
    if (textStart.includes("<svg")) {
        return { ext: "svg", mime: "image/svg+xml" };
    }

    return { ext: "jpg", mime: "image/jpeg" };
}

/**
 * Normalize extension + mime from URL or buffer.
 */
export function getFileType(imageUrl, buffer, headerMime) {
    let ext = path.extname(imageUrl).replace(".", "").toLowerCase();
    let mime = headerMime || null;

    if (!ext || !mime) {
        const detected = detectFileType(buffer);
        if (!ext) ext = detected.ext;
        if (!mime) mime = detected.mime;
    }

    // Validate ext-mime mapping
    const mimeMap = {
        jpg: "image/jpeg",
        jpeg: "image/jpeg",
        png: "image/png",
        webp: "image/webp",
        svg: "image/svg+xml",
    };

    if (!mimeMap[ext]) {
        ext = "jpg";
        mime = "image/jpeg";
    } else {
        mime = mimeMap[ext];
    }

    return { ext, mime };
}




const checkUserAccess = async (userId, type) => {
    try {
        const userDoc = await userModel.findById(userId).lean();
        if (!userDoc) {
            return { status: 0, message: "User not found." };
        }
        const { paymentDetail = {}, planId } = userDoc;
        const { paymentType, renewalDate } = paymentDetail;
        const today = new Date();
        const renewal = renewalDate ? new Date(renewalDate) : null;
        if (renewal && today > renewal) {
            const message =
                paymentType === "freeUser"
                    ? "Your free plan has expired. Please purchase a new plan."
                    : "Your current plan has expired. Please purchase a new plan.";
            return { status: 0, message };
        }
        let access = {};
        if (paymentType === "freeUser") {
            const freeUserDoc = await serviceModel.findOne({ type: "freeUserSignUp" }).lean();
            const freeUserAccess = freeUserDoc?.data || freeUserSettings || {};
            access = freeUserAccess.access || {};
        } else {
            const planDetails = await planModel.findById(planId).lean();
            if (!planDetails) {
                return { status: 0, message: "Plan not found." };
            }
            access = planDetails.access || {};
        }
        if (!access || typeof access !== "object") {
            return { status: 0, message: "No access configuration found.", access: {} };
        }
        if (type) {
            const allowed = !!access[type];
            return {
                status: allowed ? 1 : 0,
                message: allowed ? "Access granted." : `You don't have access to ${type}.`,
                access: { [type]: allowed },
            };
        }
        return { status: 1, message: "Access data fetched.", access };
    } catch (error) {
        console.error("Error in checkUserAccess:", error.message);
        return {
            status: 0,
            message: "An error occurred while fetching user access.",
            error: error.message,
        };
    }
};

