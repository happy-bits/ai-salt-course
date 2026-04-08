import { getUserStats } from "@/lib/userService";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const stats = getUserStats();

  const statusCards = [
    { label: "Total Users", value: stats.total, color: "bg-blue-500" },
    { label: "Active", value: stats.active, color: "bg-green-500" },
    { label: "Inactive", value: stats.inactive, color: "bg-yellow-500" },
    { label: "Banned", value: stats.banned, color: "bg-red-500" },
  ];

  const roleCards = [
    { label: "Admins", value: stats.admins, color: "bg-purple-500" },
    { label: "Moderators", value: stats.moderators, color: "bg-indigo-500" },
    { label: "Users", value: stats.users, color: "bg-gray-500" },
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-gray-600 mt-1">Overview of user management system</p>
      </div>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">By Status</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statusCards.map((card) => (
            <div key={card.label} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-3xl font-bold mt-1">{card.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-full ${card.color} opacity-20`} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-8">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">By Role</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {roleCards.map((card) => (
            <div key={card.label} className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-3xl font-bold mt-1">{card.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-full ${card.color} opacity-20`} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="flex gap-4">
        <Link
          href="/users"
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
        >
          View All Users
        </Link>
        <Link
          href="/users/new"
          className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
        >
          Add New User
        </Link>
      </div>
    </div>
  );
}
