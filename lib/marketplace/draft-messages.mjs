export const draftErrorMessages = {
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
};

export const draftStatusMessages = {
  ar: {
    restored: "استعدنا مسودتك المحفوظة على هذا الجهاز.",
    readUnavailable: "تعذر قراءة المسودة المحفوظة من هذا المتصفح.",
    saved: "حُفظت المسودة على هذا الجهاز فقط. لم تُرسل إلى أي خادم.",
    saveUnavailable: "تعذر الحفظ. قد تكون مساحة التخزين غير متاحة.",
    removed: "حُذفت المسودة المحفوظة من هذا الجهاز.",
    removeUnavailable: "تعذر حذف المسودة المحفوظة.",
    validNotPublished: "حُفظ إعلانك كمسودة خاصة في حسابك. لم يُرسل للمراجعة ولم يُنشر." ,
    signInRequired: "سجّل الدخول أولاً حتى نحفظ إعلانك في حسابك.",
    serverUnavailable: "تعذر حفظ المسودة على الخادم. تحقق من إعدادات الحساب والاتصال وحاول مجدداً."
  },
  fr: {
    restored: "Votre brouillon enregistré sur cet appareil a été restauré.",
    readUnavailable: "Impossible de lire le brouillon enregistré dans ce navigateur.",
    saved: "Brouillon enregistré uniquement sur cet appareil. Aucune donnée n’a été envoyée à un serveur.",
    saveUnavailable: "Enregistrement impossible. Le stockage du navigateur est peut-être indisponible.",
    removed: "Le brouillon enregistré a été supprimé de cet appareil.",
    removeUnavailable: "Impossible de supprimer le brouillon enregistré.",
    validNotPublished: "Votre annonce a été enregistrée comme brouillon privé dans votre compte. Elle n’a pas été soumise à la modération ni publiée." ,
    signInRequired: "Connectez-vous d’abord pour enregistrer votre annonce dans votre compte.",
    serverUnavailable: "Impossible d’enregistrer le brouillon sur le serveur. Vérifiez votre compte et votre connexion."
  }
};
