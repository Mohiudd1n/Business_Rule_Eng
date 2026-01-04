import { ValidationPanel } from "../ValidationPanel";
import { LanguageProvider } from "@/contexts/LanguageContext";

export default function ValidationPanelExample() {
  const errors = [
    { ruleIndex: 0, field: "object", message: "errorRequired" },
    { ruleIndex: 2, field: "attribute", message: "errorInvalidCombination" },
  ];

  return (
    <LanguageProvider>
      <div className="p-6 bg-background space-y-4">
        <ValidationPanel errors={errors} />
        <ValidationPanel errors={[]} />
      </div>
    </LanguageProvider>
  );
}
