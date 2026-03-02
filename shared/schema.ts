import { z } from "zod";

export const ruleSchema = z.object({
  id: z.string(),
  keyword: z.enum(["if", "and_if", "or_if", "then"]),
  object: z.string(),
  attribute: z.string(),
  operator: z.string(),
  value: z.string(),
  valueAr: z.string().optional(),
  ruleName: z.string().optional(),
});

export const configurationSchema = z.object({
  objects: z.array(z.string()),
  attributes: z.record(z.string(), z.array(z.string())),
  operators: z.array(z.string()),
});

export type Rule = z.infer<typeof ruleSchema>;
export type Configuration = z.infer<typeof configurationSchema>;

export const defaultConfiguration: Configuration = {
  objects: ["candidate", "city", "document", "patient"],
  attributes: {
    candidate: ["age", "name", "experience"],
    city: ["name", "population", "country"],
    document: ["status", "type", "category"],
    patient: ["age", "condition", "Wheelchair"],
  },
  operators: ["<=", ">=", "=", "is", "contains", ">", "<", "!="],
};
