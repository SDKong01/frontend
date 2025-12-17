/**
 * Cron Expression Helper Utilities
 *
 * Provides validation, description generation, and common presets for cron expressions
 * Format: minute hour day month weekday
 */

export interface CronValidation {
  valid: boolean;
  error?: string;
}

export interface CronPreset {
  label: string;
  value: string;
}

export const cronHelper = {
  /**
   * Validate cron expression format
   */
  validate: (expression: string): CronValidation => {
    if (!expression) {
      return { valid: false, error: "Cron expression is required" };
    }

    const parts = expression.trim().split(/\s+/);
    if (parts.length !== 5) {
      return {
        valid: false,
        error: "Invalid format. Expected: minute hour day month weekday",
      };
    }

    const [minute, hour, day, month, weekday] = parts;

    // Basic validation for each part
    const validations = [
      { value: minute, min: 0, max: 59, name: "minute" },
      { value: hour, min: 0, max: 23, name: "hour" },
      { value: day, min: 1, max: 31, name: "day" },
      { value: month, min: 1, max: 12, name: "month" },
      { value: weekday, min: 0, max: 7, name: "weekday" },
    ];

    for (const validation of validations) {
      if (!cronHelper.validatePart(validation.value, validation.min, validation.max)) {
        return {
          valid: false,
          error: `Invalid ${validation.name} value`,
        };
      }
    }

    return { valid: true };
  },

  /**
   * Validate individual cron part
   */
  validatePart: (part: string, min: number, max: number): boolean => {
    // Allow * and */n patterns
    if (part === "*") return true;
    if (part.startsWith("*/")) {
      const step = Number.parseInt(part.substring(2));
      return !Number.isNaN(step) && step > 0;
    }

    // Allow ranges (e.g., 1-5)
    if (part.includes("-")) {
      const [start, end] = part.split("-").map(Number);
      return start >= min && end <= max && start <= end;
    }

    // Allow lists (e.g., 1,3,5)
    if (part.includes(",")) {
      const values = part.split(",").map(Number);
      return values.every(v => v >= min && v <= max);
    }

    // Single value
    const value = Number.parseInt(part);
    return !Number.isNaN(value) && value >= min && value <= max;
  },

  /**
   * Generate human-readable description from cron expression
   */
  describe: (expression: string): string => {
    if (!expression) return "";

    const parts = expression.trim().split(/\s+/);
    if (parts.length !== 5) return expression;

    // Common patterns
    const patterns: Record<string, string> = {
      "0 0 * * *": "Daily at midnight",
      "0 0 * * 0": "Every Sunday at midnight",
      "0 0 * * 1": "Every Monday at midnight",
      "0 9 * * 1-5": "Weekdays at 9:00 AM",
      "*/15 * * * *": "Every 15 minutes",
      "*/30 * * * *": "Every 30 minutes",
      "0 */1 * * *": "Every hour",
      "0 * * * *": "Every hour",
      "0 0 1 * *": "First day of every month at midnight",
      "0 9 * * *": "Daily at 9:00 AM",
      "0 12 * * *": "Daily at noon",
      "0 18 * * *": "Daily at 6:00 PM",
      "0 0 * * 6": "Every Saturday at midnight",
      "0 0 15 * *": "15th of every month at midnight",
    };

    return patterns[expression] || "Custom schedule";
  },

  /**
   * Common cron presets
   */
  presets: [
    { label: "Every minute", value: "* * * * *" },
    { label: "Every 5 minutes", value: "*/5 * * * *" },
    { label: "Every 15 minutes", value: "*/15 * * * *" },
    { label: "Every 30 minutes", value: "*/30 * * * *" },
    { label: "Every hour", value: "0 * * * *" },
    { label: "Daily at midnight", value: "0 0 * * *" },
    { label: "Daily at 6 AM", value: "0 6 * * *" },
    { label: "Daily at 9 AM", value: "0 9 * * *" },
    { label: "Daily at noon", value: "0 12 * * *" },
    { label: "Daily at 6 PM", value: "0 18 * * *" },
    { label: "Weekdays at 9 AM", value: "0 9 * * 1-5" },
    { label: "Every Monday", value: "0 0 * * 1" },
    { label: "Every Friday", value: "0 0 * * 5" },
    { label: "Every Sunday", value: "0 0 * * 0" },
    { label: "First of month", value: "0 0 1 * *" },
    { label: "15th of month", value: "0 0 15 * *" },
  ] as CronPreset[],

  /**
   * Calculate next run time (basic estimation)
   */
  getNextRun: (expression: string): Date | null => {
    // This is a simplified version - in production, use a proper cron parser library
    const now = new Date();
    const validation = cronHelper.validate(expression);

    if (!validation.valid) return null;

    // For simple cases, estimate next run
    if (expression === "0 0 * * *") {
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      tomorrow.setHours(0, 0, 0, 0);
      return tomorrow;
    }

    // Default: return null for complex expressions
    return null;
  },
};
