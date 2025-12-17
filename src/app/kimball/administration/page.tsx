"use client";

/**
 * Administration Page - Enterprise Database Connection Management
 *
 * Features:
 * - Add/Edit/Delete database connections
 * - Test connections
 * - Secure credential handling
 * - Connection status monitoring
 * - Export/Import configurations
 */

import React, { useState, useEffect } from "react";
import { TopNavbar } from "@/components/composed/kimball/TopNavbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Plus, Database, Cloud, Edit, Trash2, TestTube, CheckCircle, XCircle, Loader2, Eye, EyeOff, Download, Upload, Server } from "lucide-react";
import { connectionManager, type DatabaseConnection } from "@/lib/storage/connectionManager";
import { toast } from "@/hooks/use-toast";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { acquireService } from "@/services/kimball/acquire";
import { DataSource }  from "@/services/kimball/acquire";

export default function AdministrationPage() {
  const [connections, setConnections] = useState<DatabaseConnection[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingConnection, setEditingConnection] = useState<DatabaseConnection | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [showPasswords, setShowPasswords] = useState<Set<string>>(new Set());

  // Form state
  const [formData, setFormData] = useState<Partial<DatabaseConnection>>({
    name: "",
    type: "postgresql",
    enabled: true,
    description: "",
    config: {},
  });

  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    const conns = await acquireService.getDataSources();

    const validTypes = ["postgresql", "mysql", "s3", "azure", "gcs", "clickhouse"];
    const parsed_conns: DatabaseConnection[] = conns
      .filter((conn: DataSource) => validTypes.includes(conn.type))
      .map((conn: DataSource) => ({
        id: conn.id,
        name: conn.name,
        type: conn.type as DatabaseConnection['type'],
        enabled: conn.enabled,
        description: conn.description || "",
        config: conn.config,
        created_at: conn?.createdAt || new Date().toISOString(),
        updated_at: conn?.updatedAt || new Date().toISOString(),
      }));

    setConnections(parsed_conns);
  };

  const handleClearDuplicates = () => {
    if (confirm("Remove all duplicate connections? This will keep only unique connections.")) {
      const current = connectionManager.getAll();
      console.log("[Admin] Cleared duplicates, now showing", current.length, "connections");
      setConnections(current);
    }
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.type) {
      toast({
        title: "Error", description: "Please fill in required fields",
        variant: "destructive",
      });
      return;
    }

    if (editingConnection) {
      connectionManager.update(editingConnection.id, formData);
      toast({
        title: "Connection updated successfully",
        description: `${formData.name} has been saved`,
      });
    } else {
      const requestData = {
        name: formData.name!,
        type: formData.type as any,
        enabled: true,
        description: formData.description,
        config: formData.config || {},
      };
      await acquireService.createDataSource(requestData);
      toast({
        title: "Connection created successfully",
        description: `${formData.name} has been saved`,
      });
    }

    loadConnections();
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: "",
      type: "postgresql",
      enabled: true,
      description: "",
      config: {},
    });
    setEditingConnection(null);
    setShowAddForm(false);
  };

  const handleEdit = (connection: DatabaseConnection) => {
    setEditingConnection(connection);
    setFormData(connection);
    setShowAddForm(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this connection?")) {
      connectionManager.delete(id);
      toast({
        title: "Connection deleted successfully",
        description: `Connection has been removed`,
      });
      loadConnections();
    }
  };

  const handleTest = async (id: string) => {
    setTestingId(id);
    const result = await connectionManager.test(id);
    setTestingId(null);

    if (result.success) {
      toast({
        title: "Connection test successful!",
        description: result.message,
      });
    } else {
      toast({
        title: "Connection test failed",
        description: result.message,
      });
    }
    loadConnections();
  };

  const togglePasswordVisibility = (id: string) => {
    setShowPasswords(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const getConnectionIcon = (type: DatabaseConnection["type"]) => {
    const icons = {
      postgresql: <Database className="w-5 h-5 text-blue-600" />,
      mysql: <Database className="w-5 h-5 text-orange-600" />,
      s3: <Cloud className="w-5 h-5 text-yellow-600" />,
      azure: <Cloud className="w-5 h-5 text-blue-500" />,
      gcs: <Cloud className="w-5 h-5 text-red-500" />,
      clickhouse: <Server className="w-5 h-5 text-green-600" />,
    };
    return icons[type];
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <TopNavbar currentPage="admin" />

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8">
        <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Administration</h1>
              <p className="text-sm text-gray-600 mt-2">Manage database connections and system configuration</p>
            </div>
            <div className="flex items-center gap-3">
              {connections.length > 2 && (
                <Button size="sm" variant="outline" className="h-12" onClick={handleClearDuplicates}>
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear Duplicates
                </Button>
              )}
              <Button size="lg" className="h-12" onClick={() => setShowAddForm(!showAddForm)}>
                <Plus className="w-5 h-5 mr-2" />
                Add Connection
              </Button>
            </div>
          </div>

          {/* Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="border-2">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <Database className="w-6 h-6 text-blue-700" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Total Connections</p>
                    <p className="text-2xl font-bold text-gray-900">{connections.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-green-100 rounded-lg">
                    <CheckCircle className="w-6 h-6 text-green-700" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Active</p>
                    <p className="text-2xl font-bold text-gray-900">{connections.filter(c => c.enabled).length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-purple-100 rounded-lg">
                    <Database className="w-6 h-6 text-purple-700" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Databases</p>
                    <p className="text-2xl font-bold text-gray-900">{connections.filter(c => ["postgresql", "mysql", "clickhouse"].includes(c.type)).length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-orange-100 rounded-lg">
                    <Cloud className="w-6 h-6 text-orange-700" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Cloud Storage</p>
                    <p className="text-2xl font-bold text-gray-900">{connections.filter(c => ["s3", "azure", "gcs"].includes(c.type)).length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Add/Edit Form */}
          {showAddForm && (
            <Card className="border-2 border-blue-300">
              <CardHeader className="pb-4 border-b bg-blue-50">
                <CardTitle className="text-lg">{editingConnection ? "Edit Connection" : "Add New Connection"}</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <Tabs value={formData.type} onValueChange={(v: any) => setFormData(prev => ({ ...prev, type: v }))}>
                  <TabsList className="grid w-full grid-cols-3 mb-6">
                    <TabsTrigger value="postgresql">PostgreSQL</TabsTrigger>
                    <TabsTrigger value="s3">Amazon S3</TabsTrigger>
                    <TabsTrigger value="azure">Azure Blob</TabsTrigger>
                  </TabsList>

                  {/* PostgreSQL Form */}
                  <TabsContent value="postgresql" className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Connection Name *</label>
                        <Input value={formData.name} onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="My PostgreSQL Database" className="h-11" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Host *</label>
                        <Input
                          value={formData.config?.host || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, host: e.target.value } }))}
                          placeholder="localhost or IP address"
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Port *</label>
                        <Input
                          type="number"
                          value={formData.config?.port || 5432}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, port: parseInt(e.target.value) } }))}
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Database Name *</label>
                        <Input
                          value={formData.config?.database || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, database: e.target.value } }))}
                          placeholder="postgres"
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Username *</label>
                        <Input
                          value={formData.config?.user || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, user: e.target.value } }))}
                          placeholder="postgres"
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Password *</label>
                        <Input
                          type="password"
                          value={formData.config?.password || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, password: e.target.value } }))}
                          placeholder="••••••••"
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Schema (Optional)</label>
                        <Input
                          value={formData.config?.schema || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, schema: e.target.value } }))}
                          placeholder="public"
                          className="h-11"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-semibold text-gray-900">Description</label>
                      <Textarea
                        value={formData.description}
                        onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
                        placeholder="Describe this connection..."
                        className="h-20"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <Checkbox checked={formData.enabled} onCheckedChange={checked => setFormData(prev => ({ ...prev, enabled: checked as boolean }))} />
                      <label className="text-sm font-medium">Enable this connection</label>
                    </div>
                  </TabsContent>

                  {/* S3 Form - Similar structure */}
                  <TabsContent value="s3" className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Connection Name *</label>
                        <Input value={formData.name} onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="My S3 Bucket" className="h-11" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Bucket Name *</label>
                        <Input
                          value={formData.config?.bucket || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, bucket: e.target.value } }))}
                          placeholder="my-bucket"
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Region *</label>
                        <Input
                          value={formData.config?.region || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, region: e.target.value } }))}
                          placeholder="us-east-1"
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Access Key ID *</label>
                        <Input
                          value={formData.config?.access_key || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, access_key: e.target.value } }))}
                          placeholder="AKIA..."
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2 col-span-2">
                        <label className="text-sm font-semibold text-gray-900">Secret Access Key *</label>
                        <Input
                          type="password"
                          value={formData.config?.secret_key || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, secret_key: e.target.value } }))}
                          placeholder="••••••••"
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Prefix (Optional)</label>
                        <Input
                          value={formData.config?.prefix || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, prefix: e.target.value } }))}
                          placeholder="data/"
                          className="h-11"
                        />
                      </div>
                    </div>
                  </TabsContent>

                  {/* Azure Form */}
                  <TabsContent value="azure" className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Connection Name *</label>
                        <Input value={formData.name} onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))} placeholder="My Azure Storage" className="h-11" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Account Name *</label>
                        <Input
                          value={formData.config?.account_name || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, account_name: e.target.value } }))}
                          placeholder="mystorageaccount"
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2 col-span-2">
                        <label className="text-sm font-semibold text-gray-900">Account Key *</label>
                        <Input
                          type="password"
                          value={formData.config?.account_key || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, account_key: e.target.value } }))}
                          placeholder="••••••••"
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-semibold text-gray-900">Container *</label>
                        <Input
                          value={formData.config?.container || ""}
                          onChange={e => setFormData(prev => ({ ...prev, config: { ...prev.config, container: e.target.value } }))}
                          placeholder="my-container"
                          className="h-11"
                        />
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                {/* Form Actions */}
                <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t">
                  <Button variant="outline" onClick={resetForm}>
                    Cancel
                  </Button>
                  <Button onClick={handleSubmit}>{editingConnection ? "Update Connection" : "Add Connection"}</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Connections Table */}
          {connections.length > 0 ? (
            <Card className="border-2">
              <CardHeader className="pb-4 border-b bg-gray-50">
                <CardTitle className="text-lg">Database Connections ({connections.length})</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-gray-100">
                        <TableHead className="font-semibold">Type</TableHead>
                        <TableHead className="font-semibold">Name</TableHead>
                        <TableHead className="font-semibold">Host/Bucket</TableHead>
                        <TableHead className="font-semibold">Status</TableHead>
                        <TableHead className="font-semibold">Last Tested</TableHead>
                        <TableHead className="font-semibold text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {connections.map(conn => (
                        <TableRow key={conn.id} className="hover:bg-gray-50">
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getConnectionIcon(conn.type)}
                              <span className="font-medium capitalize">{conn.type}</span>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{conn.name}</TableCell>
                          <TableCell className="font-mono text-xs">{conn.config.host || conn.config.bucket || conn.config.account_name || "N/A"}</TableCell>
                          <TableCell>
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${conn.enabled ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
                                }`}
                            >
                              {conn.enabled ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                              {conn.enabled ? "Active" : "Disabled"}
                            </span>
                          </TableCell>
                          <TableCell className="text-sm">
                            {conn.last_tested_at ? (
                              <div className="flex items-center gap-2">
                                {conn.last_test_status === "success" ? <CheckCircle className="w-4 h-4 text-green-600" /> : <XCircle className="w-4 h-4 text-red-600" />}
                                <span className="text-xs text-gray-600">{new Date(conn.last_tested_at).toLocaleString()}</span>
                              </div>
                            ) : (
                              <span className="text-gray-400">Never</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button size="sm" variant="outline" className="h-8" onClick={() => handleTest(conn.id)} disabled={testingId === conn.id}>
                                {testingId === conn.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <TestTube className="w-4 h-4" />}
                              </Button>
                              <Button size="sm" variant="outline" className="h-8" onClick={() => handleEdit(conn)}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button size="sm" variant="destructive" className="h-8" onClick={() => handleDelete(conn.id)}>
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-2 border-dashed">
              <CardContent className="pt-6 text-center py-16">
                <Database className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="font-semibold text-gray-900 text-lg">No Connections Yet</h3>
                <p className="text-sm text-gray-600 mt-2 mb-6">Add your first database connection to start acquiring data</p>
                <Button size="lg" onClick={() => setShowAddForm(true)}>
                  <Plus className="w-5 h-5 mr-2" />
                  Add First Connection
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
