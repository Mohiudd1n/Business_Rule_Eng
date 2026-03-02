import { useState, useEffect } from "react";
import { Rule, Configuration, defaultConfiguration } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { translateText } from "@/lib/translationService";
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
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const [rules, setRules] = useState<Rule[]>([]);
  const [config, setConfig] = useState<Configuration>(defaultConfiguration);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [deleteCardIndex, setDeleteCardIndex] = useState<number | null>(null);
  const [activeDepartment, setActiveDepartment] = useState<string | null>(null);
  const [departments, setDepartments] = useState<{ id: string; name: string; color: string; nameAr?: string }[]>([
    { id: "customer-service", name: "Customer Service", nameAr: "خدمة العملاء", color: "hsl(210, 100%, 85%)" }
  ]);
  const [newDepartmentName, setNewDepartmentName] = useState("");

  const getRandomReadableColor = () => {
    const hue = Math.floor(Math.random() * 360);
    return `hsl(${hue}, 85%, 85%)`;
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDepartmentName.trim()) return;

    const nameAr = await translateText(newDepartmentName.trim(), "en", "ar");

    setDepartments([
      ...departments,
      {
        id: newDepartmentName.trim().toLowerCase().replace(/\s+/g, "-"),
        name: newDepartmentName.trim(),
        nameAr,
        color: getRandomReadableColor(),
      },
    ]);
    setNewDepartmentName("");
    setHasUnsavedChanges(true);
  };

  useEffect(() => {
    const savedRules = localStorage.getItem("rules");
    const savedConfig = localStorage.getItem("config");
    const savedDepartments = localStorage.getItem("departments");

    let initialDeptId = "customer-service";

    if (savedDepartments) {
      try {
        const parsedDepts = JSON.parse(savedDepartments);
        setDepartments(parsedDepts);
        if (parsedDepts.length > 0) {
          initialDeptId = parsedDepts[0].id;
        }
      } catch (e) {
        console.error("Failed to parse saved departments", e);
      }
    }

    setActiveDepartment(initialDeptId);

    const specificRules = localStorage.getItem(`rules_${initialDeptId}`);
    if (specificRules) {
      try {
        setRules(JSON.parse(specificRules));
      } catch (e) {
        console.error("Failed to parse saved rules", e);
      }
    } else if (savedRules) {
      try {
        setRules(JSON.parse(savedRules));
      } catch (e) {
        console.error("Failed to parse legacy rules", e);
      }
    }

    const specificConfig = localStorage.getItem(`config_${initialDeptId}`);
    if (specificConfig) {
      try {
        setConfig(JSON.parse(specificConfig));
      } catch (e) {
        console.error("Failed to parse saved config", e);
      }
    } else if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig));
      } catch (e) {
        console.error("Failed to parse saved config", e);
      }
    }
  }, []);

  const errors = validateRules(rules, config);
  const hasErrors = errors.length > 0;

  const ruleCards: { startIndex: number, rows: { rule: Rule, index: number }[] }[] = [];
  let currentCard: { rule: Rule, index: number }[] = [];
  let currentCardStartIdx = 0;

  rules.forEach((r, idx) => {
    if (r.keyword === "if" && currentCard.length > 0) {
      ruleCards.push({ rows: currentCard, startIndex: currentCardStartIdx });
      currentCard = [];
      currentCardStartIdx = idx;
    }
    if (currentCard.length === 0) currentCardStartIdx = idx;
    currentCard.push({ rule: r, index: idx });
  });
  if (currentCard.length > 0) {
    ruleCards.push({ rows: currentCard, startIndex: currentCardStartIdx });
  }

  const addNewRuleCard = () => {
    const newRules: Rule[] = [
      ...rules,
      { id: `rule-${Date.now()}-if`, keyword: "if", object: "", attribute: "", operator: "", value: "", ruleName: `Rule Card ${ruleCards.length + 1}` },
      { id: `rule-${Date.now()}-then`, keyword: "then", object: "", attribute: "", operator: "", value: "" }
    ];
    setRules(newRules);
    setHasUnsavedChanges(true);
  };

  const addConditionToCard = (cardIndex: number) => {
    const card = ruleCards[cardIndex];
    if (!card || card.rows.length === 0) return;

    // Always insert at the very end of the card block
    const insertIndex = card.rows[card.rows.length - 1].index + 1;

    const newRules = [...rules];
    newRules.splice(insertIndex, 0, {
      id: `rule-${Date.now()}-cond`,
      keyword: "and_if",
      object: "", attribute: "", operator: "", value: ""
    });
    setRules(newRules);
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

  const confirmDeleteCard = (cardIndex: number) => {
    setDeleteCardIndex(cardIndex);
  };

  const deleteRuleCard = () => {
    if (deleteCardIndex !== null) {
      const card = ruleCards[deleteCardIndex];
      const newRules = rules.filter((_, idx) => idx < card.startIndex || idx >= card.startIndex + card.rows.length);
      setRules(newRules);
      setHasUnsavedChanges(true);
      setDeleteCardIndex(null);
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

    if (activeDepartment) {
      localStorage.setItem(`rules_${activeDepartment}`, JSON.stringify(rules));
      localStorage.setItem(`config_${activeDepartment}`, JSON.stringify(config));
    } else {
      localStorage.setItem("rules", JSON.stringify(rules));
      localStorage.setItem("config", JSON.stringify(config));
    }
    localStorage.setItem("departments", JSON.stringify(departments));
    setHasUnsavedChanges(false);

    toast({
      title: t("rulesSaved"),
      variant: "default",
    });
  };

  const handleDownload = () => {
    let dslContent = "";

    // Departments, Rules, and Configs
    departments.forEach(dept => {
      dslContent += `// === DEPARTMENT: ${dept.id} | ${dept.name} | ${dept.color} ===\n`;
      let deptRules: Rule[] = [];
      let deptConfig: Configuration = defaultConfiguration;

      if (dept.id === activeDepartment) {
        deptRules = rules;
        deptConfig = config;
      } else {
        const storedRules = localStorage.getItem(`rules_${dept.id}`);
        if (storedRules) {
          try { deptRules = JSON.parse(storedRules); } catch (e) { }
        }
        const storedConfig = localStorage.getItem(`config_${dept.id}`);
        if (storedConfig) {
          try { deptConfig = JSON.parse(storedConfig); } catch (e) { }
        }
      }

      dslContent += `// CONFIG: ${JSON.stringify(deptConfig)}\n`;
      dslContent += rulesToDSL(deptRules) + "\n\n";
    });

    const blob = new Blob([dslContent], { type: "text/plain" });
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

        const lines = content.split('\n');
        let currentDept: any = null;
        let pDepts: { id: string, name: string, color: string }[] = [];
        let pRules: Record<string, Rule[]> = {};
        let pConfigs: Record<string, Configuration> = {};

        let currentRulesText: string[] = [];

        for (const line of lines) {
          if (line.startsWith('// === DEPARTMENT:')) {
            if (currentDept && currentRulesText.length > 0) {
              pRules[currentDept.id] = parseDSL(currentRulesText.join('\n'));
            }
            currentRulesText = [];

            const match = line.match(/\/\/ === DEPARTMENT: (.+?) \| (.+?) \| (.+?)(?: \| (.*))? ===/);
            if (match) {
              currentDept = {
                id: match[1].trim(),
                name: match[2].trim(),
                color: match[3].trim(),
                nameAr: match[4] ? match[4].trim() : undefined
              };
              pDepts.push(currentDept);
              pConfigs[currentDept.id] = defaultConfiguration;
            }
          } else if (line.startsWith('// CONFIG: ')) {
            if (currentDept) {
              try { pConfigs[currentDept.id] = JSON.parse(line.substring(11)); } catch (e) { }
            }
          } else if (line.startsWith('// === CONFIGURATION ===') || line.startsWith('// {"objects":')) {
            continue; // ignore legacy config
          } else {
            if (currentDept) {
              currentRulesText.push(line);
            } else {
              if (!line.startsWith('//')) currentRulesText.push(line);
            }
          }
        }

        if (currentDept && currentRulesText.length > 0) {
          pRules[currentDept.id] = parseDSL(currentRulesText.join('\n'));
        }

        if (pDepts.length === 0) {
          const parsedRules = parseDSL(content);
          setRules(parsedRules);
          setHasUnsavedChanges(true);
          toast({ title: "File imported successfully", variant: "default" });
          return;
        }

        setDepartments(pDepts);
        localStorage.setItem("departments", JSON.stringify(pDepts));

        for (const dept of pDepts) {
          const rulesForDept = pRules[dept.id] || [];
          const configForDept = pConfigs[dept.id] || defaultConfiguration;
          localStorage.setItem(`rules_${dept.id}`, JSON.stringify(rulesForDept));
          localStorage.setItem(`config_${dept.id}`, JSON.stringify(configForDept));
        }

        const newActive = pDepts.length > 0 ? pDepts[0].id : null;
        setActiveDepartment(newActive);
        if (newActive) {
          setRules(pRules[newActive] || []);
          setConfig(pConfigs[newActive] || defaultConfiguration);
        }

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
    if (activeDepartment === boxName) return;

    if (activeDepartment) {
      localStorage.setItem(`rules_${activeDepartment}`, JSON.stringify(rules));
      localStorage.setItem(`config_${activeDepartment}`, JSON.stringify(config));
      localStorage.setItem("departments", JSON.stringify(departments));
    }

    setActiveDepartment(boxName);

    const savedRules = localStorage.getItem(`rules_${boxName}`);
    if (savedRules) {
      try {
        setRules(JSON.parse(savedRules));
      } catch (e) {
        console.error("Failed to parse specific rules", e);
        setRules([]);
      }
    } else {
      setRules([]);
    }

    const savedConfig = localStorage.getItem(`config_${boxName}`);
    if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig));
      } catch (e) {
        console.error("Failed to parse specific config", e);
        setConfig(defaultConfiguration);
      }
    } else {
      const globalConfig = localStorage.getItem("config");
      if (globalConfig) {
        try { setConfig(JSON.parse(globalConfig)); } catch (e) { setConfig(defaultConfiguration); }
      } else {
        setConfig(defaultConfiguration);
      }
    }

    setHasUnsavedChanges(false);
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
        <div className="space-y-6 w-full max-w-4xl">
          <div className="rounded-lg shadow bg-white p-6 border border-border">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold">{t("departments")}</h2>
                <form onSubmit={handleAddDepartment} className="flex gap-2">
                  <Input
                    value={newDepartmentName}
                    onChange={(e) => setNewDepartmentName(e.target.value)}
                    placeholder={t("departmentName")}
                    className="w-[200px]"
                  />
                  <Button type="submit">
                    <Plus className="w-4 h-4 mr-2" />
                    {t("add")}
                  </Button>
                </form>
              </div>

              <div className="flex flex-wrap gap-4 items-center justify-center p-8 bg-slate-50 rounded-lg min-h-[200px]">
                {departments.map((dept) => (
                  <div
                    key={dept.id}
                    className={`flex items-center justify-center cursor-pointer transition-transform hover:scale-105 hover:shadow-md active:scale-95 text-black font-semibold shadow-sm ${activeDepartment === dept.id ? "ring-4 ring-primary ring-offset-2 scale-105" : ""
                      }`}
                    style={{
                      backgroundColor: dept.color,
                      width: '180px',
                      height: '100px',
                      borderRadius: '50%',
                      border: '2px solid rgba(0,0,0,0.1)',
                      textAlign: 'center',
                      padding: '1rem',
                      lineHeight: '1.2'
                    }}
                    onClick={() => handleBoxClick(dept.id)}
                  >
                    {language === "ar" && dept.nameAr ? dept.nameAr : dept.name}
                  </div>
                ))}
                {departments.length === 0 && (
                  <div className="text-muted-foreground text-sm">No departments added yet.</div>
                )}
              </div>
            </div>
          </div>
        </div>




        {activeDepartment ? (
          <div className="space-y-6 w-full max-w-7xl">
            <h3 className="text-2xl font-bold tracking-tight text-center mt-4">
              {language === "ar" ? "قواعد لـ: " : "Rules for: "}
              {language === "ar" ? (departments.find(d => d.id === activeDepartment)?.nameAr || activeDepartment) : (departments.find(d => d.id === activeDepartment)?.name || activeDepartment)}
            </h3>

            <div className="flex flex-col gap-6">
              <div className="flex justify-start">
                <Button onClick={addNewRuleCard} variant="default" size="lg">
                  <Plus className="w-5 h-5 mr-2" />
                  {t("addRule")}
                </Button>
              </div>

              {ruleCards.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground bg-card border rounded-lg">
                  {t("noRules")}
                </div>
              ) : (
                ruleCards.map((card, cardIndex) => (
                  <div key={`card-${cardIndex}`} className="bg-card border rounded-lg p-6 relative">
                    <div className="flex items-center justify-between mb-4">
                      <Input
                        value={card.rows[0]?.rule.ruleName || `${t("ruleCard")} ${cardIndex + 1}`}
                        onChange={(e) => updateRule(card.rows[0].index, "ruleName" as keyof Rule, e.target.value)}
                        className="text-lg font-semibold w-full max-w-[300px] border-none shadow-none focus-visible:ring-1 hover:bg-slate-50 px-2 py-1 h-auto"
                      />
                      <Button variant="ghost" size="sm" onClick={() => confirmDeleteCard(cardIndex)} className="text-destructive">
                        {t("deleteCard")}
                      </Button>
                    </div>

                    <div className="grid grid-cols-[60px_1fr_1fr_1fr_1fr_1fr_60px] gap-4 mb-4 text-sm font-medium text-muted-foreground">
                      <div className="text-center">#</div>
                      <div>{t("keyword")}</div>
                      <div>{t("object")}</div>
                      <div>{t("attribute")}</div>
                      <div>{t("operator")}</div>
                      <div>{t("value")}</div>
                      <div className="text-center">{t("actions")}</div>
                    </div>

                    <div className="space-y-4">
                      {card.rows.map((rowDesc) => (
                        <RuleRow
                          key={rowDesc.rule.id}
                          rule={rowDesc.rule}
                          index={rowDesc.index}
                          config={config}
                          errors={errors}
                          onChange={(field, value) => updateRule(rowDesc.index, field, value)}
                          onDelete={() => confirmDelete(rowDesc.index)}
                        />
                      ))}
                    </div>

                    <div className="mt-6 flex justify-start">
                      <Button onClick={() => addConditionToCard(cardIndex)} variant="secondary" size="sm">
                        <Plus className="w-4 h-4 mr-2" />
                        {t("addCondition")}
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <ValidationPanel errors={errors} />
          </div>
        ) : (
          <div className="py-12 text-center text-muted-foreground">
            Please select a department or add one to view and edit rules.
          </div>
        )}

        <div className="space-y-6 w-full max-w-7xl">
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

      <AlertDialog open={deleteCardIndex !== null} onOpenChange={() => setDeleteCardIndex(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("deleteCard")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("deleteCardConfirm")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>
              {t("cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteRuleCard}
              className="bg-destructive text-destructive-foreground"
            >
              {t("delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
