import { Header } from "../Header";
import { LanguageProvider } from "@/contexts/LanguageContext";

export default function HeaderExample() {
  return (
    <LanguageProvider>
      <Header
        hasUnsavedChanges={true}
        hasErrors={false}
        onSave={() => console.log("Save clicked")}
        onDownload={() => console.log("Download clicked")}
        onUpload={(file) => console.log("Upload file:", file.name)}
      />
    </LanguageProvider>
  );
}
