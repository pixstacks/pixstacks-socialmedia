import mediaModel from "@/models/mediaModel";
import { NextResponse } from "next/server";
import validateAuth from '@/utils/validateAuth'
import assetModel from "@/models/assetModel";
import dbConnect from "@/lib/db";

export async function POST(request, { params }) {
    await dbConnect()
    let slug = await params;
    slug = slug.slug

    if (slug == 'addCategory') {
        try {
            const authResponse = validateAuth(request);

            if (!authResponse.valid) {
                return NextResponse.json(authResponse);
            }
            const data = await addCategory(request, authResponse.user);
            return NextResponse.json(data);
        } catch (error) {
            console.log("error", error)
            return NextResponse.json({ error: "false" })
        }
    } else if (slug == "changeAssetStatus") {
        try {
            const authResponse = validateAuth(request);

            if (!authResponse.valid) {
                return NextResponse.json(authResponse);
            }
            const data = await changeAssetStatus(request, authResponse.user);
            return NextResponse.json(data);
        } catch (error) {
            return NextResponse.json({ error: "false" });
        }
    } else {
        return NextResponse.json({ error: "route not found" })
    }
}

export async function GET(request, { params }) {
    let slug = await params;
    slug = slug.slug

    if (slug == 'getMedia') {
        try {
            const authResponse = validateAuth(request);

            if (!authResponse.valid) {
                return NextResponse.json(authResponse);
            }
            const data = await getMedia(request, authResponse.user)
            return NextResponse.json(data);
        } catch (error) {
            return NextResponse.json({ error: "false" })
        }
    } else if (slug == 'getAssets') {
        try {
            const authResponse = validateAuth(request);

            if (!authResponse.valid) {
                return NextResponse.json(authResponse);
            }
            const data = await getAssets(request, authResponse.user)
            return NextResponse.json(data);
        } catch (error) {
            return NextResponse.json({ error: "false" })
        }
    }
    else {
        return NextResponse.json({ error: "route not found" })
    }
}

export async function DELETE(request, { params }) {
    let slug = await params;
    slug = slug.slug

    if (slug == 'deleteMedia') {
        try {
            const authResponse = validateAuth(request);

            if (!authResponse.valid) {
                return NextResponse.json(authResponse);
            }
            const data = await deleteMedia(request, authResponse.user);
            return NextResponse.json(data);
        } catch (error) {
            return NextResponse.json({ error: "false" })
        }
    }
    else {
        return NextResponse.json({ error: "route not found" })
    }
}

const getMedia = async (request, verifyUser) => {
    try {
        let { searchParams } = new URL(request.url);
        const keys = searchParams.get("keys") || null;
        const page = parseInt(searchParams.get("page") || 1, 10);
        const limit = parseInt(searchParams.get("limit") || 10, 10);
        const keyword = searchParams.get("keyword") || "";
        const sort = searchParams.get("sort") || null;
        const mediaType = searchParams.get("mediaType") || "";
        const categoryId = searchParams.get("categoryId");
        const type = searchParams.get("type");
        const elementType = searchParams.get("elementType");
        const platformType = searchParams.get("platformType");
        let user = verifyUser
        let where = {
            userId: user.id,
        };
        if (keyword.trim() !== "") {
            where["$or"] = [
                { title: { $regex: new RegExp(keyword, "i") } },
                { tag: { $regex: new RegExp(keyword, "i") } },
            ];
        }
        if (type === "post") {
            where.path = { $not: /svg/ };
        }
        if (categoryId) {
            where.categoryId = categoryId;
        }
        if (mediaType) {
            where.type = mediaType;
        }
        if (platformType) {
            where.platformType = platformType;
        }
        if (elementType) {
            delete where.userId;
            where.elementType = elementType;
            if (verifyUser.role === "User") {
                where.status = 1;
            }
        } else {
            // where.elementType = { $exists: false };
        }

        console.log("where", where)
        const mediaData = await mediaModel.find(where).limit(limit).skip((page - 1) * limit).sort({ createdAt: -1 });
        let count = await mediaModel.find(where).countDocuments();
        let pageCounts = Math.ceil(count / limit);
        return {
            status: 1, message: "",
            data: mediaData,
            totalRecords: count,
            perPage: mediaData.length,
            pageCounts: pageCounts,
            currentPage: page,
        }
    } catch (error) {
        console.error("Error fetching media:", error);
        return { status: 0, message: "Server error", error: error.message }
    }
}
const getAssets = async (request, verifyUser) => {
    try {
        let { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || 1, 10);
        let limit = parseInt(searchParams.get("limit") || 10, 10);
        const keyword = searchParams.get("keyword") || "";
        const categoryId = searchParams.get("categoryId");
        const from = searchParams.get("from");

        let where = {};

        if (verifyUser.role === "User" || from === "editor") {
            where.status = 1;
        }

        if (keyword.trim() !== "") {
            where["$or"] = [
                { title: { $regex: new RegExp(keyword, "i") } },
                { tag: { $regex: new RegExp(keyword, "i") } },
            ];
        }

        if (categoryId) {
            where.categoryId = categoryId;
        }

        // Base query
        let query = assetModel.find(where).populate("categoryId", "title").sort({ createdAt: -1 });
        if (limit !== -1) {
            query = query.limit(limit).skip((page - 1) * limit);
        }
        const mediaData = await query.exec();

        const count = await assetModel.countDocuments(where);
        const pageCounts = limit === -1 ? 1 : Math.ceil(count / limit);

        return {
            status: 1,
            message: "",
            data: mediaData,
            totalRecords: count,
            perPage: mediaData.length,
            pageCounts: pageCounts,
            currentPage: page,
        };
    } catch (error) {
        console.error("Error fetching media:", error);
        return { status: 0, message: "Server error", error: error.message };
    }
};


const deleteMedia = async (request) => {
    try {
        const searchParams = request.nextUrl.searchParams;
        let target = searchParams.get("target")
        if (!target) {
            return { status: 0, message: "Target is required" };
        }
        // const upd = await categoryModel.findById(target);
        const upd = await mediaModel.findOne({ _id: target });

        if (!upd) {
            return { status: 0, message: "Category not exist." };
        } else {
            await mediaModel.deleteOne({ _id: target })
            return { status: 1, message: "Category deleted successfully." }

        }
        // let mediadata=await dbQuery.select({
        //     collection : mediaModel,
        //     where: {
        //       categoryId: target,
        //     },
        //   })

        //   let list =[]
        //   for(let i=0 ; i<mediadata.length;i++)
        //   {
        //     if(mediadata[i].path)
        //     {
        //       list.push(mediadata[i].path)
        //     }
        //   }
        //   if(list.length>0)
        //   {
        //     removeFileFromS3({
        //       isMultiple : true,
        //       filePath: list,
        //   }, async () => {
        //    let del= await  dbQuery
        //     .delete({
        //       collection: mediaModel,
        //       where: {
        //         categoryId: target,
        //       },
        //     })
        //   })
        //   }
    } catch (err) {
        console.log(err)
        return { status: 0, message: "Server Error", message: err.message };
    }

}
const changeAssetStatus = async (request) => {
    try {
        const postdata = await request.json();

        // Validate required fields
        if (!postdata.target || typeof postdata.status !== 'number') {
            return { status: 0, message: "Target and status are required." };
        }

        // Find asset by ID
        const asset = await assetModel.findById(postdata.target);

        if (!asset) {
            return { status: 0, message: "Asset not found." };
        }

        // Update status and save
        asset.status = postdata.status;
        await asset.save();

        return { status: 1, message: "Asset status updated successfully." };

    } catch (err) {
        console.error("Error updating asset status:", err);
        return { status: 0, message: "Server error occurred.", error: err.message };
    }
};
