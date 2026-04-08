import type { User } from "@/types";

export function formatUserDisplayName(user: Pick<User, "name" | "email">): string {
  if (!user.name || user.name.trim().length === 0) {
    return user.email;
  }
  return user.name;
}

export function generateUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || parts[0] === "") return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function calculateAccountAge(createdAt: string): { days: number; label: string } {
  const created = new Date(createdAt);
  const now = new Date();
  const diffMs = now.getTime() - created.getTime();
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (days === 0) return { days, label: "Today" };
  if (days === 1) return { days, label: "1 day ago" };
  if (days < 30) return { days, label: `${days} days ago` };
  if (days < 365) {
    const months = Math.floor(days / 30);
    return { days, label: `${months} month${months > 1 ? "s" : ""} ago` };
  }
  const years = Math.floor(days / 365);
  return { days, label: `${years} year${years > 1 ? "s" : ""} ago` };
}

export function getStatusColor(status: User["status"]): string {
  switch (status) {
    case "active":
      return "bg-green-100 text-green-800";
    case "inactive":
      return "bg-yellow-100 text-yellow-800";
    case "banned":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export function getRoleColor(role: User["role"]): string {
  switch (role) {
    case "admin":
      return "bg-purple-100 text-purple-800";
    case "moderator":
      return "bg-blue-100 text-blue-800";
    case "user":
      return "bg-gray-100 text-gray-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
