import { Storage } from "@google-cloud/storage";

const storage = new Storage();
const bucketName = process.env.GCS_BUCKET;

if (!bucketName) {
  throw new Error("GCS_BUCKET not set");
}

const bucket = storage.bucket(bucketName);

export async function uploadVideo(buffer, objectPath) {
  const file = bucket.file(objectPath);

  return new Promise((resolve, reject) => {
    const stream = file.createWriteStream({
      resumable: false,
      metadata: {
        contentType: "video/mp4",
        cacheControl: "public, max-age=3600",
        contentDisposition: "inline"
      }
    });

    stream.on("error", reject);
    stream.on("finish", () => {
      resolve(`https://storage.googleapis.com/${bucket.name}/${objectPath}`);
    });

    stream.end(buffer);
  });
}

export function getBucket() {
  return bucket;
}
