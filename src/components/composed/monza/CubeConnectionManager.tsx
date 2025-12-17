"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CheckCircle, Loader2, Database, Zap, AlertTriangle, Save, Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CubeConnection } from "@/types/monza/monza";

interface CubeConnectionManagerProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
  readonly onSave: (connection: CubeConnection) => void;
  readonly initialConnection?: CubeConnection;
  readonly cubeName: string;
}

export function CubeConnectionManager({ isOpen, onClose, onSave, initialConnection, cubeName }: CubeConnectionManagerProps) {
  // Convert CubeConnection to DatabaseConnection format for compatibility
  const [connectionConfig, setConnectionConfig] = useState({
    connectionType: (initialConnection?.type || "clickhouse") as "clickhouse" | "essbase",
    username: initialConnection?.username || "default",
    password: initialConnection?.password || "",
    hostname: initialConnection?.hostname || "3.150.3.160",
    port: initialConnection?.port?.toString() || "8123",
    catalog: initialConnection?.catalog || "default",
    schema: initialConnection?.schema || "default",
    authMethod: "native" as "native" | "kerberos" | "token",
    useSSL: initialConnection?.ssl || false,
    useProxy: false,
    useSSH: false,
    accessToken: "",
    // Essbase defaults
    japiProvider: "http://10.13.1.13:13080/aps/JAPI",
    olapServer: "10.13.1.13",
    application: "Vision",
    cube: "Plan1",
  });

  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionTestResult, setConnectionTestResult] = useState<{ success: boolean; message: string; details?: any } | null>(null);

  // Database exploration state
  const [showExploreDialog, setShowExploreDialog] = useState(false);
  const [isExploring, setIsExploring] = useState(false);
  const [availableCatalogs, setAvailableCatalogs] = useState<any[]>([]);
  const [availableSchemas, setAvailableSchemas] = useState<any[]>([]);
  const [selectedCatalogForExplore, setSelectedCatalogForExplore] = useState<string>("");
  const [selectedSchemaForExplore, setSelectedSchemaForExplore] = useState<string>("");
  const [exploreError, setExploreError] = useState<string>("");

  // Test database connection (exactly like Cube Designer)
  const testConnection = async () => {
    setIsTestingConnection(true);
    setConnectionTestResult(null);

    try {
      const response = await fetch("/api/database/test-connection", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ config: connectionConfig }),
      });

      const result = await response.json();
      setConnectionTestResult(result);

      if (result.success) {
      } else {
        console.error("❌ Connection test failed:", result);
      }
    } catch (error) {
      console.error("Connection test error:", error);
      setConnectionTestResult({
        success: false,
        message: error instanceof Error ? error.message : "Network error occurred",
      });
    } finally {
      setIsTestingConnection(false);
    }
  };

  // Explore database to discover catalogs and schemas (exactly like Cube Designer)
  const exploreDatabase = async () => {
    setIsExploring(true);
    setExploreError("");
    setAvailableCatalogs([]);
    setAvailableSchemas([]);
    setSelectedCatalogForExplore("");
    setSelectedSchemaForExplore("");

    try {
      // First, test the connection
      const testResponse = await fetch("/api/database/test-connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config: connectionConfig }),
      });

      const testResult = await testResponse.json();

      if (!testResult.success) {
        setExploreError(`Connection failed: ${testResult.message}`);
        return;
      }

      // If connection is successful, load catalogs
      const catalogResponse = await fetch("/api/clickhouse/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config: connectionConfig,
          type: "catalogs",
        }),
      });

      const catalogResult = await catalogResponse.json();

      if (catalogResult.success && catalogResult.data) {
        setAvailableCatalogs(catalogResult.data);
        setShowExploreDialog(true);
      } else {
        setExploreError(`Failed to load catalogs: ${catalogResult.error || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Exploration error:", error);
      setExploreError(error instanceof Error ? error.message : "Failed to explore database");
    } finally {
      setIsExploring(false);
    }
  };

  // Load schemas for selected catalog
  const loadSchemasForCatalog = async (catalogName: string) => {
    setSelectedCatalogForExplore(catalogName);
    setAvailableSchemas([]);
    setSelectedSchemaForExplore("");

    try {
      const response = await fetch("/api/trino/explore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config: connectionConfig,
          type: "schemas",
          catalog: catalogName,
        }),
      });

      const result = await response.json();

      if (result.success && result.data) {
        setAvailableSchemas(result.data);
      }
    } catch (error) {
      console.error("Error loading schemas:", error);
    }
  };

  // Apply selected catalog and schema
  const applySelectedCatalogSchema = () => {
    setConnectionConfig(prev => ({
      ...prev,
      catalog: selectedCatalogForExplore || "default",
      schema: selectedSchemaForExplore || "default",
    }));
    setShowExploreDialog(false);
  };

  const createDemoConnection = () => {
    const demoConnection: CubeConnection = {
      id: `demo-${Date.now()}`,
      type: "demo",
      isDemo: true,
      testResult: {
        success: true,
        message: "Demo connection - uses sample data",
        timestamp: new Date().toISOString(),
      },
    };

    onSave(demoConnection);
    onClose();
  };

  const handleSave = () => {
    if (!connectionTestResult?.success) {
      setConnectionTestResult({
        success: false,
        message: "Please test the connection successfully before saving",
      });
      return;
    }

    // Convert back to CubeConnection format
    const cubeConnection: CubeConnection = {
      id: initialConnection?.id || `conn-${Date.now()}`,
      type: connectionConfig.connectionType as "clickhouse" | "demo",
      hostname: connectionConfig.hostname,
      port: connectionConfig.port,
      username: connectionConfig.username,
      password: connectionConfig.password,
      catalog: connectionConfig.catalog,
      schema: connectionConfig.schema,
      ssl: connectionConfig.useSSL,
      isDemo: false,
      testResult: connectionTestResult
        ? {
            success: connectionTestResult.success,
            message: connectionTestResult.message,
            timestamp: new Date().toISOString(),
          }
        : undefined,
    };

    onSave(cubeConnection);
    onClose();
  };

  return (
    <>
      {/* Main Connection Dialog (exactly like Cube Designer) */}
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-xl shadow-2xl max-w-2xl w-full h-[85vh] flex flex-col"
            >
              {/* Fixed Header */}
              <div className="flex-shrink-0 p-6 border-b border-gray-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold text-gray-900">{connectionConfig.connectionType === "clickhouse" ? `ClickHouse Database Connection` : `Essbase Connection`}</h2>
                  <Button variant="outline" size="sm" onClick={onClose}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <p className="text-sm text-gray-600 mt-2">Configure connection for "{cubeName}"</p>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto p-6">
                <div className="space-y-6">
                  {/* Connection Type Selector */}
                  <div>
                    <Label htmlFor="connection-type">Connection Type</Label>
                    <div className="flex space-x-2 mt-2">
                      <Button
                        variant={connectionConfig.connectionType === "clickhouse" ? "default" : "outline"}
                        onClick={() =>
                          setConnectionConfig(prev => ({
                            ...prev,
                            connectionType: "clickhouse",
                            hostname: "3.150.3.160",
                            port: "8123",
                            catalog: "default",
                            schema: "default",
                            authMethod: "native",
                            useSSL: false,
                          }))
                        }
                        className="flex-1"
                      >
                        <Database className="w-4 h-4 mr-2" />
                        ClickHouse
                      </Button>
                      <Button
                        variant={connectionConfig.connectionType === "essbase" ? "default" : "outline"}
                        onClick={() =>
                          setConnectionConfig(prev => ({
                            ...prev,
                            connectionType: "essbase",
                            japiProvider: "http://10.13.1.13:13080/aps/JAPI",
                            olapServer: "10.13.1.13",
                            application: "Vision",
                            cube: "Plan1",
                          }))
                        }
                        className="flex-1"
                      >
                        <Database className="w-4 h-4 mr-2" />
                        Essbase
                      </Button>
                      <Button variant="outline" onClick={createDemoConnection} className="flex-1">
                        <Zap className="w-4 h-4 mr-2" />
                        Demo Connection
                      </Button>
                    </div>
                  </div>

                  {/* ClickHouse Connection Fields */}
                  {connectionConfig.connectionType === "clickhouse" && (
                    <>
                      {/* Basic Connection */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="hostname">Hostname/Server</Label>
                          <Input
                            id="hostname"
                            value={connectionConfig.hostname || ""}
                            onChange={e => setConnectionConfig(prev => ({ ...prev, hostname: e.target.value }))}
                            placeholder="clickhouse.example.com"
                          />
                        </div>
                        <div>
                          <Label htmlFor="port">Port</Label>
                          <Input id="port" value={connectionConfig.port || ""} onChange={e => setConnectionConfig(prev => ({ ...prev, port: e.target.value }))} placeholder="8080" />
                        </div>
                      </div>

                      {/* Authentication */}
                      <div>
                        <Label htmlFor="auth-method">Authentication Method</Label>
                        <Select value={connectionConfig.authMethod || "native"} onValueChange={(value: any) => setConnectionConfig(prev => ({ ...prev, authMethod: value }))}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="native">Native</SelectItem>
                            <SelectItem value="kerberos">Kerberos</SelectItem>
                            <SelectItem value="token">Access Token</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {connectionConfig.authMethod === "native" && (
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="username">Username</Label>
                            <Input id="username" value={connectionConfig.username} onChange={e => setConnectionConfig(prev => ({ ...prev, username: e.target.value }))} />
                          </div>
                          <div>
                            <Label htmlFor="password">Password</Label>
                            <Input id="password" type="password" value={connectionConfig.password} onChange={e => setConnectionConfig(prev => ({ ...prev, password: e.target.value }))} />
                          </div>
                        </div>
                      )}

                      {connectionConfig.authMethod === "token" && (
                        <div>
                          <Label htmlFor="access-token">Access Token</Label>
                          <Textarea
                            id="access-token"
                            value={connectionConfig.accessToken || ""}
                            onChange={e => setConnectionConfig(prev => ({ ...prev, accessToken: e.target.value }))}
                            placeholder="Enter your access token"
                          />
                        </div>
                      )}
                    </>
                  )}

                  {/* Essbase Connection Fields */}
                  {connectionConfig.connectionType === "essbase" && (
                    <>
                      <div>
                        <Label htmlFor="japi-provider">JAPI Provider</Label>
                        <Input
                          id="japi-provider"
                          value={connectionConfig.japiProvider || ""}
                          onChange={e => setConnectionConfig(prev => ({ ...prev, japiProvider: e.target.value }))}
                          placeholder="http://10.13.1.13:13080/aps/JAPI"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="username">Username</Label>
                          <Input id="username" value={connectionConfig.username} onChange={e => setConnectionConfig(prev => ({ ...prev, username: e.target.value }))} placeholder="admin" />
                        </div>
                        <div>
                          <Label htmlFor="password">Password</Label>
                          <Input
                            id="password"
                            type="password"
                            value={connectionConfig.password}
                            onChange={e => setConnectionConfig(prev => ({ ...prev, password: e.target.value }))}
                            placeholder="8Y3p10H_04"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="olap-server">OLAP Server</Label>
                          <Input
                            id="olap-server"
                            value={connectionConfig.olapServer || ""}
                            onChange={e => setConnectionConfig(prev => ({ ...prev, olapServer: e.target.value }))}
                            placeholder="localhost"
                          />
                        </div>
                        <div>
                          <Label htmlFor="application">Application</Label>
                          <Input
                            id="application"
                            value={connectionConfig.application || ""}
                            onChange={e => setConnectionConfig(prev => ({ ...prev, application: e.target.value }))}
                            placeholder="Sample"
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="cube">Cube</Label>
                        <Input id="cube" value={connectionConfig.cube || ""} onChange={e => setConnectionConfig(prev => ({ ...prev, cube: e.target.value }))} placeholder="Basic" />
                      </div>
                    </>
                  )}

                  {/* ClickHouse-specific options */}
                  {connectionConfig.connectionType === "clickhouse" && (
                    <>
                      {/* Catalog and Schema */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium text-gray-900">Database Options</h3>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={exploreDatabase}
                            disabled={isExploring || !connectionConfig.hostname || !connectionConfig.username}
                            className="flex items-center space-x-2"
                          >
                            {isExploring ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Exploring...</span>
                              </>
                            ) : (
                              <>
                                <Search className="w-4 h-4" />
                                <span>Browse Database</span>
                              </>
                            )}
                          </Button>
                        </div>
                        <p className="text-sm text-gray-600 mb-3">Default values are set. Enter manually or use "Browse Database" to explore available catalogs and schemas</p>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="catalog">Catalog</Label>
                            <Input id="catalog" value={connectionConfig.catalog || ""} onChange={e => setConnectionConfig(prev => ({ ...prev, catalog: e.target.value }))} placeholder="default" />
                          </div>
                          <div>
                            <Label htmlFor="schema">Schema</Label>
                            <Input id="schema" value={connectionConfig.schema || ""} onChange={e => setConnectionConfig(prev => ({ ...prev, schema: e.target.value }))} placeholder="default" />
                          </div>
                        </div>

                        {exploreError && (
                          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                            <div className="flex items-center space-x-2 text-red-800">
                              <AlertTriangle className="w-4 h-4" />
                              <span className="font-medium">Exploration Error</span>
                            </div>
                            <p className="text-red-700 text-sm mt-1">{exploreError}</p>
                          </div>
                        )}
                      </div>

                      {/* Advanced Options */}
                      <div className="border-t pt-4">
                        <h3 className="font-medium text-gray-900 mb-3">Advanced Options</h3>
                        <div className="space-y-3">
                          <label className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={connectionConfig.useSSL || false}
                              onChange={e => setConnectionConfig(prev => ({ ...prev, useSSL: e.target.checked }))}
                              className="rounded"
                            />
                            <span>Use SSL</span>
                          </label>
                          <label className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={connectionConfig.useProxy || false}
                              onChange={e => setConnectionConfig(prev => ({ ...prev, useProxy: e.target.checked }))}
                              className="rounded"
                            />
                            <span>Use Proxy</span>
                          </label>
                          <label className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={connectionConfig.useSSH || false}
                              onChange={e => setConnectionConfig(prev => ({ ...prev, useSSH: e.target.checked }))}
                              className="rounded"
                            />
                            <span>SSH Tunneling</span>
                          </label>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Test Connection Result */}
                  {connectionTestResult && (
                    <div className={`p-4 border rounded-lg ${connectionTestResult.success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
                      <div className={`flex items-center space-x-2 ${connectionTestResult.success ? "text-green-800" : "text-red-800"}`}>
                        {connectionTestResult.success ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                        <span className="font-medium">{connectionTestResult.success ? "Connection Test Successful" : "Connection Test Failed"}</span>
                      </div>
                      <p className={`mt-1 ${connectionTestResult.success ? "text-green-700" : "text-red-700"}`}>{connectionTestResult.message}</p>
                      {connectionTestResult.details && (
                        <div className="mt-2 text-sm opacity-75">
                          <details>
                            <summary className="cursor-pointer">Show details</summary>
                            <pre className="mt-1 p-2 bg-gray-100 rounded text-xs overflow-auto">{JSON.stringify(connectionTestResult.details, null, 2)}</pre>
                          </details>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Fixed Footer */}
              <div className="flex-shrink-0 p-6 border-t border-gray-200 bg-gray-50">
                <div className="flex justify-between items-center">
                  <Button onClick={exploreDatabase} variant="outline" disabled={isExploring || !connectionConfig.hostname || !connectionConfig.username} className="flex items-center space-x-2">
                    {isExploring ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Exploring...</span>
                      </>
                    ) : (
                      <>
                        <Search className="w-4 h-4" />
                        <span>Browse Database</span>
                      </>
                    )}
                  </Button>
                  <div className="flex space-x-3">
                    <Button onClick={testConnection} disabled={isTestingConnection} variant="outline">
                      {isTestingConnection ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Testing...
                        </>
                      ) : (
                        "Test Connection"
                      )}
                    </Button>
                    <Button variant="outline" onClick={onClose}>
                      Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isTestingConnection} className="bg-blue-600 hover:bg-blue-700 text-white">
                      <Save className="w-4 h-4 mr-2" />
                      Connect & Continue
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Database Exploration Dialog (exactly like Cube Designer) */}
      <Dialog open={showExploreDialog} onOpenChange={setShowExploreDialog}>
        <DialogContent className="max-w-2xl h-[80vh] flex flex-col p-0">
          {/* Fixed Header */}
          <div className="flex-shrink-0 p-6 border-b border-gray-200">
            <div className="flex items-center space-x-2">
              <Search className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">Explore Database</h2>
            </div>
            <p className="text-sm text-gray-600 mt-2">Browse available catalogs and schemas to configure your connection</p>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {/* Connection Info */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Connection Details</h4>
                <div className="text-sm text-blue-800 space-y-1">
                  <div>
                    <strong>Host:</strong> {connectionConfig.hostname}:{connectionConfig.port}
                  </div>
                  <div>
                    <strong>Username:</strong> {connectionConfig.username}
                  </div>
                  <div>
                    <strong>Type:</strong> {connectionConfig.connectionType}
                  </div>
                </div>
              </div>

              {/* Catalogs Section */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Available Catalogs ({availableCatalogs.length})</h4>
                <div className="border rounded-lg max-h-48 overflow-y-auto">
                  {availableCatalogs.map(catalog => (
                    <button
                      key={catalog.name}
                      onClick={() => loadSchemasForCatalog(catalog.name)}
                      className={`w-full text-left p-3 border-b last:border-b-0 hover:bg-gray-50 transition-colors ${selectedCatalogForExplore === catalog.name ? "bg-blue-50 border-blue-200" : ""}`}
                    >
                      <div className="font-medium">{catalog.name}</div>
                      {catalog.description && <div className="text-sm text-gray-600">{catalog.description}</div>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Schemas Section */}
              {selectedCatalogForExplore && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">
                    Schemas in "{selectedCatalogForExplore}" ({availableSchemas.length})
                  </h4>
                  <div className="border rounded-lg max-h-48 overflow-y-auto">
                    {availableSchemas.map(schema => (
                      <button
                        key={schema.name}
                        onClick={() => setSelectedSchemaForExplore(schema.name)}
                        className={`w-full text-left p-3 border-b last:border-b-0 hover:bg-gray-50 transition-colors ${selectedSchemaForExplore === schema.name ? "bg-blue-50 border-blue-200" : ""}`}
                      >
                        <div className="font-medium">{schema.name}</div>
                        {schema.description && <div className="text-sm text-gray-600">{schema.description}</div>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Selected Summary */}
              {(selectedCatalogForExplore || selectedSchemaForExplore) && (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-medium text-gray-900 mb-2">Selected Configuration</h4>
                  <div className="text-sm space-y-1">
                    <div>
                      <strong>Catalog:</strong> {selectedCatalogForExplore || "Not selected"}
                    </div>
                    <div>
                      <strong>Schema:</strong> {selectedSchemaForExplore || "Not selected"}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Fixed Footer */}
          <div className="flex-shrink-0 p-6 border-t border-gray-200 bg-gray-50">
            <div className="flex gap-3">
              <Button onClick={applySelectedCatalogSchema} disabled={!selectedCatalogForExplore} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white">
                <CheckCircle className="w-4 h-4 mr-2" />
                Apply Selection
              </Button>
              <Button variant="outline" onClick={() => setShowExploreDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
