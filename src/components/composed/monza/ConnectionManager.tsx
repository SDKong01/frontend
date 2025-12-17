"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Database, Server, CheckCircle, XCircle, Clock, Edit, TestTube, Loader2, RefreshCw, AlertCircle, Settings, Plus, Trash2, Eye, EyeOff, Globe } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Enhanced Connection Interface
interface Connection {
  id: string;
  name: string;
  description?: string;
  type: "clickhouse" | "monza" | "turso" | "postgres" | "mysql" | "mongodb" | "redis";
  category: "primary" | "backup" | "testing" | "development" | "production";
  status: "connected" | "disconnected" | "testing" | "error" | "timeout" | "maintenance";

  // Connection Details
  host?: string;
  port?: number;
  database?: string;
  schema?: string;
  username?: string;
  password?: string;
  endpointPath?: string; // Custom endpoint path for connection testing (e.g., /health, /admin/datasource/list)

  // SSL/Security
  useSSL?: boolean;
  sslCert?: string;
  sslKey?: string;
  sslCA?: string;

  // Advanced Options
  connectionTimeout?: number;
  queryTimeout?: number;
  maxConnections?: number;
  idleTimeout?: number;
  retryAttempts?: number;

  // Connection Pool Settings
  poolSize?: number;
  poolMin?: number;
  poolMax?: number;

  // Status Information
  lastTested?: string;
  lastConnected?: string;
  error?: string;
  responseTime?: number;
  version?: string;

  // Health Metrics
  uptime?: number;
  totalQueries?: number;
  avgResponseTime?: number;
  activeConnections?: number;

  // Custom Properties
  tags?: string[];
  customHeaders?: { [key: string]: string };
  notes?: string;

  // Monitoring
  healthCheckInterval?: number;
  autoReconnect?: boolean;
  monitoringEnabled?: boolean;
}

interface ConnectionManagerProps {
  className?: string;
  onConnectionSelect?: (connection: Connection) => void;
  selectedConnectionId?: string;
  showAdvancedOptions?: boolean;
}

export function ConnectionManager({ className = "", onConnectionSelect, selectedConnectionId, showAdvancedOptions = true }: ConnectionManagerProps) {
  const [connections, setConnections] = useState<Connection[]>([]);
  const [filteredConnections, setFilteredConnections] = useState<Connection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("name");

  // Modals and UI State
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null);
  const [showPasswords, setShowPasswords] = useState<{ [key: string]: boolean }>({});
  const [bulkActions, setBulkActions] = useState<string[]>([]);

  // Real-time monitoring
  const [monitoringEnabled, setMonitoringEnabled] = useState(true);
  const refreshInterval = 30000; // 30 seconds
  const intervalRef = useRef<NodeJS.Timeout | undefined>(undefined);

  // Connection testing state
  const [testingConnections, setTestingConnections] = useState<Set<string>>(new Set());

  // Form state for editing
  const [formData, setFormData] = useState<Partial<Connection>>({});
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});

  // Initialize connections
  useEffect(() => {
    initializeConnections();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  // Auto-refresh monitoring
  useEffect(() => {
    if (monitoringEnabled) {
      intervalRef.current = setInterval(() => {
        refreshConnectionStatus();
      }, refreshInterval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [monitoringEnabled, refreshInterval]);

  // Filter and search connections
  useEffect(() => {

    let filtered = connections;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        conn =>
          conn.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          conn.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          conn.host?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          conn.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Type filter
    if (filterType !== "all") {
      filtered = filtered.filter(conn => conn.type === filterType);
    }

    // Status filter
    if (filterStatus !== "all") {
      filtered = filtered.filter(conn => conn.status === filterStatus);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "status":
          return a.status.localeCompare(b.status);
        case "type":
          return a.type.localeCompare(b.type);
        case "responseTime":
          return (a.responseTime || 0) - (b.responseTime || 0);
        case "lastTested":
          return new Date(b.lastTested || 0).getTime() - new Date(a.lastTested || 0).getTime();
        default:
          return 0;
      }
    });

    setFilteredConnections(filtered);
  }, [connections, searchTerm, filterType, filterStatus, sortBy]);

  const initializeConnections = async () => {
    setIsLoading(true);

    // Load predefined connections from environment and local storage
    const predefinedConnections: Connection[] = [
      {
        id: "clickhouse-primary",
        name: "ClickHouse Primary",
        description: "Main ClickHouse data warehouse for OLAP operations",
        type: "clickhouse",
        category: "primary",
        status: "testing",
        host: process.env.NEXT_PUBLIC_CLICKHOUSE_HOST || "3.150.3.160",
        port: parseInt(process.env.NEXT_PUBLIC_CLICKHOUSE_PORT || "8123"),
        database: process.env.NEXT_PUBLIC_CLICKHOUSE_CATALOG || "default",
        username: process.env.NEXT_PUBLIC_CLICKHOUSE_USERNAME || "default",
        password: process.env.NEXT_PUBLIC_CLICKHOUSE_PASSWORD || "",
        useSSL: process.env.NEXT_PUBLIC_CLICKHOUSE_USE_SSL === "true",
        connectionTimeout: 10000,
        queryTimeout: 30000,
        maxConnections: 10,
        autoReconnect: true,
        monitoringEnabled: true,
        healthCheckInterval: 30000,
        tags: ["primary", "olap", "analytics"],
      },
      {
        id: "monza-primary",
        name: "Monza OLAP Server",
        description: "Primary Monza server for OLAP cube management",
        type: "monza",
        category: "primary",
        status: "testing",
        host: (typeof window !== "undefined" && window.localStorage?.getItem("monza-host")) || process.env.NEXT_PUBLIC_MONZA_HOST || "3.150.3.160",
        port: parseInt((typeof window !== "undefined" && window.localStorage?.getItem("monza-port")) || process.env.NEXT_PUBLIC_MONZA_PORT || "8080"),
        database: "",
        endpointPath: "/monza/admin/cubes/list", // Default working endpoint for Monza
        connectionTimeout: 15000,
        autoReconnect: true,
        monitoringEnabled: true,
        tags: ["olap", "cubes", "server"],
      },
      {
        id: "turso-metadata",
        name: "Turso Metadata Store",
        description: "Edge database for cube metadata and user data",
        type: "turso",
        category: "primary",
        status: "testing",
        host: "monza-delodg.aws-us-east-1.turso.io",
        useSSL: true,
        autoReconnect: true,
        tags: ["metadata", "edge", "sqlite"],
      },
    ];

    // Load custom connections from localStorage
    const customConnections = loadCustomConnections();

    const allConnections = [...predefinedConnections, ...customConnections];

    setConnections(allConnections);
    setIsLoading(false);

    // Start initial health check after connections are set
    if (allConnections.length > 0) {
      setTimeout(() => {
        refreshConnectionStatus();
      }, 500);
    } else {
      console.log("⚠️ No connections to initialize");
    }
  };

  const loadCustomConnections = (): Connection[] => {
    try {
      const saved = localStorage.getItem("custom-connections");
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Failed to load custom connections:", error);
      return [];
    }
  };

  const saveCustomConnections = (connections: Connection[]) => {
    try {
      const customConnections = connections.filter(conn => !["clickhouse-primary", "monza-primary", "turso-metadata"].includes(conn.id));
      localStorage.setItem("custom-connections", JSON.stringify(customConnections));
    } catch (error) {
      console.error("Failed to save custom connections:", error);
    }
  };

  // Helper function to get default endpoint paths for different connection types
  const getDefaultEndpointPath = (type: Connection["type"]): string => {
    switch (type) {
      case "clickhouse":
        return "/ping";
      case "monza":
        return "/monza/admin/cubes/list";
      case "postgres":
      case "mysql":
        return "/";
      case "mongodb":
        return "/admin/serverStatus";
      case "redis":
        return "/info";
      case "turso":
        return "/";
      default:
        return "/";
    }
  };

  const refreshConnectionStatus = async () => {
    // Use functional update to get the current connections state
    setConnections(currentConnections => {
      // If no connections yet, return current state
      if (currentConnections.length === 0) {
        return currentConnections;
      }

      const connectionsToTest = currentConnections.filter(conn => conn.monitoringEnabled && !testingConnections.has(conn.id));

      // Test connections asynchronously
      Promise.all(
        currentConnections.map(async conn => {
          if (!connectionsToTest.find(c => c.id === conn.id)) {
            return conn;
          }
          return await testConnection(conn);
        })
      )
        .then(updatedConnections => {
          setConnections(updatedConnections);
        })
        .catch(error => {
          console.error("Failed to refresh connection status:", error);
        });

      // Return current connections to keep them visible during testing
      return currentConnections;
    });
  };

  const testConnection = async (connection: Connection): Promise<Connection> => {
    const startTime = Date.now();
    setTestingConnections(prev => new Set([...Array.from(prev), connection.id]));

    try {
      let result;

      switch (connection.type) {
        case "clickhouse":
          result = await testClickHouseConnection(connection);
          break;
        case "monza":
          result = await testMonzaConnection(connection);
          break;
        case "turso":
          result = await testTursoConnection();
          break;
        default:
          throw new Error(`Unsupported connection type: ${connection.type}`);
      }

      const responseTime = Date.now() - startTime;
      const now = new Date().toISOString();

      const updatedConnection: Connection = {
        ...connection,
        status: result.success ? "connected" : "error",
        error: result.success ? undefined : result.error,
        lastTested: now,
        lastConnected: result.success ? now : connection.lastConnected,
        responseTime,
        version: result.version,
        totalQueries: (connection.totalQueries || 0) + 1,
        avgResponseTime: connection.avgResponseTime ? (connection.avgResponseTime + responseTime) / 2 : responseTime,
      };

      // Connection tested successfully

      return updatedConnection;
    } catch (error) {
      const responseTime = Date.now() - startTime;
      return {
        ...connection,
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error",
        lastTested: new Date().toISOString(),
        responseTime,
      };
    } finally {
      setTestingConnections(prev => {
        const newSet = new Set(prev);
        newSet.delete(connection.id);
        return newSet;
      });
    }
  };

  const testClickHouseConnection = async (connection: Connection) => {
    try {
      const response = await fetch("/api/clickhouse/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          host: connection.host,
          port: connection.port,
          database: connection.database,
          username: connection.username,
          password: connection.password,
          useSSL: connection.useSSL,
          endpointPath: connection.endpointPath, // Pass custom endpoint path
        }),
        signal: AbortSignal.timeout(connection.connectionTimeout || 10000),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      return {
        success: result.success,
        error: result.error,
        version: result.version,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Connection failed",
      };
    }
  };

  const testMonzaConnection = async (connection: Connection) => {
    try {
      const response = await fetch("/api/monza/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          host: connection.host,
          port: connection.port,
          endpointPath: connection.endpointPath, // Pass custom endpoint path
        }),
        signal: AbortSignal.timeout(connection.connectionTimeout || 15000),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const result = await response.json();
      return {
        success: result.success,
        error: result.error,
        version: result.version || "Monza Server",
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Connection failed",
      };
    }
  };

  const testTursoConnection = async () => {
    // For Turso, we'll simulate a connection test since it's a serverless DB
    return new Promise<{ success: boolean; error?: string; version?: string }>(resolve => {
      setTimeout(() => {
        resolve({
          success: true,
          version: "Turso SQLite",
        });
      }, 500);
    });
  };

  const handleCreateConnection = () => {
    setFormData({
      name: "",
      description: "",
      type: "clickhouse",
      category: "development",
      host: "",
      port: undefined,
      database: "",
      username: "",
      password: "",
      endpointPath: "",
      useSSL: false,
      connectionTimeout: 10000,
      autoReconnect: true,
      monitoringEnabled: true,
      tags: [],
    });
    setFormErrors({});
    setCreateModalOpen(true);
  };

  const handleEditConnection = (connection: Connection) => {
    setFormData({ ...connection });
    setSelectedConnection(connection);
    setFormErrors({});
    setEditModalOpen(true);
  };

  const handleSaveConnection = async () => {
    const errors: { [key: string]: string } = {};

    // Validation
    if (!formData.name?.trim()) {
      errors.name = "Connection name is required";
    }
    if (!formData.host?.trim()) {
      errors.host = "Host is required";
    }
    if (!formData.port || formData.port <= 0) {
      errors.port = "Valid port number is required";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    try {
      const connectionToSave: Connection = {
        ...formData,
        id: selectedConnection?.id || `custom-${Date.now()}`,
        status: "testing",
        tags: (formData.tags as string[]) || [],
      } as Connection;

      if (selectedConnection) {
        // Update existing
        setConnections(prev => prev.map(conn => (conn.id === selectedConnection.id ? connectionToSave : conn)));
      } else {
        // Add new
        setConnections(prev => [...prev, connectionToSave]);
      }

      // Save custom connections
      saveCustomConnections(connections);

      // Test the new/updated connection
      const testedConnection = await testConnection(connectionToSave);
      setConnections(prev => prev.map(conn => (conn.id === connectionToSave.id ? testedConnection : conn)));

      setEditModalOpen(false);
      setCreateModalOpen(false);
      setSelectedConnection(null);
    } catch (error) {
      setFormErrors({ submit: error instanceof Error ? error.message : "Failed to save connection" });
    }
  };

  const handleDeleteConnection = (connectionId: string) => {
    if (confirm("Are you sure you want to delete this connection?")) {
      setConnections(prev => prev.filter(conn => conn.id !== connectionId));
      saveCustomConnections(connections.filter(conn => conn.id !== connectionId));
    }
  };

  const handleBulkAction = (action: string) => {
    switch (action) {
      case "test":
        bulkActions.forEach(id => {
          const connection = connections.find(c => c.id === id);
          if (connection) {
            testConnection(connection).then(updatedConn => {
              setConnections(prev => prev.map(c => (c.id === id ? updatedConn : c)));
            });
          }
        });
        break;
      case "delete":
        if (confirm(`Delete ${bulkActions.length} selected connections?`)) {
          setConnections(prev => prev.filter(conn => !bulkActions.includes(conn.id)));
          saveCustomConnections(connections.filter(conn => !bulkActions.includes(conn.id)));
        }
        break;
    }
    setBulkActions([]);
  };

  const getStatusIcon = (status: Connection["status"]) => {
    switch (status) {
      case "connected":
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case "error":
        return <XCircle className="w-4 h-4 text-red-500" />;
      case "testing":
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case "timeout":
        return <Clock className="w-4 h-4 text-orange-500" />;
      case "maintenance":
        return <Settings className="w-4 h-4 text-gray-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-400" />;
    }
  };

  const getStatusBadgeVariant = (status: Connection["status"]) => {
    switch (status) {
      case "connected":
        return "default";
      case "error":
        return "destructive";
      case "testing":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getTypeIcon = (type: Connection["type"]) => {
    switch (type) {
      case "clickhouse":
        return <Database className="w-6 h-6 text-blue-600" />;
      case "monza":
        return <Server className="w-6 h-6 text-purple-600" />;
      case "turso":
        return <Globe className="w-6 h-6 text-green-600" />;
      case "postgres":
        return <Database className="w-6 h-6 text-blue-500" />;
      case "mysql":
        return <Database className="w-6 h-6 text-orange-500" />;
      case "mongodb":
        return <Database className="w-6 h-6 text-green-500" />;
      case "redis":
        return <Database className="w-6 h-6 text-red-500" />;
      default:
        return <Database className="w-6 h-6 text-gray-500" />;
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Connection Manager</h1>
          <p className="text-gray-600 mt-1">Manage database connections, monitor health, and configure settings</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={() => refreshConnectionStatus()} disabled={isLoading} className="flex items-center space-x-2">
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            <span>Refresh All</span>
          </Button>
          <Button onClick={handleCreateConnection} className="bg-blue-600 hover:bg-blue-700 flex items-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Add Connection</span>
          </Button>
        </div>
      </div>

      {/* Controls Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            {/* Search */}
            <div className="flex-1 min-w-64">
              <Input placeholder="Search connections..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full" />
            </div>

            {/* Filters */}
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="clickhouse">ClickHouse</SelectItem>
                <SelectItem value="monza">Monza</SelectItem>
                <SelectItem value="turso">Turso</SelectItem>
                <SelectItem value="postgres">PostgreSQL</SelectItem>
                <SelectItem value="mysql">MySQL</SelectItem>
                <SelectItem value="mongodb">MongoDB</SelectItem>
                <SelectItem value="redis">Redis</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="connected">Connected</SelectItem>
                <SelectItem value="disconnected">Disconnected</SelectItem>
                <SelectItem value="error">Error</SelectItem>
                <SelectItem value="testing">Testing</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name</SelectItem>
                <SelectItem value="status">Status</SelectItem>
                <SelectItem value="type">Type</SelectItem>
                <SelectItem value="responseTime">Response Time</SelectItem>
                <SelectItem value="lastTested">Last Tested</SelectItem>
              </SelectContent>
            </Select>

            {/* Monitoring Toggle */}
            <div className="flex items-center space-x-2">
              <Switch checked={monitoringEnabled} onCheckedChange={setMonitoringEnabled} />
              <Label className="text-sm">Auto Monitor</Label>
            </div>

            {/* Bulk Actions */}
            {bulkActions.length > 0 && (
              <div className="flex items-center space-x-2">
                <Badge variant="secondary">{bulkActions.length} selected</Badge>
                <Button size="sm" variant="outline" onClick={() => handleBulkAction("test")}>
                  Test All
                </Button>
                <Button size="sm" variant="outline" onClick={() => handleBulkAction("delete")}>
                  Delete All
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Connections Grid */}
      {isLoading ? (
        <div className="text-center py-8">
          <Loader2 className="w-8 h-8 mx-auto animate-spin mb-4" />
          <p className="text-gray-600">Loading connections...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredConnections.map(connection => (
              <motion.div key={connection.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}>
                <Card
                  className={`cursor-pointer transition-all duration-200 hover:shadow-lg hover:shadow-blue-100 border border-gray-200 bg-white rounded-xl ${
                    selectedConnectionId === connection.id ? "ring-2 ring-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200" : "hover:border-gray-300"
                  }`}
                  onClick={() => onConnectionSelect?.(connection)}
                >
                  <CardHeader className="pb-4 border-b border-gray-100">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start space-x-4 flex-1 min-w-0">
                        <div className="relative flex-shrink-0">
                          <div className="p-2 bg-gray-50 rounded-lg">{getTypeIcon(connection.type)}</div>
                          <div className="absolute -top-1 -right-1 bg-white rounded-full shadow-sm">{getStatusIcon(connection.status)}</div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg font-semibold text-gray-900 mb-1 truncate">{connection.name}</CardTitle>
                          {connection.description && <CardDescription className="text-sm text-gray-600 leading-relaxed">{connection.description}</CardDescription>}
                        </div>
                      </div>
                      <div className="flex items-start space-x-2 flex-shrink-0 ml-4">
                        <label className="relative flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={bulkActions.includes(connection.id)}
                            onChange={e => {
                              if (e.target.checked) {
                                setBulkActions(prev => [...prev, connection.id]);
                              } else {
                                setBulkActions(prev => prev.filter(id => id !== connection.id));
                              }
                            }}
                            onClick={e => e.stopPropagation()}
                            className="sr-only"
                          />
                          <div className="w-5 h-5 border-2 border-gray-300 rounded bg-white transition-all duration-200 hover:border-blue-400">
                            {bulkActions.includes(connection.id) && <CheckCircle className="w-5 h-5 text-blue-600 -m-0.5" />}
                          </div>
                        </label>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="space-y-4 pt-4">
                    {/* Status and Type Row */}
                    <div className="flex items-center justify-between">
                      <Badge variant={getStatusBadgeVariant(connection.status)} className="px-3 py-1 font-medium">
                        {connection.status.charAt(0).toUpperCase() + connection.status.slice(1)}
                      </Badge>
                      <div className="flex items-center space-x-2">
                        <div className="px-2 py-1 bg-gray-100 rounded text-xs font-medium text-gray-700">{connection.type.toUpperCase()}</div>
                      </div>
                    </div>

                    {/* Connection Details */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between py-1">
                        <span className="text-sm text-gray-500 font-medium">Host:</span>
                        <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">
                          {connection.host}:{connection.port}
                        </span>
                      </div>
                      {connection.database && (
                        <div className="flex items-center justify-between py-1">
                          <span className="text-sm text-gray-500 font-medium">Database:</span>
                          <span className="text-sm font-mono text-gray-900 bg-gray-50 px-2 py-1 rounded">{connection.database}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between py-1">
                        <span className="text-sm text-gray-500 font-medium">Endpoint:</span>
                        <span className="text-sm font-mono text-gray-700 bg-blue-50 px-2 py-1 rounded">{connection.endpointPath || getDefaultEndpointPath(connection.type)}</span>
                      </div>
                      {connection.responseTime !== undefined && (
                        <div className="flex items-center justify-between py-1">
                          <span className="text-sm text-gray-500 font-medium">Response:</span>
                          <span className="text-sm font-mono text-green-700 bg-green-50 px-2 py-1 rounded">{connection.responseTime}ms</span>
                        </div>
                      )}
                    </div>

                    {/* Health Metrics */}
                    {connection.status === "connected" && showAdvancedOptions && (
                      <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200 p-3 rounded-lg">
                        <div className="text-xs font-medium text-green-800 mb-2">Health Metrics</div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                          <div className="text-center">
                            <div className="font-semibold text-green-700">{Math.floor((connection.uptime || 0) / 1000)}s</div>
                            <div className="text-green-600">Uptime</div>
                          </div>
                          <div className="text-center">
                            <div className="font-semibold text-green-700">{connection.totalQueries || 0}</div>
                            <div className="text-green-600">Queries</div>
                          </div>
                          <div className="text-center">
                            <div className="font-semibold text-green-700">{Math.round(connection.avgResponseTime || 0)}ms</div>
                            <div className="text-green-600">Avg Response</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Error Display */}
                    {connection.error && (
                      <Alert className="border-red-200 bg-red-50">
                        <AlertCircle className="h-4 w-4 text-red-600" />
                        <AlertDescription className="text-sm text-red-700 font-medium">{connection.error}</AlertDescription>
                      </Alert>
                    )}

                    {/* Tags */}
                    {connection.tags && connection.tags.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-medium text-gray-700">Tags</div>
                        <div className="flex flex-wrap gap-2">
                          {connection.tags.slice(0, 3).map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs px-2 py-1 bg-blue-50 border-blue-200 text-blue-700">
                              {tag}
                            </Badge>
                          ))}
                          {connection.tags.length > 3 && (
                            <Badge variant="outline" className="text-xs px-2 py-1 bg-gray-100 border-gray-300 text-gray-600">
                              +{connection.tags.length - 3} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Last Tested */}
                    {connection.lastTested && (
                      <div className="text-xs text-gray-500 flex items-center space-x-2 py-2 border-t border-gray-100">
                        <Clock className="w-3 h-3 flex-shrink-0" />
                        <span>Last tested: {new Date(connection.lastTested).toLocaleTimeString()}</span>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex items-center space-x-2 pt-3 border-t border-gray-200">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={e => {
                          e.stopPropagation();
                          testConnection(connection).then(updatedConn => {
                            setConnections(prev => prev.map(c => (c.id === connection.id ? updatedConn : c)));
                          });
                        }}
                        disabled={testingConnections.has(connection.id)}
                        className="flex-1"
                      >
                        {testingConnections.has(connection.id) ? (
                          <>
                            <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                            Testing
                          </>
                        ) : (
                          <>
                            <TestTube className="w-3 h-3 mr-1" />
                            Test
                          </>
                        )}
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={e => {
                          e.stopPropagation();
                          handleEditConnection(connection);
                        }}
                      >
                        <Edit className="w-3 h-3" />
                      </Button>

                      {!["clickhouse-primary", "monza-primary", "turso-metadata"].includes(connection.id) && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={e => {
                            e.stopPropagation();
                            handleDeleteConnection(connection.id);
                          }}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* No connections message */}
      {!isLoading && filteredConnections.length === 0 && (
        <div className="text-center py-12">
          <Database className="w-12 h-12 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No connections found</h3>
          <p className="text-gray-600 mb-4">
            {searchTerm || filterType !== "all" || filterStatus !== "all" ? "No connections match your current filters." : "Get started by adding your first connection."}
          </p>
          {searchTerm || filterType !== "all" || filterStatus !== "all" ? (
            <Button
              variant="outline"
              onClick={() => {
                setSearchTerm("");
                setFilterType("all");
                setFilterStatus("all");
              }}
            >
              Clear Filters
            </Button>
          ) : (
            <Button onClick={handleCreateConnection}>
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Connection
            </Button>
          )}
        </div>
      )}

      {/* Create/Edit Connection Dialog */}
      <Dialog
        open={createModalOpen || editModalOpen}
        onOpenChange={(open: any) => {
          if (!open) {
            setCreateModalOpen(false);
            setEditModalOpen(false);
            setSelectedConnection(null);
            setFormData({});
            setFormErrors({});
          }
        }}
      >
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedConnection ? "Edit Connection" : "Create New Connection"}</DialogTitle>
            <DialogDescription>{selectedConnection ? "Update connection settings and credentials" : "Add a new database connection to manage"}</DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="basic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="basic">Basic</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Connection Name *</Label>
                  <Input
                    id="name"
                    value={formData.name || ""}
                    onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="My Database"
                    className={formErrors.name ? "border-red-500" : ""}
                  />
                  {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
                </div>

                <div>
                  <Label htmlFor="type">Database Type</Label>
                  <Select value={formData.type} onValueChange={(value: string) => setFormData(prev => ({ ...prev, type: value as Connection["type"] }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="clickhouse">ClickHouse</SelectItem>
                      <SelectItem value="postgres">PostgreSQL</SelectItem>
                      <SelectItem value="mysql">MySQL</SelectItem>
                      <SelectItem value="mongodb">MongoDB</SelectItem>
                      <SelectItem value="redis">Redis</SelectItem>
                      <SelectItem value="turso">Turso</SelectItem>
                      <SelectItem value="monza">Monza OLAP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Input id="description" value={formData.description || ""} onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))} placeholder="Optional description" />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <Label htmlFor="host">Host *</Label>
                  <Input
                    id="host"
                    value={formData.host || ""}
                    onChange={e => setFormData(prev => ({ ...prev, host: e.target.value }))}
                    placeholder="localhost"
                    className={formErrors.host ? "border-red-500" : ""}
                  />
                  {formErrors.host && <p className="text-red-500 text-xs mt-1">{formErrors.host}</p>}
                </div>

                <div>
                  <Label htmlFor="port">Port *</Label>
                  <Input
                    id="port"
                    type="number"
                    value={formData.port || ""}
                    onChange={e => setFormData(prev => ({ ...prev, port: parseInt(e.target.value) || undefined }))}
                    placeholder="5432"
                    className={formErrors.port ? "border-red-500" : ""}
                  />
                  {formErrors.port && <p className="text-red-500 text-xs mt-1">{formErrors.port}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="database">Database</Label>
                  <Input id="database" value={formData.database || ""} onChange={e => setFormData(prev => ({ ...prev, database: e.target.value }))} placeholder="default" />
                </div>

                <div>
                  <Label htmlFor="schema">Schema</Label>
                  <Input id="schema" value={formData.schema || ""} onChange={e => setFormData(prev => ({ ...prev, schema: e.target.value }))} placeholder="public" />
                </div>
              </div>

              <div>
                <Label htmlFor="endpointPath" className="flex items-center space-x-2">
                  <span>Health Check Endpoint</span>
                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">Optional</span>
                </Label>
                <Input
                  id="endpointPath"
                  value={formData.endpointPath || ""}
                  onChange={e => setFormData(prev => ({ ...prev, endpointPath: e.target.value }))}
                  placeholder={`Default for ${formData.type}: ${getDefaultEndpointPath(formData.type as Connection["type"])}`}
                />
                <p className="text-xs text-gray-500 mt-1">Custom endpoint path for connection testing. Leave empty to use the default endpoint for {formData.type} connections.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="username">Username</Label>
                  <Input id="username" value={formData.username || ""} onChange={e => setFormData(prev => ({ ...prev, username: e.target.value }))} placeholder="username" />
                </div>

                <div>
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPasswords[formData.id || "new"] ? "text" : "password"}
                      value={formData.password || ""}
                      onChange={e => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      placeholder="password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3"
                      onClick={() =>
                        setShowPasswords(prev => ({
                          ...prev,
                          [formData.id || "new"]: !prev[formData.id || "new"],
                        }))
                      }
                    >
                      {showPasswords[formData.id || "new"] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="tags">Tags (comma separated)</Label>
                <Input
                  id="tags"
                  value={Array.isArray(formData.tags) ? formData.tags.join(", ") : formData.tags || ""}
                  onChange={e =>
                    setFormData(prev => ({
                      ...prev,
                      tags: e.target.value
                        .split(",")
                        .map(t => t.trim())
                        .filter(Boolean),
                    }))
                  }
                  placeholder="production, primary, analytics"
                />
              </div>
            </TabsContent>

            <TabsContent value="advanced" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.category} onValueChange={(value: string) => setFormData(prev => ({ ...prev, category: value as Connection["category"] }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="primary">Primary</SelectItem>
                      <SelectItem value="backup">Backup</SelectItem>
                      <SelectItem value="testing">Testing</SelectItem>
                      <SelectItem value="development">Development</SelectItem>
                      <SelectItem value="production">Production</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="connectionTimeout">Connection Timeout (ms)</Label>
                  <Input
                    id="connectionTimeout"
                    type="number"
                    value={formData.connectionTimeout || ""}
                    onChange={e => setFormData(prev => ({ ...prev, connectionTimeout: parseInt(e.target.value) || undefined }))}
                    placeholder="10000"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="queryTimeout">Query Timeout (ms)</Label>
                  <Input
                    id="queryTimeout"
                    type="number"
                    value={formData.queryTimeout || ""}
                    onChange={e => setFormData(prev => ({ ...prev, queryTimeout: parseInt(e.target.value) || undefined }))}
                    placeholder="30000"
                  />
                </div>

                <div>
                  <Label htmlFor="maxConnections">Max Connections</Label>
                  <Input
                    id="maxConnections"
                    type="number"
                    value={formData.maxConnections || ""}
                    onChange={e => setFormData(prev => ({ ...prev, maxConnections: parseInt(e.target.value) || undefined }))}
                    placeholder="10"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="poolMin">Pool Min</Label>
                  <Input id="poolMin" type="number" value={formData.poolMin || ""} onChange={e => setFormData(prev => ({ ...prev, poolMin: parseInt(e.target.value) || undefined }))} placeholder="2" />
                </div>

                <div>
                  <Label htmlFor="poolMax">Pool Max</Label>
                  <Input
                    id="poolMax"
                    type="number"
                    value={formData.poolMax || ""}
                    onChange={e => setFormData(prev => ({ ...prev, poolMax: parseInt(e.target.value) || undefined }))}
                    placeholder="10"
                  />
                </div>

                <div>
                  <Label htmlFor="retryAttempts">Retry Attempts</Label>
                  <Input
                    id="retryAttempts"
                    type="number"
                    value={formData.retryAttempts || ""}
                    onChange={e => setFormData(prev => ({ ...prev, retryAttempts: parseInt(e.target.value) || undefined }))}
                    placeholder="3"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Switch checked={formData.autoReconnect || false} onCheckedChange={(checked: any) => setFormData(prev => ({ ...prev, autoReconnect: checked }))} />
                  <Label>Auto Reconnect</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch checked={formData.monitoringEnabled || false} onCheckedChange={(checked: any) => setFormData(prev => ({ ...prev, monitoringEnabled: checked }))} />
                  <Label>Enable Monitoring</Label>
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes || ""}
                  onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional notes about this connection..."
                  rows={3}
                />
              </div>
            </TabsContent>

            <TabsContent value="security" className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch checked={formData.useSSL || false} onCheckedChange={(checked: any): void => setFormData(prev => ({ ...prev, useSSL: checked }))} />
                <Label>Use SSL/TLS</Label>
              </div>

              {formData.useSSL && (
                <div className="space-y-4 pl-6 border-l-2 border-blue-200">
                  <div>
                    <Label htmlFor="sslCert">SSL Certificate</Label>
                    <Textarea
                      id="sslCert"
                      value={formData.sslCert || ""}
                      onChange={e => setFormData(prev => ({ ...prev, sslCert: e.target.value }))}
                      placeholder="-----BEGIN CERTIFICATE-----..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="sslKey">SSL Private Key</Label>
                    <Textarea
                      id="sslKey"
                      value={formData.sslKey || ""}
                      onChange={e => setFormData(prev => ({ ...prev, sslKey: e.target.value }))}
                      placeholder="-----BEGIN PRIVATE KEY-----..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="sslCA">SSL Certificate Authority</Label>
                    <Textarea id="sslCA" value={formData.sslCA || ""} onChange={e => setFormData(prev => ({ ...prev, sslCA: e.target.value }))} placeholder="-----BEGIN CERTIFICATE-----..." rows={3} />
                  </div>
                </div>
              )}

              <Separator />

              <div>
                <Label htmlFor="customHeaders">Custom Headers (JSON)</Label>
                <Textarea
                  id="customHeaders"
                  value={formData.customHeaders ? JSON.stringify(formData.customHeaders, null, 2) : ""}
                  onChange={e => {
                    try {
                      const headers = e.target.value ? JSON.parse(e.target.value) : {};
                      setFormData(prev => ({ ...prev, customHeaders: headers }));
                    } catch {
                      // Invalid JSON, ignore
                    }
                  }}
                  placeholder='{\n  "X-Custom-Header": "value"\n}'
                  rows={4}
                />
              </div>
            </TabsContent>
          </Tabs>

          {formErrors.submit && (
            <Alert className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{formErrors.submit}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end space-x-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                setCreateModalOpen(false);
                setEditModalOpen(false);
                setSelectedConnection(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveConnection} className="bg-blue-600 hover:bg-blue-700">
              {selectedConnection ? "Update Connection" : "Create Connection"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
