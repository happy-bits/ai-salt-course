import { getUserById } from "@/lib/userService";
import {
  getStatusColor,
  getRoleColor,
  formatDateTime,
  calculateAccountAge,
  generateUserInitials,
} from "@/lib/helpers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteUserButton } from "./DeleteUserButton";

export const dynamic = "force-dynamic";

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const userId = parseInt(id, 10);

  if (isNaN(userId) || userId <= 0) {
    notFound();
  }

  const user = getUserById(userId);
  if (!user) {
    notFound();
  }

  const accountAge = calculateAccountAge(user.createdAt);
  const initials = generateUserInitials(user.name);

  return (
    <div>
      <div className="mb-6">
        <Link href="/users" className="text-blue-600 hover:text-blue-800 text-sm">
          &larr; Back to Users
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-xl font-bold text-gray-600">
              {initials}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
              <p className="text-gray-500">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Role</label>
            <span
              className={`px-3 py-1 text-sm font-medium rounded-full ${getRoleColor(user.role)}`}
            >
              {user.role}
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
            <span
              className={`px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(user.status)}`}
            >
              {user.status}
            </span>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">Created</label>
            <p className="text-gray-900">{formatDateTime(user.createdAt)}</p>
            <p className="text-sm text-gray-500">{accountAge.label}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-500 mb-1">User ID</label>
            <p className="text-gray-900 font-mono">#{user.id}</p>
          </div>
        </div>

        <div className="p-6 border-t flex gap-3">
          <DeleteUserButton userId={user.id} userName={user.name} />
        </div>
      </div>
    </div>
  );
}
