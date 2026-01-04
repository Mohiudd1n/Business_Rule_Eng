import { useState, useEffect } from "react";
import { Rule, Configuration, defaultConfiguration } from "@shared/schema";
import flowchartImage from "./banking-process-flow.jpg";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { RuleRow } from "./RuleRow";
import { ConfigurationPanel } from "./ConfigurationPanel";
import { ValidationPanel } from "./ValidationPanel";
import { Header } from "./Header";
import { validateRules, rulesToDSL, parseDSL } from "@/lib/validation";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export function RulesEditor() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [rules, setRules] = useState<Rule[]>([]);
  const [config, setConfig] = useState<Configuration>(defaultConfiguration);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);

  useEffect(() => {
    const savedRules = localStorage.getItem("rules");
    const savedConfig = localStorage.getItem("config");

    if (savedRules) {
      try {
        setRules(JSON.parse(savedRules));
      } catch (e) {
        console.error("Failed to parse saved rules", e);
      }
    }

    if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig));
      } catch (e) {
        console.error("Failed to parse saved config", e);
      }
    }
  }, []);

  const errors = validateRules(rules, config);
  const hasErrors = errors.length > 0;

  const addRule = () => {
    const newRule: Rule = {
      id: `rule-${Date.now()}`,
      keyword: rules.length === 0 ? "if" : "and_if",
      object: "",
      attribute: "",
      operator: "",
      value: "",
    };
    setRules([...rules, newRule]);
    setHasUnsavedChanges(true);
  };

  const updateRule = (index: number, field: keyof Rule, value: string) => {
    const newRules = [...rules];
    newRules[index] = { ...newRules[index], [field]: value };
    setRules(newRules);
    setHasUnsavedChanges(true);
  };

  const confirmDelete = (index: number) => {
    setDeleteIndex(index);
  };

  const deleteRule = () => {
    if (deleteIndex !== null) {
      setRules(rules.filter((_, i) => i !== deleteIndex));
      setHasUnsavedChanges(true);
      setDeleteIndex(null);
    }
  };

  const handleSave = () => {
    if (hasErrors) {
      toast({
        title: t("validationErrors"),
        description: t("errorRequired"),
        variant: "destructive",
      });
      return;
    }

    localStorage.setItem("rules", JSON.stringify(rules));
    localStorage.setItem("config", JSON.stringify(config));
    setHasUnsavedChanges(false);

    toast({
      title: t("rulesSaved"),
      variant: "default",
    });
  };

  const handleDownload = () => {
    const dsl = rulesToDSL(rules);
    const blob = new Blob([dsl], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rules.dsl";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsedRules = parseDSL(content);
        setRules(parsedRules);
        setHasUnsavedChanges(true);
        toast({
          title: "File imported successfully",
          variant: "default",
        });
      } catch (error) {
        toast({
          title: "Failed to parse file",
          description: "Please check the file format",
          variant: "destructive",
        });
      }
    };
    reader.readAsText(file);
  };

  const handleConfigChange = (newConfig: Configuration) => {
    setConfig(newConfig);
    setHasUnsavedChanges(true);
  };

  const handleBoxClick = async (boxName: string) => {
    const savedRules = localStorage.getItem("rules");
    const savedConfig = localStorage.getItem("config");

    if (savedRules) {
      try {
        setRules(JSON.parse(savedRules));
        setHasUnsavedChanges(false);
        toast({
          title: "Rules loaded successfully",
          variant: "default",
        });
      } catch (e) {
        console.error("Failed to parse saved rules", e);
      }
    }

    if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig));
      } catch (e) {
        console.error("Failed to parse saved config", e);
      }
    }
  };


  return (
    <div className="min-h-screen bg-background">
      <Header
        hasUnsavedChanges={hasUnsavedChanges}
        hasErrors={hasErrors}
        onSave={handleSave}
        onDownload={handleDownload}
        onUpload={handleUpload}
      />


      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 gap-6 justify-items-center">
        <div className="space-y-6">
          <div className="w-[600px] rounded-lg shadow bg-white relative">
            <img src={flowchartImage} alt="Flowchart" className="flowchart-image" />

            <div className="w-[162px] h-[100px] border-2 border-transparent rounded-full absolute cursor-pointer transition-all duration-300 flex items-bottom justify-center text-sm font-medium z-10 hover:border-primary hover:bg-primary/10 active:bg-primary/20"
              style={{ top: '48%', left: '52%', borderRadius: '136px' }}
              onClick={() => handleBoxClick("customer-service")}
            >
            </div>
          </div>
          
        </div>




        <div className="space-y-6">
          <div className="bg-card border rounded-lg p-6">
            <div className="grid grid-cols-[60px_1fr_1fr_1fr_1fr_1fr_60px] gap-4 mb-4 text-sm font-medium text-muted-foreground">
              <div className="text-center">#</div>
              <div>{t("keyword")}</div>
              <div>{t("object")}</div>
              <div>{t("attribute")}</div>
              <div>{t("operator")}</div>
              <div>{t("value")}</div>
              <div className="text-center">{t("actions")}</div>
            </div>

            {rules.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                {t("noRules")}
              </div>
            ) : (
              <div className="space-y-4">
                {rules.map((rule, index) => (
                  <RuleRow
                    key={rule.id}
                    rule={rule}
                    index={index}
                    config={config}
                    errors={errors}
                    onChange={(field, value) => updateRule(index, field, value)}
                    onDelete={() => confirmDelete(index)}
                  />
                ))}
              </div>
            )}

            <div className="mt-6">
              <Button onClick={addRule} variant="outline" data-testid="button-add-rule">
                <Plus className="w-4 h-4 mr-2" />
                {t("addRule")}
              </Button>
            </div>
          </div>

          <ValidationPanel errors={errors} />
        </div>

        <div className="space-y-6">
          <ConfigurationPanel config={config} onChange={handleConfigChange} />
        </div>
      </div>

      <AlertDialog open={deleteIndex !== null} onOpenChange={() => setDeleteIndex(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteRule")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteConfirm")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete">
              {t("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteRule}
              className="bg-destructive text-destructive-foreground"
              data-testid="button-confirm-delete"
            >
              {t("delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
