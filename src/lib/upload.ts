"use client";

import { upload } from "@vercel/blob/client";
import { MAX_IMAGE_BYTES } from "./constants";
import { firebaseClient } from "./firebase/client";

/** Downscales to ≤1600px and re-encodes as JPEG to keep uploads fast and small. */
export async function compressImage(file: File, maxSide = 1600, quality = 0.85): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("El archivo no es una imagen.");
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("No hemos podido leer la imagen. Prueba con JPG o PNG.");
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", quality));
  if (!blob) throw new Error("No hemos podido procesar la imagen.");
  if (blob.size > MAX_IMAGE_BYTES) throw new Error("La imagen es demasiado grande (máx. 5 MB).");
  return blob;
}

export async function uploadImage(
  folder: "products" | "avatars",
  file: File,
  onProgress?: (pct: number) => void,
): Promise<string> {
  const { auth } = firebaseClient();
  const user = auth?.currentUser;
  if (!user) throw new Error("Debes iniciar sesión para subir fotos.");
  const blob = await compressImage(file, folder === "avatars" ? 512 : 1600);
  const token = await user.getIdToken();
  try {
    const res = await upload(`${folder}/${user.uid}/${crypto.randomUUID()}.jpg`, blob, {
      access: "public",
      contentType: "image/jpeg",
      handleUploadUrl: "/api/uploads",
      headers: { Authorization: `Bearer ${token}` },
      onUploadProgress: (p) => onProgress?.(Math.round(p.percentage)),
    });
    return res.url;
  } catch {
    throw new Error("No se ha podido subir la foto. Inténtalo de nuevo.");
  }
}
