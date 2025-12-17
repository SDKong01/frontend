/**
 * KIMBALL Platform - Storage Factory
 *
 * Factory for creating storage providers based on configuration.
 * Allows easy switching between localStorage, ClickHouse, AWS.
 */

import type { IStorageProvider, StorageProviderType } from "./types";
import { LocalStorageProvider } from "./localStorageProvider";
import { ClickHouseProvider } from "./clickhouseProvider";
import { AWSProvider } from "./awsProvider";

/**
 * Get the configured storage provider type
 */
function getStorageProviderType(): StorageProviderType {
  // Always use localStorage for client-side
  // Note: This will be called only on client-side due to lazy initialization
  return "localStorage";
}

/**
 * Create storage provider instance
 */
export function createStorageProvider(type?: StorageProviderType): IStorageProvider {
  const providerType = type || getStorageProviderType();

  switch (providerType) {
    case "localStorage":
      return new LocalStorageProvider();

    case "clickhouse":
      return new ClickHouseProvider();

    case "aws":
      return new AWSProvider({
        region: process.env.NEXT_PUBLIC_AWS_REGION || "us-east-1",
        bucket: process.env.NEXT_PUBLIC_AWS_S3_BUCKET,
        table: process.env.NEXT_PUBLIC_AWS_DYNAMODB_TABLE,
      });

    default:
      console.warn("[StorageFactory] Unknown provider type, defaulting to localStorage");
      return new LocalStorageProvider();
  }
}

/**
 * Singleton storage provider instance
 */
let storageProvider: IStorageProvider | null = null;

/**
 * Get the global storage provider instance
 * Lazy initialization to avoid SSR issues
 */
export function getStorageProvider(): IStorageProvider {
  // Only create provider on client-side
  if (typeof window === "undefined") {
    // Return a dummy provider for SSR that will never be called
    return {
      async getAll() {
        return [];
      },
      async getById() {
        return null;
      },
      async create() {
        throw new Error("Storage not available during SSR");
      },
      async update() {
        return null;
      },
      async delete() {
        return false;
      },
      async initialize() {},
    } as IStorageProvider;
  }

  if (!storageProvider) {
    storageProvider = createStorageProvider();
  }
  return storageProvider;
}

/**
 * Reset storage provider (for testing or switching providers)
 */
export function resetStorageProvider(type?: StorageProviderType): void {
  storageProvider = type ? createStorageProvider(type) : null;
}
