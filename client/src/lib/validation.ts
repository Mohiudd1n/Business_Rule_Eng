import { Rule, Configuration } from "@shared/schema";

export interface ValidationError {
  ruleIndex: number;
  field: string;
  message: string;
}

export function validateRules(
  rules: Rule[],
  config: Configuration
): ValidationError[] {
  const errors: ValidationError[] = [];

  if (rules.length === 0) {
    return errors;
  }

  if (rules[0].keyword !== "if") {
    errors.push({
      ruleIndex: 0,
      field: "keyword",
      message: "errorMustStartWithIf",
    });
  }

  if (rules[rules.length - 1].keyword !== "then") {
    errors.push({
      ruleIndex: rules.length - 1,
      field: "keyword",
      message: "errorMustEndWithThen",
    });
  }

  rules.forEach((rule, index) => {
    if (!rule.keyword) {
      errors.push({
        ruleIndex: index,
        field: "keyword",
        message: "errorRequired",
      });
    }

    if (rule.keyword !== "then") {
      if (!rule.object) {
        errors.push({
          ruleIndex: index,
          field: "object",
          message: "errorRequired",
        });
      }

      if (!rule.attribute) {
        errors.push({
          ruleIndex: index,
          field: "attribute",
          message: "errorRequired",
        });
      }

      if (!rule.operator) {
        errors.push({
          ruleIndex: index,
          field: "operator",
          message: "errorRequired",
        });
      }

      if (!rule.value) {
        errors.push({
          ruleIndex: index,
          field: "value",
          message: "errorRequired",
        });
      }

      if (
        rule.object &&
        rule.attribute &&
        config.attributes[rule.object] &&
        !config.attributes[rule.object].includes(rule.attribute)
      ) {
        errors.push({
          ruleIndex: index,
          field: "attribute",
          message: "errorInvalidCombination",
        });
      }
    } else {
      if (!rule.value) {
        errors.push({
          ruleIndex: index,
          field: "value",
          message: "errorRequired",
        });
      }
    }
  });

  return errors;
}

export function rulesToDSL(rules: Rule[]): string {
  return rules
    .map((rule) => {
      const keyword =
        rule.keyword === "if"
          ? "If"
          : rule.keyword === "and_if"
            ? "And if"
            : rule.keyword === "or_if"
              ? "Or if"
              : "Then";

      let prefix = "";
      if (rule.keyword === "if" && rule.ruleName) {
        prefix = `// Rule Name: ${rule.ruleName}\n`;
      }

      if (rule.keyword === "then") {
        return `${prefix}${keyword} ${rule.value}`;
      }

      return `${prefix}${keyword} "${escapeValue(rule.object)}" "${escapeValue(rule.attribute)}" "${escapeValue(rule.operator)}" "${escapeValue(rule.value)}"`;
    })
    .join("\n");
}
function escapeValue(value: string): string {
  // Escape quotes and backslashes
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}
export function parseDSL(dsl: string): Rule[] {
  const lines = dsl.split("\n").filter((line) => line.trim());
  const parsedRules: Rule[] = [];
  let nextRuleName: string | undefined = undefined;

  lines.forEach((line, index) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("// Rule Name:")) {
      nextRuleName = trimmed.substring(13).trim();
      return;
    }
    if (trimmed.startsWith("//")) return; // skip other comments

    let keyword: Rule["keyword"] = "if";
    let rest = trimmed;

    if (trimmed.toLowerCase().startsWith("then")) {
      keyword = "then";
      rest = trimmed.substring(4).trim();
      parsedRules.push({
        id: `rule-${Date.now()}-${index}`,
        keyword,
        object: "",
        attribute: "",
        operator: "",
        value: rest,
      });
      return;
    } else if (trimmed.toLowerCase().startsWith("and if")) {
      keyword = "and_if";
      rest = trimmed.substring(6).trim();
    } else if (trimmed.toLowerCase().startsWith("or if")) {
      keyword = "or_if";
      rest = trimmed.substring(5).trim();
    } else if (trimmed.toLowerCase().startsWith("if")) {
      keyword = "if";
      rest = trimmed.substring(2).trim();
    }

    const objectMatch = rest.match(/"([^"]+)"/);
    const attributeMatch = rest.match(/"([^"]+)"\s+"([^"]+)"/);
    const operatorMatch = rest.match(/"([^"]+)"\s+"([^"]+)"\s+"([^"]+)"/);
    const valueMatch = rest.match(/"([^"]+)"\s+"([^"]+)"\s+"([^"]+)"\s+"([^"]+)"/);

    const object = objectMatch ? unescapeValue(objectMatch[1]) : "";
    const attribute = attributeMatch ? unescapeValue(attributeMatch[2]) : "";
    const operator = operatorMatch ? unescapeValue(operatorMatch[3]) : "";
    const value = valueMatch ? unescapeValue(valueMatch[4]) : "";

    const rule: Rule = {
      id: `rule-${Date.now()}-${index}`,
      keyword,
      object,
      attribute,
      operator,
      value,
    };
    if (keyword === "if" && nextRuleName) {
      rule.ruleName = nextRuleName;
      nextRuleName = undefined;
    }
    parsedRules.push(rule);
  });
  return parsedRules;
}
// CHANGE 3: Add companion unescape function (matches escapeValue)
function unescapeValue(value: string): string {
  return value.replace(/\\"/g, '"').replace(/\\\\/g, '\\');
}
