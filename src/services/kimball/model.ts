/**
 * Model Service - Dimensional modeling and ERD operations
 *
 * BACKEND: READ-ONLY (can analyze, generate SQL)
 * CLIENT: Executes all write operations (simulated)
 */

import { apiClient } from "@/services/kimball/api";
import { localModelStorage } from "@/lib/wizardStorage";

export const modelService = {
  /**
   * Generate ERD with AI (tries AI first, falls back to rule-based)
   */
  async generateERDWithAI(pipelineId: string) {
    try {
      // Get Stage2 execution data (we analyze Stage2 tables for ERD)
      const stage2Key = `kimball_wizard_v4_execution_stage2_${pipelineId}`;
      const stage2Data = localStorage.getItem(stage2Key);

      if (!stage2Data) {
        throw new Error("No Stage2 execution data - execute Stage2 first! Backend analyzes *_stage2 tables.");
      }

      const stage2 = JSON.parse(stage2Data);

      if (!stage2.table_details || stage2.table_details.length === 0) {
        throw new Error("No tables in Stage2 execution!");
      }
      // Extract Stage2 table names (these will have _stage2 suffix)
      const stage2Tables = stage2.table_details.map((t: any) => t.name);

      // Call backend with actual Stage2 tables from execution
      const response: any = await apiClient.post("/api/v1/model/erd/analyze", {
        schema_name: "silver",
        tables: stage2Tables, // Use actual tables from Stage2 execution
        min_confidence: 0.8,
      });

      // Check if relationships are nested in metadata
      if (response.metadata) {
      }

      // Backend returns tables_analyzed (string array), but we need full table objects
      // Check if backend provides metadata with table details
      let tablesWithDetails = [];

      if (response.metadata && response.metadata.tables) {

        // Check if it's an object (dict) or array
        if (Array.isArray(response.metadata.tables)) {
          tablesWithDetails = response.metadata.tables;
        } else if (typeof response.metadata.tables === "object") {
          // Convert object to array
          tablesWithDetails = Object.values(response.metadata.tables);
        }
      }

      if (tablesWithDetails.length === 0 && response.tables_analyzed) {

        // Get discovery metadata (has column information!)
        const discoveryKey = `kimball_wizard_v4_discovery_${pipelineId}`;
        const discoveryData = localStorage.getItem(discoveryKey);

        tablesWithDetails = response.tables_analyzed.map((tableName: string) => {
          const baseTableName = tableName.replace("_stage2", "").replace("_stage1", "");
          let columns: any[] = [];

          // Get columns from discovery metadata
          if (discoveryData) {
            const discovery = JSON.parse(discoveryData);
            const tableColumns = discovery.filter((item: any) => item.original_table === baseTableName || item.new_table === baseTableName);

            columns = tableColumns.map((item: any) => ({
              name: item.new_column || item.original_column,
              type: item.inferred_type || "String",
              isPrimaryKey: item.new_column?.includes("_key") || item.new_column?.includes("_id") || false,
              isForeignKey: (item.new_column?.includes("_key") && !item.new_column?.endsWith("_sk")) || false,
            }));
          }

          return {
            name: tableName,
            type: tableName.includes("fact") || tableName.includes("_fact") ? "FACT" : "DIMENSION",
            columns: columns,
          };
        });
      }

      // Extract relationships from backend response
      // Backend might return relationships in different locations
      let rawRelationships = [];

      if (response.relationships && Array.isArray(response.relationships)) {
        rawRelationships = response.relationships;
      } else if (response.metadata?.relationships && Array.isArray(response.metadata.relationships)) {
        rawRelationships = response.metadata.relationships;
      }

      if (rawRelationships.length > 0) {
      }

      // Transform backend format to frontend format
      // Backend uses: { table1, column1, table2, column2, ... }
      // Frontend expects: { from_table, from_column, to_table, to_column, ... }
      const relationships = rawRelationships.map((rel: any) => {
        // Backend format uses table1/column1, table2/column2
        // Transform to from_table/from_column, to_table/to_column for ERD diagram
        return {
          from_table: rel.table1 || rel.from_table || rel.from || "",
          from_column: rel.column1 || rel.from_column || rel.key || "",
          to_table: rel.table2 || rel.to_table || rel.to || "",
          to_column: rel.column2 || rel.to_column || rel.key || "",
          relationship_type: rel.relationship_type || "foreign_key",
          confidence: rel.join_confidence || rel.confidence || 0,
          // Preserve original data
          ...rel,
        };
      });

      if (relationships.length > 0) {
      }

      // Use ERD parser to normalize response
      const normalizedData = {
        ...response,
        tables: tablesWithDetails, // Add full table objects
        relationships: relationships,
        confidence_score: response.confidence_score || 90,
        ai_generated: true,
      };

      if (normalizedData.relationships.length > 0) {
      }

      return normalizedData;
    } catch (error) {
      // Fallback to rule-based
      throw error; // Will be caught by component
    }
  },

  /**
   * Generate ERD (CLIENT-SIDE FALLBACK)
   */
  async generateERD(pipelineId: string) {
    return localModelStorage.generateERD(pipelineId);
  },

  /**
   * Get ERD (from localStorage)
   */
  async getERD(pipelineId: string) {
    const key = `kimball_wizard_v4_erd_${pipelineId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : null;
  },

  /**
   * Accept ERD (CLIENT-SIDE - just marks as accepted)
   */
  async acceptERD(pipelineId: string) {
    const key = `kimball_wizard_v4_erd_${pipelineId}`;
    const stored = localStorage.getItem(key);
    if (stored) {
      const erd = JSON.parse(stored);
      erd.accepted = true;
      erd.accepted_at = new Date().toISOString();
      localStorage.setItem(key, JSON.stringify(erd));
    }
    return { status: "success", message: "ERD accepted" };
  },

  /**
   * Discover hierarchies with AI (tries AI first, falls back to rule-based)
   */
  async discoverHierarchiesWithAI(pipelineId: string) {
    try {
      // IMPORTANT: Backend analyzes *_stage1 tables automatically
      // It IGNORES the 'tables' parameter - we just need to ensure Stage1 was executed
      const stage1Key = `kimball_wizard_v4_execution_stage2_${pipelineId}`;
      const stage1Data = localStorage.getItem(stage1Key);

      if (!stage1Data) {
        throw new Error("No Stage1 execution data - execute Stage1 first! Backend analyzes *_stage1 tables.");
      }

      const stage1 = JSON.parse(stage1Data);

      if (!stage1.table_details || stage1.table_details.length === 0) {
        throw new Error("No tables in Stage1 execution!");
      }

      // Extract Stage1 table names (these will have _stage1 suffix)
      const stage1Tables = stage1.table_details.map((t: any) => t.name);

      // Call backend - it will auto-discover all *_stage1 tables
      // Backend IGNORES 'tables' parameter per the actual implementation, but we pass actual tables for consistency
      const response: any = await apiClient.post("/api/v1/model/hierarchies/analyze", {
        schema_name: "silver",
        tables: stage1Tables, // Use actual tables from Stage1 execution
        min_confidence: 0.8,
      });

      // Check if hierarchies are nested in metadata (like relationships were)
      if (response.metadata) {
      }

      // Parse hierarchies - might be in different locations
      let rawHierarchies = [];

      // Try response.hierarchies first
      if (Array.isArray(response.hierarchies)) {
        rawHierarchies = response.hierarchies;
      } else if (response.hierarchies && typeof response.hierarchies === "object") {
        rawHierarchies = Object.values(response.hierarchies);
      }

      // If not found, try metadata.hierarchies
      if (rawHierarchies.length === 0 && response.metadata?.hierarchies) {
        if (Array.isArray(response.metadata.hierarchies)) {
          rawHierarchies = response.metadata.hierarchies;
        } else if (typeof response.metadata.hierarchies === "object") {
          rawHierarchies = Object.values(response.metadata.hierarchies);
        }
      }

      // Transform backend format to UI format
      const hierarchies = rawHierarchies.map((hier: any) => {

        const levels: any[] = [];
        const parentChildRels: string[] = [];

        // Backend returns TREE structure with root.children, OR parent_child_relationships strings
        // Check which format we have
        if (hier.root && typeof hier.root === "object" && hier.root.column) {
          // Recursive function to flatten tree into levels
          const flattenTree = (node: any, currentLevel: number = 0, parentColumn: string | null = null) => {
            if (!node || !node.column) {
              return;
            }

            const column = node.column;

            // Add to levels
            levels.push({
              id: `${hier.table_name}_${column}_${currentLevel}`,
              name: column.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase()),
              column: column,
              level: currentLevel + 1,
              cardinality: node.cardinality || 0,
            });

            // Build parent-child relationship string
            if (parentColumn) {
              parentChildRels.push(`${parentColumn} -> ${column}`);
            }

            // Recursively process children
            if (node.children && Array.isArray(node.children)) {
              node.children.forEach((child: any) => {
                flattenTree(child, currentLevel + 1, column);
              });
            } else {
            }
          };

          // Start flattening from root
          flattenTree(hier.root, 0, null);

        } else if (hier.parent_child_relationships && Array.isArray(hier.parent_child_relationships)) {

          // Original string-based format: ["calendar_year -> calendar_qtr_name", ...]
          const parentChildStrings = hier.parent_child_relationships;
          parentChildRels.push(...parentChildStrings);

          // Build ordered levels from parent-child chain
          const orderedColumns: string[] = [];
          if (parentChildStrings.length > 0) {
            const firstRel = parentChildStrings[0].match(/(.+?)\s*->\s*(.+)/);
            if (firstRel) {
              orderedColumns.push(firstRel[1].trim());

              let currentParent = firstRel[2].trim();
              orderedColumns.push(currentParent);

              for (let i = 1; i < parentChildStrings.length; i++) {
                const rel = parentChildStrings[i];
                const match = rel.match(/(.+?)\s*->\s*(.+)/);
                if (match) {
                  const [, parent, child] = match;
                  if (parent.trim() === currentParent) {
                    orderedColumns.push(child.trim());
                    currentParent = child.trim();
                  }
                }
              }
            }
          }

          orderedColumns.forEach((col, index) => {
            levels.push({
              id: `${hier.table_name}_${col}_${index}`,
              name: col.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase()),
              column: col,
              level: index + 1,
            });
          });
        } else {
        }

        const siblingRels = hier.sibling_relationships || [];
        const root = levels[0]?.column || hier.root_column || "";
        const leaf = levels[levels.length - 1]?.column || hier.leaf_column || "";

        return {
          table_name: hier.table_name || hier.original_table_name,
          root: root,
          leaf: leaf,
          levels: levels,
          parent_child_relationships: parentChildRels,
          sibling_relationships: siblingRels,
        };
      });

      // Check if any hierarchies have levels - if all are empty, try fallback
      const hierarchiesWithLevels = hierarchies.filter((h: any) => h.levels && h.levels.length > 0);

      // If backend returns 0 hierarchies OR all hierarchies have 0 levels, try to infer from ERD
      if (hierarchiesWithLevels.length === 0) {

        // Get ERD data from context
        const erdKey = `kimball_wizard_v4_erd_${pipelineId}`;
        const erdData = localStorage.getItem(erdKey);

        if (erdData) {
          const erd = JSON.parse(erdData);

          // Group relationships by dimension table to infer hierarchies
          const dimensionTables = erd.tables?.filter((t: any) => t.type === "DIMENSION") || [];

          dimensionTables.forEach((table: any) => {
            // Check if this table has multiple dimension columns (indicates hierarchy)
            const dimensionColumns =
              table.columns?.filter((c: any) => !c.isPrimaryKey && !c.name.includes("create_") && !c.name.includes("update_") && (c.type === "String" || c.type === "UInt8" || c.type === "UInt16")) ||
              [];

            if (dimensionColumns.length >= 2) {

              // Sort by cardinality (if available) or use order
              const sortedColumns = dimensionColumns.sort((a: any, b: any) => {
                // Prefer columns with lower cardinality first (they're higher in hierarchy)
                return (a.cardinality || 999999) - (b.cardinality || 999999);
              });

              const levels = sortedColumns.map((col: any, index: number) => ({
                id: `${table.name}_${col.name}_${index}`,
                name: col.name.replace(/_/g, " ").replace(/\b\w/g, (l: string) => l.toUpperCase()),
                column: col.name,
                level: index + 1,
              }));

              hierarchies.push({
                table_name: table.name,
                root: sortedColumns[0].name,
                leaf: sortedColumns[sortedColumns.length - 1].name,
                levels: levels,
                parent_child_relationships: [], // Inferred, not from backend
                sibling_relationships: [],
              });
            }
          });
        }
      }

      return {
        ...response,
        hierarchies: hierarchies,
        ai_generated: hierarchies.length > 0,
      };
    } catch (error) {
      throw error; // Will be caught by component
    }
  },

  /**
   * Discover hierarchies (CLIENT-SIDE FALLBACK)
   */
  async discoverHierarchies(pipelineId: string) {
    return localModelStorage.discoverHierarchies(pipelineId);
  },

  /**
   * Get hierarchies (from localStorage)
   */
  async getHierarchies(pipelineId: string) {
    const key = `kimball_wizard_v4_hierarchies_${pipelineId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : { hierarchies: [] };
  },

  /**
   * Save hierarchies (saves to localStorage AND backend database via PUT endpoint)
   */
  async saveHierarchies(pipelineId: string, data: any) {
    const key = `kimball_wizard_v4_hierarchies_${pipelineId}`;

    // Save to localStorage
    localStorage.setItem(key, JSON.stringify(data));

    // Also send to backend using PUT /model/hierarchies endpoint (Postman Step 2: Fix Hierarchies)
    // This ensures backend database has the hierarchy metadata for recommendations
    try {
      const hierarchiesToSend = data.hierarchies || data;

      if (Array.isArray(hierarchiesToSend) && hierarchiesToSend.length > 0) {

        // Send each hierarchy to backend
        for (const hier of hierarchiesToSend) {
          if (hier.parent_child_relationships && hier.parent_child_relationships.length > 0) {
            try {
              await apiClient.put("/api/v1/model/hierarchies", {
                table_name: hier.table_name,
                root_column: hier.root,
                parent_child_relationships: hier.parent_child_relationships,
                sibling_relationships: hier.sibling_relationships || [],
              });
            } catch (e) {
              console.warn(`[MODEL SERVICE] ⚠️ Failed to save ${hier.table_name} to backend:`, e);
            }
          }
        }
      }
    } catch (e) {
      // Don't fail - localStorage save succeeded
    }

    return { status: "success", message: "Hierarchies saved" };
  },

  /**
   * Generate recommendations with AI (tries AI first, falls back to rule-based)
   */
  async generateRecommendationsWithAI(pipelineId: string) {
    try {
      // Get ACTUAL tables from Stage2 execution - MANDATORY
      const stage2Key = `kimball_wizard_v4_execution_stage2_${pipelineId}`;
      const stage2Data = localStorage.getItem(stage2Key);

      if (!stage2Data) {
        throw new Error("No Stage2 execution data - execute Stage2 first!");
      }

      const stage2 = JSON.parse(stage2Data);

      if (!stage2.table_details || stage2.table_details.length === 0) {
        throw new Error("No tables in Stage2 execution!");
      }

      const tables = stage2.table_details.map((t: any) => t.name);

      // Call backend (Postman flow - NO analysis_instructions!)
      const response: any = await apiClient.post("/api/v1/model/dimensional-model/recommend", {
        schema_name: "silver",
        tables: tables, // LIVE data ONLY!
      });

      // ⚠️ CRITICAL CHECK: Verify backend stored recommendations
      if (response.stored === false) {
        throw new Error("Backend failed to store recommendations in metadata.dimensional_model - Stage3 cannot work");
      }

      if (response.stored === true) {
        if (response.recommendations?.dimension_tables) {
          response.recommendations.dimension_tables.forEach((dim: any) => {
          });
        }
        if (response.recommendations?.fact_tables) {
          response.recommendations.fact_tables.forEach((fact: any) => {
          });
        }
      } else {
      }

      // Parse recommendations - might be object or array
      let recommendations = [];

      if (Array.isArray(response.recommendations)) {
        recommendations = response.recommendations;
      } else if (response.recommendations && typeof response.recommendations === "object") {
        recommendations = Object.values(response.recommendations);
      }

      // Log recommendation structure
      if (recommendations.length > 0) {
      } else {
      }

      return {
        ...response,
        recommendations: recommendations,
        ai_generated: true,
      };
    } catch (error) {
      throw error; // Will be caught by component
    }
  },

  /**
   * Generate recommendations from BACKEND (Postman flow)
   */
  async generateRecommendationsFromBackend(pipelineId: string, tables: string[]) {
    try {
      // Matches Postman: POST /model/dimensional-model/recommend
      const response: any = await apiClient.post("/api/v1/model/dimensional-model/recommend", {
        schema_name: "silver",
        tables: tables,
      });

      // Backend returns: {recommendations: {dimension_tables: [...], fact_tables: [...]}}
      let recommendations: any = [];

      if (response.recommendations && typeof response.recommendations === "object") {
        const recObj = response.recommendations;

        // Check hierarchies to enrich recommendations
        const hierarchiesKey = `kimball_wizard_v4_hierarchies_${pipelineId}`;
        const hierarchiesData = localStorage.getItem(hierarchiesKey);
        let hierarchies: any[] = [];

        if (hierarchiesData) {
          try {
            const parsed = JSON.parse(hierarchiesData);
            // Handle different formats:
            // 1. Direct array: [...]
            // 2. Wrapped object: { hierarchies: [...] }
            // 3. Response object: { hierarchies: [...], ai_generated: true, ... }
            if (Array.isArray(parsed)) {
              hierarchies = parsed;
            } else if (parsed && Array.isArray(parsed.hierarchies)) {
              hierarchies = parsed.hierarchies;
            } else if (parsed && typeof parsed === "object") {
              // Last resort - try to extract array from object
              hierarchies = [];
            } else {
              hierarchies = [];
            }
          } catch (e) {
            hierarchies = []; // Fallback to empty array
          }
        }

        // Flatten dimension_tables and fact_tables into single array
        // ADD table_type AND has_hierarchy fields!
        const dimensions = (recObj.dimension_tables || []).map((d: any) => {
          const hasHierarchy = hierarchies.some((h: any) => h.table_name === d.source_table || h.table_name?.includes(d.original_table_name));

          return {
            ...d,
            table_type: "dimension",
            has_hierarchy: hasHierarchy || d.hierarchy_detected || false,
          };
        });

        const facts = (recObj.fact_tables || []).map((f: any) => ({
          ...f,
          table_type: "fact",
          has_hierarchy: false, // Facts don't have hierarchies
        }));

        recommendations = [...dimensions, ...facts];

        // VERIFY: We sent N tables, we should get N recommendations!
        const tablesSent = tables.length;
        const recsReceived = recommendations.length;

        if (tablesSent !== recsReceived) {
          // Find missing tables
          const receivedTables = recommendations.map((r: any) => r.source_table || r.table_name);
          const missing = tables.filter((t: string) => !receivedTables.includes(t));

          // Add missing tables with SMART classification
          missing.forEach((tableName: string) => {
            const baseName = tableName.replace("_stage2", "");

            // Smart classification: sales/transactions = FACT, others = DIMENSION
            const isFact =
              baseName.includes("sales") ||
              baseName.includes("transaction") ||
              baseName.includes("orders") ||
              baseName.includes("invoices") ||
              baseName.includes("fact") ||
              tableName.includes("daily_") || // daily_sales pattern
              tableName.includes("_sales") || // xxx_sales pattern
              tableName.includes("sales_"); // sales_xxx pattern

            const tableType = isFact ? "fact" : "dimension";
            const recommendedName = isFact ? `${baseName}_fact` : `${baseName}_dim`;

            // Check if table has hierarchy in localStorage
            const hierarchiesKey = `kimball_wizard_v4_hierarchies_${pipelineId}`;
            const hierarchiesData = localStorage.getItem(hierarchiesKey);
            let hasHierarchy = false;

            if (hierarchiesData) {
              try {
                const parsed = JSON.parse(hierarchiesData);
                // Handle different formats - same as above
                let hierarchiesArray: any[] = [];
                if (Array.isArray(parsed)) {
                  hierarchiesArray = parsed;
                } else if (parsed && Array.isArray(parsed.hierarchies)) {
                  hierarchiesArray = parsed.hierarchies;
                }

                hasHierarchy = hierarchiesArray.some((h: any) => h.table_name === tableName || h.table_name?.includes(baseName));
              } catch (e) {
                console.warn("[MODEL SERVICE] Failed to parse hierarchies:", e instanceof Error ? e.message : String(e));
                hasHierarchy = false; // Fallback to false
              }
            }

            recommendations.push({
              source_table: tableName,
              recommended_name: recommendedName,
              table_type: tableType,
              original_table_name: baseName,
              total_columns: 0,
              total_rows: 0,
              hierarchy_detected: hasHierarchy,
              has_hierarchy: hasHierarchy,
              backend_classified: false,
              auto_added: true,
            });
          });

        } else {
        }
      }

      // Save recommendations to localStorage for Stage3 to use
      if (recommendations.length > 0) {
        localStorage.setItem(`kimball_wizard_v4_recommendations_${pipelineId}`, JSON.stringify(recommendations));
      }

      return {
        status: response.status || "success",
        message: response.message || "Recommendations generated successfully",
        recommendations: recommendations, // ← Flattened array (backend + auto-classified)!
      };
    } catch (error) {

      // If backend completely fails, use smart classification for ALL tables

      const fallbackRecommendations = tables.map((tableName: string) => {
        const baseName = tableName.replace("_stage2", "");
        const isFact = baseName.includes("sales") || baseName.includes("transaction") || baseName.includes("orders") || baseName.includes("invoices");
        const tableType = isFact ? "fact" : "dimension";
        const recommendedName = isFact ? `${baseName}_fact` : `${baseName}_dim`;

        // Check hierarchy
        const hierarchiesKey = `kimball_wizard_v4_hierarchies_${pipelineId}`;
        const hierarchiesData = localStorage.getItem(hierarchiesKey);
        let hasHierarchy = false;

        if (hierarchiesData) {
          try {
            const parsed = JSON.parse(hierarchiesData);
            // Handle different formats
            let hierarchiesArray: any[] = [];
            if (Array.isArray(parsed)) {
              hierarchiesArray = parsed;
            } else if (parsed && Array.isArray(parsed.hierarchies)) {
              hierarchiesArray = parsed.hierarchies;
            }

            hasHierarchy = hierarchiesArray.some((h: any) => h.table_name === tableName || h.table_name?.includes(baseName));
          } catch (e) {
            // Ignore parse errors
          }
        }

        return {
          source_table: tableName,
          recommended_name: recommendedName,
          table_type: tableType,
          original_table_name: baseName,
          total_columns: 0,
          total_rows: 0,
          hierarchy_detected: hasHierarchy,
          has_hierarchy: hasHierarchy,
          backend_classified: false,
          auto_added: true,
        };
      });

      // Save to localStorage
      localStorage.setItem(`kimball_wizard_v4_recommendations_${pipelineId}`, JSON.stringify(fallbackRecommendations));

      return {
        status: "success",
        message: "Recommendations generated using smart classification (backend unavailable)",
        recommendations: fallbackRecommendations,
      };
    }
  },

  /**
   * Generate recommendations (CLIENT-SIDE FALLBACK)
   */
  async generateRecommendations(pipelineId: string) {
    return localModelStorage.generateRecommendations(pipelineId);
  },

  /**
   * Get recommendations (from localStorage)
   */
  async getRecommendations(pipelineId: string) {
    const key = `kimball_wizard_v4_recommendations_${pipelineId}`;
    const stored = localStorage.getItem(key);

    if (stored) {
      const data = JSON.parse(stored);
      return data;
    }
    return { recommendations: [] };
  },

  /**
   * Accept recommendations (CLIENT-SIDE)
   */
  async acceptRecommendations(pipelineId: string) {
    // Use recommendations from localStorage (already generated and stored)
    const recsKey = `kimball_wizard_v4_recommendations_${pipelineId}`;
    const recsStored = localStorage.getItem(recsKey);
    if (!recsStored) {
      throw new Error("No recommendations found - generate recommendations first");
    }

    const recsStoredData = JSON.parse(recsStored);
    // Handle both array format and object format
    const recommendations = Array.isArray(recsStoredData)
      ? recsStoredData
      : (recsStoredData.recommendations || []);

    if (recommendations.length === 0) {
      throw new Error("No recommendations found in localStorage");
    }

    // For each recommendation, use final_name if user edited, otherwise use recommended_name
    let updateCount = 0;
    const finalNameMappings: Array<{ recommended: string; final: string; source: string }> = [];

    for (const rec of recommendations) {
      // ✅ CRITICAL: Use recommended_name (original) for backend lookup
      const recommendedName = rec.recommended_name;
      
      // ✅ Use final_name if user edited it, otherwise fallback to recommended_name
      const finalName = rec.final_name || rec.recommended_name;
      
      const sourceTable = rec.source_table || "";

      if (!recommendedName) {
        console.warn(`[MODEL SERVICE] Skipping recommendation without recommended_name:`, rec);
        continue;
      }

      try {
        // ✅ Backend expects: recommended_name (original) → new_table_name (edited)
        await apiClient.put(`/api/v1/model/dimensional-model/recommendations`, {
          recommended_name: recommendedName,  // ← Original name from backend
          new_table_name: finalName,          // ← User's edited name (or same if not edited)
        });
        
        finalNameMappings.push({
          recommended: recommendedName,
          final: finalName,
          source: sourceTable,
        });
        updateCount++;
      } catch (error) {
        console.error(`[MODEL SERVICE] Failed to update ${recommendedName}:`, error);
        throw error;
      }
    }

    console.log(`[MODEL SERVICE] ✅ Updated ${updateCount} final names:`, finalNameMappings);

    // Mark as accepted in localStorage
    const key = `kimball_wizard_v4_recommendations_${pipelineId}`;
    const stored = localStorage.getItem(key);

    if (stored) {
      const data = JSON.parse(stored);
      data.accepted = true;
      data.accepted_at = new Date().toISOString();
      localStorage.setItem(key, JSON.stringify(data));
    }

    return { status: "success", message: "Recommendations accepted" };
  },

  /**
   * Generate Stage3 transformations
   * Calls backend: POST /api/v1/model/dimensional-model/generate-transformations?pipeline_id=1
   */
  async generateStage3(pipelineId: string) {

    // ⚠️ PREREQUISITE CHECK: Verify recommendations exist
    const recsKey = `kimball_wizard_v4_recommendations_${pipelineId}`;
    const storedRecs = localStorage.getItem(recsKey);
    if (!storedRecs) {
      throw new Error("Generate and accept recommendations before Stage3");
    }

    const recsData = JSON.parse(storedRecs);

    // Recommendations should already be in backend after acceptRecommendations() was called
    // Skip redundant GET call - trust that acceptRecommendations() already stored them
    // If backend doesn't have them, the generate-transformations endpoint will fail with a clear error

    try {
      // Call REAL backend endpoint (matches Postman Step 4)
      const response: any = await apiClient.post(`/api/v1/model/dimensional-model/generate-transformations?pipeline_id=${pipelineId}`);

      // ⚠️ CRITICAL CHECK: Did backend generate any transformations?
      const transformCount = response.transformations_generated || response.transformations?.length || 0;
      if (transformCount === 0) {
        throw new Error("Backend failed to generate Stage3 transformations - online backend needs update");
      }

      // Check if transformations have sequences
      if (response.transformations && response.transformations.length > 0) {
        const firstTransform = response.transformations[0];
        if (firstTransform.sequences && firstTransform.sequences.length > 0) {

        } else {

        }
      }

      // If backend doesn't return sequences in generate response, fetch them separately
      let transformations = response.transformations || [];

      if (transformations.length > 0 && (!transformations[0].sequences || transformations[0].sequences.length === 0)) {

        try {
          // Fetch transformations WITH sequences from database
          const fetchResponse: any = await apiClient.get(`/api/v1/transform/transformations?stage=stage3&pipeline_id=${pipelineId}`);
          const fetchedTransformations = fetchResponse.transformations || fetchResponse || [];
          // MAP backend field names: "statements" → "sequences"
          transformations = fetchedTransformations.map((t: any) => ({
            ...t,
            sequences: (t.sequences || t.statements || []).map((stmt: any) => ({
              sequence_number: stmt.sequence_number || stmt.execution_sequence,
              sql: stmt.sql || stmt.sql_statement || stmt.transformation_sql,
              description: stmt.description || stmt.statement_type,
              statement_type: stmt.statement_type,
            })),
          }));

          if (transformations.length > 0) {
          }
        } catch (fetchError) {
          console.error("[MODEL SERVICE] Failed to fetch transformations:", fetchError);
        }
      }

      // Save to localStorage for UI state only
      if (transformations.length > 0) {
        const key = `kimball_wizard_v4_transformations_stage3_${pipelineId}`;
        localStorage.setItem(key, JSON.stringify({ transformations }));
      }

      return { ...response, transformations };
    } catch (error) {
      // NO FALLBACK - Backend must work!
      throw error;
    }
  },

  /**
   * Get Stage3 transformations (from localStorage)
   */
  async getStage3Transformations(pipelineId: string) {
    const key = `kimball_wizard_v4_transformations_stage3_${pipelineId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : { transformations: [] };
  },

  /**
   * Save Stage3 transformations (CLIENT-SIDE - backend is read-only)
   */
  async saveStage3Transformations(pipelineId: string, data: any) {
    // Always save to localStorage (backend can't write)
    const key = `kimball_wizard_v4_transformations_stage3_${pipelineId}`;
    localStorage.setItem(key, JSON.stringify(data));
    return { status: "success", message: "Transformations saved" };
  },

  /**
   * Execute Stage3 transformations
   * Calls backend: POST /api/v1/transform/transformations/execute/stage/stage3?pipeline_id=1&parallel=true
   */
  async executeStage3(pipelineId: string, parallel: boolean = true) {
    try {
      // Call REAL backend endpoint (matches Postman Step 5)
      const response: any = await apiClient.post(`/api/v1/transform/transformations/execute/stage/stage3?pipeline_id=${pipelineId}&parallel=${parallel}`);

      // Parse table_details from results object
      const tableDetails = Object.values(response.results || {})
        .map((res: any) => {
          const execResults: any[] = res?.execution_results || (response.results as any)?.execution_results || [];
          const createStmt = execResults.find((stmt: any) => stmt && stmt.statement_type === "CREATE" && stmt.sql_preview);
          if (!createStmt) return null;

          const match = createStmt.sql_preview.match(/CREATE TABLE gold\.(\w+)/i);
          if (!match) return null;

          return {
            table_name: match[1],
            schema: "gold",
            rows_inserted: res?.total_records_processed ?? (response.results as any)?.total_records_processed ?? 0,
            execution_time: res?.total_execution_time ?? (response.results as any)?.total_execution_time ?? 0,
          };
        })
        .filter((t): t is any => t !== null);

      // Enhance response with table_details for Stage4
      const enhancedResponse = {
        ...response,
        table_details: tableDetails,
      };

      // Save execution results for Stage4 to use
      const executionKey = `kimball_wizard_v4_execution_stage3_${pipelineId}`;
      localStorage.setItem(executionKey, JSON.stringify(enhancedResponse));

      return enhancedResponse;
    } catch (error) {
      // NO FALLBACK - Backend must work!
      throw error;
    }
  },

  /**
   * Generate Stage4 K-Table transformations
   * Calls backend: POST /api/v1/model/k-table/generate-transformations?pipeline_id=1
   */
  async generateStage4(pipelineId: string) {
    // ⚠️ PREREQUISITE CHECK: Verify Stage3 was completed
    const stage3Key = `kimball_wizard_v4_execution_stage3_${pipelineId}`;
    const stage3Data = localStorage.getItem(stage3Key);

    if (!stage3Data) {
      throw new Error("Execute Stage3 first - Stage4 needs gold dimensional model tables");
    }

    const stage3 = JSON.parse(stage3Data);

    if (stage3.status === "no_transformations" || !stage3.table_details || stage3.table_details.length === 0) {
      throw new Error("Stage3 created no tables - fix Stage3 first before generating Stage4");
    }

    stage3.table_details.forEach((table: any) => {
    });

    try {
      // Call REAL backend endpoint (matches Postman Step 6)
      const response: any = await apiClient.post(`/api/v1/model/k-table/generate-transformations?pipeline_id=${pipelineId}`);
      // ⚠️ CRITICAL CHECK: Did backend generate any K-Table transformations?
      const transformCount = response.transformations_generated || response.transformations?.length || 0;
      if (transformCount === 0) {
        if (response.error || response.detail || response.message) {
        }

        throw new Error("Backend failed to generate Stage4 K-Table transformations");
      }

      // Check if transformations have sequences
      if (response.transformations && response.transformations.length > 0) {
        const firstTransform = response.transformations[0];
        if (firstTransform.sequences && firstTransform.sequences.length > 0) {
        } else {
        }
      }

      // If backend doesn't return sequences in generate response, fetch them separately
      let transformations = response.transformations || [];

      // MAP backend field names: "statements" → "sequences"
      transformations = transformations.map((t: any) => ({
        ...t,
        sequences: (t.sequences || t.statements || []).map((stmt: any) => ({
          sequence_number: stmt.sequence_number || stmt.execution_sequence,
          sql: stmt.sql || stmt.sql_statement || stmt.transformation_sql,
          description: stmt.description || stmt.statement_type,
          statement_type: stmt.statement_type,
        })),
      }));

      if (transformations.length > 0 && (!transformations[0].sequences || transformations[0].sequences.length === 0)) {
        try {
          // Fetch transformations WITH sequences from database
          const fetchResponse: any = await apiClient.get(`/api/v1/transform/transformations?stage=stage4&pipeline_id=${pipelineId}`);
          const fetchedTransformations = fetchResponse.transformations || fetchResponse || [];

          // MAP backend field names: "statements" → "sequences"
          transformations = fetchedTransformations.map((t: any) => ({
            ...t,
            sequences: (t.sequences || t.statements || []).map((stmt: any) => ({
              sequence_number: stmt.sequence_number || stmt.execution_sequence,
              sql: stmt.sql || stmt.sql_statement || stmt.transformation_sql,
              description: stmt.description || stmt.statement_type,
              statement_type: stmt.statement_type,
            })),
          }));
          if (transformations.length > 0) {
          }
        } catch (fetchError) {
          console.error("[MODEL SERVICE] Failed to fetch transformations:", fetchError);
        }
      }

      // Save to localStorage for UI state only
      if (transformations.length > 0) {
        const key = `kimball_wizard_v4_transformations_stage4_${pipelineId}`;
        localStorage.setItem(key, JSON.stringify({ transformations }));
      }
      return { ...response, transformations };
    } catch (error) {
      // NO FALLBACK - Backend must work!
      throw error;
    }
  },

  /**
   * Get Stage4 transformations (from localStorage)
   */
  async getStage4Transformations(pipelineId: string) {
    const key = `kimball_wizard_v4_transformations_stage4_${pipelineId}`;
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : { transformations: [] };
  },

  /**
   * Save Stage4 transformations (CLIENT-SIDE - backend is read-only)
   */
  async saveStage4Transformations(pipelineId: string, data: any) {
    // Always save to localStorage
    const key = `kimball_wizard_v4_transformations_stage4_${pipelineId}`;
    localStorage.setItem(key, JSON.stringify(data));
    return { status: "success", message: "Transformations saved" };
  },

  /**
   * Execute Stage4 K-Table transformations
   * Calls backend: POST /api/v1/transform/transformations/execute/stage/stage4?pipeline_id=1&parallel=true
   */
  async executeStage4(pipelineId: string, parallel: boolean = true) {
    try {
      // Call REAL backend endpoint (matches Postman Step 7)
      const response: any = await apiClient.post(`/api/v1/transform/transformations/execute/stage/stage4?pipeline_id=${pipelineId}&parallel=${parallel}`);
      // Parse table_details from results object (same as Stage3)
      const tableDetails = [];
      if (response.results) {
        for (const [transformId, result] of Object.entries(response.results)) {
          if (result && typeof result === "object" && response.results.execution_results) {
            // Find CREATE statement to extract table name
            const createStmt = response.results.execution_results.find((stmt: any) => stmt.statement_type === "CREATE" && stmt.sql_preview);

            if (createStmt) {
              // Extract table name from CREATE TABLE gold.table_name_k ...
              const match = createStmt.sql_preview.match(/CREATE TABLE gold\.(\w+)/i);
              if (match) {
                const tableName = match[1];
                tableDetails.push({
                  table_name: tableName,
                  schema: "gold",
                  rows_inserted: response.results.total_records_processed || 0,
                  execution_time: response.results.total_execution_time || 0,
                });
              }
            }
          }
        }
      }

      // Enhance response with table_details for Deploy
      const enhancedResponse = {
        ...response,
        table_details: tableDetails,
      };

      // Save execution results
      const executionKey = `kimball_wizard_v4_execution_stage4_${pipelineId}`;
      localStorage.setItem(executionKey, JSON.stringify(enhancedResponse));

      return enhancedResponse;
    } catch (error) {
      // NO FALLBACK - Backend must work!
      throw error;
    }
  },
};
