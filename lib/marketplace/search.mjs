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
