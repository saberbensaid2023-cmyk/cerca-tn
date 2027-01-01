"use client";

import { useEffect, useMemo, useState } from "react";
import { categories, searchCategories } from "../lib/marketplace/search.mjs";
import { validateListingDraft, type ListingDraftInput } from "../lib/marketplace/listing-draft.mjs";
import { loadListingDraft, removeListingDraft, saveListingDraft } from "../lib/marketplace/draft-storage.mjs";

const draftCategories = [{ value: "vehicles", ar: "سيارات", fr: "Véhicules", type: "product" }, { value: "real-estate", ar: "عقارات", fr: "Immobilier", type: "product" }, { value: "electronics", ar: "هواتف وإلكترونيات", fr: "Téléphones et high-tech", type: "product" }, { value: "home-furniture", ar: "منزل وأثاث", fr: "Maison et meubles", type: "product" }, { value: "services", ar: "خدمات وحرف", fr: "Services et artisanat", type: "service" }, { value: "jobs", ar: "وظائف", fr: "Emploi", type: "job" }, { value: "fashion", ar: "ملابس وإكسسوارات", fr: "Mode et accessoires", type: "product" }, { value: "agriculture", ar: "فلاحة ومعدات", fr: "Agriculture et matériel", type: "product" }];
const browserDraftStorage = {
  getItem: (key: string) => window.localStorage.getItem(key),
  setItem: (key: string, value: string) => window.localStorage.setItem(key, value),
  removeItem: (key: string) => window.localStorage.removeItem(key)
};
const governorateNames = [["tunis","تونس","Tunis"],["ariana","أريانة","Ariana"],["ben-arous","بن عروس","Ben Arous"],["manouba","منوبة","La Manouba"],["nabeul","نابل","Nabeul"],["zaghouan","زغوان","Zaghouan"],["bizerte","بنزرت","Bizerte"],["beja","باجة","Béja"],["jendouba","جندوبة","Jendouba"],["kef","الكاف","Le Kef"],["siliana","سليانة","Siliana"],["sousse","سوسة","Sousse"],["monastir","المنستير","Monastir"],["mahdia","المهدية","Mahdia"],["sfax","صفاقس","Sfax"],["kairouan","القيروان","Kairouan"],["kasserine","القصرين","Kasserine"],["sidi-bouzid","سيدي بوزيد","Sidi Bouzid"],["gabes","قابس","Gabès"],["medenine","مدنين","Médenine"],["tataouine","تطاوين","Tataouine"],["gafsa","قفصة","Gafsa"],["tozeur","توزر","Tozeur"],["kebili","قبلي","Kébili"]] as const;

const draftErrorMessages = {
  ar: {
    category: "اختر فئة مناسبة لنوع الإعلان.",
    title: "يجب أن يكون العنوان بين 5 و80 حرفاً.",
    description: "يجب أن يكون الوصف بين 20 و5000 حرف.",
    governorate: "اختر ولاية من الولايات التونسية الـ24.",
    city: "اسم المدينة يجب ألا يتجاوز 80 حرفاً.",
    price: "أدخل سعراً صحيحاً غير سالب بالدينار التونسي.",
    contractType: "أضف نوع عقد العمل.",
    salaryMin: "أدخل راتباً أدنى صحيحاً.",
    salaryMax: "أدخل راتباً أقصى صحيحاً، ولا تجعله أقل من الراتب الأدنى."
  },
  fr: {
    category: "Choisissez une catégorie adaptée au type d’annonce.",
    title: "Le titre doit contenir entre 5 et 80 caractères.",
    description: "La description doit contenir entre 20 et 5 000 caractères.",
    governorate: "Choisissez l’un des 24 gouvernorats tunisiens.",
    city: "Le nom de la ville ne doit pas dépasser 80 caractères.",
    price: "Saisissez un prix TND valide et positif ou égal à zéro.",
    contractType: "Précisez le type de contrat.",
    salaryMin: "Saisissez un salaire minimum valide.",
    salaryMax: "Saisissez un salaire maximum valide, supérieur ou égal au minimum."
  }
} as const;

export default function Home() {
  const [language, setLanguage] = useState<"ar" | "fr">("ar");
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showDraft, setShowDraft] = useState(false);
  const [draft, setDraft] = useState<ListingDraftInput>({ type: "product", category: "vehicles", title: "", description: "", governorate: "tunis" });
  const [draftErrors, setDraftErrors] = useState<Record<string, string>>({});
  const [draftStatus, setDraftStatus] = useState("");
  useEffect(() => {
    const result = loadListingDraft(browserDraftStorage);
    if (result.status === "restored" && result.draft) {
      setDraft(result.draft);
      setDraftStatus(language === "ar" ? "استعدنا مسودتك المحفوظة على هذا الجهاز." : "Votre brouillon enregistré sur cet appareil a été restauré.");
    } else if (result.status === "unavailable") {
      setDraftStatus(language === "ar" ? "تعذر قراءة المسودة المحفوظة من هذا المتصفح." : "Impossible de lire le brouillon enregistré dans ce navigateur.");
    }
  }, []);
  const saveDraftLocally = () => {
    const result = saveListingDraft(browserDraftStorage, draft);
    setDraftErrors(result.errors);
    if (result.saved) {
      setDraftStatus(isAr ? "حُفظت المسودة على هذا الجهاز فقط. لم تُرسل إلى أي خادم." : "Brouillon enregistré uniquement sur cet appareil. Aucune donnée n’a été envoyée à un serveur.");
    } else if (result.reason === "unavailable") {
      setDraftStatus(isAr ? "تعذر الحفظ. قد تكون مساحة التخزين غير متاحة." : "Enregistrement impossible. Le stockage du navigateur est peut-être indisponible.");
    } else {
      setDraftStatus("");
    }
  };
  const clearLocalDraft = () => {
    const result = removeListingDraft(browserDraftStorage);
    if (result.removed) {
      setDraft({ type: "product", category: "vehicles", title: "", description: "", governorate: "tunis" });
      setDraftErrors({});
      setDraftStatus(isAr ? "حُذفت المسودة المحفوظة من هذا الجهاز." : "Le brouillon enregistré a été supprimé de cet appareil.");
    } else {
      setDraftStatus(isAr ? "تعذر حذف المسودة المحفوظة." : "Impossible de supprimer le brouillon enregistré.");
    }
  };
  const updateDraft = (key: keyof ListingDraftInput, value: string) => setDraft(current => ({ ...current, [key]: value } as ListingDraftInput));
  const availableDraftCategories = draftCategories.filter(option => option.type === draft.type);
  const isAr = language === "ar";
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isAr ? "rtl" : "ltr";
  }, [language, isAr]);
  const filtered = useMemo(() => searchCategories(categories, query), [query]);
  return (
    <main className={isAr ? "site rtl" : "site ltr"} dir={isAr ? "rtl" : "ltr"}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Cerca home"><span className="brand-mark">C</span><span>Cerca<span className="dot">.tn</span></span></a>
        <nav className="nav"><a href="#categories">{isAr ? "التصنيفات" : "Catégories"}</a><a href="#how">{isAr ? "كيف يعمل؟" : "Comment ça marche ?"}</a></nav>
        <div className="actions">
          <button className="lang" onClick={() => setLanguage(isAr ? "fr" : "ar")}>{isAr ? "FR" : "عربي"}</button>
          <button className="login" onClick={() => alert(isAr ? "تسجيل الحساب سيُضاف في المرحلة التالية." : "La création de compte sera ajoutée à l’étape suivante.")}>{isAr ? "دخول" : "Connexion"}</button>
          <button className="post" onClick={() => { setShowDraft(value => !value); setDraftStatus(""); }}>{showDraft ? (isAr ? "إغلاق النموذج" : "Fermer") : "＋ " + (isAr ? "أضف إعلانك" : "Déposer une annonce")}</button>
        </div>
      </header>

      <div className="status-note" role="status">{isAr ? "نسخة أولية قيد التطوير: يمكنك استكشاف الفئات فقط حالياً؛ نشر الإعلانات والحسابات والتواصل لم تُفعّل بعد." : "Version initiale en développement : explorez les catégories. Les comptes, la publication et la messagerie ne sont pas encore activés."}</div>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> {isAr ? "السوق التونسي، أقرب إليك" : "Le marché tunisien, plus proche de vous"}</div>
          <h1>{isAr ? <>كل ما تبحث عنه،<br /><em>أقرب إليك.</em></> : <>Tout ce que vous cherchez,<br /><em>plus près de vous.</em></>}</h1>
          <p>{isAr ? "بيع، اشترِ، اعثر على خدمة أو فرصة عمل — في مكان واحد يجمع تونس." : "Achetez, vendez, trouvez un service ou un emploi — partout en Tunisie, au même endroit."}</p>
          <div className="search-panel">
            <label className="search-field"><span>⌕</span><input aria-label={isAr ? "ابحث عن فئة" : "Rechercher une catégorie"} value={query} onChange={e => setQuery(e.target.value)} placeholder={isAr ? "ماذا تبحث عنه؟ سيارة، هاتف، عمل..." : "Que recherchez-vous ? Voiture, téléphone, emploi..."} /></label>
            <button className="search-btn" onClick={() => document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" })}>{isAr ? "استكشف" : "Explorer"}</button>
          </div>
          <p className="search-note">{isAr ? "ابحث عن فئة بالعربية أو الفرنسية أو بكلمات دارجة. البحث في الإعلانات سيُفعّل عند إطلاق النشر." : "Recherchez une catégorie en arabe, en français ou avec des mots courants. La recherche d’annonces sera activée avec la publication."}</p>
          <div className="popular"><b>{isAr ? "الأكثر بحثاً:" : "Populaire :"}</b><button onClick={() => setQuery(isAr ? "سيارات" : "Voitures")}>{isAr ? "سيارات" : "Voitures"}</button><button onClick={() => setQuery(isAr ? "عقارات" : "Immobilier")}>{isAr ? "عقارات" : "Immobilier"}</button><button onClick={() => setQuery(isAr ? "وظائف" : "Emploi")}>{isAr ? "وظائف" : "Emploi"}</button></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-card card-main"><span className="art-emoji">🛍️</span><b>{isAr ? "السوق في متناولك" : "Le marché à portée de main"}</b><small>{isAr ? "اكتشف فرصاً جديدة كل يوم" : "Découvrez de nouvelles opportunités"}</small></div><div className="art-card card-float"><span>📍</span><b>{isAr ? "من كل تونس" : "Partout en Tunisie"}</b></div><div className="art-card card-float-two"><span>✨</span><b>{isAr ? "بسهولة وثقة" : "Simplement et en confiance"}</b></div><div className="art-sun" /></div>
      </section>


      {showDraft && <section className="draft-section section" id="create-draft">
        <div className="section-head"><div><span className="kicker">{isAr ? "خطوة أولى" : "Première étape"}</span><h2>{isAr ? "أنشئ مسودة إعلانك" : "Préparez votre annonce"}</h2><p>{isAr ? "املأ المعلومات الأساسية. لن يُنشر الإعلان الآن." : "Renseignez les informations essentielles. L’annonce ne sera pas publiée."}</p></div></div>
        <form className="draft-form" onSubmit={event => { event.preventDefault(); const result = validateListingDraft(draft); setDraftErrors(result.errors); setDraftStatus(result.valid ? (isAr ? "المسودة صالحة مبدئياً، لكنها لم تُنشر. يمكنك حفظها على هذا الجهاز من زر الحفظ." : "Votre brouillon est valide, mais il n’est pas publié. Vous pouvez l’enregistrer sur cet appareil avec le bouton prévu.") : ""); }}>
          <label>{isAr ? "نوع الإعلان" : "Type d’annonce"}<select value={draft.type} onChange={event => { const type = event.target.value as ListingDraftInput["type"]; updateDraft("type", type); updateDraft("category", type === "job" ? "jobs" : type === "service" ? "services" : "vehicles"); setDraftErrors({}); setDraftStatus(""); }}><option value="product">{isAr ? "بيع منتج" : "Vendre un produit"}</option><option value="service">{isAr ? "عرض خدمة" : "Proposer un service"}</option><option value="job">{isAr ? "عرض عمل" : "Offre d’emploi"}</option></select></label>
          <label>{isAr ? "الفئة" : "Catégorie"}<select value={draft.category} onChange={event => updateDraft("category", event.target.value)}>{availableDraftCategories.map(option => <option key={option.value} value={option.value}>{isAr ? option.ar : option.fr}</option>)}</select>{draftErrors.category && <small className="field-error">{draftErrorMessages[language].category}</small>}</label>
          <label className="draft-wide">{isAr ? "عنوان الإعلان (5 إلى 80 حرفاً)" : "Titre (5 à 80 caractères)"}<input required minLength={5} maxLength={80} value={draft.title} onChange={event => updateDraft("title", event.target.value)} />{draftErrors.title && <small className="field-error">{draftErrorMessages[language].title}</small>}</label>
          <label className="draft-wide">{isAr ? "الوصف (20 إلى 5000 حرف)" : "Description (20 à 5000 caractères)"}<textarea required minLength={20} maxLength={5000} rows={4} value={draft.description} onChange={event => updateDraft("description", event.target.value)} />{draftErrors.description && <small className="field-error">{draftErrorMessages[language].description}</small>}</label>
          <label>{isAr ? "الولاية" : "Gouvernorat"}<select value={draft.governorate} onChange={event => updateDraft("governorate", event.target.value)}>{governorateNames.map(([value, ar, fr]) => <option key={value} value={value}>{isAr ? ar : fr}</option>)}</select>{draftErrors.governorate && <small className="field-error">{draftErrorMessages[language].governorate}</small>}</label>
          <label>{isAr ? "المدينة (اختياري)" : "Ville (facultatif)"}<input maxLength={80} value={draft.city || ""} onChange={event => updateDraft("city", event.target.value)} />{draftErrors.city && <small className="field-error">{draftErrorMessages[language].city}</small>}</label>
          {draft.type === "product" && <label>{isAr ? "السعر بالدينار التونسي (اختياري)" : "Prix en TND (facultatif)"}<input inputMode="decimal" value={draft.price ?? ""} onChange={event => updateDraft("price", event.target.value)} placeholder="0,00" />{draftErrors.price && <small className="field-error">{draftErrorMessages[language].price}</small>}</label>}
          {draft.type === "job" && <><label>{isAr ? "نوع العقد" : "Type de contrat"}<select value={draft.contractType || ""} onChange={event => updateDraft("contractType", event.target.value)}><option value="">{isAr ? "اختر نوع العقد" : "Choisir le contrat"}</option><option value="CDI">CDI</option><option value="CDD">CDD</option><option value="Saisonnier">{isAr ? "موسمي" : "Saisonnier"}</option><option value="Stage">{isAr ? "تدريب" : "Stage"}</option><option value="Autre">{isAr ? "آخر" : "Autre"}</option></select>{draftErrors.contractType && <small className="field-error">{draftErrorMessages[language].contractType}</small>}</label><label>{isAr ? "الراتب الأدنى (TND)" : "Salaire minimum (TND)"}<input inputMode="decimal" value={draft.salaryMin ?? ""} onChange={event => updateDraft("salaryMin", event.target.value)} />{draftErrors.salaryMin && <small className="field-error">{draftErrorMessages[language].salaryMin}</small>}</label><label>{isAr ? "الراتب الأقصى (TND)" : "Salaire maximum (TND)"}<input inputMode="decimal" value={draft.salaryMax ?? ""} onChange={event => updateDraft("salaryMax", event.target.value)} />{draftErrors.salaryMax && <small className="field-error">{draftErrorMessages[language].salaryMax}</small>}</label></>}
          <div className="draft-actions draft-wide"><button className="search-btn" type="submit">{isAr ? "تحقق من المسودة" : "Vérifier le brouillon"}</button><button className="draft-save" type="button" onClick={saveDraftLocally}>{isAr ? "حفظ على هذا الجهاز" : "Enregistrer sur cet appareil"}</button><button className="draft-clear" type="button" onClick={clearLocalDraft}>{isAr ? "حذف المسودة المحفوظة" : "Supprimer le brouillon"}</button><span>{isAr ? "الحفظ محلي في هذا المتصفح فقط، ولا يُرسل إلى خادم." : "Enregistré localement dans ce navigateur, sans envoi à un serveur."}</span></div>
          {draftStatus && <p className="draft-success draft-wide" role="status">{draftStatus}</p>}
        </form>
      </section>}

      <section className="stats"><div><b>8</b><span>{isAr ? "فئات أساسية" : "Catégories principales"}</span></div><div><b>24</b><span>{isAr ? "ولاية تونسية" : "Gouvernorats tunisiens"}</span></div><div><b>2</b><span>{isAr ? "لغتان للواجهة" : "Langues d’interface"}</span></div></section>

      <section className="categories section" id="categories">
        <div className="section-head"><div><span className="kicker">{isAr ? "اكتشف Cerca" : "Explorez Cerca"}</span><h2>{isAr ? "ابحث حسب الفئة" : "Parcourir les catégories"}</h2><p>{isAr ? "اختر المجال للوصول إلى ما تحتاجه." : "Choisissez une catégorie pour trouver ce qu’il vous faut."}</p></div><span className="all-label">{isAr ? "تونس كاملة" : "Toute la Tunisie"} ↗</span></div>
        <div className="category-grid">{filtered.length ? filtered.map(c => <button className={activeCategory === c.ar ? "category selected" : "category"} key={c.ar} onClick={() => setActiveCategory(activeCategory === c.ar ? null : c.ar)} aria-pressed={activeCategory === c.ar}><span className="category-icon">{c.icon}</span><span className="category-title">{isAr ? c.ar : c.fr}</span><small>{isAr ? c.countAr : c.countFr}</small><span className="arrow">↗</span></button>) : <p className="empty">{isAr ? "لا توجد فئة مطابقة. جرّب كلمة أخرى." : "Aucune catégorie trouvée. Essayez un autre mot."}</p>}</div>
        {activeCategory && categories.filter(c => c.ar === activeCategory).map(c => <div className="subcategory-panel" key={c.ar}><div className="subcategory-heading">{isAr ? `تصفح ${c.ar}` : `Explorer : ${c.fr}`}</div><div className="subcategory-list">{c.subcategories.map(item => <button key={item.ar} onClick={() => setQuery(isAr ? item.ar : item.fr)}>{isAr ? item.ar : item.fr}<span>↗</span></button>)}</div><p>{isAr ? "هذه أقسام التصنيف؛ عرض الإعلانات الفعلية سيتاح بعد تشغيل النشر والبحث." : "Ces sous-catégories structurent le catalogue. Les annonces réelles seront affichées après l’activation de la publication et de la recherche."}</p></div>)}
      </section>

      <section className="trust section" id="how"><div><span className="kicker">{isAr ? "حالة المشروع" : "État du projet"}</span><h2>{isAr ? "نبني السوق خطوة بخطوة." : "La marketplace se construit étape par étape."}</h2><p className="trust-intro">{isAr ? "النسخة الحالية تتيح استكشاف التصنيفات والبحث عن الفئات بالعربية والفرنسية وبعض الكلمات الدارجة." : "La version actuelle permet d’explorer les catégories et de les rechercher en arabe, en français et avec quelques expressions tunisiennes."}</p></div><div className="trust-points"><p><b>✓</b><span>{isAr ? "متاح الآن" : "Disponible"}<small>{isAr ? "تصفح 8 فئات وتصنيفاتها الفرعية." : "Parcourir 8 catégories et leurs sous-catégories."}</small></span></p><p><b>02</b><span>{isAr ? "قيد التطوير" : "En développement"}<small>{isAr ? "الحسابات ونشر الإعلانات وإدارة الصور." : "Comptes, publication et gestion des photos."}</small></span></p><p><b>03</b><span>{isAr ? "المرحلة التالية" : "Étape suivante"}<small>{isAr ? "البحث في الإعلانات والتواصل والإبلاغ عن المخالفات." : "Recherche d’annonces, contact et signalement."}</small></span></p></div></section>
      <footer><a className="brand" href="#"><span className="brand-mark">C</span><span>Cerca<span className="dot">.tn</span></span></a><span>{isAr ? "Cerca — ما تبحث عنه، أقرب إليك." : "Cerca — Lo que buscas, más cerca."}</span><small>© 2027 Cerca.tn</small></footer>
    </main>
  );
}
