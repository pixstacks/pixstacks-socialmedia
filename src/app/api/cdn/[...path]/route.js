import { join } from "path";
import { statSync, createReadStream, existsSync } from "fs";
import { Readable } from "stream";

export async function GET(req, context) {
    // 👇 await the context
    const { params } = await context;
    const segments = params?.path || [];

    // 🔒 Prevent directory traversal
    if (segments.some((s) => s.includes(".."))) {
        return new Response("Invalid path", { status: 400 });
    }

    // ✅ Always resolve inside `/public`
    const filePath = join(process.cwd(), "public", ...segments);

    if (!existsSync(filePath)) {
        return new Response("File not found", { status: 404 });
    }

    try {
        const stat = statSync(filePath);
        const fileStream = createReadStream(filePath);

        // Detect file type by extension
        const ext = filePath.split(".").pop().toLowerCase();
        const contentTypes = {
            jpg: "image/jpeg",
            jpeg: "image/jpeg",
            png: "image/png",
            webp: "image/webp",
            gif: "image/gif",
            svg: "image/svg+xml",
            pdf: "application/pdf",
            mp4: "video/mp4",
        };
        const contentType = contentTypes[ext] || "application/octet-stream";

        return new Response(Readable.toWeb(fileStream), {
            headers: {
                "Content-Type": contentType,
                "Content-Length": stat.size.toString(),
                "Cache-Control": "public, max-age=31536000, immutable",
            },
        });
    } catch (error) {
        console.error("Error serving file:", error);
        return new Response("Internal Server Error", { status: 500 });
    }
}
