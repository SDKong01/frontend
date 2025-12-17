/**
 * KIMBALL Platform - AI Prompt Templates
 * 
 * Modular, reusable prompt templates for Claude AI.
 * Each prompt is optimized for specific data engineering tasks.
 */

/**
 * System prompt for all KIMBALL AI features
 */
export const KIMBALL_SYSTEM_PROMPT = `You are an expert data engineer specializing in:
- Enterprise data pipeline design
- Dimensional modeling (KIMBALL methodology)
- ETL/ELT transformations
- OLAP cube design
- Star schema and snowflake schema patterns
- Data quality and governance
- Business intelligence best practices

Provide concise, professional, production-ready responses optimized for enterprise use.`;

/**
 * Generate pipeline name from table name
 */
export function buildPipelineNamePrompt(tableName: string, columnNames: string[]): string {
  return `Generate a professional, concise pipeline name for a data engineering pipeline.

Table: ${tableName}
Sample columns: ${columnNames.slice(0, 10).join(", ")}

Requirements:
- Maximum 50 characters
- Professional business terminology
- Descriptive but concise
- Title case format
- Include "Pipeline" at the end

Return ONLY the pipeline name, nothing else.`;
}

/**
 * Generate pipeline description
 */
export function buildPipelineDescriptionPrompt(
  tableName: string,
  columnCount: number,
  measureCount: number,
  dimensionCount: number,
  hierarchyCount: number,
  transformationCount: number,
  completedSteps: string[]
): string {
  return `Generate a professional, enterprise-grade pipeline description.

Pipeline Details:
- Table: ${tableName}
- Total Columns: ${columnCount}
- Measures: ${measureCount}
- Dimensions: ${dimensionCount}
- Hierarchies: ${hierarchyCount}
- Transformations: ${transformationCount}
- Completed Steps: ${completedSteps.join(", ")}

Requirements:
- 1-2 sentences maximum (150 characters max)
- Professional, enterprise-grade language
- Mention key capabilities: ETL, dimensional modeling, OLAP cubes
- Include actual counts if > 0
- Focus on business value
- Do NOT include table technical name
- Do NOT use marketing jargon

Return ONLY the description text, nothing else.`;
}

/**
 * Auto-discover hierarchies from columns
 */
export function buildHierarchyDiscoveryPrompt(columns: Array<{ name: string; type: string }>): string {
  const columnList = columns.map(c => `${c.name} (${c.type})`).join("\n");

  return `Analyze these database columns and identify potential dimensional hierarchies for OLAP analysis.

Columns:
${columnList}

Identify hierarchies such as:
- Geographic (country → region → state → city)
- Product (category → subcategory → brand → product)
- Customer (segment → tier → account → customer)
- Time (year → quarter → month → week → day)
- Organizational (division → department → team → employee)

For each hierarchy found, return JSON format:
{
  "hierarchies": [
    {
      "name": "Geography",
      "caption": "Geographic Hierarchy",
      "levels": [
        {"name": "Country", "column": "country", "caption": "Country"},
        {"name": "Region", "column": "region", "caption": "Region"}
      ]
    }
  ]
}

Return ONLY valid JSON, no explanations.`;
}

/**
 * Detect ERD relationships
 */
export function buildRelationshipDetectionPrompt(
  tables: Array<{ name: string; columns: Array<{ name: string; type: string; isPrimaryKey?: boolean; isForeignKey?: boolean }> }>
): string {
  const tableDescriptions = tables
    .map(
      t => `Table: ${t.name}
Columns:
${t.columns.map(c => `  - ${c.name} (${c.type})${c.isPrimaryKey ? " [PK]" : ""}${c.isForeignKey ? " [FK]" : ""}`).join("\n")}`
    )
    .join("\n\n");

  return `Analyze these database tables and detect foreign key relationships for an entity relationship diagram.

${tableDescriptions}

Identify relationships based on:
1. Foreign key naming patterns (_id, _key suffixes)
2. Matching column names across tables
3. Primary key to foreign key relationships
4. Fact-to-dimension relationships (star schema)

For each relationship, return JSON format:
{
  "relationships": [
    {
      "from": "sales_fact",
      "to": "customer_dim",
      "fromColumn": "customer_id",
      "toColumn": "customer_id",
      "type": "many-to-one",
      "confidence": 0.95
    }
  ]
}

Return ONLY valid JSON, no explanations.`;
}

/**
 * Generate ERD tables from columns
 */
export function buildERDGenerationPrompt(
  tableName: string,
  columns: Array<{ name: string; type: string; isMeasure?: boolean }>
): string {
  const columnList = columns.map(c => `${c.name} (${c.type})${c.isMeasure ? " [MEASURE]" : ""}`).join("\n");

  return `Design an enterprise-grade entity relationship diagram (ERD) using dimensional modeling best practices (KIMBALL methodology).

Source Table: ${tableName}
Columns:
${columnList}

Create dimension and fact tables following these rules:
1. Separate measures into a fact table
2. Group related attributes into dimension tables
3. Use proper naming: {entity}_dim for dimensions, {table}_fact for facts
4. Add surrogate keys ({entity}_id for dimensions, {table}_key for facts)
5. Include foreign keys in fact table

Return JSON format:
{
  "tables": [
    {
      "name": "customer_dim",
      "type": "dimension",
      "columns": [
        {"name": "customer_id", "type": "Int32", "isPrimaryKey": true},
        {"name": "customer_name", "type": "String"}
      ]
    },
    {
      "name": "${tableName}_fact",
      "type": "fact",
      "columns": [
        {"name": "${tableName}_key", "type": "Int64", "isPrimaryKey": true},
        {"name": "customer_id", "type": "Int32", "isForeignKey": true},
        {"name": "sales_amount", "type": "Float64"}
      ]
    }
  ],
  "suggestions": [
    "Consider adding a time dimension",
    "Star schema detected: 1 fact, 3 dimensions"
  ]
}

Return ONLY valid JSON, no explanations.`;
}

/**
 * Optimize cube configuration
 */
export function buildCubeOptimizationPrompt(cubeConfig: any): string {
  return `Analyze this OLAP cube configuration and provide optimization recommendations.

Cube Configuration:
- Name: ${cubeConfig.name}
- Dimensions: ${cubeConfig.dimensions?.length || 0}
- Measures: ${cubeConfig.measures?.length || 0}
- Hierarchies: ${cubeConfig.hierarchies?.length || 0}
- Caching: ${cubeConfig.cache ? "enabled" : "disabled"}

Provide recommendations for:
1. Performance optimization
2. Usability improvements
3. Best practices compliance
4. Data quality issues

Return JSON format:
{
  "score": 85,
  "grade": "B",
  "recommendations": [
    {
      "id": "perf_001",
      "category": "performance",
      "severity": "medium",
      "title": "Enable caching",
      "description": "Cube caching is disabled",
      "impact": "Slower query performance",
      "recommendation": "Enable cube caching",
      "autoFixAvailable": true,
      "estimatedImpact": "50% faster queries"
    }
  ]
}

Return ONLY valid JSON, no explanations.`;
}

/**
 * Generate transformation SQL
 */
export function buildTransformationPrompt(
  tableName: string,
  columns: Array<{ name: string; type: string }>,
  stage: string
): string {
  return `Generate SQL transformation for ${stage} in a data pipeline (Bronze → Silver → Gold).

Source Table: bronze.${tableName}
Target Table: ${stage}.${tableName}
Columns: ${columns.map(c => `${c.name} (${c.type})`).join(", ")}

Generate appropriate SQL for ${stage}:
- Stage1: Type conversion and data cleansing
- Stage2: Change data capture (CDC) for current records
- Stage3: Dimension table creation
- Stage4: Fact table with denormalized K-Table

Return ONLY the SQL statement, no explanations or markdown.`;
}

