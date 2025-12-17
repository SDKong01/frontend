import { LocalStorageHealthResult, LocalStorageUtils } from '@/types/monza/utils';

/**
 * Utility script to clear corrupted localStorage data
 * Run this in the browser console if you encounter localStorage errors
 */

// Clear specific corrupted keys
function clearCorruptedLocalStorage(): boolean {
    try {
        const keysToClear: string[] = ['olapConnections', 'selectedConnectionId'];
        
        keysToClear.forEach((key: string) => {
            if (localStorage.getItem(key)) {
                localStorage.removeItem(key);
            }
        });
        
        return true;
    } catch (error) {
        console.error('❌ Error clearing localStorage:', error);
        return false;
    }
}

// Clear all localStorage (nuclear option)
function clearAllLocalStorage(): boolean {
    try {
        localStorage.clear();
        console.log('🧹 All localStorage data cleared! Refresh the page to continue.');
        return true;
    } catch (error) {
        console.error('❌ Error clearing all localStorage:', error);
        return false;
    }
}

// Check localStorage health
function checkLocalStorageHealth(): LocalStorageHealthResult {
    const keysToCheck: string[] = ['olapConnections', 'selectedConnectionId'];
    const results: LocalStorageHealthResult = {} as LocalStorageHealthResult;
    
    keysToCheck.forEach((key: string) => {
        try {
            const item = localStorage.getItem(key);
            if (item) {
                try {
                    JSON.parse(item);
                    results[key] = '✅ Valid JSON';
                } catch {
                    results[key] = '❌ Invalid JSON - needs cleanup';
                }
            } else {
                results[key] = 'ℹ️ Not set';
            }
        } catch {
            results[key] = '❌ Error accessing';
        }
    });
    
    console.table(results);
    return results;
}

// Export functions to global scope for console access (only in browser)
if (typeof window !== 'undefined') {
    (window as unknown as { localStorageUtils: LocalStorageUtils }).localStorageUtils = {
        clearCorrupted: clearCorruptedLocalStorage,
        clearAll: clearAllLocalStorage,
        checkHealth: checkLocalStorageHealth
    };
}
