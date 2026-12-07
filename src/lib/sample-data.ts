/**
 * Sample catalogue. Used by `scripts/seed.ts` to populate a real Firestore
 * project, and by the read-only preview mode (NEXT_PUBLIC_DEMO_MODE=true)
 * when Firebase credentials are not yet configured.
 */
import type { Product, PublicProfile, Review } from "./types";

const days = (n: number) => new Date(Date.now() - n * 86400000).toISOString();

export const SAMPLE_USERS: PublicProfile[] = [
  { uid: "demo-lucia", username: "lucia.m", displayName: "Lucía Martín", photoURL: null, university: "Universidad Complutense de Madrid", city: "Madrid", bio: "Estudiante de Medicina. Vendo los libros de cursos que ya he aprobado.", createdAt: days(400), ratingAvg: 4.9, ratingCount: 37, salesCount: 52 },
  { uid: "demo-pablo", username: "pablo.ing", displayName: "Pablo Ruiz", photoURL: null, university: "Universitat Politècnica de València", city: "Valencia", bio: "Ingeniería Industrial, 4.º curso. Material técnico en muy buen estado.", createdAt: days(250), ratingAvg: 4.7, ratingCount: 19, salesCount: 23 },
  { uid: "demo-papeleria", username: "papeleria.centro", displayName: "Papelería Centro", photoURL: null, university: null, city: "Sevilla", bio: "Tienda de papelería con más de 20 años. Envíos en 24/48 h.", createdAt: days(600), ratingAvg: 4.8, ratingCount: 214, salesCount: 890 },
  { uid: "demo-ana", username: "ana.idiomas", displayName: "Ana López", photoURL: null, university: "Universidad de Granada", city: "Granada", bio: "Filología Inglesa. Libros de idiomas y material de preparación.", createdAt: days(120), ratingAvg: 4.6, ratingCount: 11, salesCount: 14 },
  { uid: "demo-techcampus", username: "techcampus", displayName: "TechCampus", photoURL: null, university: null, city: "Barcelona", bio: "Tecnología para estudiantes a precios justos.", createdAt: days(500), ratingAvg: 4.5, ratingCount: 160, salesCount: 640 },
];

type Seed = Omit<Product, "seller" | "views" | "favoritesCount" | "updatedAt" | "status" | "featured" | "isNew"> &
  Partial<Pick<Product, "views" | "favoritesCount" | "featured">>;

const seeds: Seed[] = [
  { id: "demo-1", title: "Anatomía Humana – Latarjet, 5.ª edición (2 tomos)", description: "Los dos tomos completos, con algún subrayado a lápiz en los primeros capítulos. Ideal para primero y segundo de Medicina.", categoryId: "libros", subcategory: "Libros universitarios", brand: "Panamericana", condition: "muy_buen_estado", price: 65, originalPrice: 140, quantity: 1, city: "Madrid", university: "Universidad Complutense de Madrid", educationLevel: "universidad", delivery: "ambas", shippingCost: 5.5, images: ["/demo/book-violet.svg", "/demo/book-indigo.svg"], sellerId: "demo-lucia", createdAt: days(1), views: 312, favoritesCount: 41, featured: true },
  { id: "demo-2", title: "Calculadora científica Casio fx-991SP CW", description: "Calculadora permitida en la EBAU y en la mayoría de exámenes universitarios. Con funda y pilas nuevas.", categoryId: "tecnologia", subcategory: "Calculadoras científicas", brand: "Casio", condition: "como_nuevo", price: 22, originalPrice: 34.9, quantity: 1, city: "Valencia", university: "Universitat Politècnica de València", educationLevel: "bachillerato", delivery: "ambas", shippingCost: 3.9, images: ["/demo/calc-slate.svg"], sellerId: "demo-pablo", createdAt: days(2), views: 540, favoritesCount: 88, featured: true },
  { id: "demo-3", title: "Pack 5 cuadernos A4 cuadrícula 5 mm, tapa dura", description: "Cuadernos de 120 hojas, papel de 90 g, microperforados y con 4 taladros.", categoryId: "papeleria", subcategory: "Cuadernos", brand: "Oxford", condition: "nuevo", price: 14.95, originalPrice: 19.95, quantity: 40, city: "Sevilla", university: null, educationLevel: null, delivery: "envio", shippingCost: 2.95, images: ["/demo/notebook-orange.svg", "/demo/notebook-teal.svg"], sellerId: "demo-papeleria", createdAt: days(3), views: 210, favoritesCount: 25 },
  { id: "demo-4", title: "Mochila para portátil 15,6\" impermeable", description: "Compartimento acolchado, puerto USB y bolsillo antirrobo. Muy cómoda para el día a día en el campus.", categoryId: "mochilas", subcategory: "Mochilas escolares", brand: "Samsonite", condition: "nuevo", price: 39.9, originalPrice: 59.9, quantity: 12, city: "Barcelona", university: null, educationLevel: null, delivery: "envio", shippingCost: 0, images: ["/demo/backpack-navy.svg"], sellerId: "demo-techcampus", createdAt: days(4), views: 402, favoritesCount: 63, featured: true },
  { id: "demo-5", title: "English Grammar in Use – 5.ª edición con respuestas", description: "El clásico de Raymond Murphy. Sin escribir. Perfecto para B1–B2.", categoryId: "idiomas", subcategory: "Libros de idiomas", brand: "Cambridge", condition: "como_nuevo", price: 18, originalPrice: 36, quantity: 1, city: "Granada", university: "Universidad de Granada", educationLevel: "idiomas", delivery: "ambas", shippingCost: 3.5, images: ["/demo/book-rose.svg"], sellerId: "demo-ana", createdAt: days(1), views: 120, favoritesCount: 19 },
  { id: "demo-6", title: "Juego de compases y escuadras para dibujo técnico", description: "Compás de precisión, bigotera, escuadra, cartabón y regla de 30 cm en estuche rígido.", categoryId: "universitario", subcategory: "Material de dibujo técnico", brand: "Faber-Castell", condition: "buen_estado", price: 16, originalPrice: null, quantity: 1, city: "Valencia", university: "Universitat Politècnica de València", educationLevel: "universidad", delivery: "en_persona", shippingCost: 0, images: ["/demo/drawing-emerald.svg"], sellerId: "demo-pablo", createdAt: days(6), views: 88, favoritesCount: 9 },
  { id: "demo-7", title: "Auriculares inalámbricos con cancelación de ruido", description: "Hasta 30 h de batería. Ideales para estudiar en la biblioteca o en el transporte.", categoryId: "tecnologia", subcategory: "Auriculares", brand: "Sony", condition: "muy_buen_estado", price: 119, originalPrice: 199, quantity: 1, city: "Barcelona", university: null, educationLevel: null, delivery: "envio", shippingCost: 0, images: ["/demo/headphones-violet.svg"], sellerId: "demo-techcampus", createdAt: days(2), views: 690, favoritesCount: 120, featured: true },
  { id: "demo-8", title: "Apuntes originales de Bioquímica (1.º Medicina)", description: "Apuntes propios, impresos y encuadernados, con esquemas y casos prácticos. Material de elaboración propia.", categoryId: "apuntes", subcategory: "Apuntes impresos", brand: null, condition: "como_nuevo", price: 12, originalPrice: null, quantity: 3, city: "Madrid", university: "Universidad Complutense de Madrid", educationLevel: "universidad", delivery: "ambas", shippingCost: 2.5, images: ["/demo/notes-fuchsia.svg"], sellerId: "demo-lucia", createdAt: days(0), views: 76, favoritesCount: 14 },
  { id: "demo-9", title: "Set de 12 subrayadores pastel", description: "Punta biselada, tinta de secado rápido. Colores suaves que no traspasan el papel.", categoryId: "papeleria", subcategory: "Subrayadores", brand: "Stabilo", condition: "nuevo", price: 9.5, originalPrice: 12.9, quantity: 60, city: "Sevilla", university: null, educationLevel: null, delivery: "envio", shippingCost: 2.95, images: ["/demo/pens-amber.svg"], sellerId: "demo-papeleria", createdAt: days(5), views: 330, favoritesCount: 47 },
  { id: "demo-10", title: "Lector electrónico 6\" con luz cálida", description: "Pantalla sin reflejos, 16 GB. Incluye funda. Batería en perfecto estado.", categoryId: "tecnologia", subcategory: "Lectores electrónicos", brand: "Kobo", condition: "buen_estado", price: 69, originalPrice: 129, quantity: 1, city: "Granada", university: "Universidad de Granada", educationLevel: null, delivery: "ambas", shippingCost: 4.5, images: ["/demo/ereader-slate.svg"], sellerId: "demo-ana", createdAt: days(8), views: 205, favoritesCount: 31 },
  { id: "demo-11", title: "Bata de laboratorio + gafas de protección", description: "Bata de algodón talla M y gafas homologadas. Usadas un cuatrimestre.", categoryId: "universitario", subcategory: "Material de laboratorio", brand: null, condition: "muy_buen_estado", price: 15, originalPrice: 32, quantity: 1, city: "Madrid", university: "Universidad Complutense de Madrid", educationLevel: "universidad", delivery: "en_persona", shippingCost: 0, images: ["/demo/lab-teal.svg"], sellerId: "demo-lucia", createdAt: days(3), views: 64, favoritesCount: 7 },
  { id: "demo-12", title: "Tarjetas de vocabulario alemán A1–B1 (1.000 palabras)", description: "Tarjetas con ejemplos y pronunciación. Caja organizadora incluida.", categoryId: "idiomas", subcategory: "Tarjetas educativas", brand: "Langenscheidt", condition: "nuevo", price: 21.5, originalPrice: null, quantity: 5, city: "Granada", university: null, educationLevel: "idiomas", delivery: "envio", shippingCost: 3.5, images: ["/demo/cards-cyan.svg"], sellerId: "demo-ana", createdAt: days(10), views: 52, favoritesCount: 6 },
  { id: "demo-13", title: "Agenda escolar 2026–2027 semana vista", description: "Tapa flexible, calendario académico, planificador de exámenes y pegatinas.", categoryId: "papeleria", subcategory: "Agendas", brand: "Miquelrius", condition: "nuevo", price: 11.9, originalPrice: 15.9, quantity: 25, city: "Sevilla", university: null, educationLevel: "eso", delivery: "envio", shippingCost: 2.95, images: ["/demo/planner-rose.svg"], sellerId: "demo-papeleria", createdAt: days(2), views: 178, favoritesCount: 22 },
  { id: "demo-14", title: "Teclado mecánico compacto 75 %", description: "Switches silenciosos, retroiluminación blanca. Distribución española con Ñ.", categoryId: "tecnologia", subcategory: "Teclados", brand: "Keychron", condition: "como_nuevo", price: 58, originalPrice: 89, quantity: 1, city: "Barcelona", university: null, educationLevel: null, delivery: "envio", shippingCost: 0, images: ["/demo/keyboard-navy.svg"], sellerId: "demo-techcampus", createdAt: days(1), views: 260, favoritesCount: 39 },
  { id: "demo-15", title: "Física para ciencias e ingeniería – Serway, vol. 1", description: "Edición en español. Algunas anotaciones en los márgenes, sin páginas sueltas.", categoryId: "libros", subcategory: "Libros universitarios", brand: "Cengage", condition: "aceptable", price: 20, originalPrice: 75, quantity: 1, city: "Valencia", university: "Universitat Politècnica de València", educationLevel: "universidad", delivery: "ambas", shippingCost: 5, images: ["/demo/book-sky.svg"], sellerId: "demo-pablo", createdAt: days(12), views: 140, favoritesCount: 17 },
  { id: "demo-16", title: "Estuche triple con compartimentos", description: "Tres cremalleras, tejido resistente y lavable.", categoryId: "mochilas", subcategory: "Estuches", brand: null, condition: "nuevo", price: 8.9, originalPrice: null, quantity: 30, city: "Sevilla", university: null, educationLevel: "primaria", delivery: "envio", shippingCost: 2.95, images: ["/demo/case-violet.svg"], sellerId: "demo-papeleria", createdAt: days(7), views: 95, favoritesCount: 12 },
  { id: "demo-17", title: "Diccionario Oxford Pocket español–inglés", description: "Edición actualizada con acceso online. En buen estado.", categoryId: "libros", subcategory: "Diccionarios", brand: "Oxford", condition: "buen_estado", price: 7, originalPrice: 17.5, quantity: 1, city: "Granada", university: null, educationLevel: "eso", delivery: "ambas", shippingCost: 3, images: ["/demo/book-amber.svg"], sellerId: "demo-ana", createdAt: days(4), views: 83, favoritesCount: 8 },
  { id: "demo-18", title: "Tableta gráfica para diseño 10\"", description: "Lápiz sin batería con 8.192 niveles de presión. Perfecta para Diseño y Arquitectura.", categoryId: "universitario", subcategory: "Material de diseño", brand: "Wacom", condition: "muy_buen_estado", price: 45, originalPrice: 79, quantity: 1, city: "Barcelona", university: null, educationLevel: "universidad", delivery: "envio", shippingCost: 0, images: ["/demo/tablet-indigo.svg"], sellerId: "demo-techcampus", createdAt: days(0), views: 150, favoritesCount: 21 },
];

const userById = Object.fromEntries(SAMPLE_USERS.map((u) => [u.uid, u]));

export const SAMPLE_PRODUCTS: Product[] = seeds.map((s) => {
  const u = userById[s.sellerId];
  return {
    ...s,
    isNew: s.condition === "nuevo",
    status: "active",
    featured: s.featured ?? false,
    views: s.views ?? 0,
    favoritesCount: s.favoritesCount ?? 0,
    updatedAt: s.createdAt,
    seller: {
      uid: u.uid,
      username: u.username,
      displayName: u.displayName,
      photoURL: u.photoURL,
      ratingAvg: u.ratingAvg,
      ratingCount: u.ratingCount,
    },
  };
});

export const SAMPLE_REVIEWS: Review[] = [
  { id: "r1", orderId: "o1", sellerId: "demo-lucia", buyerId: "x", buyer: { displayName: "Marta G.", photoURL: null, username: "marta.g" }, seller: { displayName: "Lucía Martín", username: "lucia.m" }, rating: 5, comment: "El libro estaba como en las fotos y quedamos en la facultad. ¡Genial!", createdAt: days(9) },
  { id: "r2", orderId: "o2", sellerId: "demo-lucia", buyerId: "y", buyer: { displayName: "Javier P.", photoURL: null, username: "javi.p" }, seller: { displayName: "Lucía Martín", username: "lucia.m" }, rating: 5, comment: "Muy amable y rápida respondiendo.", createdAt: days(30) },
  { id: "r3", orderId: "o3", sellerId: "demo-pablo", buyerId: "z", buyer: { displayName: "Irene S.", photoURL: null, username: "irene.s" }, seller: { displayName: "Pablo Ruiz", username: "pablo.ing" }, rating: 4, comment: "Todo correcto, el envío tardó un día más de lo previsto.", createdAt: days(14) },
];
