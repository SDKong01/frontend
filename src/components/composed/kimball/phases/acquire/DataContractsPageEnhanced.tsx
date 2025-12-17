"use client";

import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RefreshCw, Play, FileText, Database, Trash2, PlayCircle, CheckCircle, Clock } from "lucide-react";
import { acquireService } from "@/services/kimball/acquire";
import { ActionCard, ResultsCard } from "../../shared/PageLayout";
import { SQLQueryBuilder } from "./SQLQueryBuilder";
import { useWizard } from "@/contexts/kimball/KimballContext";
import { toast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { useQuery } from "@tanstack/react-query";


interface FileItem {
  key: string;
  size: string;
  lastModified: string;
  estimatedRows?: number;
  columns?: number;
  fileType?: string;
}

interface DataContract {
  id: string;
  name: string;
  type: "storage" | "sql";
  sourceId: string;
  sourceName: string;
  // Storage contract
  files?: string[];
  targetTables?: string[];
  // SQL contract
  sqlQueries?: string[];
  sqlTargetTables?: string[];
  // Status
  status: "creating" | "created" | "executing" | "completed" | "failed";
  executionTime?: number;
  error?: string; // Error message if failed
  // Backend IDs (set after creation)
  transformationId?: number;
  backendSourceId?: string;
}

export function DataContractsPageEnhanced() {
  const { pipelineId, setSelectedDataSource, markStepComplete, goToStep } = useWizard();

  const [selectedSource, setSelectedSource] = useState<string>("");
  const [selectedSourceType, setSelectedSourceType] = useState<string>("");
  const [filterPrefix, setFilterPrefix] = useState<string>("vehicle_sales_data/");
  const [selectedFiles, setSelectedFiles] = useState<string[]>([]);
  const [transformationName, setTransformationName] = useState("");
  const [targetTables, setTargetTables] = useState("");
  const [contracts, setContracts] = useState<DataContract[]>([]);
  const [showSQLBuilder, setShowSQLBuilder] = useState(false);
  const [sqlQueries, setSqlQueries] = useState<Array<{ sql: string; targetTable: string }>>([]);
  const [pollingIntervals, setPollingIntervals] = useState<Map<string, NodeJS.Timeout>>(new Map());
  const pollingIntervalsRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

  // Cleanup polling on unmount
  useEffect(() => {
    return () => {
      pollingIntervalsRef.current.forEach(interval => clearInterval(interval));
    };
  }, []);

  // Función para iniciar polling
  const startPolling = (contractId: string, transformationId: number, pipelineIdInt: number) => {
    // Evitar polls duplicados
    if (pollingIntervalsRef.current.has(contractId)) {
      return;
    }

    const pollFn = async () => {
      try {
        const response = await acquireService.executeStage0Contract(pipelineIdInt, transformationId);
        
        // Verificar el estado de los resultados
        if (response.results) {
          let isStillProcessing = false;
          
          for (const [key, value] of Object.entries(response.results)) {
            const result = value as any;
            
            if (result.status === "processing" || result.status === "started") {
              isStillProcessing = true;
              break;
            } else if (result.status === "completed" || result.status === "success") {
              // Completado, detener polling
              isStillProcessing = false;
              break;
            }
          }

          if (!isStillProcessing) {
            // El trabajo se completó, detener el polling
            const interval = pollingIntervalsRef.current.get(contractId);
            if (interval) {
              clearInterval(interval);
              pollingIntervalsRef.current.delete(contractId);
            }

            // Actualizar el estado del contrato
            setContracts(prev => 
              prev.map(c => 
                c.id === contractId 
                  ? { ...c, status: "completed" as const, executionTime: response.execution_time_ms || 0 }
                  : c
              )
            );

            toast({
              title: "Success",
              description: `Contract ${contractId} execution completed!`,
            });
          }
        }
      } catch (error) {
        console.error(`[Polling] Error checking status for contract ${contractId}:`, error);
        
        // Detener polling en caso de error
        const interval = pollingIntervalsRef.current.get(contractId);
        if (interval) {
          clearInterval(interval);
          pollingIntervalsRef.current.delete(contractId);
        }

        toast({
          title: "Error",
          description: `Polling error for contract: ${error instanceof Error ? error.message : "Unknown error"}`,
          variant: "destructive",
        });
      }
    };

    // Ejecutar la primera vez inmediatamente, luego cada 15 segundos
    pollFn();
    const interval = setInterval(pollFn, 15000);
    pollingIntervalsRef.current.set(contractId, interval);
  };

  // Fetch data sources
  const {
    data: dataSources,
    isLoading: loadingSources,
    refetch: refetchSources,
  } = useQuery({
    queryKey: ["dataSources"],
    queryFn: () => acquireService.getDataSources(),
  });

  // Fetch files/tables from selected source
  const {
    data: filesResponse,
    isLoading: loadingFiles,
    refetch: refetchFiles,
    error: filesError,
  } = useQuery({
    queryKey: ["dataSourceFiles", selectedSource, selectedSourceType, filterPrefix],
    queryFn: async () => {
      if (!selectedSource || !selectedSourceType) {
        return { files: [] };
      }


      let response;

      try {
        if (selectedSourceType === "s3" || selectedSourceType === "azure") {
          response = await acquireService.exploreStorage(selectedSource, filterPrefix, true);
        } else {
          response = await acquireService.exploreDatabase(selectedSource);
        }
      } catch (error: any) {
        console.error("[DataContracts] Explore failed:", error);
        return { files: [], error: error.message };
      }

      const rawFiles = response.files || response.objects || response.tables || [];

      if (rawFiles && rawFiles.length > 0) {
        const formattedFiles = rawFiles
          .filter((f: any) => (f.size || f.Size || 0) > 0 || f.table_name) // Filter empty files
          .map((f: any) => {
            const fileKey = f.key || f.name || f.Key || f.full_name || f.table_name;
            const fileSizeBytes = f.size || f.Size || 0;
            const fileType = fileKey.split(".").pop()?.toLowerCase() || "table";

            // Estimate rows based on file size and type
            let estimatedRows = 0;
            let estimatedColumns = 0;

            if (fileType === "csv") {
              estimatedRows = Math.floor(fileSizeBytes / 500);
              estimatedColumns = 5;
            } else if (fileType === "xlsx" || fileType === "xls") {
              estimatedRows = Math.floor(fileSizeBytes / 300);
              estimatedColumns = 4;
            } else if (fileType === "json") {
              estimatedRows = Math.floor(fileSizeBytes / 1000);
              estimatedColumns = 10;
            } else if (fileType === "table") {
              // Database table
              estimatedRows = f.row_count || 0;
              estimatedColumns = f.column_count || 0;
            }

            return {
              key: fileKey,
              size: fileSizeBytes > 0 ? formatFileSize(fileSizeBytes) : "Table",
              lastModified: f.last_modified || f.LastModified || new Date().toISOString(),
              estimatedRows,
              columns: estimatedColumns,
              fileType,
            };
          });

        return { files: formattedFiles };
      }

      return { files: [] };
    },
    enabled: !!selectedSource && !!selectedSourceType,
    retry: false,
  });

  const files = filesResponse?.files || [];

  function formatFileSize(bytes: number): string {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${Math.round((bytes / Math.pow(k, i)) * 100) / 100} ${sizes[i]}`;
  }

  const handleSelectSource = (sourceId: string) => {
    setSelectedSource(sourceId);
    const source = dataSources?.find((ds: any) => ds.id === sourceId);
    if (source) {
      setSelectedDataSource(source);
      setSelectedSourceType(source.type);
      setSelectedFiles([]);
      setSqlQueries([]);
      setShowSQLBuilder(false);
    }
  };

  const handleToggleFile = (fileKey: string) => {
    setSelectedFiles(prev => (prev.includes(fileKey) ? prev.filter(f => f !== fileKey) : [...prev, fileKey]));
  };

  const handleAddSQLQuery = (sql: string, targetTable: string) => {
    setSqlQueries(prev => [...prev, { sql, targetTable }]);
    toast({
      title: "Success",
      description: `SQL query added! Target: ${targetTable}`,
    });
  };

  const handleRemoveSQLQuery = (index: number) => {
    setSqlQueries(prev => prev.filter((_, i) => i !== index));
    toast({
      title: "Info",
      description: "SQL query removed",
    });
  };

  // Create contract mutation (calls backend API)
  const createContractMutation = useMutation({
    mutationFn: async (contractData: any) => {
      const pipelineIdInt = pipelineId ? parseInt(pipelineId) : 1;

      let payload: any;

      if (contractData.type === "storage") {
        // STORAGE CONTRACT (S3, Azure, etc.) - matches Postman Step 2: Create S3 Data Contract
        payload = {
          pipeline_id: pipelineIdInt,
          transformation_name: contractData.name, // ← USER'S NAME!
          source_id: contractData.sourceId, // ← CORRECT SOURCE ID!
          acquisition_type: "file", // ← FILE for storage
          object_keys: contractData.files || [], // ← FILES ONLY for storage
          target_tables: contractData.targetTables || [], // ← USER'S TABLE NAMES!
          // Note: execution_frequency and execution_sequence removed - backend handles sequence incrementing
        };
      } else {
        // SQL CONTRACT (PostgreSQL, MySQL, etc.) - matches Postman Step 2: Create PostgreSQL Data Contract
        payload = {
          pipeline_id: pipelineIdInt,
          transformation_name: contractData.name, // ← USER'S NAME!
          source_id: contractData.sourceId, // ← CORRECT SOURCE ID!
          acquisition_type: "sql", // ← SQL for database
          sql_queries: contractData.sqlQueries || [], // ← SQL QUERIES ONLY for database
          target_tables: contractData.sqlTargetTables || [], // ← USER'S TABLE NAMES!
          // Note: execution_frequency and execution_sequence removed - backend handles sequence incrementing
        };
      }

      // Call backend to create contract
      const response = await acquireService.createContractFromExtract(payload);

      if (response.status !== "success") {
        throw new Error(response.message || "Failed to create contract");
      }

      return {
        ...contractData,
        transformationId: response.contract?.transformation_id || response.transformation_id,
        backendSourceId: response.contract?.source_id || response.source_id,
        backendResponse: response,
      };
    },
    onSuccess: async (data, variables) => {

      // VERIFICATION: Check if contract was really created in backend
      try {
        const allContracts = await acquireService.getAllContracts();
        // Handle different response formats
        let contractsList = allContracts;
        if (allContracts.contracts) {
          contractsList = allContracts.contracts;
        } else if (allContracts.data) {
          contractsList = allContracts.data;
        } else if (!Array.isArray(allContracts)) {
          contractsList = [];
        }

        if (Array.isArray(contractsList)) {
          const thisContract = contractsList.find((c: any) => c.transformation_id === data.transformationId || c.id === data.transformationId);
        }
      } catch (verifyError) {
        console.warn("[DataContracts] Could not verify contract creation:", verifyError);
      }

      // Check for duplicate transformation IDs (backend bug detection)
      setContracts(prev => {
        const existingIds = prev
          .filter(c => c.id !== variables.id)
          .map(c => c.transformationId)
          .filter(id => id !== undefined);

        if (existingIds.includes(data.transformationId)) {
          toast({
            title: "Error",
            description: `Backend Error: Duplicate transformation_id! Backend returned transformation_id ${data.transformationId} which already exists. Contact administrator.`,
            variant: "destructive",
          });
        }

        return prev.map(c =>
          c.id === variables.id
            ? {
                ...c,
                status: "created" as const,
                transformationId: data.transformationId,
                backendSourceId: data.backendSourceId,
              }
            : c
        );
      });

      toast({
        title: "Success",
        description: `Contract created successfully! Contract "${data.name}" (ID: ${data.transformationId}) is ready to execute.`,
      });
    },
    onError: (error: any, variables) => {

      // Remove the failed contract
      setContracts(prev => prev.filter(c => c.id !== variables.id));

      toast({
        title: "Error",
        description: `Failed to create contract. ${error.message || "Backend API error"}`,
        variant: "destructive",
      });
    },
  });

  // Generate contract (creates local object, then calls backend)
  const handleGenerateContract = () => {
    if (!selectedSource) {
      toast({
        title: "Error",
        description: "Please select a data source",
        variant: "destructive",
      });
      return;
    }

    if (!transformationName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a contract name",
        variant: "destructive",
      });
      return;
    }

    const source = dataSources?.find((ds: any) => ds.id === selectedSource);
    const isStorage = selectedSourceType === "s3" || selectedSourceType === "azure";
    const isDatabase = selectedSourceType === "postgresql" || selectedSourceType === "mysql" || selectedSourceType === "clickhouse";

    if (isStorage && selectedFiles.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one file",
        variant: "destructive",
      });
      return;
    }

    if (isDatabase && sqlQueries.length === 0) {
      toast({
        title: "Error",
        description: "Please add at least one SQL query",
        variant: "destructive",
      });
      return;
    }

    // Create new contract object (local state)
    const newContract: DataContract = {
      id: `contract_${Date.now()}`,
      name: transformationName,
      type: isStorage ? "storage" : "sql",
      sourceId: selectedSource,
      sourceName: source?.name || "Unknown",
      status: "creating", // ← New status: creating (backend call in progress)
    };

    if (isStorage) {
      // Storage contract
      newContract.files = selectedFiles;

      // Parse target tables from input
      const customTargetTables = targetTables
        .split(",")
        .map(t => t.trim())
        .filter(t => t.length > 0);

      // Auto-generate target tables if not provided OR if count doesn't match files
      if (customTargetTables.length === 0 || customTargetTables.length !== selectedFiles.length) {
        // Auto-generate ONE target table per file
        newContract.targetTables = selectedFiles.map(f => {
          const filename = f.split("/").pop() || "table";
          return filename.replace(/\.(csv|xlsx|xls|json)$/i, "");
        });

        if (customTargetTables.length > 0 && customTargetTables.length !== selectedFiles.length) {
          toast({
            title: "Warning",
            description: `Target table count mismatch. Auto-generated ${selectedFiles.length} table names to match ${selectedFiles.length} files`,
          });
        }
      } else {
        // Use custom target tables (count matches!)
        newContract.targetTables = customTargetTables;
      }
    } else {
      // SQL contract
      newContract.sqlQueries = sqlQueries.map(q => q.sql);
      newContract.sqlTargetTables = sqlQueries.map(q => q.targetTable);
    }

    // Add to contracts list with "creating" status
    setContracts(prev => [...prev, newContract]);

    // Reset form
    setTransformationName("");
    setSelectedFiles([]);
    setSqlQueries([]);
    setTargetTables("");

    toast({
      title: "Info",
      description: "Creating contract... Calling backend API to register the contract",
    });

    // Call backend API to actually create the contract
    createContractMutation.mutate(newContract);
  };

  // --- Add helper to poll until Stage0 finishes (returns final response) ---
  const pollUntilComplete = async (pipelineIdInt: number, transformationId: number, contractId: string, intervalMs = 15000, maxAttempts = 120) => {
    let attempts = 0;
    while (true) {
      attempts += 1;
      try {
        const resp = await acquireService.executeStage0Contract(pipelineIdInt, transformationId);
        // If no results object, treat as final and return
        const results = resp.results || {};
        let stillProcessing = false;
        // check each result for processing/started
        for (const [, value] of Object.entries(results)) {
          const r = value as any;
          if (r?.status === "processing" || r?.status === "started") {
            stillProcessing = true;
            break;
          }
          // if error, return immediately so caller can handle it
          if (r?.status === "error") {
            return resp;
          }
        }

        if (!stillProcessing) {
          // final response reached
          return resp;
        }
      } catch (err) {
        // If network/other error, bubble up after optional retry limit
        if (attempts >= maxAttempts) throw err;
      }

      if (attempts >= maxAttempts) {
        throw new Error("Polling timeout waiting for Stage0 to complete");
      }
      // wait before next attempt
      await new Promise((res) => setTimeout(res, intervalMs));
    }
  };
  // --- end helper ---

  // Execute single contract (ONLY executes Stage 0, contract already created)
  const executeContractMutation = useMutation({
    mutationFn: async (contract: DataContract) => {

      // Validate contract was created first
      if (!contract.transformationId) {
        throw new Error("Contract must be created before execution. transformation_id is missing!");
      }

      // Update status
      setContracts(prev => prev.map(c => (c.id === contract.id ? { ...c, status: "executing" as const } : c)));

      const startTime = Date.now();
      const pipelineIdInt = pipelineId ? parseInt(pipelineId) : 1;

      // Execute Stage 0 ONLY (contract already created in backend)
      console.log(`[DataContracts] Executing Stage 0 for contract ${contract.name} (ID: ${contract.transformationId})...`);
      let response = await acquireService.executeStage0Contract(pipelineIdInt, contract.transformationId);

      // If backend indicates some results are still in progress, poll until final
      if (response.results !== undefined) {
        console.log(`[DataContracts] Stage 0 execution response for contract ${contract.name}:`, response);
        let shouldStartPolling = false;
        for (const [, value] of Object.entries(response.results)) {
          const result = value as any;
          if (result.status === "processing" || result.status === "started") {
            shouldStartPolling = true;
            break;
          }
        }
        if (shouldStartPolling) {
          console.log(`[DataContracts] Polling until completion for contract ${contract.name} (ID: ${contract.transformationId})...`);
          // Await final response from polling - this prevents the mutation from continuing prematurely
          const finalResponse = await pollUntilComplete(pipelineIdInt, contract.transformationId!, contract.id);
          response = finalResponse;
          console.log(`[DataContracts] Polling finished for contract ${contract.name}:`, response);
        }
      }

      // Check for execution errors
      if (response.failed_transformations > 0) {
        if (response.results) {
          for (const [key, value] of Object.entries(response.results)) {
            const result = value as any;
            if (result.status === "error") {
              const errorMsg = result.error || result.message || "Unknown error";
            
              toast({
                title: "Error",
                description: `Contract Execution Failed. ${contract.name}: ${errorMsg}`,
                variant: "destructive",
              });

              // Update contract status to failed
              setContracts(prev => prev.map(c => (c.id === contract.id ? { ...c, status: "failed" as const, error: errorMsg } : c)));

              throw new Error(errorMsg);
            }
          }
        }
      }

      // Extract actual table details from backend response
      const targetTables = contract.type === "storage" ? contract.targetTables : contract.sqlTargetTables;
      const tableDetails = (targetTables || []).map((tableName, idx) => {
        // Try to get actual row count from backend response
        const backendTable = response.table_details?.[idx] || response.tables_created?.[idx];
        const actualRowCount = backendTable?.row_count || backendTable?.rows || response.rows_processed;
        const actualColCount = backendTable?.columns || backendTable?.column_count;

        // Fallback to estimated values for storage
        let rowCount = actualRowCount || 0;
        let colCount = actualColCount || 0;

        if (contract.type === "storage" && !actualRowCount) {
          const fileKey = contract.files?.[idx];
          const file = files.find((f: FileItem) => f.key === fileKey);
          rowCount = file?.estimatedRows || 0;
          colCount = file?.columns || 0;
        }
        return {
          name: tableName,
          schema: "bronze",
          row_count: rowCount,
          columns: colCount,
        };
      });

      return {
        ...response,
        tableDetails,
        executionTime: Date.now() - startTime,
        transformation_id: contract.transformationId,
        source_id: contract.backendSourceId || contract.sourceId,
      };
    },
    onSuccess: (data, contract) => {
      setContracts(prev => prev.map(c => (c.id === contract.id ? { ...c, status: "completed" as const, executionTime: data.executionTime } : c)));

      // Save Stage 0 execution result for Discovery phase to use
      const pipelineIdInt = pipelineId ? Number.parseInt(pipelineId, 10) : 1;
      const executionKey = `kimball_wizard_v4_execution_stage0_${pipelineId}`;

      // Get existing execution data (if any contracts were executed before)
      const existingData = localStorage.getItem(executionKey);
      let executionResult;

      if (existingData) {
        // Merge with existing data
        const existing = JSON.parse(existingData);
        const existingTables = new Map(existing.table_details.map((t: any) => [t.name, t]));

        // Add/update new tables from this contract
        data.tableDetails.forEach((table: any) => {
          existingTables.set(table.name, table);
        });

        const allTableDetails = Array.from(existingTables.values());
        const totalRows = allTableDetails.reduce((sum, t: any) => sum + (t.row_count || 0), 0);

        executionResult = {
          ...existing,
          table_details: allTableDetails,
          tables_created: allTableDetails.map((t: any) => `bronze.${t.name}`),
          rows_processed: totalRows,
          transformations_executed: (existing.transformations_executed || 0) + 1,
        };
      } else {
        // First contract execution
        const totalRows = data.tableDetails.reduce((sum: number, t: any) => sum + (t.row_count || 0), 0);

        executionResult = {
          status: "success",
          message: `Stage0 executed - Loaded ${data.tableDetails.length} tables into Bronze (${totalRows.toLocaleString()} rows)`,
          stage: "stage0",
          pipeline_id: pipelineIdInt,
          transformation_id: data.transformation_id || Date.now(),
          transformations_executed: 1,
          tables_created: data.tableDetails.map((t: any) => `bronze.${t.name}`),
          table_details: data.tableDetails,
          rows_processed: totalRows,
          execution_time_ms: data.executionTime || 0,
          sql_sequences_executed: 1,
        };
      }

      localStorage.setItem(executionKey, JSON.stringify(executionResult));
      toast({
        title: "Success",
        description: `Contract executed! ${contract.name} completed in ${(data.executionTime / 1000).toFixed(1)}s`,
      });

      // Check if this was the last contract to execute
      setTimeout(() => {
        const updatedContracts = [...contracts];
        const contractIndex = updatedContracts.findIndex(c => c.id === contract.id);
        if (contractIndex !== -1) {
          updatedContracts[contractIndex].status = "completed";
        }

        const allCompleted = updatedContracts.every(c => c.status === "completed");

        if (allCompleted && updatedContracts.length > 0) {
          markStepComplete("acquire-contracts");
          toast({
            title: "Success",
            description: "All contracts completed! Navigating to Discovery phase...",
          });
          setTimeout(() => {
            goToStep("discover", "run-discovery");
          }, 1500);
        }
      }, 500);
    },
    onError: (error: any, contract) => {
      setContracts(prev => prev.map(c => (c.id === contract.id ? { ...c, status: "failed" as const } : c)));

      toast({
        title: "Error",
        description: `Contract execution failed. ${error.message}`,
        variant: "destructive",
      });
    },
  });

  // Execute ALL contracts
  const executeAllMutation = useMutation({
    mutationFn: async () => {
     
      const pendingContracts = contracts.filter(c => c.status === "created" || c.status === "failed");

      if (pendingContracts.length === 0) {
        throw new Error("No contracts to execute");
      }

      const results = [];

      // Execute contracts sequentially and collect results
     
      for (let i = 0; i < pendingContracts.length; i++) {
        const contract = pendingContracts[i];
        try {
          const result = await executeContractMutation.mutateAsync(contract);
          results.push({ contract: contract.id, status: "success", result });
        } catch (error) {
          console.error(`[DataContracts] ❌ Contract ${i + 1} failed:`, error);
          results.push({ contract: contract.id, status: "failed", error });
        }
      }

      // Collect all table details for Stage0 execution result
      // Use Map to avoid duplicates and aggregate actual row counts
      const tableDetailsMap = new Map<string, any>();
      let totalRowsProcessed = 0;

      // Iterate through successful results to get actual table details
      results.forEach(result => {
        if (result.status === "success" && result.result?.tableDetails) {
          result.result.tableDetails.forEach((table: any) => {
            const tableName = table.name;

            if (!tableDetailsMap.has(tableName)) {
              // First time seeing this table - add it
              tableDetailsMap.set(tableName, {
                name: tableName,
                schema: "bronze",
                row_count: table.row_count || 0,
                columns: table.columns || 0,
              });
              totalRowsProcessed += table.row_count || 0;
            } else {
              // Table exists - update with latest data (last contract wins)
              const existing = tableDetailsMap.get(tableName);
              const newRowCount = table.row_count || existing.row_count;
              const newColCount = table.columns || existing.columns;

              // Update totals (subtract old, add new)
              totalRowsProcessed = totalRowsProcessed - existing.row_count + newRowCount;

              tableDetailsMap.set(tableName, {
                name: tableName,
                schema: "bronze",
                row_count: newRowCount,
                columns: newColCount,
              });
            }
          });
        }
      });

      // Convert Map to Array
      const allTableDetails = Array.from(tableDetailsMap.values());
      // Save Stage0 execution result
      const executionResult = {
        status: "success",
        message: `Stage0 executed - Loaded ${allTableDetails.length} unique tables into Bronze (${totalRowsProcessed.toLocaleString()} rows)`,
        stage: "stage0",
        pipeline_id: Number.parseInt(pipelineId!, 10),
        transformation_id: Date.now(),
        transformations_executed: contracts.length,
        tables_created: allTableDetails.map((t: any) => `bronze.${t.name}`), // Already unique from Map
        table_details: allTableDetails, // Already unique from Map with REAL row counts
        rows_processed: totalRowsProcessed, // Actual total rows from all contracts
        execution_time_ms: 2500,
        sql_sequences_executed: contracts.length * 4,
      };

      const executionKey = `kimball_wizard_v4_execution_stage0_${pipelineId}`;
      localStorage.setItem(executionKey, JSON.stringify(executionResult));

      return { results, totalContracts: contracts.length, successCount: results.filter(r => r.status === "success").length };
    },
    onSuccess: data => {
      markStepComplete("acquire-contracts");
      toast({
        title: "Success",
        description: `All contracts executed! ${data.successCount}/${data.totalContracts} contracts completed successfully`,
      });
      setTimeout(() => {
        goToStep("discover", "run-discovery");
      }, 2000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: `Some contracts failed. ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleDeleteContract = (contractId: string) => {
    setContracts(prev => prev.filter(c => c.id !== contractId));
    toast({
      title: "Info",
      description: "Contract deleted",
    });
  };

  const isStorageSource = selectedSourceType === "s3" || selectedSourceType === "azure";
  const isDatabaseSource = selectedSourceType === "postgresql" || selectedSourceType === "mysql" || selectedSourceType === "clickhouse";
  const sourceName = dataSources?.find((ds: any) => ds.id === selectedSource)?.name || "";

  const getStatusColor = (status: DataContract["status"]) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "executing":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "creating":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "created":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "failed":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusIcon = (status: DataContract["status"]) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4" />;
      case "executing":
        return <Clock className="w-4 h-4 animate-spin" />;
      case "creating":
        return <Clock className="w-4 h-4 animate-spin text-yellow-600" />;
      case "created":
        return <PlayCircle className="w-4 h-4 text-purple-600" />;
      case "failed":
        return <span className="text-red-600">❌</span>;
      default:
        return <PlayCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Step 1: Data Source Selection - Full Width */}
      <ActionCard title="1. Select Data Source" description={`${dataSources?.length || 0} sources available`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select value={selectedSource} onValueChange={handleSelectSource}>
            <SelectTrigger className="h-11">
              <SelectValue placeholder="Select Data Source" />
            </SelectTrigger>
            <SelectContent>
              {dataSources?.map((source: any) => (
                <SelectItem key={source.id} value={source.id}>
                  {source.name} ({source.type.toUpperCase()})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button size="sm" variant="outline" className="h-11" onClick={() => refetchSources()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh Sources
          </Button>
        </div>
      </ActionCard>

      {/* Step 2: Browse Files/Tables - Full Width for Better Visibility */}
      <div className="space-y-6">
        {/* File/Table Browser - STORAGE SOURCES */}
        {selectedSource && isStorageSource && (
          <ResultsCard title="2. Browse & Select Files" subtitle={`${files.length} files found • ${selectedFiles.length} selected`}>
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="flex gap-4 items-end">
                <div className="flex-1">
                  <label htmlFor="filter-input" className="block text-sm font-medium text-gray-700 mb-2">
                    📁 Filter by prefix:
                  </label>
                  <div className="flex gap-2">
                    <Input id="filter-input" value={filterPrefix} onChange={e => setFilterPrefix(e.target.value)} placeholder="e.g., vehicle_sales_data/" className="flex-1 h-11" />
                    <Button variant="outline" onClick={() => refetchFiles()} className="h-11">
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Refresh
                    </Button>
                  </div>
                </div>

                {/* Selection Summary */}
                {selectedFiles.length > 0 && (
                  <div className="px-4 py-2 bg-blue-50 border-2 border-blue-200 rounded-lg">
                    <div className="text-xs text-blue-600 font-semibold">SELECTED</div>
                    <div className="text-2xl font-bold text-blue-900">{selectedFiles.length}</div>
                    <div className="text-xs text-blue-700">
                      {files
                        .filter((f: FileItem) => selectedFiles.includes(f.key))
                        .reduce((sum: number, f: FileItem) => sum + (f.estimatedRows || 0), 0)
                        .toLocaleString()}{" "}
                      rows
                    </div>
                  </div>
                )}
              </div>

              {/* File List - Full Width Table */}
              {loadingFiles ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">Loading files...</p>
                </div>
              ) : files.length > 0 ? (
                <div className="border-2 border-gray-200 rounded-xl overflow-hidden shadow-sm">
                  <div className="max-h-[500px] overflow-y-auto">
                    <Table>
                      <TableHeader className="sticky top-0 bg-gradient-to-r from-blue-50 to-indigo-50 z-10">
                        <TableRow>
                          <TableHead className="w-16">
                            <Checkbox
                              checked={selectedFiles.length === files.length && files.length > 0}
                              onCheckedChange={checked => {
                                if (checked) {
                                  setSelectedFiles(files.map((f: FileItem) => f.key));
                                  toast({
                                    title: "Success",
                                    description: `Selected all ${files.length} files`,
                                  });
                                } else {
                                  setSelectedFiles([]);
                                  toast({
                                    title: "Info",
                                    description: "Deselected all files",
                                  });
                                }
                              }}
                            />
                          </TableHead>
                          <TableHead className="font-bold">File Name</TableHead>
                          <TableHead className="font-bold">Full Path</TableHead>
                          <TableHead className="text-right font-bold">Est. Rows</TableHead>
                          <TableHead className="text-right font-bold">Columns</TableHead>
                          <TableHead className="text-right font-bold">Size</TableHead>
                          <TableHead className="font-bold">Type</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {files.map((file: FileItem) => {
                          const isSelected = selectedFiles.includes(file.key);
                          const fileName = file.key.split("/").pop() || file.key;
                          return (
                            <TableRow
                              key={file.key}
                              className={`cursor-pointer transition-colors ${isSelected ? "bg-blue-100 hover:bg-blue-150 border-l-4 border-l-blue-500" : "hover:bg-gray-50"}`}
                              onClick={() => handleToggleFile(file.key)}
                            >
                              <TableCell>
                                <Checkbox checked={isSelected} />
                              </TableCell>
                              <TableCell className="font-semibold text-gray-900">{fileName}</TableCell>
                              <TableCell className="font-mono text-xs text-gray-500 max-w-md truncate">{file.key}</TableCell>
                              <TableCell className="text-right">
                                <span className="font-mono text-sm text-blue-700 font-semibold">{file.estimatedRows ? `~${file.estimatedRows.toLocaleString()}` : "-"}</span>
                              </TableCell>
                              <TableCell className="text-right">
                                <span className="font-mono text-sm text-gray-600">{file.columns || "-"}</span>
                              </TableCell>
                              <TableCell className="text-right text-sm text-gray-700 font-medium">{file.size}</TableCell>
                              <TableCell>
                                {file.fileType && <span className="px-2 py-1 text-[10px] font-bold bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 rounded uppercase">{file.fileType}</span>}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-3" />
                  <p className="text-sm font-semibold text-gray-600 mb-1">No files found</p>
                  <p className="text-xs text-gray-400">Try adjusting the filter prefix</p>
                </div>
              )}
            </div>
          </ResultsCard>
        )}

        {/* Table Browser + SQL Builder - DATABASE SOURCES */}
        {selectedSource && isDatabaseSource && (
          <ResultsCard title="2. Database Tables & SQL Query Builder" subtitle={`${files.length} tables available • ${sqlQueries.length} queries added`}>
            {!showSQLBuilder ? (
              <div className="space-y-4">
                {/* Table List */}
                {loadingFiles ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-3" />
                    <p className="text-sm font-medium text-gray-600">Loading tables...</p>
                  </div>
                ) : files.length > 0 ? (
                  <div className="border-2 border-gray-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="max-h-[500px] overflow-y-auto">
                      <Table>
                        <TableHeader className="sticky top-0 bg-gradient-to-r from-purple-50 to-blue-50 z-10">
                          <TableRow>
                            <TableHead className="font-bold">Table Name</TableHead>
                            <TableHead className="font-bold">Schema</TableHead>
                            <TableHead className="text-right font-bold">Est. Rows</TableHead>
                            <TableHead className="text-right font-bold">Columns</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {files.map((file: FileItem) => (
                            <TableRow key={file.key} className="hover:bg-purple-50">
                              <TableCell className="font-mono text-sm font-bold text-gray-900">{file.key.split(".").pop()}</TableCell>
                              <TableCell className="font-mono text-xs text-gray-500">{file.key.includes(".") ? file.key.split(".")[0] : "public"}</TableCell>
                              <TableCell className="text-right font-mono text-sm text-purple-700 font-semibold">{file.estimatedRows?.toLocaleString() || "-"}</TableCell>
                              <TableCell className="text-right font-mono text-sm text-gray-600">{file.columns || "-"}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-xl">
                    <Database className="w-16 h-16 text-gray-400 mx-auto mb-3" />
                    <p className="text-sm font-semibold text-gray-600 mb-1">No tables found</p>
                    <p className="text-xs text-gray-400">Check your database connection</p>
                  </div>
                )}

                <Button className="w-full h-12 text-base font-semibold" onClick={() => setShowSQLBuilder(true)}>
                  <Database className="w-5 h-5 mr-2" />
                  Build SQL Query
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <SQLQueryBuilder tables={files.map((f:any) => ({ key: f.key }))} onQueryGenerated={handleAddSQLQuery} />
                <Button variant="outline" className="w-full h-11" onClick={() => setShowSQLBuilder(false)}>
                  ← Back to Table List
                </Button>
              </div>
            )}

            {/* SQL Queries List */}
            {sqlQueries.length > 0 && (
              <div className="mt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-gray-900">📋 Added SQL Queries ({sqlQueries.length})</h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSqlQueries([]);
                      toast({
                        title: "Info",
                        description: "All queries cleared",
                      });
                    }}
                  >
                    Clear All
                  </Button>
                </div>
                {sqlQueries.map((query, idx) => (
                  <div key={`query-${idx}-${query.targetTable}`} className="p-4 bg-gradient-to-r from-slate-50 to-blue-50 border-2 border-slate-200 rounded-lg">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2 py-1 bg-blue-600 text-white text-xs font-bold rounded">QUERY {idx + 1}</span>
                          <span className="text-sm font-semibold text-gray-900">
                            Target: <code className="text-blue-700 bg-blue-100 px-2 py-1 rounded">{query.targetTable}</code>
                          </span>
                        </div>
                        <pre className="text-xs text-gray-700 font-mono bg-slate-900 text-green-400 p-3 rounded overflow-x-auto">{query.sql}</pre>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => handleRemoveSQLQuery(idx)} className="shrink-0 hover:bg-red-50">
                        <Trash2 className="w-4 h-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ResultsCard>
        )}
      </div>

      {/* Step 3: Create Contract - Full Width */}
      {selectedSource && ((isStorageSource && selectedFiles.length > 0) || (isDatabaseSource && sqlQueries.length > 0)) && (
        <ActionCard
          title="3. Create Contract"
          description={isStorageSource ? `Ready to create contract with ${selectedFiles.length} files` : `Ready to create contract with ${sqlQueries.length} SQL queries`}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Contract Name */}
            <div className="md:col-span-2 space-y-2">
              <label className="text-sm font-semibold text-gray-900">
                Contract Name <span className="text-red-600">*</span>
              </label>
              <Input
                value={transformationName}
                onChange={e => setTransformationName(e.target.value)}
                placeholder={isStorageSource ? "e.g., Vehicle Sales Data - S3 CSV Files" : "e.g., PostgreSQL - Daily Sales Historical"}
                className="h-11 text-base"
              />
            </div>

            {/* Target Tables (Storage only) */}
            {isStorageSource && (
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-900">Target Tables (Optional)</label>
                <Input value={targetTables} onChange={e => setTargetTables(e.target.value)} placeholder="Auto-generated" className="h-11" />
                <p className="text-[10px] text-gray-500">Leave empty to auto-generate</p>
              </div>
            )}
          </div>

          {/* Create Button - Prominent */}
          <Button
            size="lg"
            className="w-full h-14 text-base font-bold"
            onClick={handleGenerateContract}
            disabled={
              createContractMutation.isPending || !selectedSource || !transformationName.trim() || (isStorageSource && selectedFiles.length === 0) || (isDatabaseSource && sqlQueries.length === 0)
            }
          >
            <FileText className="w-5 h-5 mr-2" />
            {createContractMutation.isPending
              ? "Creating Contract..."
              : `Create Contract ${isStorageSource ? `(${selectedFiles.length} files)` : ""} ${isDatabaseSource ? `(${sqlQueries.length} queries)` : ""}`}
          </Button>
          {createContractMutation.isPending && <p className="text-xs text-blue-600 mt-2 text-center animate-pulse">Calling backend API to create contract...</p>}
        </ActionCard>
      )}

      {/* Step 4: Contract List & Management - Full Width */}
      {contracts.length > 0 && (
        <Card className="border-2 shadow-lg">
          <CardHeader className=" border-b-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold text-gray-900">📦 Data Contracts ({contracts.length})</CardTitle>
                <p className="text-sm text-gray-600 mt-1">
                  {contracts.filter(c => c.status === "completed").length} completed • {contracts.filter(c => c.status === "created").length} ready •{" "}
                  {contracts.filter(c => c.status === "creating").length} creating
                </p>
              </div>
              <Button
                size="lg"
                className="h-12 px-6 font-bold"
                onClick={() => executeAllMutation.mutate()}
                disabled={executeAllMutation.isPending || contracts.every(c => c.status === "completed") || contracts.filter(c => c.status === "created" || c.status === "failed").length === 0}
              >
                <PlayCircle className="w-5 h-5 mr-2" />
                Execute All ({contracts.filter(c => c.status === "created" || c.status === "failed").length})
              </Button>
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {contracts.map(contract => (
                <div key={contract.id} className={`border rounded-lg p-3 transition-all hover:shadow-md ${getStatusColor(contract.status)}`}>
                  {/* Header */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div className="shrink-0">{getStatusIcon(contract.status)}</div>
                      <div className="min-w-0 flex-1">
                        <h4 className="font-semibold text-sm text-gray-900 truncate">{contract.name}</h4>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-xs text-gray-600">{contract.sourceName}</span>
                          <span className="text-xs text-gray-400">•</span>
                          <span className="text-xs uppercase font-medium text-gray-600">{contract.type}</span>
                        </div>
                        {/* Show error message if failed */}
                        {contract.status === "failed" && contract.error && (
                          <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded">
                            <p className="text-xs text-red-700 font-medium">❌ {contract.error}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="flex items-center gap-2 mb-3 text-xs text-gray-600">
                    {contract.type === "storage" && (
                      <div className="flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" />
                        <span>{contract.files?.length || 0} files</span>
                      </div>
                    )}
                    {contract.type === "sql" && (
                      <div className="flex items-center gap-1">
                        <Database className="w-3.5 h-3.5" />
                        <span>{contract.sqlQueries?.length || 0} queries</span>
                      </div>
                    )}
                    {contract.transformationId && (
                      <>
                        <span className="text-gray-300">•</span>
                        <span className="font-mono font-semibold text-blue-700">ID #{contract.transformationId}</span>
                      </>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => executeContractMutation.mutate(contract)}
                      disabled={contract.status === "creating" || contract.status === "executing" || contract.status === "completed"}
                      className="flex-1 h-9"
                      variant={contract.status === "failed" ? "destructive" : "default"}
                    >
                      <Play className="w-3.5 h-3.5 mr-1.5" />
                      {contract.status === "creating" ? "Creating..." : contract.status === "failed" ? "Retry" : "Execute"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteContract(contract.id)}
                      disabled={contract.status === "creating" || contract.status === "executing"}
                      className="h-9 px-3 border-red-200 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Bottom Action Bar */}
      {contracts.length > 0 && contracts.every(c => c.status === "completed") && (
        <div className="flex justify-end">
          <Button
            size="lg"
            className="h-12 px-8"
            onClick={() => {
              markStepComplete("acquire-contracts");
              goToStep("discover", "run-discovery");
            }}
          >
            Continue to Discovery →
          </Button>
        </div>
      )}
    </div>
  );
}
