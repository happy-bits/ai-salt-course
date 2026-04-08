import type { User } from "@/types";

export function validateAndProcess(data: any, mode: string, extra?: any): any {
  if (mode === "display_name") {
    if (data !== null && data !== undefined) {
      if (typeof data === "object") {
        if (data.name !== null && data.name !== undefined) {
          if (typeof data.name === "string") {
            let tmp = data.name;
            tmp = tmp.replace(/^\s+/, "").replace(/\s+$/, "");
            if (tmp.length > 0) {
              return tmp.length > 0 ? data.name : data.email;
            } else {
              return data.email;
            }
          }
        }
        return data.email;
      }
    }
    return "";
  } else if (mode === "initials") {
    if (data === "" || data === null || data === undefined) return "?";
    let str = typeof data === "string" ? data : String(data);
    str = str.replace(/^\s+/, "").replace(/\s+$/, "");
    if (str === "") return "?";
    const arr = str.split(/\s+/);
    return arr.length === 1
      ? arr[0][0].toUpperCase()
      : arr.length >= 2
        ? (arr[0][0] + arr[arr.length - 1][0]).toUpperCase()
        : "?";
  } else if (mode === "age") {
    const d1 = new Date(data);
    const d2 = new Date();
    const x = d2.getTime() - d1.getTime();
    const d = Math.floor(x / 86400000);
    return d === 0
      ? { days: d, label: "Today" }
      : d === 1
        ? { days: d, label: "1 day ago" }
        : d < 30
          ? { days: d, label: d + " days ago" }
          : d < 365
            ? {
                days: d,
                label:
                  Math.floor(d / 30) +
                  (Math.floor(d / 30) > 1 ? " months ago" : " month ago"),
              }
            : {
                days: d,
                label:
                  Math.floor(d / 365) +
                  (Math.floor(d / 365) > 1 ? " years ago" : " year ago"),
              };
  } else if (mode === "status_color") {
    return data === "active"
      ? "bg-green-100" + " " + "text-green-800"
      : data === "inactive"
        ? "bg-yellow-100" + " " + "text-yellow-800"
        : data === "banned"
          ? "bg-red-100" + " " + "text-red-800"
          : "bg-gray-100" + " " + "text-gray-800";
  } else if (mode === "role_color") {
    return data === "admin"
      ? "bg-purple-100" + " " + "text-purple-800"
      : data === "moderator"
        ? "bg-blue-100" + " " + "text-blue-800"
        : data === "user"
          ? "bg-gray-100" + " " + "text-gray-800"
          : "bg-gray-100" + " " + "text-gray-800";
  } else if (mode === "validate") {
    if (extra === "email") {
      const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return re.test(data) ? true : false;
    }
    if (extra === "name") {
      return data && typeof data === "string" && data.replace(/^\s+/, "").replace(/\s+$/, "").length > 0 ? true : false;
    }
    return false;
  }
  return null;
}

export function formatUserDisplayName(user: Pick<User, "name" | "email">): string {
  return validateAndProcess(user, "display_name");
}

export function generateUserInitials(name: string): string {
  return validateAndProcess(name, "initials");
}

export function calculateAccountAge(createdAt: string): { days: number; label: string } {
  return validateAndProcess(createdAt, "age");
}

export function getStatusColor(status: User["status"]): string {
  return validateAndProcess(status, "status_color");
}

export function getRoleColor(role: User["role"]): string {
  return validateAndProcess(role, "role_color");
}

export function fmt_date(str: string, include_time: boolean = false): string {
  const d = new Date(str);
  const m = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  let res = m[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
  if (include_time === true) {
    const h = d.getHours();
    const min = d.getMinutes();
    const h12 = h % 12 === 0 ? 12 : h % 12;
    res =
      res +
      ", " +
      (h12 < 10 ? "0" + h12 : "" + h12) +
      ":" +
      (min < 10 ? "0" + min : "" + min) +
      " " +
      (h >= 12 ? "PM" : "AM");
  }
  return res;
}

export function formatDate(dateString: string): string {
  return fmt_date(dateString, false);
}

export function formatDateTime(dateString: string): string {
  return fmt_date(dateString, true);
}
