"use client";

import { useEffect, useMemo, useState } from "react";
import { categories, searchCategories } from "../lib/marketplace/search.mjs";

export default function Home() {
  const [language, setLanguage] = useState<"ar" | "fr">("ar");
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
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
          <button className="post" onClick={() => alert(isAr ? "نشر الإعلانات سيُفعّل بعد بناء الحسابات وقاعدة البيانات." : "La publication sera activée après la mise en place des comptes et de la base de données.")}>＋ {isAr ? "أضف إعلانك" : "Déposer une annonce"}</button>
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
