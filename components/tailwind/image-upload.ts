import { createImageUpload } from "novel/plugins";
import { toast } from "sonner";

const onUpload = (file: File) => {
  // const promise = fetch("/api/upload"  原先接口为 oss
  const product = localStorage.getItem('currentProduct');
  const productId = product ? JSON.parse(product).id : '';
  console.log(`product_id`+productId)
  // const promise = fetch("/api/upload"  原先接口为 oss
  const safeFilename = file.name.replace(/[^\x00-\x7F]/g, '').replace(/\s+/g, '_'); // 只保留 ASCII 字符并将空格替换为下划线
  console.log(safeFilename); // 输出：2025-03-12_12.43.00.png

  const promise = fetch("/api/upload/local-img", {
    method: "POST",
    headers: {
      "content-type": file?.type || "application/octet-stream",
      "x-vercel-filename": safeFilename || "image.png",
      "x-product-id": productId
    },
    body: file,
  });

  return new Promise((resolve, reject) => {
    toast.promise(
      promise.then(async (res) => {
        // Successfully uploaded image
        if (res.status === 200) {
          const { url } = (await res.json()) as { url: string };
          // preload the image
          const image = new Image();
          image.src = url;
          image.onload = () => {
            resolve(url);
          };
          // No blob store configured
        } else if (res.status === 401) {
          resolve(file);
          throw new Error("`BLOB_READ_WRITE_TOKEN` environment variable not found, reading image locally instead.");
          // Unknown error
        } else {
          throw new Error("Error uploading image. Please try again.");
        }
      }),
      {
        loading: "Uploading image...",
        success: "Image uploaded successfully.",
        error: (e) => {
          reject(e);
          return e.message;
        },
      },
    );
  });
};

export const uploadFn = createImageUpload({
  onUpload,
  validateFn: (file) => {
    if (!file.type.includes("image/")) {
      toast.error("File type not supported.");
      return false;
    }
    if (file.size / 1024 / 1024 > 20) {
      toast.error("File size too big (max 20MB).");
      return false;
    }
    return true;
  },
});
