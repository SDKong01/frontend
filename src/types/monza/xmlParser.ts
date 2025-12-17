export interface ParsedXMLNode {
  name: string;
  attributes?: Record<string, string>;
  children?: ParsedXMLNode[];
  textContent?: string | null;
}

export interface ParsedCube {
  name: string;
  tableName?: string;
  schemaName?: string;
  dimensions: ParsedDimension[];
  measures: ParsedMeasure[];
  calculations?: ParsedCalculation[];
  metadata?: Record<string, any>;
}

export interface ParsedDimension {
  name: string;
  type?: string;
  hierarchies: ParsedHierarchy[];
  description?: string;
}

export interface ParsedHierarchy {
  name?: string;
  hasAll?: boolean;
  allMemberName?: string;
  levels: ParsedLevel[];
}

export interface ParsedLevel {
  name: string;
  column: string;
  uniqueMembers?: boolean;
  type?: string;
  properties?: ParsedProperty[];
}

export interface ParsedProperty {
  name: string;
  column: string;
  type?: string;
}

export interface ParsedMeasure {
  name: string;
  column: string;
  aggregator: string;
  formatString?: string;
  description?: string;
}

export interface ParsedCalculation {
  name: string;
  formula: string;
  dimension?: string;
  type: "calculated_member" | "named_set";
}
