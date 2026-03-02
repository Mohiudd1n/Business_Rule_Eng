import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export type Language = "en" | "ar";

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
  tConfig: (key: string) => string;
  dir: "ltr" | "rtl";
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    appTitle: "DSL Rules Editor",
    addRule: "Add Rule",
    save: "Save Rules",
    download: "Download",
    upload: "Upload",
    configuration: "Settings",
    objects: "Objects",
    attributes: "Attributes",
    operators: "Operators",
    keyword: "Keyword",
    object: "Object",
    attribute: "Attribute",
    operator: "Operator",
    value: "Value",
    actions: "Actions",
    if: "If",
    and_if: "And if",
    or_if: "Or if",
    then: "Then",
    validationErrors: "Validation Errors",
    allRulesValid: "All rules valid",
    unsavedChanges: "Unsaved changes",
    rulesSaved: "Rules saved successfully",
    noRules: "No rules yet. Click Add Rule to begin",
    deleteRule: "Delete Rule",
    addObject: "Add Object",
    addAttribute: "Add Attribute",
    addOperator: "Add Operator",
    saveConfiguration: "Save Configuration",
    line: "Line",
    errorRequired: "is required",
    errorInvalidCombination: "Invalid object-attribute combination",
    errorMustStartWithIf: "Rules must start with 'If'",
    errorMustEndWithThen: "Rules must end with 'Then'",
    selectObject: "Select object",
    selectAttribute: "Select attribute",
    selectOperator: "Select operator",
    enterValue: "Enter value",
    deleteConfirm: "Are you sure you want to delete this rule?",
    cancel: "Cancel",
    delete: "Delete",
    account: "Account",
    candidate: "Candidate",
    city: "City",
    documents: "Documents",
    collection: "Collection",
    age: "Age",
    name: "Name",
    experience: "Experience",
    population: "Population",
    country: "Country",
    status: "Status",
    type: "Type",
    category: "Category",
    equals: "Equals",
    "greater than": "Greater than",
    "less than": "Less than",
    contains: "Contains",
    "not equals": "Not equals",
    "is in": "Is in",
    "not in": "Not in",
    starts_with: "Starts with",
    ends_with: "Ends with",
    matches: "Matches",
    departments: "Departments",
    departmentName: "Department Name",
    add: "Add",
    addRuleCard: "Add Rule Card",
    addCondition: "Add Condition",
    deleteCard: "Remove",
    deleteCardConfirm: "Are you sure you want to delete this entire rule card?",
  },
  ar: {
    appTitle: "محرر قواعد DSL",
    addRule: "إضافة قاعدة",
    save: "حفظ القواعد",
    download: "تحميل",
    upload: "رفع",
    configuration: "الإعدادات",
    objects: "الكائنات",
    attributes: "الخصائص",
    operators: "المشغلات",
    keyword: "الكلمة المفتاحية",
    object: "الكائن",
    attribute: "الخاصية",
    operator: "المشغل",
    value: "القيمة",
    actions: "الإجراءات",
    if: "إذا",
    and_if: "وإذا",
    or_if: "أو إذا",
    then: "إذن",
    validationErrors: "أخطاء التحقق",
    allRulesValid: "جميع القواعد صالحة",
    unsavedChanges: "تغييرات غير محفوظة",
    rulesSaved: "تم حفظ القواعد بنجاح",
    noRules: "لا توجد قواعد بعد. انقر على إضافة قاعدة للبدء",
    deleteRule: "حذف القاعدة",
    addObject: "إضافة كائن",
    addAttribute: "إضافة خاصية",
    addOperator: "إضافة مشغل",
    saveConfiguration: "حفظ الإعدادات",
    line: "السطر",
    errorRequired: "مطلوب",
    errorInvalidCombination: "تركيبة غير صالحة من الكائن والخاصية",
    errorMustStartWithIf: "يجب أن تبدأ القواعد بـ 'إذا'",
    errorMustEndWithThen: "يجب أن تنتهي القواعد بـ 'إذن'",
    selectObject: "اختر الكائن",
    selectAttribute: "اختر الخاصية",
    selectOperator: "اختر المشغل",
    enterValue: "أدخل القيمة",
    deleteConfirm: "هل أنت متأكد من حذف هذه القاعدة؟",
    cancel: "إلغاء",
    delete: "حذف",
    account: "الحساب",
    candidate: "مرشح",
    city: "مدينة",
    documents: "وثيقة",
    collection: "مجموعة",
    age: "العمر",
    name: "الاسم",
    experience: "الخبرة",
    population: "السكان",
    country: "البلد",
    status: "الحالة",
    type: "النوع",
    category: "الفئة",
    equals: "يساوي",
    "greater than": "أكبر من",
    "less than": "أقل من",
    contains: "يحتوي على",
    is: "يكون",
    "is not": "ليس كذلك",
    "agent": "عامل",
    has: "لديه",
    "consent to": "الموافقة على",
    "not equals": "لا يساوي",
    "is in": "موجود في",
    "not in": "غير موجود في",
    starts_with: "يبدأ بـ",
    ends_with: "ينتهي بـ",
    matches: "يطابق",
    departments: "الأقسام",
    departmentName: "اسم القسم",
    add: "إضافة",
    addRuleCard: "إضافة بطاقة قاعدة",
    addCondition: "إضافة شرط",
    deleteCard: "إزالة",
    deleteCardConfirm: "هل أنت متأكد من حذف بطاقة القاعدة هذه بالكامل؟",
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("en");

  useEffect(() => {
    const savedLang = localStorage.getItem("language") as Language;
    if (savedLang && (savedLang === "en" || savedLang === "ar")) {
      setLanguage(savedLang);
    }
  }, []);

  useEffect(() => {
    const dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.setAttribute("dir", dir);
    document.documentElement.setAttribute("lang", language);
    localStorage.setItem("language", language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === "en" ? "ar" : "en"));
  };

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  const tConfig = (key: string) => {
    const lowerKey = key.toLowerCase();
    return translations[language][lowerKey] || key;
  };

  const dir = language === "ar" ? "rtl" : "ltr";

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t, tConfig, dir }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
