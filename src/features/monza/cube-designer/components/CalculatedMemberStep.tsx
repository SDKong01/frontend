import React, { useEffect, useState, useMemo, useRef } from "react";
import { motion } from "framer-motion";
import { Plus, Trash, AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { CubeDefinition } from "@/types/monza/monza";
import { DatabaseColumn } from "@/types/database";
import { useCubeDesign } from "@/hooks/monza/useCubeDesign";
import { Textarea } from "@/components/ui/textarea";

// --- Enhanced MDX Validation ---
export const validateFormula = (
  formula: string,
  availableMeasures: string[] = [],
  calculatedMembers: string[] = []
): { isValid: boolean; error?: string } => {
  if (!formula || formula.trim() === "") {
    return { isValid: true };
  }

  const trimmed = formula.trim();

  // ✅ 1. Brackets & parentheses balance
  const openB = (trimmed.match(/\[/g) || []).length;
  const closeB = (trimmed.match(/\]/g) || []).length;
  const openP = (trimmed.match(/\(/g) || []).length;
  const closeP = (trimmed.match(/\)/g) || []).length;

  if (openB !== closeB) return { isValid: false, error: "Unbalanced brackets [ ]" };
  if (openP !== closeP) return { isValid: false, error: "Unbalanced parentheses ( )" };

  // ✅ 2. Invalid operator sequences (++, **, //)
  if (/[\+\-\*\/]{2,}/.test(trimmed))
    return { isValid: false, error: "Invalid operator sequence (e.g., ++ or **)" };

  // ✅ 3. Operator position check
  if (/^[\+\*\/]/.test(trimmed) || /[\+\-\*\/]$/.test(trimmed))
    return { isValid: false, error: "Formula cannot start or end with an operator" };

  // ✅ 4. Allowed characters
  const validChars = /^[\[\]\(\)\w\s\.\+\-\*\/\=\<\>\!%\,]+$/i.test(trimmed);
  if (!validChars) return { isValid: false, error: "Contains invalid characters" };

  // ✅ 5. Check for [Dimension].[Hierarchy] pattern (common in MDX)
  const badRefs = trimmed.match(/\[[^\]]+\]\.[^\[]/g);
  if (badRefs && !/\[Measures\]\./.test(trimmed)) {
    return { isValid: false, error: "Invalid member reference — expected [Measures].[Name]" };
  }

  // ✅ 6. Validate measure references exist
  const measurePattern = /\[Measures\]\.\[([^\]]+)\]/g;
  const referencedMeasures: string[] = [];
  let measureMatch;
  
  while ((measureMatch = measurePattern.exec(trimmed)) !== null) {
    const measureName = measureMatch[1];
    referencedMeasures.push(measureName);
  }

  // Check if all referenced measures exist in available measures or calculated members
  const allAvailableNames = [...availableMeasures, ...calculatedMembers];
  for (const refMeasure of referencedMeasures) {
    if (!allAvailableNames.includes(refMeasure)) {
      return { 
        isValid: false, 
        error: `Measure "${refMeasure}" does not exist. It may have been renamed or deleted.` 
      };
    }
  }

  // ✅ 7. MDX function syntax (e.g., IIF, SUM, AVG, COUNT)
  const mdxFunctions = ["IIF", "SUM", "AVG", "COUNT", "MAX", "MIN", "COALESCEEMPTY"];
  const funcPattern = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
  let match;
  while ((match = funcPattern.exec(trimmed)) !== null) {
    const funcName = match[1].toUpperCase();
    if (!mdxFunctions.includes(funcName)) {
      return { isValid: false, error: `Unknown or unsupported MDX function: "${funcName}"` };
    }
  }

  // ✅ 8. IIF syntax check (basic structural check)
  if (/IIF\s*\(/i.test(trimmed)) {
    const iifCount = (trimmed.match(/IIF\s*\(/gi) || []).length;
    const commas = (trimmed.match(/,/g) || []).length;
    if (iifCount > 0 && commas < 2) {
      return { isValid: false, error: "Incomplete IIF() statement (requires 3 arguments)" };
    }
  }

  // ✅ 9. Divide-by-zero unsafe pattern
  if (/\/\s*\[Measures\]\.\[.*?Sales.*?\]/i.test(trimmed) && !/IIF/i.test(trimmed)) {
    return { isValid: false, error: "Possible divide-by-zero detected. Use IIF() to handle zero denominators." };
  }

  // ✅ 10. Looks valid
  return { isValid: true };
};


export type CalculatedMemberErrors = {
  [memberId: string]: {
    name?: string;
    formula?: string;
  };
};

interface CalculatedMemberStepProps {
  cubeDefinition: CubeDefinition;
  setCubeDefinition: React.Dispatch<React.SetStateAction<CubeDefinition>>;
  sourceColumns: DatabaseColumn[];
  setEditingCalculatedMember?: React.Dispatch<React.SetStateAction<string | null>>;
  calculatedMemberErrors?: CalculatedMemberErrors;
}

export const CalculatedMemberStep: React.FC<CalculatedMemberStepProps> = ({
  cubeDefinition,
  setCubeDefinition,
  setEditingCalculatedMember,
  calculatedMemberErrors = {},
}) => {

  const { addCalculatedMember, updateCalculatedMember, deleteCalculatedMember } =
    useCubeDesign({ cubeDefinition, setCubeDefinition, setEditingCalculatedMember });

  const availableMeasures = useMemo(
    () => cubeDefinition.measures.map((m) => m.name),
    [cubeDefinition.measures]
  );

  const [formulaValidations, setFormulaValidations] = useState<
    Record<string, { isValid: boolean; error?: string }>
  >({});

  const formulaRefs = useRef<Record<string, HTMLTextAreaElement | null>>({});

  const handleFormulaChange = (id: string, formula: string) => {
    updateCalculatedMember(id, { formula });
    
    // Get all calculated members except the current one being edited
    const otherCalculatedMembers = cubeDefinition.calculatedMember
      .filter((cm) => cm.id !== id && cm.name.trim() !== "")
      .map((cm) => cm.name);
    
    const validation = validateFormula(formula, availableMeasures, otherCalculatedMembers);
    setFormulaValidations((prev) => ({ ...prev, [id]: validation }));
  };

  useEffect(() => {
    if (!cubeDefinition?.calculatedMember) return;

    const vals: Record<string, { isValid: boolean; error?: string }> = {};
    cubeDefinition.calculatedMember.forEach((cm) => {
      // Get all other calculated members (excluding current one)
      const otherCalculatedMembers = cubeDefinition.calculatedMember
        .filter((c) => c.id !== cm.id && c.name.trim() !== "")
        .map((c) => c.name);
      
      vals[cm.id] = validateFormula(cm.formula, availableMeasures, otherCalculatedMembers);
    });
    setFormulaValidations(vals);
  }, [cubeDefinition.calculatedMember, cubeDefinition.measures, availableMeasures]);

  const insertAtCursor = (id: string, textToInsert: string) => {
    const textarea = formulaRefs.current[id];
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const current = textarea.value;
    const newText =
      current.substring(0, start) + textToInsert + current.substring(end);
    handleFormulaChange(id, newText);

    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = start + textToInsert.length;
    }, 10);
  };

  const insertMeasure = (id: string, value: string) => {
    const [category, name] = value.split(":");
  const cleanName = name.replace(/\s*\(.*?\)\s*/g, "").trim();
  insertAtCursor(id, `[${category}].[${cleanName}]`);
  };

  const insertOperator = (id: string, op: string) => {
    insertAtCursor(id, ` ${op} `);
  };

  const formatStringOptions = ["#,##0.00", "Percent", "#,###", "$#,##0.00", "0.00%"];

  // Check if there are any invalid measure references
  const hasInvalidReferences = useMemo(() => {
    return Object.values(formulaValidations).some(
      (v) => !v.isValid && v.error?.includes("does not exist")
    );
  }, [formulaValidations]);

  const invalidMemberCount = useMemo(() => {
    return Object.values(formulaValidations).filter(
      (v) => !v.isValid && v.error?.includes("does not exist")
    ).length;
  }, [formulaValidations]);

  return (
    <motion.div key="calculatedMember" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">Calculated Member</h2>
          <p className="text-sm text-gray-600 mt-1">
            Create and manage calculated measures using formulas and existing measures.
          </p>
        </div>
        <Button
          onClick={addCalculatedMember}
          disabled={
            cubeDefinition.calculatedMember.length > 0 &&
            (
              !cubeDefinition.calculatedMember.at(-1)?.name.trim() ||
              !cubeDefinition.calculatedMember.at(-1)?.formula.trim()
            )
          }
          className={`${cubeDefinition.calculatedMember.length > 0 &&
              (
                !cubeDefinition.calculatedMember.at(-1)?.name.trim() ||
                !cubeDefinition.calculatedMember.at(-1)?.formula.trim()
              )
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-teal-600 hover:bg-teal-700 text-white"
            }`}
        >
          <Plus className="w-4 h-4 mr-1" /> Add Member
        </Button>

      </div>

      {/* Invalid Measure Reference Warning */}
      {hasInvalidReferences && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 inline mr-2 text-red-600" />
          <strong>Warning:</strong> {invalidMemberCount} calculated {invalidMemberCount === 1 ? "member" : "members"} 
          {invalidMemberCount === 1 ? " contains" : " contain"} references to measures that no longer exist. 
          Please update the formulas below to fix the errors.
        </div>
      )}

      {/* Empty Info */}
      {availableMeasures.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
          <AlertCircle className="w-4 h-4 inline mr-2 text-yellow-600" />
          Please create measures in Step 3 before adding calculated members.
        </div>
      )}

      {/* Member Cards */}
      <div className="grid grid-cols-1 gap-6">
        {[...cubeDefinition.calculatedMember].slice().reverse().map((cm) => {
          const validation = formulaValidations[cm.id] || { isValid: true };
          const memberError = calculatedMemberErrors[cm.id] || {};
          const hasNameError = Boolean(memberError.name);
          const hasFormulaError = Boolean(memberError.formula);

          return (
            <Card key={cm.id} className="rounded-xl border border-gray-200 shadow-sm">
              <CardContent className="space-y-4">
                {/* Name + Delete */}
                <div className="grid grid-cols-1 md:grid-cols-12 items-end gap-4">
                  <div className="md:col-span-6">
                    <Label>Calculated Member Name *</Label>
                    <Input
                      value={cm.name}
                      onChange={(e) =>
                        updateCalculatedMember(cm.id, { name: e.target.value })
                      }
                      placeholder="e.g., Gross Profit"
                      className={`mt-1 ${hasNameError ? "border-red-500 focus:border-red-500" : ""}`}
                    />
                    {hasNameError && (
                      <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {memberError.name}
                      </p>
                    )}
                  </div>
                  <div className="md:col-span-6 flex justify-end pb-10">
                    <Button
                      onClick={() => deleteCalculatedMember(cm.id)}
                      variant="outline"
                      className="border-red-600 text-red-600 hover:bg-red-50"
                    >
                      <Trash className="w-4 h-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>

                {/* Controls */}
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                    {/* Measures */}
                    <div className="md:col-span-5">
                      <Label>Available Measures</Label>
                      <Select onValueChange={(v) => insertMeasure(cm.id, v)}>
                        <SelectTrigger className="w-full h-10 bg-white mt-1 border border-gray-300 rounded-md text-sm">
                          <SelectValue placeholder="Select measure..." />
                        </SelectTrigger>
                        <SelectContent>
                          <div className="px-2 py-1 text-xs text-gray-500">Measures</div>
                          {cubeDefinition.measures.map((m) => (
                            <SelectItem key={`m-${m.name}`} value={`Measures:${m.name}`}>
                              {m.name}
                            </SelectItem>
                          ))}
                          {cubeDefinition.calculatedMember.length > 1 && (
                            <>
                              <div className="px-2 py-1 text-xs text-gray-500 mt-2">
                                Calculated Members
                              </div>
                              {cubeDefinition.calculatedMember
                                .filter((c) => {
                                  const currentIndex = cubeDefinition.calculatedMember.findIndex((x) => x.id === cm.id);
                                  const itemIndex = cubeDefinition.calculatedMember.findIndex((x) => x.id === c.id);
                                  return itemIndex < currentIndex && c.name.trim() !== "" && c.id !== cm.id;
                                })
                                .map((c) => (
                                  <SelectItem key={`cm-${c.name}`} value={`Measures:${c.name}`}>
                                    {c.name}
                                  </SelectItem>
                                ))}
                            </>
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Operators */}
                    <div className="md:col-span-3">
                      <Label>Operators</Label>
                      <div className="flex gap-2 mt-1">
                        {["+", "-", "*", "/"].map((op) => (
                          <Button
                            key={op}
                            variant="outline"
                            size="sm"
                            onClick={() => insertOperator(cm.id, op)}
                            className="h-10 w-10 font-mono border-gray-300"
                          >
                            {op}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Format String */}
                    <div className="md:col-span-2">
                      <Label>Format String</Label>
                      <Select
                        value={cm.formatString}
                        onValueChange={(val) =>
                          updateCalculatedMember(cm.id, { formatString: val })
                        }
                      >
                        <SelectTrigger className="w-full h-10 mt-1 bg-white border border-gray-300 rounded-md text-sm">
                          <SelectValue placeholder="Select format" />
                        </SelectTrigger>
                        <SelectContent>
                          {formatStringOptions.map((f) => (
                            <SelectItem key={f} value={f}>
                              {f}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Solve Order */}
                    <div className="md:col-span-2">
                      <Label>Solve Order</Label>
                      <Input
                        type="number"
                        value={cm.solveOrder}
                        onChange={(e) =>
                          updateCalculatedMember(cm.id, { solveOrder: e.target.value })
                        }
                        placeholder="1"
                        className="mt-1 h-10 text-sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Formula Textarea */}
                <div>
                  <Label>Formula *</Label>
                  <div className="relative mt-1">
                    <Textarea
                      ref={(el) => { formulaRefs.current[cm.id] = el }}
                      value={cm.formula}
                      onChange={(e) => handleFormulaChange(cm.id, e.target.value)}
                      placeholder="[Measures].[Sales] - [Measures].[Cost]"
                      rows={3}
                      className={`w-full font-mono text-sm border rounded-md p-2 resize-y ${!validation.isValid || hasFormulaError ? "border-red-500" : ""
                        }`}
                    />
                    <div className="absolute right-2 top-1 flex gap-1 items-center">
                      {cm.formula && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleFormulaChange(cm.id, "")}
                          className="text-gray-500 hover:text-red-600"
                        >
                          <XCircle className="w-4 h-4" />
                        </Button>
                      )}
                      {cm.formula && (
                        (validation.isValid && !hasFormulaError) ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        ) : (
                          <AlertCircle className="w-4 h-4 text-red-600" />
                        )
                      )}
                    </div>
                  </div>
                  {(!validation.isValid || hasFormulaError) && (
                    <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      {hasFormulaError ? memberError.formula : validation.error}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Guidelines */}
      <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">
          💡 Formula Guidelines
        </h3>
        <ul className="text-xs text-gray-600 list-disc list-inside space-y-1">
          <li>Use +, -, *, / for arithmetic operations.</li>
          <li>Reference measures as [Measures].[MeasureName].</li>
          <li>Use parentheses () to define calculation order.</li>
        </ul>
      </div>
    </motion.div>
  );
};
