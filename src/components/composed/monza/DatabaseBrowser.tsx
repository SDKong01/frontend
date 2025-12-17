import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DatabaseConnection } from "@/types/database";
import { AlertCircle, CheckCircle, Database, FileText, Folder, Loader2, RefreshCw, Table } from "lucide-react";
import { useEffect, useState } from "react";

interface DatabaseBrowserProps {
  connectionConfig: DatabaseConnection;
  onTableSelect: (catalog: string, schema: string, table: string) => void;
  isConnected: boolean;
}

interface CatalogItem {
  name: string;
  type: "catalog";
}

interface SchemaItem {
  name: string;
  catalog: string;
  type: "schema";
}

interface TableItem {
  name: string;
  type: string;
  catalog: string;
  schema: string;
  estimatedRows: number;
  accessible: boolean;
}

export function DatabaseBrowser({ connectionConfig, onTableSelect, isConnected }: DatabaseBrowserProps) {
  const [catalogs, setCatalogs] = useState<CatalogItem[]>([]);
  const [schemas, setSchemas] = useState<SchemaItem[]>([]);
  const [tables, setTables] = useState<TableItem[]>([]);

  const [selectedCatalog, setSelectedCatalog] = useState<string>("");
  const [selectedSchema, setSelectedSchema] = useState<string>("");
  const [selectedTable, setSelectedTable] = useState<string>("");

  const [loadingCatalogs, setLoadingCatalogs] = useState(false);
  const [loadingSchemas, setLoadingSchemas] = useState(false);
  const [loadingTables, setLoadingTables] = useState(false);

  const [error, setError] = useState<string>("");

  // Load catalogs when connected
  useEffect(() => {
    if (isConnected) {
      loadCatalogs();
    } else {
      // Reset all state when disconnected
      setCatalogs([]);
      setSchemas([]);
      setTables([]);
      setSelectedCatalog("");
      setSelectedSchema("");
      setSelectedTable("");
    }
  }, [isConnected]);

  // Load schemas when catalog is selected
  useEffect(() => {
    if (selectedCatalog) {
      loadSchemas(selectedCatalog);
      setSchemas([]);
      setTables([]);
      setSelectedSchema("");
      setSelectedTable("");
    }
  }, [selectedCatalog]);

  // Load tables when schema is selected
  useEffect(() => {
    if (selectedCatalog && selectedSchema) {
      loadTables(selectedCatalog, selectedSchema);
      setTables([]);
      setSelectedTable("");
    }
  }, [selectedCatalog, selectedSchema]);

  const loadCatalogs = async () => {
    setLoadingCatalogs(true);
    setError("");

    try {
      const response = await fetch("/api/clickhouse/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config: connectionConfig,
          type: "catalogs",
        }),
      });

      const result = await response.json();

      if (result.success) {
        setCatalogs(result.data);
        // Auto-select the default catalog if available
        const defaultCatalog = result.data.find((cat: CatalogItem) => cat.name === connectionConfig.catalog);
        if (defaultCatalog) {
          setSelectedCatalog(defaultCatalog.name);
        }
      } else {
        setError(result.error || "Failed to load catalogs");
      }
    } catch (err: any) {
      setError(err.message || "Failed to load catalogs");
    } finally {
      setLoadingCatalogs(false);
    }
  };

  const loadSchemas = async (catalog: string) => {
    setLoadingSchemas(true);
    setError("");

    try {
      const response = await fetch("/api/clickhouse/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config: connectionConfig,
          type: "schemas",
          catalog: catalog,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setSchemas(result.data);
        // Auto-select the default schema if available
        const defaultSchema = result.data.find((sch: SchemaItem) => sch.name === connectionConfig.schema);
        if (defaultSchema) {
          setSelectedSchema(defaultSchema.name);
        }
      } else {
        setError(result.error || "Failed to load schemas");
      }
    } catch (err: any) {
      setError(err.message || "Failed to load schemas");
    } finally {
      setLoadingSchemas(false);
    }
  };

  const loadTables = async (catalog: string, schema: string) => {
    setLoadingTables(true);
    setError("");

    try {
      const response = await fetch("/api/clickhouse/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config: connectionConfig,
          type: "tables",
          catalog: catalog,
          schema: schema,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setTables(result.data);
      } else {
        setError(result.error || "Failed to load tables");
      }
    } catch (err: any) {
      setError(err.message || "Failed to load tables");
    } finally {
      setLoadingTables(false);
    }
  };

  const handleTableSelect = (table: TableItem) => {
    setSelectedTable(table.name);
    onTableSelect(table.catalog, table.schema, table.name);
  };

  const refresh = () => {
    if (selectedCatalog && selectedSchema) {
      loadTables(selectedCatalog, selectedSchema);
    } else if (selectedCatalog) {
      loadSchemas(selectedCatalog);
    } else {
      loadCatalogs();
    }
  };

  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Database className="w-5 h-5" />
            <span>Database Explorer</span>
          </CardTitle>
          <CardDescription>Connect to your database to browse catalogs, schemas, and tables</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center py-8">
          <div className="text-center text-gray-500">
            <Database className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>Please establish a database connection first</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-2">
              <Database className="w-5 h-5" />
              <span>Database Explorer</span>
            </CardTitle>
            <CardDescription>Browse and select from available catalogs, schemas, and tables</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={refresh} className="flex items-center space-x-1">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Catalogs */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Database className="w-4 h-4" />
            <h3 className="font-medium">Catalogs</h3>
            {loadingCatalogs && <Loader2 className="w-4 h-4 animate-spin" />}
          </div>

          {loadingCatalogs ? (
            <div className="space-y-2">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {catalogs.map(catalog => (
                <Button key={catalog.name} variant={selectedCatalog === catalog.name ? "default" : "outline"} className="justify-start h-auto p-3" onClick={() => setSelectedCatalog(catalog.name)}>
                  <div className="flex items-center space-x-2">
                    <Database className="w-4 h-4" />
                    <span>{catalog.name}</span>
                    {selectedCatalog === catalog.name && <CheckCircle className="w-4 h-4 ml-auto" />}
                  </div>
                </Button>
              ))}
            </div>
          )}
        </div>

        {/* Schemas */}
        {selectedCatalog && (
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Folder className="w-4 h-4" />
              <h3 className="font-medium">Schemas in "{selectedCatalog}"</h3>
              {loadingSchemas && <Loader2 className="w-4 h-4 animate-spin" />}
            </div>

            {loadingSchemas ? (
              <div className="space-y-2">
                {[1, 2, 3].map(i => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {schemas.map(schema => (
                  <Button key={schema.name} variant={selectedSchema === schema.name ? "default" : "outline"} className="justify-start h-auto p-3" onClick={() => setSelectedSchema(schema.name)}>
                    <div className="flex items-center space-x-2">
                      <Folder className="w-4 h-4" />
                      <span>{schema.name}</span>
                      {selectedSchema === schema.name && <CheckCircle className="w-4 h-4 ml-auto" />}
                    </div>
                  </Button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tables */}
        {selectedCatalog && selectedSchema && (
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Table className="w-4 h-4" />
              <h3 className="font-medium">
                Tables in "{selectedCatalog}.{selectedSchema}"
              </h3>
              {loadingTables && <Loader2 className="w-4 h-4 animate-spin" />}
            </div>

            {loadingTables ? (
              <div className="space-y-2">
                {[1, 2, 3, 4, 5].map(i => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {tables.map(table => (
                  <div
                    key={table.name}
                    className={`p-3 border rounded-lg cursor-pointer transition-colors ${selectedTable === table.name ? "bg-blue-50 border-blue-300" : "hover:bg-gray-50 border-gray-200"}`}
                    onClick={() => handleTableSelect(table)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4" />
                        <span className="font-medium">{table.name}</span>
                        <Badge variant={table.accessible ? "secondary" : "destructive"} className="text-xs">
                          {table.type}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <span>{table.estimatedRows.toLocaleString()} rows</span>
                        {selectedTable === table.name && <CheckCircle className="w-4 h-4 text-blue-600" />}
                        {!table.accessible && (
                          <div title="Table not accessible">
                            <AlertCircle className="w-4 h-4 text-red-500" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {tables.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>No tables found in this schema</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Selection Summary */}
        {selectedCatalog && selectedSchema && selectedTable && (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center space-x-2 text-green-800">
              <CheckCircle className="w-5 h-5" />
              <span className="font-medium">Selected Table:</span>
            </div>
            <p className="mt-1 text-sm text-green-700">
              <span className="font-mono">
                {selectedCatalog}.{selectedSchema}.{selectedTable}
              </span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
