"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Database, Server, CheckCircle, XCircle, Clock, Edit, TestTube, Loader2, RefreshCw, AlertCircle, Zap, Settings } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ConnectionStatus {
  id: string;
  name: string;
  type: "clickhouse" | "monza" | "turso";
  status: "connected" | "disconnected" | "testing" | "error";
  host?: string;
  port?: number;
  database?: string;
  username?: string;
  password?: string;
  lastTested?: string;
  error?: string;
  responseTime?: number;
  version?: string;
}

interface EditConnectionModal {
  isOpen: boolean;
  connection: ConnectionStatus | null;
}

interface SimplifiedConnectionManagerProps {
  // Shared connection state
  readonly connectionStatus?: "connected" | "disconnected" | "connecting" | "error";
  readonly connectionConfig?: any;
  readonly sourceColumns?: any[];
  readonly onConnectionChange?: (config: any) => Promise<void>;
  readonly onConnectionSuccess?: () => void;
}

export function SimplifiedConnectionManager() {
  const [connections, setConnections] = useState<ConnectionStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [autoConnectEnabled, setAutoConnectEnabled] = useState(true);
  const [editModal, setEditModal] = useState<EditConnectionModal>({ isOpen: false, connection: null });

  // Initialize connections on mount
  useEffect(() => {
    initializeConnections();
  }, []);

  // Auto-connect every 30 seconds if enabled
  useEffect(() => {
    if (!autoConnectEnabled) return;

    const interval = setInterval(() => {
      testAllConnections();
    }, 30000);

    return () => clearInterval(interval);
  }, [autoConnectEnabled]);

  const initializeConnections = async () => {
    setIsLoading(true);

    // Initialize with known connections from environment
    const initialConnections: ConnectionStatus[] = [
      {
        id: "clickhouse-primary",
        name: "ClickHouse Database",
        type: "clickhouse",
        status: "testing",
        host: process.env.NEXT_PUBLIC_CLICKHOUSE_HOST || "3.150.3.160",
        port: parseInt(process.env.NEXT_PUBLIC_CLICKHOUSE_PORT || "8123"),
        database: process.env.NEXT_PUBLIC_CLICKHOUSE_CATALOG || "default",
        username: process.env.NEXT_PUBLIC_CLICKHOUSE_USERNAME || "default",
        password: process.env.NEXT_PUBLIC_CLICKHOUSE_PASSWORD || "Kainam2023",
      },
      {
        id: "monza-primary",
        name: "Monza OLAP Server",
        type: "monza",
        status: "testing",
        host: process.env.NEXT_PUBLIC_MONZA_HOST || "3.150.3.160",
        port: parseInt(process.env.NEXT_PUBLIC_MONZA_PORT || "8080"),
        database: "", // Root path endpoint
      },
      {
        id: "turso-metadata",
        name: "Turso Metadata Store",
        type: "turso",
        status: "testing",
        host: "monza-delodg.aws-us-east-1.turso.io",
      },
    ];

    setConnections(initialConnections);
    setIsLoading(false);

    // Start auto-connect
    if (autoConnectEnabled) {
      await testAllConnections();
    }
  };

  const testAllConnections = async () => {
    const updatedConnections = await Promise.all(
      connections.map(async conn => {
        return await testSingleConnection(conn);
      })
    );

    setConnections(updatedConnections);
  };

  const testSingleConnection = async (connection: ConnectionStatus): Promise<ConnectionStatus> => {
    const startTime = Date.now();

    try {
      const updatedConnection = { ...connection, status: "testing" as const };
      setConnections(prev => prev.map(c => (c.id === connection.id ? updatedConnection : c)));

      let testResult;

      if (connection.type === "clickhouse") {
        testResult = await testClickHouseConnection(connection);
      } else if (connection.type === "monza") {
        testResult = await testMonzaConnection(connection);
      } else if (connection.type === "turso") {
        testResult = await testTursoConnection(connection);
      } else {
        throw new Error(`Unsupported connection type: ${connection.type}`);
      }

      const responseTime = Date.now() - startTime;

      return {
        ...connection,
        status: testResult.success ? "connected" : "error",
        error: testResult.success ? undefined : testResult.error,
        lastTested: new Date().toISOString(),
        responseTime,
        version: testResult.version,
      };
    } catch (error) {
      const responseTime = Date.now() - startTime;

      return {
        ...connection,
        status: "error",
        error: error instanceof Error ? error.message : "Connection failed",
        lastTested: new Date().toISOString(),
        responseTime,
      };
    }
  };

  const testClickHouseConnection = async (connection: ConnectionStatus) => {
    const response = await fetch("/api/clickhouse/connect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        host: connection.host,
        port: connection.port,
        database: connection.database,
        username: connection.username,
        password: connection.password,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "ClickHouse connection failed");
    }

    return {
      success: result.success,
      version: result.version,
      error: result.error,
    };
  };

  const testMonzaConnection = async (connection: ConnectionStatus) => {
    try {
      // Use root path endpoint for Monza OLAP (confirmed working)
      const response = await fetch(`http://${connection.host}:${connection.port}/`, {
        method: "GET",
        signal: AbortSignal.timeout(5000), // 5 second timeout
      });

      return {
        success: response.ok,
        version: response.ok ? "Online" : undefined,
        error: response.ok ? undefined : `HTTP ${response.status}`,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Connection timeout",
      };
    }
  };

  const testTursoConnection = async (connection: ConnectionStatus) => {
    try {
      // Test via our API endpoint
      const response = await fetch("/api/connections/databases");
      const result = await response.json();

      return {
        success: response.ok && result.success,
        version: response.ok ? "Connected" : undefined,
        error: response.ok ? undefined : result.error,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Database connection failed",
      };
    }
  };

  const handleTestConnection = async (connectionId: string) => {
    const connection = connections.find(c => c.id === connectionId);
    if (!connection) return;

    const updatedConnection = await testSingleConnection(connection);
    setConnections(prev => prev.map(c => (c.id === connectionId ? updatedConnection : c)));
  };

  const handleEditConnection = (connection: ConnectionStatus) => {
    setEditModal({ isOpen: true, connection: { ...connection } });
  };

  const handleSaveConnection = async (updatedConnection: ConnectionStatus) => {
    try {
      // Update the connection in our state
      setConnections(prev => prev.map(c => (c.id === updatedConnection.id ? updatedConnection : c)));

      // Test the updated connection
      await handleTestConnection(updatedConnection.id);

      setEditModal({ isOpen: false, connection: null });
    } catch (error) {
      console.error("Failed to save connection:", error);
    }
  };

  const getStatusIcon = (status: ConnectionStatus["status"]) => {
    switch (status) {
      case "connected":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "disconnected":
      case "error":
        return <XCircle className="h-5 w-5 text-red-500" />;
      case "testing":
        return <Loader2 className="h-5 w-5 text-blue-500 animate-spin" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: ConnectionStatus["status"]) => {
    switch (status) {
      case "connected":
        return <Badge className="bg-green-100 text-green-800 border-green-300">Connected</Badge>;
      case "error":
        return <Badge className="bg-red-100 text-red-800 border-red-300">Error</Badge>;
      case "testing":
        return <Badge className="bg-blue-100 text-blue-800 border-blue-300">Testing...</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800 border-gray-300">Unknown</Badge>;
    }
  };

  const getConnectionIcon = (type: ConnectionStatus["type"]) => {
    switch (type) {
      case "clickhouse":
        return <Database className="h-6 w-6 text-orange-500" />;
      case "monza":
        return <Server className="h-6 w-6 text-blue-500" />;
      case "turso":
        return <Database className="h-6 w-6 text-purple-500" />;
      default:
        return <Database className="h-6 w-6 text-gray-500" />;
    }
  };

  const formatLastTested = (lastTested?: string) => {
    if (!lastTested) return "Never tested";

    const date = new Date(lastTested);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);

    if (diffSeconds < 60) return `${diffSeconds}s ago`;
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    return date.toLocaleTimeString();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Initializing connections...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Connection Manager</h2>
          <p className="text-muted-foreground">Manage and monitor your database connections</p>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch checked={autoConnectEnabled} onCheckedChange={setAutoConnectEnabled} id="auto-connect" />
            <Label htmlFor="auto-connect" className="text-sm">
              Auto-connect
            </Label>
          </div>

          <Button onClick={testAllConnections} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Test All
          </Button>
        </div>
      </div>

      {/* Connection Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <div>
                <p className="text-sm font-medium">Connected</p>
                <p className="text-2xl font-bold text-green-600">{connections.filter(c => c.status === "connected").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <XCircle className="h-5 w-5 text-red-500" />
              <div>
                <p className="text-sm font-medium">Errors</p>
                <p className="text-2xl font-bold text-red-600">{connections.filter(c => c.status === "error").length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Zap className="h-5 w-5 text-blue-500" />
              <div>
                <p className="text-sm font-medium">Avg Response</p>
                <p className="text-2xl font-bold text-blue-600">
                  {Math.round(connections.filter(c => c.responseTime).reduce((sum, c) => sum + (c.responseTime || 0), 0) / connections.filter(c => c.responseTime).length || 0)}ms
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Connection Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {connections.map(connection => (
            <motion.div key={connection.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.2 }}>
              <Card className="relative overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {getConnectionIcon(connection.type)}
                      <div>
                        <CardTitle className="text-lg">{connection.name}</CardTitle>
                        <CardDescription>
                          {connection.host}:{connection.port}
                        </CardDescription>
                      </div>
                    </div>
                    {getStatusIcon(connection.status)}
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* Status Badge */}
                  <div className="flex items-center justify-between">
                    {getStatusBadge(connection.status)}
                    <div className="text-sm text-muted-foreground">{formatLastTested(connection.lastTested)}</div>
                  </div>

                  {/* Connection Details */}
                  <div className="space-y-2 text-sm">
                    {connection.database && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Database:</span>
                        <span className="font-mono">{connection.database}</span>
                      </div>
                    )}

                    {connection.username && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Username:</span>
                        <span className="font-mono">{connection.username}</span>
                      </div>
                    )}

                    {connection.version && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Version:</span>
                        <span className="font-mono">{connection.version}</span>
                      </div>
                    )}

                    {connection.responseTime && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Response:</span>
                        <span className="font-mono">{connection.responseTime}ms</span>
                      </div>
                    )}
                  </div>

                  {/* Error Message */}
                  {connection.error && (
                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription className="text-sm">{connection.error}</AlertDescription>
                    </Alert>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2">
                    <Button onClick={() => handleTestConnection(connection.id)} variant="outline" size="sm" disabled={connection.status === "testing"} className="flex-1">
                      <TestTube className="h-4 w-4 mr-1" />
                      Test
                    </Button>

                    <Button onClick={() => handleEditConnection(connection)} variant="outline" size="sm" className="flex-1">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Edit Connection Modal */}
      <Dialog open={editModal.isOpen} onOpenChange={open => setEditModal({ isOpen: open, connection: null })}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Connection</DialogTitle>
            <DialogDescription>Update the connection credentials for {editModal.connection?.name}</DialogDescription>
          </DialogHeader>

          {editModal.connection && <EditConnectionForm connection={editModal.connection} onSave={handleSaveConnection} onCancel={() => setEditModal({ isOpen: false, connection: null })} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

interface EditConnectionFormProps {
  connection: ConnectionStatus;
  onSave: (connection: ConnectionStatus) => void;
  onCancel: () => void;
}

function EditConnectionForm({ connection, onSave, onCancel }: EditConnectionFormProps) {
  const [formData, setFormData] = useState(connection);
  const [isTesting, setIsTesting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsTesting(true);
    await new Promise(resolve => setTimeout(resolve, 500)); // Small delay for UX
    setIsTesting(false);

    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="host">Host</Label>
          <Input id="host" value={formData.host || ""} onChange={e => setFormData({ ...formData, host: e.target.value })} placeholder="localhost" />
        </div>

        <div>
          <Label htmlFor="port">Port</Label>
          <Input id="port" type="number" value={formData.port || ""} onChange={e => setFormData({ ...formData, port: parseInt(e.target.value) || 0 })} placeholder="8123" />
        </div>
      </div>

      <div>
        <Label htmlFor="database">Database</Label>
        <Input id="database" value={formData.database || ""} onChange={e => setFormData({ ...formData, database: e.target.value })} placeholder="default" />
      </div>

      {(formData.type === "clickhouse" || formData.username) && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="username">Username</Label>
            <Input id="username" value={formData.username || ""} onChange={e => setFormData({ ...formData, username: e.target.value })} placeholder="default" />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={formData.password || ""} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="••••••••" />
          </div>
        </div>
      )}

      <div className="flex justify-end space-x-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isTesting}>
          {isTesting ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Testing...
            </>
          ) : (
            <>
              <Settings className="h-4 w-4 mr-2" />
              Save & Test
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
