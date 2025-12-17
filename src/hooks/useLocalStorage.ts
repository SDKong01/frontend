import { useState } from 'react';

/**
 * Custom hook for managing localStorage with proper error handling
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T
): [T, (value: T | ((val: T) => T)) => void] {
  // State to store our value
  // Pass initial state function to useState so logic is only executed once
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }
    
    try {
      const item = window.localStorage.getItem(key);
      if (!item) return initialValue;
      
      const parsed = JSON.parse(item);
      return parsed;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      // Clean up corrupted data
      try {
        window.localStorage.removeItem(key);
      } catch (cleanupError) {
        console.error(`Error cleaning up corrupted localStorage key "${key}":`, cleanupError);
      }
      return initialValue;
    }
  });

  // Return a wrapped version of useState's setter function that ...
  // ... persists the new value to localStorage.
  const setValue = (value: T | ((val: T) => T)) => {
    try {
      // Allow value to be a function so we have the same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      
      // Save state
      setStoredValue(valueToStore);
      
      // Save to local storage
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      }
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
}

/**
 * Custom hook for managing localStorage with automatic cleanup
 */
export function useLocalStorageWithCleanup<T>(
  key: string,
  initialValue: T,
  cleanupKey?: string
): [T, (value: T | ((val: T) => T)) => void, () => void] {
  const [value, setValue] = useLocalStorage(key, initialValue);

  const clearValue = () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(key);
      if (cleanupKey) {
        window.localStorage.removeItem(cleanupKey);
      }
      setValue(initialValue);
    }
  };

  return [value, setValue, clearValue];
}

/**
 * Utility function to safely clear all localStorage data
 * Useful for resetting app state or clearing corrupted data
 */
export function clearAllLocalStorage(): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.clear();
      console.log('All localStorage data cleared successfully');
    } catch (error) {
      console.error('Error clearing localStorage:', error);
    }
  }
}

/**
 * Utility function to safely clear specific localStorage keys
 */
export function clearLocalStorageKeys(keys: string[]): void {
  if (typeof window !== 'undefined') {
    keys.forEach(key => {
      try {
        window.localStorage.removeItem(key);
        console.log(`Cleared localStorage key: ${key}`);
      } catch (error) {
        console.error(`Error clearing localStorage key "${key}":`, error);
      }
    });
  }
}
