import { z } from "zod";
import { CONDITION_IDS, EDUCATION_LEVEL_IDS, MAX_IMAGES } from "./constants";

const storageUrl = z
  .string()
  .url("Imagen no válida.")
  .refine(
    (u) => {
      const bucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
      return (
        /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//i.test(u) ||
        u.startsWith("https://firebasestorage.googleapis.com/") ||
        (bucket ? u.startsWith(`https://storage.googleapis.com/${bucket}/`) : false) ||
        u.startsWith("http://127.0.0.1:9199/")
      );
    },
    { message: "Las imágenes deben subirse a StudyLoop." },
  );

const optText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v ? v : null));

export const productInput = z
  .object({
    title: z.string().trim().min(5, "El título debe tener al menos 5 caracteres.").max(120, "El título es demasiado largo."),
    description: z.string().trim().min(20, "Describe el producto con al menos 20 caracteres.").max(4000, "La descripción es demasiado larga."),
    categoryId: z.string().min(1, "Elige una categoría."),
    subcategory: optText(80),
    brand: optText(60),
    condition: z.enum(CONDITION_IDS, { message: "Elige el estado del producto." }),
    price: z.coerce.number({ message: "Indica un precio." }).min(0.5, "El precio mínimo es 0,50 €.").max(10000, "El precio máximo es 10.000 €."),
    originalPrice: z.coerce.number().min(0).max(20000).optional().nullable().transform((v) => (v ? v : null)),
    quantity: z.coerce.number().int("La cantidad debe ser un número entero.").min(1, "La cantidad mínima es 1.").max(999),
    city: z.string().trim().min(2, "Indica tu ciudad.").max(60),
    university: optText(120),
    educationLevel: z.enum(EDUCATION_LEVEL_IDS).optional().nullable().transform((v) => v ?? null),
    delivery: z.enum(["envio", "en_persona", "ambas"], { message: "Elige cómo entregarás el producto." }),
    shippingCost: z.coerce.number().min(0).max(100).default(0),
    images: z.array(storageUrl).min(1, "Añade al menos una foto.").max(MAX_IMAGES, `Máximo ${MAX_IMAGES} fotos.`),
    // Seller attests the item is not a pirated/unauthorised copy.
    legalAccepted: z.literal(true, { message: "Debes confirmar que el producto cumple las normas." }),
  })
  .refine((d) => !d.originalPrice || d.originalPrice > d.price, {
    message: "El precio original debe ser mayor que el precio de venta.",
    path: ["originalPrice"],
  });
export type ProductInput = z.infer<typeof productInput>;

export const profileInput = z.object({
  displayName: z.string().trim().min(2, "Indica tu nombre.").max(60),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._]{3,24}$/, "El nombre de usuario debe tener entre 3 y 24 caracteres: letras, números, puntos o guiones bajos."),
  university: optText(120),
  city: optText(60),
  bio: optText(400),
  photoURL: storageUrl.optional().nullable(),
});

export const checkoutInput = z.object({
  items: z
    .array(z.object({ productId: z.string().min(1), quantity: z.number().int().min(1).max(99) }))
    .min(1, "Tu carrito está vacío.")
    .max(50),
  fulfillment: z.record(z.string(), z.enum(["envio", "en_persona"])),
  shippingAddress: optText(300),
  note: optText(500),
});

export const reviewInput = z.object({
  orderId: z.string().min(1),
  rating: z.number().int().min(1, "Elige una puntuación.").max(5),
  comment: z.string().trim().min(5, "Escribe al menos unas palabras.").max(1000),
});

export const reportInput = z.object({
  targetType: z.enum(["product", "user"]),
  targetId: z.string().min(1),
  reason: z.string().min(1, "Elige un motivo."),
  details: z.string().trim().max(1000).default(""),
});

export const messageInput = z.object({
  text: z.string().trim().min(1, "Escribe un mensaje.").max(2000, "El mensaje es demasiado largo."),
});
