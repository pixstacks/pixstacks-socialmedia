import validateAuth from "@/utils/validateAuth";
import { NextResponse } from "next/server";

import path from "path";
import fs from "fs";

export const config = {
  api: {
    bodyParser: false,
    responseLimit: false,
    externalResolver: true,
  },
};

import myDesignModel from "@/models/myDesignModel";
import templateModel from "@/models/templateModel";
import { removeFileFromS3, uploadFromFileToS3, deleteFolderFromS3 } from "@/lib/AWS-Actions";
import assetModel from "@/models/assetModel";
import categoryModel from "@/models/categoryModel";
import dbConnect from "@/lib/db";
import userModel from "@/models/userModel";
import { freeUserSettings } from "@/app/assets/data/constants";
import serviceModel from "@/models/serviceModel";
import editorFontModel from "@/models/editorFontModel";
import { downloadMediaFile, getFileType } from "../../apiHelpers";
import editorTextStyleModel from "@/models/editorTextStyleModel";

export async function POST(request, { params }) {
  await dbConnect()

  let slug = await params;
  slug = slug.slug;

  if (slug == "create-new-design") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await createNewDesign(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "update-design") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await updateDesign(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "add-textdata") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await addTextData(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "change-design-status") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await changeStatus(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "addmedia-to-design") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await addMediaToDesign(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "use-template") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await useTemplate(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}

export async function GET(request, { params }) {
  await dbConnect()
  let slug = await params;
  slug = slug.slug;
  console.log("slug", slug);
  if (slug == "get-designs") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getDesigns(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "get-editor-fonts") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getEditorFonts(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log(error)
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "get-text-styles") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getEditorTextStyle(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log(error)
      return NextResponse.json({ error: "false" });
    }
  }
  else if (slug == "delete-text-style") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await deleteTextStyle(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log(error)
      return NextResponse.json({ error: "false" });
    }
  }
  else if (slug == "download-design") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await downloadDesign(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "get-design-preview") {
    try {
      const data = await getDesignPreview(request);
      return NextResponse.json(data);
    } catch (error) {
      console.log(error)
      return NextResponse.json({ error: "false" });
    }
  } else if (slug == "get-assets-by-category") {
    try {
      const authResponse = validateAuth(request);
      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await getAssetByCategory(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      console.log(error)
      return NextResponse.json({ error: "false" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}
export async function DELETE(request, { params }) {
  await dbConnect()

  let slug = await params;
  slug = slug.slug;

  if (slug == "delete-design") {
    try {
      const authResponse = validateAuth(request);

      if (!authResponse.valid) {
        return NextResponse.json(authResponse);
      }
      const data = await deleteDesign(request, authResponse.user);
      return NextResponse.json(data);
    } catch (error) {
      return NextResponse.json({ error: "false" });
    }
  } else {
    return NextResponse.json({ error: "route not found" });
  }
}
const getDesignPreview = async (request) => {
  try {
    const searchParams = request.nextUrl.searchParams;
    const target = searchParams.get("target") || null;
    const designType = searchParams.get("designType") || null;

    let designModel = myDesignModel;
    if (designType === "template") {
      designModel = templateModel;
    }

    if (!target) {
      return { status: 0, message: "Target not found" };
    }

    // ✅ Await the DB query
    const data = await designModel.findById(target);

    if (data) {
      return { status: 1, message: "Preview get successfully", data };
    } else {
      return { status: 0, message: "Target not found" };
    }
  } catch (err) {
    console.log(err);
    return { status: 0, message: "Server Error", err: err.message };
  }
};











const createNewDesign = async (req, verifyUser) => {
  try {
    const postData = await req.json();
    let designModel = templateModel
    if (verifyUser.role == "User") {
      designModel = myDesignModel
      const userDoc = await userModel.findById(verifyUser.id);
      if (!userDoc) {
        return { status: 0, message: "User not found." };
      }
      const { planDetails = {} } = userDoc;
      const { paymentType, renewalDate } = planDetails;
      let today = new Date();
      let renewal = renewalDate ? new Date(renewalDate) : null;
      if (renewal && today > renewal) {
        if (paymentType === "freeUser") {
          return {
            status: 0,
            message: "Your free plan has expired. Please purchase a new plan to continue using our services."
          };
        }
        return {
          status: 0,
          message: "Your current plan has expired. Please purchase a new plan to continue using our services."
        };
      }
      if (paymentType === "freeUser") {
        let freeUserDoc = await serviceModel.findOne({ type: "freeUserSignUp" });
        let freeUserAccess = freeUserDoc?.data || freeUserSettings;
        if (freeUserAccess?.access?.editor_access == false) {
          return { status: 0, message: "You don't have access to create designs." };
        }
      }
      const userRemainingDesign = userDoc.balance?.design ?? 0;
      if ((userRemainingDesign < 1 || userRemainingDesign == undefined || userRemainingDesign == null) && userRemainingDesign != -1) {
        return { status: 0, message: "You don't have any remaining design left. Please purchase a new plan to continue using our services." };
      }
    }
    if (!postData.title) {
      return { status: 0, message: "Title is required." };
    }
    const findWhere = {
      userId: verifyUser.id,
      title: postData.title.trim(),
    };
    if (verifyUser.role == "Admin") {
      const checkDesign = await designModel.findOne(findWhere);
      if (checkDesign) {
        return { status: 0, message: "Title already exists." };
      }
    }
    let newDesignData = {
      title: postData.title,
      userId: verifyUser.id,
    }
    if (postData?.imageData) {
      newDesignData.imageData = postData?.imageData;
    }
    if (postData?.categoryId) {
      newDesignData.categoryId = postData?.categoryId;
    }
    if (postData?.dimension) {
      newDesignData.dimension = postData?.dimension;
    }
    if (postData?.tags) {
      newDesignData.tags = postData?.tags;
    }
    newDesignData.status = 0
    if (postData?.templateId) {
      const templateData = await templateModel.findById(postData?.templateId);
      if (templateData) {
        newDesignData.imageData = templateData?.imageData;
        newDesignData.files = templateData?.files;
      }
    }
    const design = await designModel.create(newDesignData);
    if (design) {
      if (verifyUser.role === "User") {
        await userModel.updateOne(
          { _id: verifyUser.id, "balance.design": { $ne: -1 } },
          { $inc: { "balance.design": -1 } }
        );
      }
      return { status: 1, message: "Design created successfully.", data: design };
    } else {
      return { status: 0, message: "Design not created." };
    }
  } catch (err) {
    return { status: 0, message: "Server Error", err: err.message };
  }
};

const updateDesign = async (req, verifyUser) => {
  try {
    const formData = await req.formData();
    const title = formData.get("title") || null;
    let tags = formData.get("tags") || null;
    const imageDataRaw = formData.get("imageData");
    const target = formData.get("target");
    const file = formData.get("imageFile");
    const dimensionRaw = formData.get("dimension");
    try {
      tags = JSON.parse(tags);
    } catch (error) {
      tags = []
    }
    const userId = verifyUser.id;
    const designModel =
      verifyUser.role === "Admin" ? templateModel : myDesignModel;

    const checkDesign = await designModel.findOne({ _id: target });
    if (!checkDesign) {
      return { status: 0, message: "Design not found." };
    }

    const isOldImage = checkDesign?.files?.original?.path || null;

    let updData = {};

    if (title) {
      updData.title = title;
    }
    if (tags) {
      updData.tags = tags;
    }
    // Parse JSON fields safely
    let imageData = {};
    let dimension = {};

    try {
      if (imageDataRaw) imageData = JSON.parse(imageDataRaw);
    } catch (e) {
      console.warn("Invalid imageData JSON:", e);
    }

    try {
      if (dimensionRaw) dimension = JSON.parse(dimensionRaw);
    } catch (e) {
      console.warn("Invalid dimension JSON:", e);
    }

    if (Object.keys(dimension).length) {
      updData.dimension = dimension;
    }

    if (file) {
      updData.imageData = { ...imageData };

      // Save metadata before uploading file
      await designModel.findByIdAndUpdate(
        target,
        { $set: updData },
        { new: true }
      );

      const buffer = Buffer.from(await file.arrayBuffer());
      const folder =
        verifyUser.role === "Admin"
          ? `template-data/${target}/preview`
          : `design-data/${userId}/${target}/preview`;

      const uploadRes = await uploadFromFileToS3({
        files: [{ buffer, originalname: file.name || "canvas.png" }],
        folder,
      });

      const uploadedPath = uploadRes[0].Key;
      const respData = {
        path: uploadedPath,
        width: dimension?.width || imageData?.dimension?.width || null,
        height: dimension?.height || imageData?.dimension?.height || null,
      };

      // Remove old preview if exists
      if (isOldImage) {
        await removeFileFromS3({
          isMultiple: true,
          filePath: [isOldImage],
        });
        console.log("Old image removed from S3");
      }

      // Update preview file info
      await designModel.findByIdAndUpdate(
        target,
        { $set: { files: { original: { ...respData } } } },
        { new: true }
      );

      return { status: 1, message: "Data updated successfully." };
    } else {
      await designModel.findByIdAndUpdate(
        target,
        { $set: updData },
        { new: true }
      );
      return { status: 1, message: "Data updated successfully.", data: updData };
    }
  } catch (e) {
    console.error("Error in updateDesign:", e);
    return { status: 0, message: "Server error", error: e.message };
  }
};



const getDesigns = async (request, verifyUser) => {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);
    const keyword = searchParams.get("keyword")?.trim() || null;
    const target = searchParams.get("target") || null;
    const designType = searchParams.get("designType") || null;
    const categoryId = searchParams.get("categoryId") || null;
    const includeImageDataFlag = searchParams.get("imageData") === "true";

    let where = {};
    let mname = "Designs";
    let designModel = myDesignModel;

    if (designType === "template") {
      mname = "Templates";
      designModel = templateModel;
    }

    // user-specific or global condition
    if (verifyUser.role === "User" && mname === "Designs") {
      where = { userId: verifyUser.id };
    } else if (verifyUser.role === "User" && mname === "Templates") {
      where = { status: 1 };
    } else {
      where = {};
    }
    // filters
    if (target) {
      where._id = target;
    }
    if (categoryId) {
      where.categoryId = categoryId;
    }
    if (keyword) {
      where["$or"] = [{ title: { $regex: new RegExp(keyword, "i") } }];
    }
    // console.log(where, verifyUser);

    // ✅ Only include `imageData` if a target is given, otherwise exclude it
    const projection = target
      ? {} // fetch everything (including imageData)
      : includeImageDataFlag
        ? {} // allow override if query explicitly asks
        : { imageData: 0 }; // otherwise exclude imageData

    const [posts, count] = await Promise.all([
      designModel
        .find(where)
        .select(projection)
        .skip((page - 1) * limit)
        .limit(limit)
        .sort({ createdAt: -1 }),
      designModel.countDocuments(where),
    ]);

    const pageCounts = Math.ceil(count / limit);
    return {
      status: 1,
      message: `${mname} fetched successfully.`,
      data: posts,
      totalRecords: count,
      pageCounts,
      currentPage: page,
      perPage: posts.length,
    };
  } catch (error) {
    console.error(`Error in getDesigns:`, error.message);
    return {
      status: 0,
      message: `An error occurred while fetching designs.`,
      error: error.message,
    };
  }
};


const getEditorFonts = async (request, verifyUser) => {
  try {
    const searchParams = request.nextUrl.searchParams;
    const keyword = searchParams.get("keyword")?.trim();

    const where = {};
    if (keyword) {
      where.family = { $regex: keyword, $options: "i" };
    }

    const [fonts, count] = await Promise.all([
      editorFontModel.find(where),
      editorFontModel.countDocuments(where),
    ]);
    // console.log(fonts);
    return {
      status: 1,
      message: `Editor Fonts fetched successfully.`,
      data: fonts,
      totalRecords: count,
    };
  } catch (error) {
    console.error(`Error in get $Editor Fonts:`, error.message);
    return {
      status: 0,
      message: `An error occurred while fetching Editor Fonts.`,
      error: error.message,
    };
  }
};





const deleteDesign = async (request, verifyUser) => {
  try {
    const postData = await request.json();
    if (!postData.id) {
      return { status: 0, message: "ID is required." };
    }

    const designId = postData.id;

    let designModel =
      verifyUser.role === "Admin" ? templateModel : myDesignModel;

    const findWhere = { _id: designId };
    const checkDesign = await designModel.findOne(findWhere);

    if (!checkDesign) {
      return { status: 0, message: "Design not found." };
    }
    const folder =
      verifyUser.role === "Admin"
        ? `template-data/${designId}`
        : `design-data/${verifyUser.id}/${designId}`;
    const deleteDesignResult = await designModel.deleteOne(findWhere);
    if (deleteDesignResult.deletedCount > 0) {
      try {
        await deleteFolderFromS3(folder);
      } catch (err) {
        console.error("S3 folder cleanup error:", err);
      }
      return { status: 1, message: "Design deleted successfully." };
    } else {
      return { status: 0, message: "Design not deleted." };
    }
  } catch (error) {
    return {
      status: 0,
      message: "An error occurred while deleting design.",
      error: error.message,
    };
  }
};


let manageDowload = ({ target, format, dpi, size, path }) => {
  return new Promise((resolve, reject) => {
    try {
      resolve(process.env.NEXT_PUBLIC_S3_PATH + path);
      return;
      let formatList = ['png', 'jpg', 'jpeg', 'webp'],
        dpiList = [72, 96, 300],
        sizeList = ['original', 'medium', 'small'];

      if (!formatList.includes(format)) {
        reject(`Only ${formatList.join(', ')} formats are supported.`);
      } else if (!dpiList.includes(+dpi)) {
        reject(`Only ${dpiList.join(', ')} DPI are supported.`);
      } else if (!sizeList.includes(size)) {
        reject(`Only ${sizeList.join(', ')} sizes are supported.`);
      } else {

        let filePath = appDetails.cdnPath + path;

        if (format == 'jpeg' && +dpi == 96 && size == 'original') {
          resolve(filePath);
        } else {

          let resize = size == 'medium' ? 50 : (size == 'small' ? 25 : null),
            newFileName = `${'public/uploads/'} temp - download / ${target} -${size} -${+dpi}.${format} `,
            cmd = `convert - units PixelsPerInch ${filePath} ${+dpi != 96 ? `-density ${+dpi}` : ""} ${resize ? `-resize ${resize}%` : ""} ${newFileName} `;

          exec(cmd, async (err, stdout, stderr) => {//execute thumb creation
            if (err) {
              reject(err.message);
            } else {
              resolve(`${appDetails.apiUrl + newFileName.replace('public/', '')} `);
            }
          });

        }
      }
    } catch (err) {
      reject(err.message);
    }
  });
}

const downloadDesign = async (request, verifyUser) => {
  try {
    const searchParams = request.nextUrl.searchParams;
    let target = searchParams.get("target") || "";
    let dpi = searchParams.get("target") || "96";
    let size = searchParams.get("target") || "original";
    let format = searchParams.get("target") || "jpeg";
    if (!target) {
      return { status: 0, message: "ID is required." };
    }
    const findWhere = {
      _id: target,
    };
    const checkDesign = await myDesignModel.findOne(findWhere);
    if (!checkDesign) {
      return { status: 0, message: "Design not found." };
    } else {
      let { files } = checkdes;
      if (files && files?.original) {
        let { path } = files.original;
        manageDowload({ target, format, dpi, size, path }).then(resp => {
          return {
            status: 1,
            data: {
              path: resp
            }
          }
        }).catch(e => {
          return {
            status: 0,
            message: e.message
          }
        })
      } else {
        return {
          status: 0,
          message: "No any file for download."
        }
      }
    }

  } catch (error) {
    console.error("Error in getPostList:", error.message);
    return {
      status: 0,
      message: "An error occurred while fetching posts.",
      error: error.message,
    };
  }
};

const useTemplate = async (request, verifyUser) => {
  try {

    const userDoc = await userModel.findById(verifyUser.id);
    if (!userDoc) { return { status: 0, message: "User not found." }; }
    const { planDetails = {} } = userDoc;
    const { paymentType, renewalDate } = planDetails;
    let today = new Date();
    let renewal = renewalDate ? new Date(renewalDate) : null;
    if (renewal && today > renewal) {
      if (paymentType === "freeUser") {
        return {
          status: 0,
          message:
            "Your free plan has expired. Please purchase a new plan to continue using our services.",
        };
      }
      return {
        status: 0,
        message:
          "Your current plan has expired. Please purchase a new plan to continue using our services.",
      };
    }
    if (paymentType === "freeUser") {
      let freeUserDoc = await serviceModel.findOne({ type: "freeUserSignUp" });
      let freeUserAccess = freeUserDoc?.data || freeUserSettings;
      if (freeUserAccess?.access?.editor_access == false) {
        return { status: 0, message: "You don't have access to create designs." };
      }
    }
    const userRemainingDesign = userDoc.balance?.design ?? 0;
    if ((userRemainingDesign < 1 || userRemainingDesign == undefined || userRemainingDesign == null) && userRemainingDesign != -1) {
      return { status: 0, message: "You don't have any remaining design left. Please purchase a new plan to continue using our services." };
    }
    const postdata = await request.json();
    const { title, templateId } = postdata;
    if (!title) {
      return { status: 0, message: "Title is required." };
    }
    if (!templateId) {
      return { status: 0, message: "Template ID is required." };
    }
    // Verify user object from request
    if (!verifyUser || !verifyUser.id) {
      return { status: 0, message: "User verification failed." };
    }
    const userId = verifyUser.id;
    // Check if a design with the same title already exists for the user
    const tempdateData = await templateModel.findOne({ _id: templateId });
    if (!tempdateData) {
      return { status: 0, message: "Template not found." };
    }
    const { imageData, files, dimension, orientation } = tempdateData;
    // Create a new design based on the template
    const newDesignData = {
      title,
      userId,
      templateId,
      dimension,
      orientation,
      files,
      imageData,
    };
    const design = await myDesignModel.create(newDesignData);
    if (design) {
      if (verifyUser.role === "User") {
        await userModel.updateOne(
          { _id: verifyUser.id, "balance.design": { $ne: -1 } },
          { $inc: { "balance.design": -1 } }
        );
      }
      return { status: 1, message: "Design created successfully.", data: { _id: design._id } };
    } else {
      return { status: 0, message: "Design not created." };
    }
  } catch (error) {
    console.error("Error in useTemplate:", error.message);
    return {
      status: 0,
      message: "An error occurred while creating the design.",
      error: error.message,
    };
  }
};
const changeStatus = async (request, verifyUser) => {
  try {
    const postdata = await request.json();
    const { id, status } = postdata;

    let designModel = myDesignModel;
    console.log(verifyUser)
    if (verifyUser.role === "Admin") {
      designModel = templateModel;
    }

    const update = await designModel.findOneAndUpdate(
      { _id: id },
      { $set: { status } },
      { new: true } // ensures the updated document is returned
    );
    console.log(update)
    if (update) {
      return {
        status: 1,
        message: "Design status updated successfully.",
        data: { _id: update._id },
      };
    } else {
      return { status: 0, message: "Design not found or not updated." };
    }
  } catch (error) {
    console.error("Error in changeStatus:", error.message);
    return {
      status: 0,
      message: "An error occurred while updating the design status.",
      error: error.message,
    };
  }
};
const getAssetByCategory = async (request, verifyUser) => {
  const searchParams = request.nextUrl.searchParams;
  let keyword = searchParams.get("keyword") || "";
  let mainWhere = {
    status: 1,
    type: "asset"
  };
  try {
    const categories = await categoryModel.find(mainWhere);
    let myData = [];

    for (let ind in categories) {
      let where = {
        status: 1,
        categoryId: categories[ind]._id
      };

      // If a keyword is provided, add search criteria for title and tags
      if (keyword && keyword.trim() !== '') {
        const keywordArray = keyword.trim().split(" ");  // Split the keyword into an array if there are multiple keywords
        where = {
          ...where,
          $or: [
            { 'title': { $regex: new RegExp(keyword, "i") } },
            { 'tags': { $in: keywordArray } }
          ]
        };
      }

      // Fetch assets for the current category
      const assets = await assetModel.find(where).limit(6);

      // Push category and corresponding media (assets) to the result array
      myData.push({
        ...categories[ind]._doc,
        media: assets || []
      });
    }

    // Return the combined data
    return {
      status: true,
      data: myData
    };
  } catch (error) {
    console.error("Error fetching assets:", error);
    return {
      status: false,
      message: "Error fetching assets.",
      error: error.message
    };
  }
};

const addMediaToDesign = async (req, verifyUser) => {
  try {
    let postData = await req.json();
    if (!postData.id || !postData.imageUrl) {
      return { status: false, message: "Design Id and Image Url are required" };
    }

    const designModel =
      verifyUser.role === "Admin" ? templateModel : myDesignModel;
    const designId = postData.id;
    const imageUrl = postData.imageUrl;

    // Fetch design (only otherImages)
    const design = await designModel.findById(designId, { otherImages: 1 });
    if (!design) {
      return { status: false, message: "Design not found." };
    }
    const existingImage = design.otherImages?.find(
      (img) => img.loadedFrom === imageUrl
    );

    if (existingImage) {
      return {
        status: true,
        message: "Image already exists in design.",
        data: existingImage,
      };
    }
    // Download file
    const { buffer, contentType: headerMime } = await downloadMediaFile(imageUrl);
    if (!buffer || !Buffer.isBuffer(buffer)) {
      return { status: false, message: "Invalid media buffer." };
    }

    // Get ext + mime (from URL or buffer)
    const { ext, mime } = getFileType(imageUrl, buffer, headerMime);

    // Generate unique filename
    const filename = `${Date.now()}-${Math.floor(Math.random() * 10000)}.${ext}`;

    // Folder
    const folder =
      verifyUser.role === "Admin"
        ? `template-data/${designId}`
        : `design-data/${verifyUser.id}/${designId}`;

    // Upload to S3
    let uploadedFiles;
    try {
      uploadedFiles = await uploadFromFileToS3({
        files: [
          {
            buffer,
            originalname: filename,
            ContentType: mime,
          },
        ],
        folder,
      });
    } catch (error) {
      return {
        status: false,
        message: "File upload failed",
        error: error.message,
      };
    }

    if (!uploadedFiles || uploadedFiles.length === 0) {
      return { status: false, message: "File upload failed" };
    }

    // Save in DB
    const filePath = uploadedFiles[0].Key;
    const fileName = uploadedFiles[0].originalname;

    design.otherImages = design.otherImages || [];
    const newData = {
      filePath,
      loadedFrom: imageUrl,
      fileName,
      contentType: mime,
      uploadedAt: new Date(),
    }
    design.otherImages.push(newData);
    await design.save();
    return {
      status: true,
      message: "Media added successfully",
      data: { filePath, contentType: mime },
    };
  } catch (error) {
    console.error("Error in addMediaToDesign:", error);
    return {
      status: false,
      message: "Error adding media to design.",
      error: error.message,
    };
  }
};




const addTextData = async (req, verifyUser) => {
  try {
    const formData = await req.formData();
    const id = formData.get("id");
    const objRaw = formData.get("obj");
    const file = formData.get("imageFile");

    // Parse object JSON safely
    let obj = {};
    try {
      if (objRaw) obj = JSON.parse(objRaw);
    } catch (e) {
      console.warn("Invalid obj JSON:", e);
    }

    if (!file) {
      return { status: 0, message: "No image uploaded" };
    }

    // Convert file → buffer
    const buffer = Buffer.from(await file.arrayBuffer());

    // Prepare filename and folder
    const timestamp = Date.now();
    const ext = path.extname(file.name || ".png");
    const filename = `${id || "text"}_${timestamp}${ext}`;
    const folder = "uploads/text_styles";
    // Upload to S3
    const uploadRes = await uploadFromFileToS3({
      files: [{ buffer, originalname: filename }],
      folder,
    });
    const uploadedPath = uploadRes[0]?.Key;
    if (!uploadedPath) {
      return { status: 0, message: "Failed to upload image" };
    }

    const publicPath = `${uploadedPath}`;
    // Prepare new entry
    const newEntry = {
      elementId: id || timestamp.toString(),
      data: obj,
      imageUrl: publicPath,
      userId: verifyUser.id,
    };
    // Upsert in MongoDB
    const saved = await editorTextStyleModel.findOneAndUpdate(
      { elementId: newEntry.elementId },
      { $set: newEntry },
      { upsert: true, new: true }
    );

    return {
      status: 1,
      message: "Text data saved successfully",
      data: saved,
    };
  } catch (e) {
    console.error("Error in addTextData:", e);
    return { status: 0, message: "Server error", error: e.message };
  }
};
const getEditorTextStyle = async (request, verifyUser) => {
  try {
    const searchParams = request.nextUrl.searchParams;
    const target = searchParams.get("target")?.trim();

    const where = {};
    if (target) {
      where._id = target;
    }
    let fonts;
    if (target) {
      fonts = await editorTextStyleModel.find(where);
    } else {
      fonts = await editorTextStyleModel.find(where).select("elementId imageUrl");
    }
    const count = await editorTextStyleModel.countDocuments(where);
    return {
      status: 1,
      message: "Editor Fonts fetched successfully.",
      data: fonts,
      totalRecords: count,
    };
  } catch (error) {
    console.error("Error in getEditorTextStyle:", error.message);
    return {
      status: 0,
      message: "An error occurred while fetching Editor Fonts.",
      error: error.message,
    };
  }
};

const deleteTextStyle = async (request, verifyUser) => {
  try {
    const searchParams = request.nextUrl.searchParams;
    const target = searchParams.get("target");
    if (!target) { return { status: 0, message: "Missing target parameter." }; };
    const data = await editorTextStyleModel.findById(target);
    if (!data) {
      return { status: 0, message: `Text not found.` };
    }
    const filesToDelete = [];
    if (data.path) filesToDelete.push(data.path);
    if (data.thumb) filesToDelete.push(data.thumb); // delete thumbnail as well
    if (filesToDelete.length > 0) {
      await removeFileFromS3({
        isMultiple: true,
        filePath: filesToDelete,
      });
    }
    await editorTextStyleModel.deleteOne({ _id: data._id });
    return { status: 1, message: `Text deleted successfully.` };
  } catch (error) {
    console.error("Delete Media Error:", error);
    return { status: 0, message: "Internal server error." };
  }
};