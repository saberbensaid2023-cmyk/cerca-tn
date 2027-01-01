"use client";

import { useEffect, useMemo, useState } from "react";
import { categories, searchCategories } from "../lib/marketplace/search.mjs";
import { categoryAttributeDefinitions } from "../lib/marketplace/taxonomy.mjs";
import { validateListingDraft, type ListingDraftInput } from "../lib/marketplace/listing-draft.mjs";
import { loadListingDraft, removeListingDraft, saveListingDraft } from "../lib/marketplace/draft-storage.mjs";
import { draftErrorMessages, draftStatusMessages, type DraftStatusKey } from "../lib/marketplace/draft-messages.mjs";
import { validateListingImages } from "../lib/marketplace/listing-media.mjs";
import { authClient } from "../lib/auth/client";

const draftCategories = categories.map(({ id, ar, fr, type }) => ({ value: id, ar, fr, type }));
const attributeOptionLabel = (field: { optionLabels?: Record<string, { ar: string; fr: string }> }, value: string, language: "ar" | "fr") => field.optionLabels?.[value]?.[language] ?? value;
const browserDraftStorage = {
  getItem: (key: string) => window.localStorage.getItem(key),
  setItem: (key: string, value: string) => window.localStorage.setItem(key, value),
  removeItem: (key: string) => window.localStorage.removeItem(key)
};
type PublicListing = {
  id: string;
  kind: "product" | "service" | "job";
  category_slug: string;
  category_ar: string;
  category_fr: string;
  title: string;
  description: string;
  price_tnd: string | null;
  governorate_slug: string;
  governorate_ar: string;
  governorate_fr: string;
  city: string | null;
  created_at: string;
  contract_type: string | null;
  salary_min_tnd: string | null;
  salary_max_tnd: string | null;
};

const governorateNames = [["tunis","تونس","Tunis"],["ariana","أريانة","Ariana"],["ben-arous","بن عروس","Ben Arous"],["manouba","منوبة","La Manouba"],["nabeul","نابل","Nabeul"],["zaghouan","زغوان","Zaghouan"],["bizerte","بنزرت","Bizerte"],["beja","باجة","Béja"],["jendouba","جندوبة","Jendouba"],["kef","الكاف","Le Kef"],["siliana","سليانة","Siliana"],["sousse","سوسة","Sousse"],["monastir","المنستير","Monastir"],["mahdia","المهدية","Mahdia"],["sfax","صفاقس","Sfax"],["kairouan","القيروان","Kairouan"],["kasserine","القصرين","Kasserine"],["sidi-bouzid","سيدي بوزيد","Sidi Bouzid"],["gabes","قابس","Gabès"],["medenine","مدنين","Médenine"],["tataouine","تطاوين","Tataouine"],["gafsa","قفصة","Gafsa"],["tozeur","توزر","Tozeur"],["kebili","قبلي","Kébili"]] as const;


export default function Home() {
  const [language, setLanguage] = useState<"ar" | "fr">("ar");
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [query, setQuery] = useState("");
  const [publicListings, setPublicListings] = useState<PublicListing[]>([]);
  const [publicSearchState, setPublicSearchState] = useState<"loading" | "ready" | "unavailable">("loading");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showDraft, setShowDraft] = useState(false);
  const [draft, setDraft] = useState<ListingDraftInput>({ type: "product", category: "vehicles", title: "", description: "", governorate: "tunis" });
  const [draftErrors, setDraftErrors] = useState<Record<string, string>>({});
  const [draftStatus, setDraftStatus] = useState<DraftStatusKey | "">("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imageError, setImageError] = useState("");
  const [imagePreviews, setImagePreviews] = useState<Array<{ file: File; url: string }>>([]);
  useEffect(() => {
    const previews = selectedImages.map(file => ({ file, url: URL.createObjectURL(file) }));
    setImagePreviews(previews);
    return () => previews.forEach(image => URL.revokeObjectURL(image.url));
  }, [selectedImages]);
  const chooseImages = async (files: FileList | null) => {
    const additions = Array.from(files || []);
    const selected = [...selectedImages, ...additions];
    const result = await validateListingImages(selected);
    if (!result.valid) {
      setImageError(result.reason || "invalid_image");
      return;
    }
    setSelectedImages(selected);
    setImageError("");
  };
  useEffect(() => {
    const result = loadListingDraft(browserDraftStorage);
    if (result.status === "restored" && result.draft) {
      setDraft(result.draft);
      setDraftStatus("restored");
    } else if (result.status === "unavailable") {
      setDraftStatus("readUnavailable");
    }
  }, []);
  const saveDraftLocally = () => {
    const result = saveListingDraft(browserDraftStorage, draft);
    setDraftErrors(result.errors);
    if (result.saved) {
      setDraftStatus("saved");
    } else if (result.reason === "unavailable") {
      setDraftStatus("saveUnavailable");
    } else {
      setDraftStatus("");
    }
  };
  const clearLocalDraft = () => {
    const result = removeListingDraft(browserDraftStorage);
    if (result.removed) {
      setDraft({ type: "product", category: "vehicles", title: "", description: "", governorate: "tunis" });
      setDraftErrors({});
      setSelectedImages([]);
      setImageError("");
      setDraftStatus("removed");
    } else {
      setDraftStatus("removeUnavailable");
    }
  };
  const updateDraft = (key: keyof ListingDraftInput, value: string) => setDraft(current => ({ ...current, [key]: value } as ListingDraftInput));
  const availableDraftCategories = draftCategories.filter(option => option.type === draft.type);
  const isAr = language === "ar";
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isAr ? "rtl" : "ltr";
  }, [language, isAr]);
  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setPublicSearchState("loading");
      const params = new URLSearchParams();
      if (query.trim()) params.set("q", query.trim());
      if (activeCategory) params.set("category", activeCategory);
      try {
        const response = await fetch(`/api/search?${params.toString()}`, {
          cache: "no-store",
          signal: controller.signal
        });
        if (!response.ok) throw new Error("search_unavailable");
        const data = await response.json() as { listings: PublicListing[] };
        if (active) {
          setPublicListings(data.listings);
          setPublicSearchState("ready");
        }
      } catch {
        if (active && !controller.signal.aborted) {
          setPublicListings([]);
          setPublicSearchState("unavailable");
        }
      }
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, activeCategory]);

  const filtered = useMemo(() => searchCategories(categories, query), [query]);
  return (
    <main className={isAr ? "site rtl" : "site ltr"} dir={isAr ? "rtl" : "ltr"}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="Cerca home"><span className="brand-mark">C</span><span>Cerca<span className="dot">.tn</span></span></a>
        <nav className="nav"><a href="#categories">{isAr ? "التصنيفات" : "Catégories"}</a><a href="#how">{isAr ? "كيف يعمل؟" : "Comment ça marche ?"}</a></nav>
        <div className="actions">
          <button className="lang" onClick={() => setLanguage(isAr ? "fr" : "ar")}>{isAr ? "FR" : "عربي"}</button>
          {session?.user ? <a className="login" href="/account">{isAr ? `مرحباً، ${session.user.name || "حسابي"}` : `Bonjour, ${session.user.name || "Mon compte"}`}</a> : <><a className="login" href="/auth/sign-in">{isAr ? "تسجيل الدخول" : "Connexion"}</a><a className="login" href="/auth/sign-up">{isAr ? "إنشاء حساب" : "Créer un compte"}</a></>}
          <button className="post" onClick={() => { setShowDraft(value => !value); setDraftStatus(""); }}>{showDraft ? (isAr ? "إغلاق النموذج" : "Fermer") : "＋ " + (isAr ? "أضف إعلانك" : "Déposer une annonce")}</button>
        </div>
      </header>

      {!session && !sessionPending && <div className="status-note" role="status">{isAr ? "يمكنك إنشاء حساب أو تسجيل الدخول لإدارة حسابك." : "Créez un compte ou connectez-vous pour gérer votre espace."}</div>}

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> {isAr ? "السوق التونسي، أقرب إليك" : "Le marché tunisien, plus proche de vous"}</div>
          <h1>{isAr ? <>كل ما تبحث عنه،<br /><em>أقرب إليك.</em></> : <>Tout ce que vous cherchez,<br /><em>plus près de vous.</em></>}</h1>
          <p>{isAr ? "بيع، اشترِ، اعثر على خدمة أو فرصة عمل — في مكان واحد يجمع تونس." : "Achetez, vendez, trouvez un service ou un emploi — partout en Tunisie, au même endroit."}</p>
          <div className="hero-auth-actions" aria-label={isAr ? "الحساب" : "Compte"}>
            {session?.user ? <a className="hero-auth-primary" href="/account">{isAr ? "حسابي" : "Mon compte"}</a> : <><a className="hero-auth-primary" href="/auth/sign-up">{isAr ? "إنشاء حساب جديد" : "Créer un compte"}</a><a className="hero-auth-secondary" href="/auth/sign-in">{isAr ? "تسجيل الدخول" : "Se connecter"}</a></>}
          </div>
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
        <form className="draft-form" onSubmit={async event => { event.preventDefault(); setDraftStatus(""); setDraftErrors({}); const local = validateListingDraft(draft); if (!local.valid) { setDraftErrors(local.errors); return; } try { const response = await fetch("/api/listings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(draft) }); const result = await response.json(); if (!response.ok) { setDraftErrors(result.fields || {}); setDraftStatus(response.status === 401 ? "signInRequired" : "serverUnavailable"); return; } setDraftStatus("validNotPublished"); } catch { setDraftStatus("serverUnavailable"); } }}>
          <label>{isAr ? "نوع الإعلان" : "Type d’annonce"}<select value={draft.type} onChange={event => { const type = event.target.value as ListingDraftInput["type"]; updateDraft("type", type); updateDraft("category", type === "job" ? "jobs" : type === "service" ? "services" : "vehicles"); setDraft(current => ({ ...current, attributes: {} })); setDraftErrors({}); setDraftStatus(""); }}><option value="product">{isAr ? "بيع منتج" : "Vendre un produit"}</option><option value="service">{isAr ? "عرض خدمة" : "Proposer un service"}</option><option value="job">{isAr ? "عرض عمل" : "Offre d’emploi"}</option></select></label>
          <label>{isAr ? "الفئة" : "Catégorie"}<select value={draft.category} onChange={event => { setDraft(current => ({ ...current, category: event.target.value, attributes: {} })); setDraftErrors({}); setDraftStatus(""); }}>{availableDraftCategories.map(option => <option key={option.value} value={option.value}>{isAr ? option.ar : option.fr}</option>)}</select>{draftErrors.category && <small className="field-error">{draftErrorMessages[language].category}</small>}</label>
          {(categoryAttributeDefinitions[draft.category] || []).map(field => {
            const fieldLabel = isAr ? field.ar : field.fr;
            const requiredLabel = field.required ? (isAr ? " *" : " *") : "";
            const fieldError = draftErrors[`attributes.${field.key}`];
            const currentValue = draft.attributes?.[field.key];
            if (field.type === "boolean") {
              return <label className="attribute-boolean" key={field.key}><input type="checkbox" required={field.required} checked={currentValue === true} onChange={event => setDraft(current => ({ ...current, attributes: { ...current.attributes, [field.key]: event.target.checked } }))} />{fieldLabel}{requiredLabel}{fieldError && <small className="field-error">{isAr ? "تحقق من القيمة المدخلة لهذا الحقل." : "Vérifiez la valeur saisie pour ce champ."}</small>}</label>;
            }
            return <label key={field.key}>{fieldLabel}{requiredLabel}{field.type === "select" ? <select required={field.required} value={currentValue == null ? "" : String(currentValue)} onChange={event => setDraft(current => ({ ...current, attributes: { ...current.attributes, [field.key]: event.target.value } }))}><option value="">{field.required ? (isAr ? "اختر" : "Choisir") : (isAr ? "اختر (اختياري)" : "Choisir (facultatif)")}</option>{(field.options || []).map(option => <option key={option} value={option}>{attributeOptionLabel(field, option, language)}</option>)}</select> : <input required={field.required} type={field.type === "number" ? "number" : "text"} min={field.type === "number" ? field.min : undefined} max={field.type === "number" ? field.max : undefined} step={field.type === "number" ? "any" : undefined} value={currentValue == null ? "" : String(currentValue)} onChange={event => setDraft(current => ({ ...current, attributes: { ...current.attributes, [field.key]: event.target.value } }))} />}{fieldError && <small className="field-error">{isAr ? "تحقق من القيمة المدخلة لهذا الحقل." : "Vérifiez la valeur saisie pour ce champ."}</small>}</label>;
          })}
          <label className="draft-wide">{isAr ? "عنوان الإعلان (5 إلى 80 حرفاً)" : "Titre (5 à 80 caractères)"}<input required minLength={5} maxLength={80} value={draft.title} onChange={event => updateDraft("title", event.target.value)} />{draftErrors.title && <small className="field-error">{draftErrorMessages[language].title}</small>}</label>
          <label className="draft-wide">{isAr ? "الوصف (20 إلى 5000 حرف)" : "Description (20 à 5000 caractères)"}<textarea required minLength={20} maxLength={5000} rows={4} value={draft.description} onChange={event => updateDraft("description", event.target.value)} />{draftErrors.description && <small className="field-error">{draftErrorMessages[language].description}</small>}</label>
          <label className="draft-wide image-picker">{isAr ? "صور الإعلان (حتى 8 صور، 5 ميغابايت للصورة)" : "Photos (8 maximum, 5 Mo par image)"}<input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={event => { void chooseImages(event.target.files); event.currentTarget.value = ""; }} /><small>{isAr ? "معاينة محلية فقط حالياً؛ الصور لا تُرفع إلى الموقع ولا تُحفظ مع المسودة." : "Aperçu local uniquement : les photos ne sont ni envoyées au site ni enregistrées dans le brouillon."}</small>{imageError && <small className="field-error">{isAr ? "تعذر قبول الصور. استخدم JPEG أو PNG أو WebP، وتأكد من الحجم وعدد الصور." : "Photos refusées. Utilisez JPEG, PNG ou WebP et vérifiez le nombre et la taille."}</small>}{imagePreviews.length > 0 && <div className="image-preview-grid">{imagePreviews.map((image,index) => <div className="image-preview" key={image.url}><img src={image.url} alt={isAr ? `معاينة الصورة ${index+1}` : `Aperçu ${index+1}`} /><button type="button" onClick={() => setSelectedImages(current => current.filter((_,i) => i !== index))}>{isAr ? "حذف" : "Retirer"}</button></div>)}</div>}</label>
          <label>{isAr ? "الولاية" : "Gouvernorat"}<select value={draft.governorate} onChange={event => updateDraft("governorate", event.target.value)}>{governorateNames.map(([value, ar, fr]) => <option key={value} value={value}>{isAr ? ar : fr}</option>)}</select>{draftErrors.governorate && <small className="field-error">{draftErrorMessages[language].governorate}</small>}</label>
          <label>{isAr ? "المدينة (اختياري)" : "Ville (facultatif)"}<input maxLength={80} value={draft.city || ""} onChange={event => updateDraft("city", event.target.value)} />{draftErrors.city && <small className="field-error">{draftErrorMessages[language].city}</small>}</label>
          {draft.type === "product" && <label>{isAr ? "السعر بالدينار التونسي (اختياري)" : "Prix en TND (facultatif)"}<input inputMode="decimal" value={draft.price ?? ""} onChange={event => updateDraft("price", event.target.value)} placeholder="0,00" />{draftErrors.price && <small className="field-error">{draftErrorMessages[language].price}</small>}</label>}
          {draft.type === "job" && <><label>{isAr ? "نوع العقد" : "Type de contrat"}<select value={draft.contractType || ""} onChange={event => updateDraft("contractType", event.target.value)}><option value="">{isAr ? "اختر نوع العقد" : "Choisir le contrat"}</option><option value="CDI">CDI</option><option value="CDD">CDD</option><option value="Saisonnier">{isAr ? "موسمي" : "Saisonnier"}</option><option value="Stage">{isAr ? "تدريب" : "Stage"}</option><option value="Autre">{isAr ? "آخر" : "Autre"}</option></select>{draftErrors.contractType && <small className="field-error">{draftErrorMessages[language].contractType}</small>}</label><label>{isAr ? "الراتب الأدنى (TND)" : "Salaire minimum (TND)"}<input inputMode="decimal" value={draft.salaryMin ?? ""} onChange={event => updateDraft("salaryMin", event.target.value)} />{draftErrors.salaryMin && <small className="field-error">{draftErrorMessages[language].salaryMin}</small>}</label><label>{isAr ? "الراتب الأقصى (TND)" : "Salaire maximum (TND)"}<input inputMode="decimal" value={draft.salaryMax ?? ""} onChange={event => updateDraft("salaryMax", event.target.value)} />{draftErrors.salaryMax && <small className="field-error">{draftErrorMessages[language].salaryMax}</small>}</label></>}
          <div className="draft-actions draft-wide"><button className="search-btn" type="submit">{isAr ? "حفظ كمسودة خاصة" : "Enregistrer comme brouillon privé"}</button><button className="draft-save" type="button" onClick={saveDraftLocally}>{isAr ? "حفظ على هذا الجهاز" : "Enregistrer sur cet appareil"}</button><button className="draft-clear" type="button" onClick={clearLocalDraft}>{isAr ? "حذف المسودة المحفوظة" : "Supprimer le brouillon"}</button><span>{isAr ? "الحفظ محلي في هذا المتصفح فقط، ولا يُرسل إلى خادم." : "Enregistré localement dans ce navigateur, sans envoi à un serveur."}</span></div>
          {draftStatus && <p className="draft-success draft-wide" role="status">{draftStatusMessages[language][draftStatus]}{draftStatus === "signInRequired" && <> <a href="/auth/sign-in">{isAr ? "تسجيل الدخول" : "Connexion"}</a></>}</p>}
        </form>
      </section>}

      <section className="public-results" aria-live="polite">
        <div className="public-results-head">
          <div><span className="kicker">{isAr ? "إعلانات السوق" : "Annonces du marché"}</span><h2>{isAr ? "أحدث الإعلانات" : "Dernières annonces"}</h2></div>
          <span>{isAr ? "إعلانات منشورة فقط" : "Annonces publiées uniquement"}</span>
        </div>
        {publicSearchState === "loading" && <p className="public-results-note">{isAr ? "جارٍ البحث عن الإعلانات..." : "Recherche des annonces..."}</p>}
        {publicSearchState === "unavailable" && <p className="public-results-note">{isAr ? "البحث في الإعلانات غير متاح حالياً. سيتم تفعيله بعد ربط قاعدة البيانات." : "La recherche d’annonces est momentanément indisponible. Elle sera activée après la connexion de la base de données."}</p>}
        {publicSearchState === "ready" && publicListings.length === 0 && <p className="public-results-note">{isAr ? "لا توجد إعلانات منشورة تطابق بحثك حالياً." : "Aucune annonce publiée ne correspond à votre recherche."}</p>}
        {publicSearchState === "ready" && publicListings.length > 0 && <div className="public-listing-grid">
          {publicListings.map(item => <article className="public-listing-card" key={item.id}>
            <span className="public-listing-kind">{item.kind === "job" ? (isAr ? "فرصة عمل" : "Emploi") : item.kind === "service" ? (isAr ? "خدمة" : "Service") : (isAr ? "منتج" : "Produit")}</span>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <div>{isAr ? item.category_ar : item.category_fr} · {isAr ? item.governorate_ar : item.governorate_fr}{item.city ? ` · ${item.city}` : ""}</div>
            {item.price_tnd && <strong>{item.price_tnd} TND</strong>}
            {item.kind === "job" && item.salary_min_tnd && <strong>{isAr ? "الراتب من" : "Salaire dès"} {item.salary_min_tnd} TND</strong>}
          </article>)}
        </div>}
      </section>

      <section className="stats"><div><b>{categories.length}</b><span>{isAr ? "فئات أساسية" : "Catégories principales"}</span></div><div><b>24</b><span>{isAr ? "ولاية تونسية" : "Gouvernorats tunisiens"}</span></div><div><b>2</b><span>{isAr ? "لغتان للواجهة" : "Langues d’interface"}</span></div></section>

      <section className="categories section" id="categories">
        <div className="section-head"><div><span className="kicker">{isAr ? "اكتشف Cerca" : "Explorez Cerca"}</span><h2>{isAr ? "ابحث حسب الفئة" : "Parcourir les catégories"}</h2><p>{isAr ? "اختر المجال للوصول إلى ما تحتاجه." : "Choisissez une catégorie pour trouver ce qu’il vous faut."}</p></div><span className="all-label">{isAr ? "تونس كاملة" : "Toute la Tunisie"} ↗</span></div>
        <div className="category-grid">{filtered.length ? filtered.map(c => <button className={activeCategory === c.id ? "category selected" : "category"} key={c.id} onClick={() => setActiveCategory(activeCategory === c.id ? null : c.id)} aria-pressed={activeCategory === c.id}><span className="category-icon">{c.icon}</span><span className="category-title">{isAr ? c.ar : c.fr}</span><small>{isAr ? c.countAr : c.countFr}</small><span className="arrow">↗</span></button>) : <p className="empty">{isAr ? "لا توجد فئة مطابقة. جرّب كلمة أخرى." : "Aucune catégorie trouvée. Essayez un autre mot."}</p>}</div>
        {activeCategory && categories.filter(c => c.id === activeCategory).map(c => <div className="subcategory-panel" key={c.id}><div className="subcategory-heading">{isAr ? `تصفح ${c.ar}` : `Explorer : ${c.fr}`}</div><div className="subcategory-list">{c.subcategories.map(item => <button key={item.id} onClick={() => setQuery(isAr ? item.ar : item.fr)}>{isAr ? item.ar : item.fr}<span>↗</span></button>)}</div><p>{isAr ? "هذه أقسام التصنيف؛ عرض الإعلانات الفعلية سيتاح بعد تشغيل النشر والبحث." : "Ces sous-catégories structurent le catalogue. Les annonces réelles seront affichées après l’activation de la publication et de la recherche."}</p></div>)}
      </section>

      <section className="trust section" id="how"><div><span className="kicker">{isAr ? "حالة المشروع" : "État du projet"}</span><h2>{isAr ? "نبني السوق خطوة بخطوة." : "La marketplace se construit étape par étape."}</h2><p className="trust-intro">{isAr ? "النسخة الحالية تتيح تصفح التصنيفات، إنشاء الحساب وتسجيل الدخول، وحفظ الإعلانات كمسودات خاصة. لا يظهر أي إعلان للعامة قبل المراجعة والموافقة." : "La version actuelle permet de parcourir les catégories, de créer un compte, de se connecter et d’enregistrer des annonces en brouillon privé. Aucune annonce n’est publique avant examen et approbation."}</p></div><div className="trust-points"><p><b>✓</b><span>{isAr ? "متاح الآن" : "Disponible"}<small>{isAr ? "تصفح الفئات، الحسابات وتسجيل الدخول، وحفظ المسودات الخاصة." : "Catégories, comptes utilisateurs, connexion et brouillons privés."}</small></span></p><p><b>02</b><span>{isAr ? "قيد التطوير" : "En développement"}<small>{isAr ? "إرسال المسودات للمراجعة وموافقة المشرف قبل النشر." : "Soumission des brouillons et approbation par un modérateur avant publication."}</small></span></p><p><b>03</b><span>{isAr ? "المرحلة التالية" : "Étape suivante"}<small>{isAr ? "رفع الصور، التواصل، الإبلاغ عن المخالفات ومكافحة الاحتيال." : "Photos, messagerie, signalements et lutte contre la fraude."}</small></span></p></div></section>
      <footer><a className="brand" href="#"><span className="brand-mark">C</span><span>Cerca<span className="dot">.tn</span></span></a><span>{isAr ? "Cerca — ما تبحث عنه، أقرب إليك." : "Cerca — Ce que vous cherchez, plus près de vous."}</span><small>© 2027 Cerca.tn</small></footer>
    </main>
  );
}
