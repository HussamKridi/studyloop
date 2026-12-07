import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { MAX_IMAGE_BYTES } from "@/lib/constants";
import { ApiError, handle, requireUser } from "@/lib/server/api";

/**
 * Issues short-lived Vercel Blob upload tokens. Only signed-in users can
 * upload, only images up to 5 MB, and only into their own folder:
 *   products/{uid}/… or avatars/{uid}/…
 */
export const POST = handle(async (req) => {
  const user = await requireUser(req);
  const body = (await req.json()) as HandleUploadBody;
  if (body.type !== "blob.generate-client-token") throw new ApiError(400, "Petición no válida.");
  const result = await handleUpload({
    request: req,
    body,
    onBeforeGenerateToken: async (pathname) => {
      const ok = pathname.startsWith(`products/${user.uid}/`) || pathname.startsWith(`avatars/${user.uid}/`);
      if (!ok || pathname.includes("..")) throw new ApiError(403, "Ruta de subida no permitida.");
      return {
        allowedContentTypes: ["image/jpeg", "image/png", "image/webp"],
        maximumSizeInBytes: MAX_IMAGE_BYTES,
        addRandomSuffix: false,
        allowOverwrite: false,
        cacheControlMaxAge: 60 * 60 * 24 * 365,
      };
    },
  });
  return result;
});
