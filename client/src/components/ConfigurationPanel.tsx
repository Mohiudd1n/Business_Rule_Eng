import { useState } from "react";
import { Configuration } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Settings } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

interface ConfigurationPanelProps {
  config: Configuration;
  onChange: (config: Configuration) => void;
}

export function ConfigurationPanel({
  config,
  onChange,
}: ConfigurationPanelProps) {
  const { t, tConfig } = useLanguage();
  const [newObject, setNewObject] = useState("");
  const [newAttribute, setNewAttribute] = useState("");
  const [selectedObject, setSelectedObject] = useState("");
  const [newOperator, setNewOperator] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const addObject = () => {
    if (newObject && !config.objects.includes(newObject)) {
      onChange({
        ...config,
        objects: [...config.objects, newObject],
        attributes: { ...config.attributes, [newObject]: [] },
      });
      setNewObject("");
    }
  };

  const removeObject = (obj: string) => {
    const newAttributes = { ...config.attributes };
    delete newAttributes[obj];
    onChange({
      ...config,
      objects: config.objects.filter((o) => o !== obj),
      attributes: newAttributes,
    });
  };

  const addAttribute = () => {
    if (selectedObject && newAttribute) {
      const currentAttrs = config.attributes[selectedObject] || [];
      if (!currentAttrs.includes(newAttribute)) {
        onChange({
          ...config,
          attributes: {
            ...config.attributes,
            [selectedObject]: [...currentAttrs, newAttribute],
          },
        });
        setNewAttribute("");
      }
    }
  };

  const removeAttribute = (obj: string, attr: string) => {
    onChange({
      ...config,
      attributes: {
        ...config.attributes,
        [obj]: config.attributes[obj].filter((a) => a !== attr),
      },
    });
  };

  const addOperator = () => {
    if (newOperator && !config.operators.includes(newOperator)) {
      onChange({
        ...config,
        operators: [...config.operators, newOperator],
      });
      setNewOperator("");
    }
  };

  const removeOperator = (op: string) => {
    onChange({
      ...config,
      operators: config.operators.filter((o) => o !== op),
    });
  };

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="border-l-4 border-l-primary">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover-elevate">
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              {t("configuration")}
            </CardTitle>
          </CardHeader>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <h3 className="text-sm font-medium">{t("objects")}</h3>
              <div className="flex gap-2">
                <Input
                  value={newObject}
                  onChange={(e) => setNewObject(e.target.value)}
                  placeholder={t("addObject")}
                  onKeyDown={(e) => e.key === "Enter" && addObject()}
                  data-testid="input-new-object"
                />
                <Button
                  size="icon"
                  onClick={addObject}
                  data-testid="button-add-object"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {config.objects.map((obj) => (
                  <Badge key={obj} variant="secondary" className="gap-1">
                    {tConfig(obj)}
                    <button
                      onClick={() => removeObject(obj)}
                      className="hover-elevate rounded-full"
                      data-testid={`button-remove-object-${obj}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium">{t("attributes")}</h3>
              <select
                value={selectedObject}
                onChange={(e) => setSelectedObject(e.target.value)}
                className="w-full h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                data-testid="select-object-for-attribute"
              >
                <option value="">{t("selectObject")}</option>
                {config.objects.map((obj) => (
                  <option key={obj} value={obj}>
                    {tConfig(obj)}
                  </option>
                ))}
              </select>
              {selectedObject && (
                <>
                  <div className="flex gap-2">
                    <Input
                      value={newAttribute}
                      onChange={(e) => setNewAttribute(e.target.value)}
                      placeholder={t("addAttribute")}
                      onKeyDown={(e) => e.key === "Enter" && addAttribute()}
                      data-testid="input-new-attribute"
                    />
                    <Button
                      size="icon"
                      onClick={addAttribute}
                      data-testid="button-add-attribute"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {config.attributes[selectedObject]?.map((attr) => (
                      <Badge key={attr} variant="secondary" className="gap-1">
                        {tConfig(attr)}
                        <button
                          onClick={() => removeAttribute(selectedObject, attr)}
                          className="hover-elevate rounded-full"
                          data-testid={`button-remove-attribute-${attr}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="space-y-3">
              <h3 className="text-sm font-medium">{t("operators")}</h3>
              <div className="flex gap-2">
                <Input
                  value={newOperator}
                  onChange={(e) => setNewOperator(e.target.value)}
                  placeholder={t("addOperator")}
                  onKeyDown={(e) => e.key === "Enter" && addOperator()}
                  data-testid="input-new-operator"
                />
                <Button
                  size="icon"
                  onClick={addOperator}
                  data-testid="button-add-operator"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {config.operators.map((op) => (
                  <Badge key={op} variant="secondary" className="gap-1">
                    {tConfig(op)}
                    <button
                      onClick={() => removeOperator(op)}
                      className="hover-elevate rounded-full"
                      data-testid={`button-remove-operator-${op}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}
