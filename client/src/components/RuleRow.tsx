import { Rule, Configuration } from "@shared/schema";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Trash2, AlertCircle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { ValidationError } from "@/lib/validation";
import { translateText } from "@/lib/translationService";
import { useEffect, useState } from "react";
import { useDebounce } from 'use-debounce';  

interface RuleRowProps {
  rule: Rule;
  index: number;
  config: Configuration;
  errors: ValidationError[];
  onChange: (field: keyof Rule, value: string) => void;
  onDelete: () => void;
}

export function RuleRow({
  rule,
  index,
  config,
  errors,
  onChange,
  onDelete,
}: RuleRowProps) {
  const { t, tConfig, language } = useLanguage();
  const [displayValue, setDisplayValue] = useState(rule.value);
  const [isTranslating, setIsTranslating] = useState(false);
  const [debouncedValue] = useDebounce(displayValue, 2000);

  const rowErrors = errors.filter((e) => e.ruleIndex === index);
  const hasError = (field: string) =>
    rowErrors.some((e) => e.field === field);

  const keywords = [
    { value: "if", label: t("if") },
    { value: "and_if", label: t("and_if") },
    { value: "or_if", label: t("or_if") },
    { value: "then", label: t("then") },
  ];

  const isThenKeyword = rule.keyword === "then";

  useEffect( () => {
    const switchLanguage = async () => {
    if (language === "ar" ){
      if ( rule.valueAr) {
        setDisplayValue(rule.valueAr);
      }
      else{
        setIsTranslating(true);
        try {
          const translated = await translateText(rule.value, "en", "ar");
          rule.valueAr = translated;
          onChange("valueAr", translated);  // Arabic for Ar field
    //      console.log("rule.valueAr after:", rule.valueAr);
        } catch (error) {
          console.error("Translation failed:", error);
          onChange("valueAr", "");  //  Empty fallback, not Arabic input
        } finally {
          setIsTranslating(false);
        }  
      }
    } else {
      setDisplayValue(rule.value || "");
    }
  };

    switchLanguage();
  }, [language, rule.value, rule.valueAr]);
  
  useEffect(() => {
    if (debouncedValue.trim() !== rule.value && debouncedValue.trim() !== rule.valueAr) {
      handleValueChange(debouncedValue);
    }
  }, [debouncedValue]);  // Only runs when user stops typing

  const handleValueChange = async (newValue: string) => {
  
    const trimmedValue = newValue.trim();  // Normalize input upfront
    if (language === "ar" && trimmedValue !== "") {
      setIsTranslating(true);
      try {
        const translated = await translateText(trimmedValue, "ar", "en");
        onChange("value", translated);  //  English translation for main field
        onChange("valueAr", trimmedValue);  // Arabic as-is for Ar field
  //      console.log("rule.valueAr after:", rule.valueAr);
      } catch (error) {
        console.error("Translation failed:", error);
        onChange("value", "");  //  Empty fallback, not Arabic input
      } finally {
        setIsTranslating(false);
      }
    } else if (trimmedValue !== "") {
      console.log("rule.valueAr b4:", rule.valueAr);
      setIsTranslating(true);
      try {
        const translated = await translateText(trimmedValue, "en", "ar");
        rule.valueAr = translated;
        onChange("valueAr", translated);
      //  console.log("rule.valueAr After:", rule.valueAr);
       // console.log("rule.value b4:", rule.value);
        onChange("value", newValue);
       // console.log("rule.value After:", rule.value);
      }
      catch (error) {
        console.error("Translation failed:", error);

        onChange("valueAr", "");
      } finally {
        setIsTranslating(false);
      }
    }
    else {
      onChange("value", "");
      onChange("valueAr", "");
  
    }

  };


  return (
    <div className="grid grid-cols-[60px_1fr_1fr_1fr_1fr_1fr_60px] gap-4 items-start">
      <div className="text-sm text-muted-foreground pt-3 text-center">
        {index + 1}
      </div>

      <div className="flex flex-col gap-1">
        <Select
          value={rule.keyword}
          onValueChange={(value) => onChange("keyword", value)}
        >
          <SelectTrigger
            className={hasError("keyword") ? "border-destructive" : ""}
            data-testid={`select-keyword-${index}`}
          >
            <SelectValue placeholder={t("keyword")} />
          </SelectTrigger>
          <SelectContent>
            {keywords.map((kw) => (
              <SelectItem key={kw.value} value={kw.value}>
                {kw.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasError("keyword") && (
          <div className="flex items-center gap-1 text-xs text-destructive">
            <AlertCircle className="w-3 h-3" />
            <span>{t(rowErrors.find((e) => e.field === "keyword")?.message || "")}</span>
          </div>
        )}
      </div>

      {!isThenKeyword ? (
        <>
          <div className="flex flex-col gap-1">
            <Select
              value={rule.object}
              onValueChange={(value) => onChange("object", value)}
            >
              <SelectTrigger
                className={hasError("object") ? "border-destructive" : ""}
                data-testid={`select-object-${index}`}
              >
                <SelectValue placeholder={t("selectObject")}>
                  {rule.object ? tConfig(rule.object) : t("selectObject")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {config.objects.map((obj) => (
                  <SelectItem key={obj} value={obj}>
                    {tConfig(obj)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasError("object") && (
              <div className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="w-3 h-3" />
                <span>{t(rowErrors.find((e) => e.field === "object")?.message || "")}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <Select
              value={rule.attribute}
              onValueChange={(value) => onChange("attribute", value)}
              disabled={!rule.object}
            >
              <SelectTrigger
                className={hasError("attribute") ? "border-destructive" : ""}
                data-testid={`select-attribute-${index}`}
              >
                <SelectValue placeholder={t("selectAttribute")}>
                  {rule.attribute ? tConfig(rule.attribute) : t("selectAttribute")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {rule.object &&
                  config.attributes[rule.object]?.map((attr) => (
                    <SelectItem key={attr} value={attr}>
                      {tConfig(attr)}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {hasError("attribute") && (
              <div className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="w-3 h-3" />
                <span>{t(rowErrors.find((e) => e.field === "attribute")?.message || "")}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <Select
              value={rule.operator}
              onValueChange={(value) => onChange("operator", value)}
            >
              <SelectTrigger
                className={hasError("operator") ? "border-destructive" : ""}
                data-testid={`select-operator-${index}`}
              >
                <SelectValue placeholder={t("selectOperator")}>
                  {rule.operator ? tConfig(rule.operator) : t("selectOperator")}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {config.operators.map((op) => (
                  <SelectItem key={op} value={op}>
                    {tConfig(op)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {hasError("operator") && (
              <div className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="w-3 h-3" />
                <span>{t(rowErrors.find((e) => e.field === "operator")?.message || "")}</span>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-1 relative">  {/* (1) Add relative positioning */}
            <Input
              value={displayValue}
              onChange={(e) => setDisplayValue(e.target.value)}
              placeholder={t("enterValue")}
              className={hasError("value") ? "border-destructive" : ""}
              data-testid={`input-value-${index}`}
            // Remove disabled - input stays responsive
            style={{ pointerEvents: isTranslating ? 'none' : 'auto' }}  // Blocks mouse/keyboard
            />
{/* (2) Overlay shows ONLY during translation */}
{isTranslating && (
    <div className="absolute inset-0 flex items-center justify-center bg-white backdrop-blur-sm rounded-md border z-10">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        Translating...
      </div>
    </div>
  )}

            {hasError("value") && (
              <div className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="w-3 h-3" />
                <span>{t(rowErrors.find((e) => e.field === "value")?.message || "")}</span>
              </div>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="col-span-4 flex flex-col gap-1 relative">  {/* (1) Add relative positioning */}
            <Input
              value={displayValue}
              onChange={(e) => setDisplayValue(e.target.value)}
              placeholder={t("enterValue")}
              className={hasError("value") ? "border-destructive" : ""}
              data-testid={`input-value-${index}`}
            //  Remove disabled - input stays responsive
            style={{ pointerEvents: isTranslating ? 'none' : 'auto' }}  // Blocks mouse/keyboard
            />
{/* (2) Overlay shows ONLY during translation */}
{isTranslating && (
    <div className="absolute inset-0 flex items-center justify-center bg-white backdrop-blur-sm rounded-md border z-10">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        Translating...
      </div>
    </div>
  )}
            {hasError("value") && (
              <div className="flex items-center gap-1 text-xs text-destructive">
                <AlertCircle className="w-3 h-3" />
                <span>{t(rowErrors.find((e) => e.field === "value")?.message || "")}</span>
              </div>
            )}
          </div>
        </>
      )
      }

      <Button
        variant="ghost"
        size="icon"
        onClick={onDelete}
        data-testid={`button-delete-${index}`}
      >
        <Trash2 className="w-4 h-4" />
      </Button>
    </div >
  );
}
