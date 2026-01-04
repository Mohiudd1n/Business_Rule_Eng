import { useState } from "react";
import { ConfigurationPanel } from "../ConfigurationPanel";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { defaultConfiguration, Configuration } from "@shared/schema";

export default function ConfigurationPanelExample() {
  const [config, setConfig] = useState<Configuration>(defaultConfiguration);

  return (
    <LanguageProvider>
      <div className="p-6 bg-background max-w-md">
        <ConfigurationPanel config={config} onChange={setConfig} />
      </div>
    </LanguageProvider>
  );
}
