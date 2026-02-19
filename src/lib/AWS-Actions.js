const fs = require("fs");
const path = require("path");
const {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  DeleteObjectsCommand,
  ListObjectsV2Command,
} = require("@aws-sdk/client-s3");

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY ? {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  } : undefined
});

const awsFunctionObj = {
  uploadFromFileToS3: async ({ files, folder }) => {
    if (files && files.length) {
      let newFilesData = [];

      for (const file of files) {
        let ext = path.extname(file.originalname);
        let fileKey = `${folder}/${Date.now()}${ext}`;
        let uplData = await awsFunctionObj.uploadLocalFileToS3({
          Key: fileKey,
          Body: file.buffer,
          ContentType: file.mimetype || 'image/jpeg',
        });

        delete file.buffer;
        newFilesData.push({
          ...file,
          ...uplData,
        });
      }

      return newFilesData;
    } else {
      throw new Error("Please choose any file to upload.");
    }
  },

  uploadLocalFileToS3: async ({ Key, Body, ContentType }) => {
    const fileBuffer = typeof Body === "string" ? fs.readFileSync(Body) : Body;
    const params = {
      Bucket: process.env.BUCKET_NAME,
      Key,
      Body: fileBuffer,
      ContentType,
      ContentLength: fileBuffer.length, // ✅ Ensure proper header is set
    };
    await s3.send(new PutObjectCommand(params));
    return {
      Key,
      Location: `https://${process.env.BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${Key}`
    };
  },
  removeFileFromS3: async (params) => {
    try {
      if (params.isMultiple) {
        const obs = params.filePath.filter(d => d != "").map(d => ({ Key: d }));
        if (obs.length) {
          await s3.send(new DeleteObjectsCommand({
            Bucket: process.env.BUCKET_NAME,
            Delete: { Objects: obs }
          }));
        }
      } else {
        await s3.send(new DeleteObjectCommand({
          Bucket: process.env.BUCKET_NAME,
          Key: params.filePath
        }));
      }
      return { success: true };
    } catch (err) {
      console.error("S3 Delete Error:", err);
      cb(err)
    }
  },
  deleteFolderFromS3: async (folderPath) => {
    try {
      let continuationToken = undefined;
      let deletedAny = false;
      do {
        const listedObjects = await s3.send(
          new ListObjectsV2Command({
            Bucket: process.env.BUCKET_NAME,
            Prefix: folderPath.endsWith("/") ? folderPath : `${folderPath}/`,
            ContinuationToken: continuationToken,
          })
        );
        if (!listedObjects.Contents || listedObjects.Contents.length === 0) {
          break; // nothing found in this batch
        }
        const deleteParams = {
          Bucket: process.env.BUCKET_NAME,
          Delete: {
            Objects: listedObjects.Contents.map(({ Key }) => ({ Key })),
          },
        };
        await s3.send(new DeleteObjectsCommand(deleteParams));
        deletedAny = true;
        continuationToken = listedObjects.IsTruncated
          ? listedObjects.NextContinuationToken
          : undefined;
      } while (continuationToken);
      if (deletedAny) {
        return { success: true, message: `Folder ${folderPath} deleted successfully.` };
      } else {
        return { success: true, message: `Folder ${folderPath} did not exist or was already empty.` };
      }
    } catch (err) {
      console.error("S3 Delete Folder Error:", err);
      return { success: false, message: `Error deleting folder ${folderPath}`, error: err.message };
    }
  }
  ,
  s3Client: s3
};
module.exports = {
  ...awsFunctionObj
};
