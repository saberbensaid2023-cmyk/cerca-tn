"use client";

import { useEffect, useMemo, useState } from "react";

const categories = [
  { icon: "🚗", ar: "سيارات", fr: "Voitures", count: "سيارات ودراجات" },
  { icon: "🏠", ar: "عقارات", fr: "Immobilier", count: "بيع وكراء" },
  { icon: "📱", ar: "هواتف وإلكترونيات", fr: "Téléphones & high-tech", count: "أجهزة جديدة ومستعملة" },
  { icon: "🛋️", ar: "منزل وأثاث", fr: "Maison & meubles", count: "أثاث وتجهيزات" },
  { icon: "🧰", ar: "خدمات وحرف", fr: "Services & artisanat", count: "مهنيون وحرفيون" },
  { icon: "💼", ar: "وظائف", fr: "Emploi", count: "فرص عمل في تونس" },
  { icon: "👗", ar: "ملابس وإكسسوارات", fr: "Mode & accessoires", count: "للجميع" },
  { icon: "🌿", ar: "فلاحة ومعدات", fr: "Agriculture & matériel", count: "معدات ومنتجات" }
];

export default function Home() {
  const [language, setLanguage] = useState<"ar" | "fr">("ar");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const isAr = language === "ar";
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = isAr ? "rtl" : "ltr";
  }, [language, isAr]);
  const filtered = useMemo(() => categories.filter(c => (isAr ? c.ar : c.fr).toLowerCase().includes(query.toLowerCase())), [query, isAr]);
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

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="pulse" /> {isAr ? "السوق التونسي، أقرب إليك" : "Le marché tunisien, plus proche de vous"}</div>
          <h1>{isAr ? <>كل ما تبحث عنه،<br /><em>أقرب إليك.</em></> : <>Tout ce que vous cherchez,<br /><em>plus près de vous.</em></>}</h1>
          <p>{isAr ? "بيع، اشترِ، اعثر على خدمة أو فرصة عمل — في مكان واحد يجمع تونس." : "Achetez, vendez, trouvez un service ou un emploi — partout en Tunisie, au même endroit."}</p>
          <div className="search-panel">
            <label className="search-field"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder={isAr ? "ماذا تبحث عنه؟ سيارة، هاتف، عمل..." : "Que recherchez-vous ? Voiture, téléphone, emploi..."} /></label>
            <label className="location-field"><span>⌖</span><input value={location} onChange={e => setLocation(e.target.value)} placeholder={isAr ? "كل تونس" : "Toute la Tunisie"} /></label>
            <button className="search-btn" onClick={() => document.getElementById("categories")?.scrollIntoView({ behavior: "smooth" })}>{isAr ? "ابحث" : "Rechercher"}</button>
          </div>
          <div className="popular"><b>{isAr ? "الأكثر بحثاً:" : "Populaire :"}</b><button onClick={() => setQuery(isAr ? "سيارات" : "Voitures")}>{isAr ? "سيارات" : "Voitures"}</button><button onClick={() => setQuery(isAr ? "عقارات" : "Immobilier")}>{isAr ? "عقارات" : "Immobilier"}</button><button onClick={() => setQuery(isAr ? "وظائف" : "Emploi")}>{isAr ? "وظائف" : "Emploi"}</button></div>
        </div>
        <div className="hero-art" aria-hidden="true"><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" /><div className="art-card card-main"><span className="art-emoji">🛍️</span><b>{isAr ? "السوق في متناولك" : "Le marché à portée de main"}</b><small>{isAr ? "اكتشف فرصاً جديدة كل يوم" : "Découvrez de nouvelles opportunités"}</small></div><div className="art-card card-float"><span>📍</span><b>{isAr ? "من كل تونس" : "Partout en Tunisie"}</b></div><div className="art-card card-float-two"><span>✨</span><b>{isAr ? "بسهولة وثقة" : "Simplement et en confiance"}</b></div><div className="art-sun" /></div>
      </section>

      <section className="stats"><div><b>24/7</b><span>{isAr ? "السوق مفتوح دائماً" : "Marché toujours ouvert"}</span></div><div><b>24</b><span>{isAr ? "ولاية تونسية" : "Gouvernorats"}</span></div><div><b>∞</b><span>{isAr ? "فرص للبيع والشراء" : "Possibilités d’échange"}</span></div></section>

      <section className="categories section" id="categories">
        <div className="section-head"><div><span className="kicker">{isAr ? "اكتشف Cerca" : "Explorez Cerca"}</span><h2>{isAr ? "ابحث حسب الفئة" : "Parcourir les catégories"}</h2><p>{isAr ? "اختر المجال للوصول إلى ما تحتاجه." : "Choisissez une catégorie pour trouver ce qu’il vous faut."}</p></div><span className="all-label">{isAr ? "تونس كاملة" : "Toute la Tunisie"} ↗</span></div>
        <div className="category-grid">{filtered.length ? filtered.map(c => <button className="category" key={c.ar} onClick={() => setQuery(isAr ? c.ar : c.fr)}><span className="category-icon">{c.icon}</span><span className="category-title">{isAr ? c.ar : c.fr}</span><small>{isAr ? c.count : "Explorer les annonces"}</small><span className="arrow">↗</span></button>) : <p className="empty">{isAr ? "لا توجد فئة مطابقة. جرّب كلمة أخرى." : "Aucune catégorie trouvée. Essayez un autre mot."}</p>}</div>
      </section>

      <section className="trust section" id="how"><div><span className="kicker">{isAr ? "تجربة أسهل" : "Une expérience plus simple"}</span><h2>{isAr ? "سوق واحد، فرص كثيرة." : "Un marché, mille possibilités."}</h2></div><div className="trust-points"><p><b>01</b><span>{isAr ? "ابحث بسهولة" : "Recherchez facilement"}<small>{isAr ? "اكتب ما تحتاجه بلغتك." : "Décrivez ce que vous cherchez."}</small></span></p><p><b>02</b><span>{isAr ? "تواصل مباشرة" : "Contactez directement"}<small>{isAr ? "تواصل مع البائع أو مقدم الخدمة." : "Échangez avec le vendeur ou prestataire."}</small></span></p><p><b>03</b><span>{isAr ? "اتفق بثقة" : "Échangez avec confiance"}<small>{isAr ? "تحقق من التفاصيل قبل أي تعامل." : "Vérifiez les détails avant tout accord."}</small></span></p></div></section>
      <footer><a className="brand" href="#"><span className="brand-mark">C</span><span>Cerca<span className="dot">.tn</span></span></a><span>{isAr ? "Cerca — ما تبحث عنه، أقرب إليك." : "Cerca — Lo que buscas, más cerca."}</span><small>© 2027 Cerca.tn</small></footer>
    </main>
  );
}
