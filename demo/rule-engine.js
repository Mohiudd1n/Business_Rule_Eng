/**
 * Standalone Business Rule Engine
 * Highly modular for reuse in other websites or backends.
 */
class RuleEngine {
    constructor() {
        this.rules = [];
    }

    /**
     * Parses a simple text-based DSL into executable AST/objects.
     * Supports format: "if <field> <operator> <value> then <field> = <value>"
     * Example: "if age > 70 then Wheelchair = 'assigned'"
     */
    parse(ruleText) {
        // Strip out the initial "// === DEPARTMENT..." and "// CONFIG: ..." strings from the editor
        const lines = ruleText.split(/\r?\n/)
            .map(l => l.trim())
            .filter(l => l.length > 0 && !l.startsWith('//'));

        let pendingCondition = null;

        for (const line of lines) {
            // Check for Editor's DSL Output Format: 'If "object" "attribute" "operator" "value"'
            const editorIfRegex = /^If\s+"([^"]*)"\s+"([^"]*)"\s+"([^"]*)"\s+"([^"]*)"$/i;
            const editorIfMatch = line.match(editorIfRegex);

            if (editorIfMatch) {
                // Ignore the object (editorIfMatch[1]) since demo data is flat
                pendingCondition = {
                    field: editorIfMatch[2].trim(),
                    operator: editorIfMatch[3].trim(),
                    value: this.parseValue(editorIfMatch[4].trim()),
                    rawIfLine: line
                };
                continue;
            }

            // Check for Editor's DSL Output Format: 'Then <action>'
            const editorThenRegex = /^Then\s+(.+?)\s*=\s*(.+)$/i;
            const editorThenMatch = line.match(editorThenRegex);

            if (pendingCondition && editorThenMatch) {
                this.rules.push({
                    condition: pendingCondition,
                    action: {
                        field: editorThenMatch[1].trim(),
                        value: this.parseValue(editorThenMatch[2].trim())
                    },
                    rawText: pendingCondition.rawIfLine + " \n " + line
                });
                pendingCondition = null;
                continue;
            }

            // Fallback: Custom one-liner format "if age > 70 then Wheelchair = 'assigned'"
            const oneLinerRegex = /^if\s+(.+?)\s+then\s+(.+)$/i;
            const match = line.match(oneLinerRegex);

            if (match) {
                const conditionStr = match[1].trim();
                const actionStr = match[2].trim();

                // Parse condition: e.g. "age > 70"
                const condRegex = /^(.+?)\s*(>=|<=|>|<|==|!=|=)\s*(.+)$/;
                const condMatch = conditionStr.match(condRegex);

                // Parse action: e.g. "Wheelchair = 'assigned'"
                const actionRegex = /^(.+?)\s*=\s*(.+)$/;
                const actMatch = actionStr.match(actionRegex);

                if (condMatch && actMatch) {
                    this.rules.push({
                        condition: {
                            field: condMatch[1].trim(),
                            operator: condMatch[2].trim(),
                            value: this.parseValue(condMatch[3].trim())
                        },
                        action: {
                            field: actMatch[1].trim(),
                            value: this.parseValue(actMatch[2].trim())
                        },
                        rawText: line
                    });
                } else {
                    console.warn("Could not parse condition or action properly:", line);
                }
            } else {
                console.warn("Invalid rule format, missing 'if ... then ...':", line);
            }
        }
    }

    /**
     * Converts a string representation of a value into the primitive type
     */
    parseValue(val) {
        // Handle string quotes
        if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
            return val.slice(1, -1);
        }
        // Handle numbers
        if (!isNaN(val)) {
            return Number(val);
        }
        // Handle booleans
        if (val.toLowerCase() === 'true') return true;
        if (val.toLowerCase() === 'false') return false;

        return val;
    }

    /**
     * Evaluates a single condition against a row payload
     */
    evaluateCondition(condition, dataPayload) {
        // The value from our dataset object
        const dataValue = dataPayload[condition.field];
        if (dataValue === undefined) return false;

        switch (condition.operator) {
            case '>': return dataValue > condition.value;
            case '<': return dataValue < condition.value;
            case '>=': return dataValue >= condition.value;
            case '<=': return dataValue <= condition.value;
            case '==':
            case '=': return dataValue == condition.value;
            case '!=': return dataValue != condition.value;
            default: return false;
        }
    }

    /**
     * Apply loaded rules against an array of payload objects
     * @param {Array<Object>} dataset 
     * @returns {Array<Object>} A new updated dataset mapped with effects
     */
    applyRules(dataset) {
        return dataset.map(row => {
            // Shallow clone row to avoid destructive mutations by default
            let newRow = { ...row };

            for (const rule of this.rules) {
                if (this.evaluateCondition(rule.condition, newRow)) {
                    // Action application
                    newRow[rule.action.field] = rule.action.value;
                }
            }
            return newRow;
        });
    }

    /**
     * Retrieve current rules
     */
    getRules() {
        return this.rules;
    }

    /**
     * Flushes currently loaded rules
     */
    clearRules() {
        this.rules = [];
    }
}

// Support for both browser (<script>) and Node.js environments
if (typeof module !== 'undefined' && module.exports) {
    module.exports = RuleEngine;
} else if (typeof window !== 'undefined') {
    window.RuleEngine = RuleEngine;
}
