export const categories = [
  { id: "vehicles", type: "product", icon: "🚗", ar: "سيارات", fr: "Voitures", countAr: "سيارات ودراجات", countFr: "Voitures et motos", keywords: ["طوموبيل", "كرهبة", "كراهب", "auto", "voiture", "vehicule", "moto"], subcategories: [{ ar: "سيارات", fr: "Voitures" }, { ar: "دراجات نارية", fr: "Motos" }, { ar: "شاحنات", fr: "Camions" }, { ar: "قطع غيار", fr: "Pièces détachées" }, { ar: "معدات فلاحية", fr: "Engins agricoles" }] },
  { id: "real-estate", type: "product", icon: "🏠", ar: "عقارات", fr: "Immobilier", countAr: "بيع وكراء", countFr: "Vente et location", keywords: ["دار", "منزل", "كراء", "شقة", "appartement", "maison", "terrain", "location", "immobilier"], subcategories: [{ ar: "شقق", fr: "Appartements" }, { ar: "منازل وفيلات", fr: "Maisons et villas" }, { ar: "أراضٍ", fr: "Terrains" }, { ar: "محلات تجارية", fr: "Locaux commerciaux" }, { ar: "كراء للعطلات", fr: "Locations de vacances" }] },
  { id: "electronics", type: "product", icon: "📱", ar: "هواتف وإلكترونيات", fr: "Téléphones & high-tech", countAr: "أجهزة جديدة ومستعملة", countFr: "Appareils neufs et occasion", keywords: ["تليفون", "تلفون", "هاتف", "portable", "telephone", "smartphone", "ordinateur", "pc", "informatique"], subcategories: [{ ar: "هواتف", fr: "Téléphones" }, { ar: "حواسيب", fr: "Ordinateurs" }, { ar: "تلفزيونات", fr: "Télévisions" }, { ar: "ألعاب إلكترونية", fr: "Jeux vidéo" }, { ar: "كاميرات وصوت", fr: "Photo et audio" }] },
  { id: "home-furniture", type: "product", icon: "🛋️", ar: "منزل وأثاث", fr: "Maison & meubles", countAr: "أثاث وتجهيزات", countFr: "Meubles et équipement", keywords: ["أثاث", "صالون", "ثلاجة", "meuble", "meubles", "frigo", "electromenager", "maison"], subcategories: [{ ar: "أثاث", fr: "Meubles" }, { ar: "أجهزة منزلية", fr: "Électroménager" }, { ar: "ديكور", fr: "Décoration" }, { ar: "حدائق وأدوات", fr: "Jardin et bricolage" }] },
  { id: "services", type: "service", icon: "🧰", ar: "خدمات وحرف", fr: "Services & artisanat", countAr: "مهنيون وحرفيون", countFr: "Professionnels et artisans", keywords: ["كهربائي", "سباك", "نجار", "تصليح", "plombier", "electricien", "artisan", "reparation", "service"], subcategories: [{ ar: "كهرباء", fr: "Électricité" }, { ar: "سباكة", fr: "Plomberie" }, { ar: "نقل وتوصيل", fr: "Transport et livraison" }, { ar: "صيانة وتصليح", fr: "Réparation" }, { ar: "دروس وتكوين", fr: "Cours et formation" }] },
  { id: "jobs", type: "job", icon: "💼", ar: "وظائف", fr: "Emploi", countAr: "فرص عمل في تونس", countFr: "Offres d’emploi en Tunisie", keywords: ["خدمة", "شغل", "عمل", "travail", "emploi", "recrutement", "job"], subcategories: [{ ar: "عروض عمل", fr: "Offres d’emploi" }, { ar: "طلبات عمل", fr: "Demandes d’emploi" }, { ar: "عمل بدوام جزئي", fr: "Temps partiel" }, { ar: "تدريب وتكوين", fr: "Stages et formation" }] },
  { id: "fashion", type: "product", icon: "👗", ar: "ملابس وإكسسوارات", fr: "Mode & accessoires", countAr: "للجميع", countFr: "Pour tous", keywords: ["حوايج", "لباس", "ملابس", "vêtements", "vetements", "chaussures", "mode"], subcategories: [{ ar: "ملابس", fr: "Vêtements" }, { ar: "أحذية", fr: "Chaussures" }, { ar: "حقائب", fr: "Sacs" }, { ar: "ساعات ومجوهرات", fr: "Montres et bijoux" }, { ar: "أطفال ورضّع", fr: "Enfants et bébés" }] },
  { id: "agriculture", type: "product", icon: "🌿", ar: "فلاحة ومعدات", fr: "Agriculture & matériel", countAr: "معدات ومنتجات", countFr: "Matériel et produits", keywords: ["فلاحة", "فلاح", "جرار", "معدات", "tracteur", "materiel agricole", "agricole"], subcategories: [{ ar: "جرارات", fr: "Tracteurs" }, { ar: "معدات فلاحية", fr: "Matériel agricole" }, { ar: "بذور وأعلاف", fr: "Semences et aliments" }, { ar: "منتجات فلاحية", fr: "Produits agricoles" }] }
];

export function normalizeSearchText(value) {
  return value
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/[\u064B-\u065F\u0670\u0640]/gu, "")
    .replace(/\p{M}/gu, "")
    .replace(/[’']/gu, " ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/gu, " ");
}

export function searchCategories(items, query) {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return items;

  const terms = normalizedQuery.split(" ");
  return items.filter((category) => {
    const searchable = normalizeSearchText([
      category.ar,
      category.fr,
      ...category.keywords,
      ...(category.subcategories || []).flatMap((item) => [item.ar, item.fr])
    ].join(" "));
    return searchable.includes(normalizedQuery) ||
      terms.every((term) => searchable.split(" ").some((word) => word.startsWith(term)));
  });
}
