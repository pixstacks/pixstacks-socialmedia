import categoryModel from "@/models/categoryModel";
import { NextResponse } from "next/server";
import validateAuth from '@/utils/validateAuth'
import dbConnect from "@/lib/db";
export async function POST(request, { params }) {
    await dbConnect()
    let slug = await params;
    slug = slug.slug

    if (slug == 'addUPdateCategory') {
        try {
            const authResponse = validateAuth(request);

            if (!authResponse.valid) {
                return NextResponse.json(authResponse);
            }
            const data = await addUpdateCategory(request, authResponse.user);
            return NextResponse.json(data);
        } catch (error) {
            console.log("error", error)
            return NextResponse.json({ error: "false" })
        }
    }
    else {
        return NextResponse.json({ error: "route not found" })
    }
}


export async function GET(request, { params }) {
    await dbConnect()

    let slug = await params;
    slug = slug.slug

    if (slug == 'getCategory') {
        try {
            const authResponse = validateAuth(request);

            if (!authResponse.valid) {
                return NextResponse.json(authResponse);
            }
            const data = await getCategory(request, authResponse.user)
            return NextResponse.json(data);
        } catch (error) {
            return NextResponse.json({ errorstatus: "false" })
        }
    }
    else {
        return NextResponse.json({ error: "route not found" })
    }
}


export async function DELETE(request, { params }) {
    await dbConnect()

    let slug = await params;
    slug = slug.slug

    if (slug == 'deleteCategory') {
        try {
            const authResponse = validateAuth(request);

            if (!authResponse.valid) {
                return NextResponse.json(authResponse);
            }
            const data = await deleteCategory(request, authResponse.user);
            return NextResponse.json(data);
        } catch (error) {
            return NextResponse.json({ error: "false" })
        }
    }
    else {
        return NextResponse.json({ error: "route not found" })
    }
}

const addUpdateCategory = async (request) => {
    try {
        let { title, type, status, target } = await request.json();
        let catData = {
            title: title,
            type: type,
            status: status
        };
        if (target) {
            const categoryToUpdate = await categoryModel.findOne({ _id: target });
            if (!categoryToUpdate) {
                return { status: 0, message: "Category does not exist." };
            }
            const updatedCategory = await categoryModel.findOneAndUpdate(
                { _id: target },
                { $set: catData },
                { new: true }
            );
            if (updatedCategory) {
                return {
                    status: 1,
                    message: "Category updated successfully.",
                    data: updatedCategory
                };
            } else {
                return { status: 0, message: "Failed to update category." };
            }
        } else {
            const existingCategory = await categoryModel.findOne({ title, type });
            if (existingCategory) {
                return { status: 0, message: "Category already exists." };
            }
            const newCategory = await categoryModel.create(catData);
            if (newCategory) {
                return {
                    status: 1,
                    message: "Category added successfully.",
                    data: newCategory
                };
            }
        }
    } catch (error) {
        return { status: 0, message: "Server Error", error: error.message };
    }
};



const getCategory = async (request) => {
    try {
        let { searchParams } = new URL(request.url);
        const keys = searchParams.get("keys") || null;
        const page = parseInt(searchParams.get("page") || 1, 10);
        const limit = parseInt(searchParams.get("limit") || 10, 10);
        const keyword = searchParams.get("keyword") || "";
        const type = searchParams.get("type") || "";
        const sort = searchParams.get("sort") || "";

        let where = {};
        if (type && type.trim() !== '') {
            where["type"] = type;
        }
        if (keyword && keyword.trim() !== '') {
            where["$or"] = [{ 'title': { $regex: new RegExp(keyword, "i") } }];
        }
        let categories = await categoryModel.find(where)
            .select(keys ? keys.replace(/,/g, ' ') : '')
            .skip((page - 1) * limit)
            .limit(limit)
            .sort(sort ? { [sort]: 1 } : { createdAt: -1 });
        let count = await categoryModel.countDocuments();
        let pageCounts = Math.ceil(count / limit);
        return {
            status: 1, message: "",
            data: categories,
            totalRecords: count,
            pageCounts: pageCounts,
            currentPage: page,
            perPage: categories.length,
        };
    } catch (error) {
        console.error("Error:", error);
        return { status: 0, message: "Server Error", error: error.message };
    }
};



const deleteCategory = async (request) => {
    try {
        const searchParams = request.nextUrl.searchParams;
        let target = searchParams.get("target")
        if (!target) {
            return { status: 0, message: "Target is required" };
        }
        // const upd = await categoryModel.findById(target);
        const upd = await categoryModel.findOne({ _id: target });
        if (!upd) {
            return { status: 0, message: "Category not exist." };
        } else {
            await categoryModel.deleteOne({ _id: target })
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

