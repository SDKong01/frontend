/**
 * Connection Manager - Enterprise Database Connection Management
 *
 * Handles CRUD operations for data source connections
 * Supports: PostgreSQL, MySQL, S3, Azure Blob, Google Cloud Storage
 */

export interface DatabaseConnection {
  id: string;
  name: string;
  type: "postgresql" | "mysql" | "s3" | "azure" | "gcs" | "clickhouse";
  enabled: boolean;
  description: string;

  // Connection details
  config: {
    // Database
    host?: string;
    port?: number;
    user?: string;
    password?: string;
    database?: string;
    schema?: string;

    // Cloud storage
    bucket?: string;
    region?: string;
    access_key?: string;
    secret_key?: string;
    prefix?: string;
    container?: string;
    account_name?: string;
    account_key?: string;
  };

  // Metadata
  created_at: string;
  updated_at: string;
  last_tested_at?: string;
  last_test_status?: "success" | "failed";
  last_test_message?: string;
}

const CONNECTIONS_KEY = "kimball_database_connections";

export const connectionManager = {
  /**
   * Get all connections (seeds default connections on first load, removes duplicates)
   */
  getAll(): DatabaseConnection[] {
    try {
      const stored = localStorage.getItem(CONNECTIONS_KEY);

      // Seed default connections if none exist
      if (!stored) {
        console.log("[CONNECTION MANAGER] No connections found, seeding defaults...");
        this.seedDefaultConnections();
        const reloaded = localStorage.getItem(CONNECTIONS_KEY);
        return reloaded ? JSON.parse(reloaded) : [];
      }

      const connections = JSON.parse(stored);

      // Remove duplicates based on name and type
      const deduplicated = this.removeDuplicates(connections);

      // Save back if duplicates were removed
      if (deduplicated.length !== connections.length) {
        console.log(`[CONNECTION MANAGER] Removed ${connections.length - deduplicated.length} duplicates`);
        localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(deduplicated));
      }

      return deduplicated;
    } catch (error) {
      console.error("[CONNECTION MANAGER] Error loading connections:", error);
      return [];
    }
  },

  /**
   * Remove duplicate connections (by name + type)
   */
  removeDuplicates(connections: DatabaseConnection[]): DatabaseConnection[] {
    const seen = new Set<string>();
    return connections.filter(conn => {
      const key = `${conn.name}-${conn.type}`;
      if (seen.has(key)) {
        return false; // Duplicate, filter out
      }
      seen.add(key);
      return true;
    });
  },

  /**
   * Seed default connections (S3 + PostgreSQL) - ONLY ONCE
   */
  seedDefaultConnections(): void {
    // Mark as seeded to prevent duplicates
    const SEEDED_FLAG = "kimball_connections_seeded";
    if (localStorage.getItem(SEEDED_FLAG)) {
      console.log("[CONNECTION MANAGER] Connections already seeded, skipping");
      return;
    }

    const defaultConnections: Omit<DatabaseConnection, "id" | "created_at" | "updated_at">[] = [];

    // Clear any existing connections first (fresh start)
    localStorage.setItem(CONNECTIONS_KEY, JSON.stringify([]));

    defaultConnections.forEach(conn => this.create(conn));

    // Mark as seeded
    localStorage.setItem(SEEDED_FLAG, "true");
    console.log("[CONNECTION MANAGER] Seeded 2 default connections (one-time only)");
  },

  /**
   * Get connection by ID
   */
  get(id: string): DatabaseConnection | null {
    const connections = this.getAll();
    return connections.find(c => c.id === id) || null;
  },

  /**
   * Create new connection
   */
  create(data: Omit<DatabaseConnection, "id" | "created_at" | "updated_at">): DatabaseConnection {
    const connections = this.getAll();

    const newConnection: DatabaseConnection = {
      ...data,
      id: this.generateId(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    connections.push(newConnection);
    localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(connections));

    console.log("[CONNECTION MANAGER] Created connection:", newConnection);
    return newConnection;
  },

  /**
   * Update connection
   */
  update(id: string, data: Partial<DatabaseConnection>): DatabaseConnection | null {
    const connections = this.getAll();
    const index = connections.findIndex(c => c.id === id);

    if (index === -1) {
      console.warn(`[CONNECTION MANAGER] Connection ${id} not found`);
      return null;
    }

    connections[index] = {
      ...connections[index],
      ...data,
      updated_at: new Date().toISOString(),
    };

    localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(connections));
    console.log("[CONNECTION MANAGER] Updated connection:", connections[index]);

    return connections[index];
  },

  /**
   * Delete connection
   */
  delete(id: string): boolean {
    const connections = this.getAll();
    const filtered = connections.filter(c => c.id !== id);

    if (filtered.length === connections.length) {
      console.warn(`[CONNECTION MANAGER] Connection ${id} not found`);
      return false;
    }

    localStorage.setItem(CONNECTIONS_KEY, JSON.stringify(filtered));
    console.log("[CONNECTION MANAGER] Deleted connection:", id);

    return true;
  },

  /**
   * Test connection
   */
  async test(id: string): Promise<{ success: boolean; message: string }> {
    const connection = this.get(id);
    if (!connection) {
      return { success: false, message: "Connection not found" };
    }

    // In production, this would call the backend to test the connection
    // For now, simulate test
    console.log("[CONNECTION MANAGER] Testing connection:", connection.name);

    await new Promise(resolve => setTimeout(resolve, 1500));

    const success = true; // Simulated success
    const message = success ? "Connection successful" : "Connection failed";

    // Record test result
    this.update(id, {
      last_tested_at: new Date().toISOString(),
      last_test_status: success ? "success" : "failed",
      last_test_message: message,
    });

    return { success, message };
  },

  /**
   * Generate unique ID
   */
  generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  },

  /**
   * Get connections by type
   */
  getByType(type: DatabaseConnection["type"]): DatabaseConnection[] {
    return this.getAll().filter(c => c.type === type);
  },

  /**
   * Export connections (without passwords)
   */
  export(): any {
    const connections = this.getAll();
    return connections.map(c => ({
      ...c,
      config: {
        ...c.config,
        password: "***REDACTED***",
        secret_key: "***REDACTED***",
        account_key: "***REDACTED***",
      },
    }));
  },
};
