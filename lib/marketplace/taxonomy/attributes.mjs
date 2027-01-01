// Category-specific field definitions and localized select options.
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
