import { Button } from "@/components/ui/button";
import { Languages, Save, Download, Upload, AlertCircle, CheckCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { Badge } from "@/components/ui/badge";

interface HeaderProps {
  hasUnsavedChanges: boolean;
  hasErrors: boolean;
  onSave: () => void;
  onDownload: () => void;
  onUpload: (file: File) => void;
}

export function Header({
  hasUnsavedChanges,
  hasErrors,
  onSave,
  onDownload,
  onUpload,
}: HeaderProps) {
  const { language, toggleLanguage, t } = useLanguage();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
      e.target.value = "";
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-card h-16 flex items-center px-6 gap-4">
      <h1 className="text-2xl font-bold text-foreground">{t("appTitle")}</h1>

      <div className="flex-1" />

      {hasUnsavedChanges && (
        <Badge variant="secondary" data-testid="badge-unsaved">
          <AlertCircle className="w-3 h-3 mr-1" />
          {t("unsavedChanges")}
        </Badge>
      )}

      <Button
        variant="outline"
        size="default"
        onClick={() => document.getElementById("file-upload")?.click()}
        data-testid="button-upload"
      >
        <Upload className="w-4 h-4 mr-2" />
        {t("upload")}
      </Button>
      <input
        id="file-upload"
        type="file"
        accept=".dsl,.txt"
        className="hidden"
        onChange={handleFileChange}
      />

      <Button
        variant="outline"
        size="default"
        onClick={onDownload}
        data-testid="button-download"
      >
        <Download className="w-4 h-4 mr-2" />
        {t("download")}
      </Button>

      <Button
        variant="default"
        size="default"
        onClick={onSave}
        disabled={hasErrors}
        data-testid="button-save"
      >
        {hasErrors ? (
          <AlertCircle className="w-4 h-4 mr-2" />
        ) : (
          <CheckCircle className="w-4 h-4 mr-2" />
        )}
        {t("save")}
      </Button>

      <Button
        variant="ghost"
        size="default"
        onClick={toggleLanguage}
        data-testid="button-language-toggle"
      >
        <Languages className="w-5 h-5" />
        <span className="ml-2 text-sm">{language === "en" ? "AR" : "EN"}</span>
      </Button>
    </header>
  );
}
