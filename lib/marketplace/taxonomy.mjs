/** @type {Array<{
 * id: string,
 * type: "product" | "service" | "job",
 * icon: string,
 * ar: string,
 * fr: string,
 * countAr: string,
 * countFr: string,
 * keywords: string[],
 * subcategories: Array<{ id: string, ar: string, fr: string }>
 * }>} */
export const categories = [
  { id: "vehicles", type: "product", icon: "🚗", ar: "سيارات", fr: "Voitures", countAr: "سيارات ودراجات", countFr: "Voitures et motos", keywords: ["طوموبيل", "كرهبة", "كراهب", "auto", "voiture", "vehicule", "moto"], subcategories: [{ id: "voitures", ar: "سيارات", fr: "Voitures" }, { id: "motos", ar: "دراجات نارية", fr: "Motos" }, { id: "camions", ar: "شاحنات", fr: "Camions" }, { id: "pieces-detachees", ar: "قطع غيار", fr: "Pièces détachées" }, { id: "engins-agricoles", ar: "معدات فلاحية", fr: "Engins agricoles" }] },
  { id: "real-estate", type: "product", icon: "🏠", ar: "عقارات", fr: "Immobilier", countAr: "بيع وكراء", countFr: "Vente et location", keywords: ["دار", "منزل", "كراء", "شقة", "appartement", "maison", "terrain", "location", "immobilier"], subcategories: [{ id: "appartements", ar: "شقق", fr: "Appartements" }, { id: "maisons-et-villas", ar: "منازل وفيلات", fr: "Maisons et villas" }, { id: "terrains", ar: "أراضٍ", fr: "Terrains" }, { id: "locaux-commerciaux", ar: "محلات تجارية", fr: "Locaux commerciaux" }, { id: "locations-de-vacances", ar: "كراء للعطلات", fr: "Locations de vacances" }] },
  { id: "electronics", type: "product", icon: "📱", ar: "هواتف وإلكترونيات", fr: "Téléphones & high-tech", countAr: "أجهزة جديدة ومستعملة", countFr: "Appareils neufs et occasion", keywords: ["تليفون", "تلفون", "هاتف", "portable", "telephone", "smartphone", "ordinateur", "pc", "informatique"], subcategories: [{ id: "telephones", ar: "هواتف", fr: "Téléphones" }, { id: "ordinateurs", ar: "حواسيب", fr: "Ordinateurs" }, { id: "televisions", ar: "تلفزيونات", fr: "Télévisions" }, { id: "jeux-video", ar: "ألعاب إلكترونية", fr: "Jeux vidéo" }, { id: "photo-et-audio", ar: "كاميرات وصوت", fr: "Photo et audio" }] },
  { id: "home-furniture", type: "product", icon: "🛋️", ar: "منزل وأثاث", fr: "Maison & meubles", countAr: "أثاث وتجهيزات", countFr: "Meubles et équipement", keywords: ["أثاث", "صالون", "ثلاجة", "meuble", "meubles", "frigo", "electromenager", "maison"], subcategories: [{ id: "meubles", ar: "أثاث", fr: "Meubles" }, { id: "electromenager", ar: "أجهزة منزلية", fr: "Électroménager" }, { id: "decoration", ar: "ديكور", fr: "Décoration" }, { id: "jardin-et-bricolage", ar: "حدائق وأدوات", fr: "Jardin et bricolage" }] },
  { id: "services", type: "service", icon: "🧰", ar: "خدمات وحرف", fr: "Services & artisanat", countAr: "مهنيون وحرفيون", countFr: "Professionnels et artisans", keywords: ["كهربائي", "سباك", "نجار", "تصليح", "plombier", "electricien", "artisan", "reparation", "service"], subcategories: [{ id: "electricite", ar: "كهرباء", fr: "Électricité" }, { id: "plomberie", ar: "سباكة", fr: "Plomberie" }, { id: "transport-et-livraison", ar: "نقل وتوصيل", fr: "Transport et livraison" }, { id: "reparation", ar: "صيانة وتصليح", fr: "Réparation" }, { id: "cours-et-formation", ar: "دروس وتكوين", fr: "Cours et formation" }] },
  { id: "jobs", type: "job", icon: "💼", ar: "وظائف", fr: "Emploi", countAr: "فرص عمل في تونس", countFr: "Offres d’emploi en Tunisie", keywords: ["خدمة", "شغل", "عمل", "travail", "emploi", "recrutement", "job"], subcategories: [{ id: "offres-d-emploi", ar: "عروض عمل", fr: "Offres d’emploi" }, { id: "demandes-d-emploi", ar: "طلبات عمل", fr: "Demandes d’emploi" }, { id: "temps-partiel", ar: "عمل بدوام جزئي", fr: "Temps partiel" }, { id: "stages-et-formation", ar: "تدريب وتكوين", fr: "Stages et formation" }] },
  { id: "fashion", type: "product", icon: "👗", ar: "ملابس وإكسسوارات", fr: "Mode & accessoires", countAr: "للجميع", countFr: "Pour tous", keywords: ["حوايج", "لباس", "ملابس", "vêtements", "vetements", "chaussures", "mode"], subcategories: [{ id: "vetements", ar: "ملابس", fr: "Vêtements" }, { id: "chaussures", ar: "أحذية", fr: "Chaussures" }, { id: "sacs", ar: "حقائب", fr: "Sacs" }, { id: "montres-et-bijoux", ar: "ساعات ومجوهرات", fr: "Montres et bijoux" }, { id: "enfants-et-bebes", ar: "أطفال ورضّع", fr: "Enfants et bébés" }] },
  { id: "agriculture", type: "product", icon: "🌿", ar: "فلاحة ومعدات", fr: "Agriculture & matériel", countAr: "معدات ومنتجات", countFr: "Matériel et produits", keywords: ["فلاحة", "فلاح", "جرار", "معدات", "tracteur", "materiel agricole", "agricole"], subcategories: [{ id: "tracteurs", ar: "جرارات", fr: "Tracteurs" }, { id: "materiel-agricole", ar: "معدات فلاحية", fr: "Matériel agricole" }, { id: "semences-et-aliments", ar: "بذور وأعلاف", fr: "Semences et aliments" }, { id: "produits-agricoles", ar: "منتجات فلاحية", fr: "Produits agricoles" }] }
];

export const categoryAliases = Object.fromEntries(
  categories.map(({ id, keywords = [] }) => [id, [...keywords]])
);


// Category-specific fields are configuration, not frontend conditionals.
// Adding a category means adding its field definitions here (and later as DB rows).
export const categoryAttributeDefinitions = {
  vehicles: [
    { key: "make", type: "text", required: false, filterable: true, searchable: true, ar: "الماركة", fr: "Marque" },
    { key: "model", type: "text", required: false, filterable: true, searchable: true, ar: "الطراز", fr: "Modèle" },
    { key: "year", type: "number", required: false, filterable: true, min: 1950, max: 2100, ar: "السنة", fr: "Année" },
    { key: "mileage_km", type: "number", required: false, filterable: true, min: 0, ar: "المسافة (كم)", fr: "Kilométrage (km)" },
    { key: "fuel", type: "select", required: false, filterable: true, options: ["petrol", "diesel", "hybrid", "electric", "lpg"], optionLabels: { petrol: { ar: "بنزين", fr: "Essence" }, diesel: { ar: "ديزل", fr: "Diesel" }, hybrid: { ar: "هجين", fr: "Hybride" }, electric: { ar: "كهربائي", fr: "Électrique" }, lpg: { ar: "غاز", fr: "GPL" } }, ar: "الوقود", fr: "Carburant" }
  ],
  "real-estate": [
    { key: "area_m2", type: "number", required: false, filterable: true, min: 1, ar: "المساحة (م²)", fr: "Surface (m²)" },
    { key: "rooms", type: "number", required: false, filterable: true, min: 0, max: 50, ar: "عدد الغرف", fr: "Nombre de pièces" },
    { key: "transaction", type: "select", required: false, filterable: true, options: ["sale", "rent", "holiday_rent"], optionLabels: { sale: { ar: "بيع", fr: "Vente" }, rent: { ar: "كراء", fr: "Location" }, holiday_rent: { ar: "كراء للعطلات", fr: "Location de vacances" } }, ar: "نوع العملية", fr: "Transaction" }
  ],
  electronics: [
    { key: "brand", type: "text", required: false, filterable: true, searchable: true, ar: "الماركة", fr: "Marque" },
    { key: "storage_gb", type: "number", required: false, filterable: true, min: 0, ar: "السعة (GB)", fr: "Stockage (Go)" },
    { key: "condition", type: "select", required: false, filterable: true, options: ["new", "used", "refurbished"], optionLabels: { new: { ar: "جديد", fr: "Neuf" }, used: { ar: "مستعمل", fr: "Occasion" }, refurbished: { ar: "مجدّد", fr: "Reconditionné" } }, ar: "الحالة", fr: "État" }
  ],
  "home-furniture": [
    { key: "condition", type: "select", required: false, filterable: true, options: ["new", "used"], optionLabels: { new: { ar: "جديد", fr: "Neuf" }, used: { ar: "مستعمل", fr: "Occasion" } }, ar: "الحالة", fr: "État" }
  ],
  services: [
    { key: "service_area", type: "text", required: false, filterable: false, searchable: true, ar: "منطقة الخدمة", fr: "Zone d’intervention" },
    { key: "remote_available", type: "boolean", required: false, filterable: true, ar: "متاح عن بعد", fr: "À distance" }
  ],
  jobs: [
    { key: "experience_years", type: "number", required: false, filterable: true, min: 0, max: 60, ar: "سنوات الخبرة", fr: "Années d’expérience" },
    { key: "work_schedule", type: "select", required: false, filterable: true, options: ["full_time", "part_time", "temporary", "seasonal"], optionLabels: { full_time: { ar: "دوام كامل", fr: "Temps plein" }, part_time: { ar: "دوام جزئي", fr: "Temps partiel" }, temporary: { ar: "مؤقت", fr: "Temporaire" }, seasonal: { ar: "موسمي", fr: "Saisonnier" } }, ar: "نظام العمل", fr: "Rythme de travail" }
  ],
  fashion: [
    { key: "size", type: "text", required: false, filterable: true, ar: "المقاس", fr: "Taille" },
    { key: "condition", type: "select", required: false, filterable: true, options: ["new", "used"], optionLabels: { new: { ar: "جديد", fr: "Neuf" }, used: { ar: "مستعمل", fr: "Occasion" } }, ar: "الحالة", fr: "État" }
  ],
  agriculture: [
    { key: "brand", type: "text", required: false, filterable: true, searchable: true, ar: "الماركة", fr: "Marque" },
    { key: "condition", type: "select", required: false, filterable: true, options: ["new", "used"], optionLabels: { new: { ar: "جديد", fr: "Neuf" }, used: { ar: "مستعمل", fr: "Occasion" } }, ar: "الحالة", fr: "État" }
  ]
};
