import { RuleRow } from "../RuleRow";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { defaultConfiguration } from "@shared/schema";

export default function RuleRowExample() {
  const rule = {
    id: "1",
    keyword: "if" as const,
    object: "candidate",
    attribute: "age",
    operator: "<=",
    value: "18",
  };

  return (
    <LanguageProvider>
      <div className="p-6 bg-background">
        <RuleRow
          rule={rule}
          index={0}
          config={defaultConfiguration}
          errors={[]}
          onChange={(field, value) => console.log(`${field} changed to:`, value)}
          onDelete={() => console.log("Delete clicked")}
        />
      </div>
    </LanguageProvider>
  );
}
