import type { CreateUserInput, UpdateUserInput } from "@/types";

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES = ["admin", "user", "moderator"] as const;
const VALID_STATUSES = ["active", "inactive", "banned"] as const;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 255;

export function validateCreateUser(input: unknown): ValidationResult {
  const errors: ValidationError[] = [];

  if (!input || typeof input !== "object") {
    return {
      valid: false,
      errors: [{ field: "body", message: "Request body must be a JSON object" }],
    };
  }

  const data = input as Record<string, unknown>;

  if (!data.name || typeof data.name !== "string" || data.name.trim().length === 0) {
    errors.push({ field: "name", message: "Name is required and must be a non-empty string" });
  } else if (data.name.length > MAX_NAME_LENGTH) {
    errors.push({ field: "name", message: `Name must be at most ${MAX_NAME_LENGTH} characters` });
  }

  if (!data.email || typeof data.email !== "string") {
    errors.push({ field: "email", message: "Email is required" });
  } else if (!EMAIL_REGEX.test(data.email)) {
    errors.push({ field: "email", message: "Email must be a valid email address" });
  } else if (data.email.length > MAX_EMAIL_LENGTH) {
    errors.push({
      field: "email",
      message: `Email must be at most ${MAX_EMAIL_LENGTH} characters`,
    });
  }

  if (!data.role || typeof data.role !== "string") {
    errors.push({ field: "role", message: "Role is required" });
  } else if (!(VALID_ROLES as readonly string[]).includes(data.role)) {
    errors.push({ field: "role", message: `Role must be one of: ${VALID_ROLES.join(", ")}` });
  }

  if (data.status !== undefined) {
    if (
      typeof data.status !== "string" ||
      !(VALID_STATUSES as readonly string[]).includes(data.status)
    ) {
      errors.push({
        field: "status",
        message: `Status must be one of: ${VALID_STATUSES.join(", ")}`,
      });
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateUpdateUser(input: unknown): ValidationResult {
  const errors: ValidationError[] = [];

  if (!input || typeof input !== "object") {
    return {
      valid: false,
      errors: [{ field: "body", message: "Request body must be a JSON object" }],
    };
  }

  const data = input as Record<string, unknown>;
  const hasFields =
    data.name !== undefined ||
    data.email !== undefined ||
    data.role !== undefined ||
    data.status !== undefined;

  if (!hasFields) {
    errors.push({ field: "body", message: "At least one field must be provided for update" });
    return { valid: false, errors };
  }

  if (data.name !== undefined) {
    if (typeof data.name !== "string" || data.name.trim().length === 0) {
      errors.push({ field: "name", message: "Name must be a non-empty string" });
    } else if (data.name.length > MAX_NAME_LENGTH) {
      errors.push({
        field: "name",
        message: `Name must be at most ${MAX_NAME_LENGTH} characters`,
      });
    }
  }

  if (data.email !== undefined) {
    if (typeof data.email !== "string" || !EMAIL_REGEX.test(data.email)) {
      errors.push({ field: "email", message: "Email must be a valid email address" });
    } else if (data.email.length > MAX_EMAIL_LENGTH) {
      errors.push({
        field: "email",
        message: `Email must be at most ${MAX_EMAIL_LENGTH} characters`,
      });
    }
  }

  if (data.role !== undefined) {
    if (
      typeof data.role !== "string" ||
      !(VALID_ROLES as readonly string[]).includes(data.role)
    ) {
      errors.push({ field: "role", message: `Role must be one of: ${VALID_ROLES.join(", ")}` });
    }
  }

  if (data.status !== undefined) {
    if (
      typeof data.status !== "string" ||
      !(VALID_STATUSES as readonly string[]).includes(data.status)
    ) {
      errors.push({
        field: "status",
        message: `Status must be one of: ${VALID_STATUSES.join(", ")}`,
      });
    }
  }

  return { valid: errors.length === 0, errors };
}

export function validateId(id: string): number | null {
  const parsed = parseInt(id, 10);
  if (isNaN(parsed) || parsed <= 0 || parsed.toString() !== id) {
    return null;
  }
  return parsed;
}

export function sanitizeCreateInput(input: Record<string, unknown>): CreateUserInput {
  return {
    name: (input.name as string).trim(),
    email: (input.email as string).trim().toLowerCase(),
    role: input.role as CreateUserInput["role"],
    status: (input.status as CreateUserInput["status"]) || "active",
  };
}

export function sanitizeUpdateInput(input: Record<string, unknown>): UpdateUserInput {
  const sanitized: UpdateUserInput = {};
  if (input.name !== undefined) sanitized.name = (input.name as string).trim();
  if (input.email !== undefined) sanitized.email = (input.email as string).trim().toLowerCase();
  if (input.role !== undefined) sanitized.role = input.role as UpdateUserInput["role"];
  if (input.status !== undefined) sanitized.status = input.status as UpdateUserInput["status"];
  return sanitized;
}
