// Essential Utility Types

// Basic utility types
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type Maybe<T> = T | null | undefined;

// Object utilities
export type DeepPartial<T> = {
    [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

// String utilities
export type NonEmptyString = string & { readonly __brand: unique symbol };

export const createNonEmptyString = (str: string): NonEmptyString | null => {
    return str.trim().length > 0 ? str as NonEmptyString : null;
};

// Array utilities
export type NonEmptyArray<T> = [T, ...T[]];

export const isNonEmptyArray = <T>(arr: T[]): arr is NonEmptyArray<T> => {
    return arr.length > 0;
};

// Function types
export type AsyncFunction<T extends unknown[] = unknown[], R = unknown> = (...args: T) => Promise<R>;
export type Callback<T = void> = () => T;

// Result type for error handling
export type Result<T, E = Error> = 
    | { success: true; data: T }
    | { success: false; error: E };

// Loading states
export type LoadingState = "idle" | "loading" | "success" | "error";

export interface AsyncState<T, E = Error> {
    data: T | null;
    loading: boolean;
    error: E | null;
    status: LoadingState;
}

// Form field
export interface FormField<T = string> {
    value: T;
    error: string | null;
    touched: boolean;
    dirty: boolean;
}

// Date utilities
export type DateString = string; // ISO date string
export type Timestamp = number; // Unix timestamp

// ID types for type safety
export type UserId = string & { readonly __brand: "UserId" };
export type SessionId = string & { readonly __brand: "SessionId" };
export type ConnectionId = string & { readonly __brand: "ConnectionId" };

// Brand utility
export type Brand<T, B> = T & { readonly __brand: B };

// Environment
export type EnvironmentMode = "development" | "production" | "test";

// React component utilities
export type ComponentProps<T extends React.ComponentType> = 
    T extends React.ComponentType<infer P> ? P : never;

export type PropsWithChildren<P = Record<string, never>> = P & {
    children?: React.ReactNode;
};

export type PropsWithClassName<P = Record<string, never>> = P & {
    className?: string;
};

// Object key utilities
export type StringKeys<T> = Extract<keyof T, string>;
export type ValueOf<T> = T[keyof T];

export type SortConfig = {
    key: string;
    direction: 'asc' | 'desc' | null;
};