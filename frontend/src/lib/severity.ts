import type { FindingCategory, Severity } from "../api/types";

export function severityLabel(severity: Severity): string {
  switch (severity) {
    case "info":
      return "Informational";
    case "low":
      return "Low";
    case "medium":
      return "Medium";
    case "high":
      return "High";
    case "critical":
      return "Critical";
  }
}

export function severityClass(severity: Severity): string {
  switch (severity) {
    case "info":
      return "severity-info";
    case "low":
      return "severity-low";
    case "medium":
      return "severity-medium";
    case "high":
      return "severity-high";
    case "critical":
      return "severity-critical";
  }
}

export function categoryLabel(category: FindingCategory | string): string {
  return category.replaceAll("_", " ");
}
