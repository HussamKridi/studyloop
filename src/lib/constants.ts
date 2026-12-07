// Domain constants. Code identifiers are English; all user-facing labels are Spanish.

export type CategoryDef = {
  id: string; // slug, also Firestore doc id
  name: string;
  icon: string; // lucide icon name (see components/ui/CategoryIcon)
  description: string;
  gradient: string; // tailwind gradient classes for cards
  subcategories: string[];
  order: number;
  active?: boolean;
};

export const DEFAULT_CATEGORIES: CategoryDef[] = [
  {
    id: "libros",
    name: "Libros y material académico",
    icon: "BookOpen",
    description: "Libros de texto, universitarios y de preparación",
    gradient: "from-violet-500 to-indigo-600",
    subcategories: [
      "Libros de texto",
      "Libros universitarios",
      "Libros de preparación de exámenes",
      "Diccionarios",
      "Manuales técnicos",
      "Libros de idiomas",
    ],
    order: 1,
  },
  {
    id: "apuntes",
    name: "Apuntes y recursos de estudio",
    icon: "NotebookPen",
    description: "Apuntes impresos, resúmenes y material original",
    gradient: "from-fuchsia-500 to-purple-600",
    subcategories: [
      "Apuntes impresos",
      "Resúmenes",
      "Cuadernos de ejercicios",
      "Material de preparación",
      "Recursos educativos originales",
    ],
    order: 2,
  },
  {
    id: "papeleria",
    name: "Papelería",
    icon: "PenTool",
    description: "Cuadernos, bolígrafos, agendas y más",
    gradient: "from-amber-400 to-orange-500",
    subcategories: [
      "Cuadernos",
      "Carpetas",
      "Bolígrafos",
      "Lápices",
      "Rotuladores",
      "Subrayadores",
      "Agendas",
      "Organizadores",
    ],
    order: 3,
  },
  {
    id: "tecnologia",
    name: "Tecnología para estudiantes",
    icon: "Laptop",
    description: "Calculadoras, tablets, periféricos y lectores",
    gradient: "from-sky-500 to-blue-600",
    subcategories: [
      "Calculadoras científicas",
      "Tablets",
      "Teclados",
      "Ratones",
      "Auriculares",
      "Monitores",
      "Accesorios para ordenadores",
      "Lectores electrónicos",
    ],
    order: 4,
  },
  {
    id: "universitario",
    name: "Material universitario",
    icon: "FlaskConical",
    description: "Laboratorio, dibujo técnico, ingeniería y diseño",
    gradient: "from-emerald-500 to-teal-600",
    subcategories: [
      "Material de laboratorio",
      "Material de dibujo técnico",
      "Material de arquitectura",
      "Material de ingeniería",
      "Material de diseño",
      "Instrumentos educativos",
    ],
    order: 5,
  },
  {
    id: "mochilas",
    name: "Mochilas y organización",
    icon: "Backpack",
    description: "Mochilas, fundas, estuches y organizadores",
    gradient: "from-rose-500 to-pink-600",
    subcategories: [
      "Mochilas escolares",
      "Fundas para portátiles",
      "Estuches",
      "Organizadores de escritorio",
    ],
    order: 6,
  },
  {
    id: "idiomas",
    name: "Idiomas y aprendizaje",
    icon: "Languages",
    description: "Libros, tarjetas y preparación de idiomas",
    gradient: "from-cyan-500 to-sky-600",
    subcategories: [
      "Libros de idiomas",
      "Tarjetas educativas",
      "Material de preparación de idiomas",
      "Diccionarios y recursos de aprendizaje",
    ],
    order: 7,
  },
];

export const CONDITIONS = [
  { id: "nuevo", label: "Nuevo" },
  { id: "como_nuevo", label: "Como nuevo" },
  { id: "muy_buen_estado", label: "Muy buen estado" },
  { id: "buen_estado", label: "Buen estado" },
  { id: "aceptable", label: "Aceptable" },
] as const;
export type Condition = (typeof CONDITIONS)[number]["id"];
export const CONDITION_IDS = CONDITIONS.map((c) => c.id) as [Condition, ...Condition[]];
export const conditionLabel = (id: string) =>
  CONDITIONS.find((c) => c.id === id)?.label ?? id;

export const EDUCATION_LEVELS = [
  { id: "primaria", label: "Primaria" },
  { id: "eso", label: "ESO" },
  { id: "bachillerato", label: "Bachillerato" },
  { id: "fp", label: "Formación Profesional" },
  { id: "universidad", label: "Universidad" },
  { id: "posgrado", label: "Máster y posgrado" },
  { id: "oposiciones", label: "Oposiciones" },
  { id: "idiomas", label: "Escuela de idiomas" },
] as const;
export type EducationLevel = (typeof EDUCATION_LEVELS)[number]["id"];
export const EDUCATION_LEVEL_IDS = EDUCATION_LEVELS.map((c) => c.id) as [
  EducationLevel,
  ...EducationLevel[],
];
export const levelLabel = (id?: string | null) =>
  EDUCATION_LEVELS.find((c) => c.id === id)?.label ?? "";

export const DELIVERY_OPTIONS = [
  { id: "envio", label: "Envío", description: "Envías el producto por mensajería." },
  { id: "en_persona", label: "Entrega en persona", description: "Quedáis en un punto acordado." },
  { id: "ambas", label: "Ambas opciones", description: "El comprador elige." },
] as const;
export type DeliveryOption = (typeof DELIVERY_OPTIONS)[number]["id"];
export const deliveryLabel = (id: string) =>
  DELIVERY_OPTIONS.find((d) => d.id === id)?.label ?? id;

export const ORDER_STATUSES = [
  { id: "pendiente", label: "Pendiente" },
  { id: "confirmado", label: "Confirmado" },
  { id: "preparando_envio", label: "Preparando envío" },
  { id: "enviado", label: "Enviado" },
  { id: "entregado", label: "Entregado" },
  { id: "cancelado", label: "Cancelado" },
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number]["id"];
export const orderStatusLabel = (id: string) =>
  ORDER_STATUSES.find((s) => s.id === id)?.label ?? id;

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  offline: "Pago acordado con el vendedor",
  pending: "Pago pendiente",
  paid: "Pagado",
  refunded: "Reembolsado",
};

export const PRODUCT_STATUS_LABELS: Record<string, string> = {
  active: "Activo",
  paused: "Pausado",
  sold: "Vendido",
  removed: "Retirado",
};

export const REPORT_REASONS = [
  { id: "pirateria", label: "Copia no autorizada o material pirateado" },
  { id: "examen_filtrado", label: "Examen filtrado o material fraudulento" },
  { id: "prohibido", label: "Producto prohibido o fuera de categoría" },
  { id: "fraude", label: "Posible estafa" },
  { id: "ofensivo", label: "Contenido ofensivo" },
  { id: "otro", label: "Otro motivo" },
] as const;

export const SORT_OPTIONS = [
  { id: "relevancia", label: "Más relevantes" },
  { id: "recientes", label: "Más recientes" },
  { id: "precio_asc", label: "Precio: menor a mayor" },
  { id: "precio_desc", label: "Precio: mayor a menor" },
] as const;
export type SortOption = (typeof SORT_OPTIONS)[number]["id"];

export const MAX_IMAGES = 8;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const SITE = {
  name: "StudyLoop",
  tagline: "Todo lo que necesitas para estudiar, en un solo lugar.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  currency: "EUR",
  locale: "es-ES",
};
