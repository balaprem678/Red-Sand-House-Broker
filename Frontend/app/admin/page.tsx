'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Mail, Phone, RefreshCw, ShieldCheck, Users } from 'lucide-react';

const ADMIN_TOKEN_KEY = 'realnest_admin_access_token';
const ADMIN_PROFILE_KEY = 'realnest_admin_profile';

type RegisteredUser = {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  createdAt: string;
  _count: {
    properties: number;
    inquiries: number;
  };
};

function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function AdminPanelPage() {
  const router = useRouter();
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = useCallback(async () => {
    const token = typeof window !== 'undefined' ? window.localStorage.getItem(ADMIN_TOKEN_KEY) : null;
    if (!token) {
      router.push('/admin/login');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/admin/users`, {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const data = await response.json();

      if (!response.ok) {
        window.localStorage.removeItem(ADMIN_TOKEN_KEY);
        window.localStorage.removeItem(ADMIN_PROFILE_KEY);
        router.push('/admin/login');
        return;
      }

      setUsers(Array.isArray(data?.data) ? data.data : []);
    } catch {
      setError('Unable to load registered users.');
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    queueMicrotask(() => fetchUsers());
  }, [fetchUsers]);

  const logout = () => {
    window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    window.localStorage.removeItem(ADMIN_PROFILE_KEY);
    router.push('/admin/login');
  };

  const totalProperties = users.reduce((sum, user) => sum + user._count.properties, 0);
  const totalInquiries = users.reduce((sum, user) => sum + user._count.inquiries, 0);

  return (
    <div className="pt-16 min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Admin Panel</h1>
              <p className="text-sm text-slate-500">Registered users and account activity</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchUsers}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              <RefreshCw className="h-4 w-4" />
              Refresh
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            { label: 'Registered Users', value: users.length.toLocaleString('en-IN'), icon: Users },
            { label: 'Total Listings', value: totalProperties.toLocaleString('en-IN'), icon: ShieldCheck },
            { label: 'Total Inquiries', value: totalInquiries.toLocaleString('en-IN'), icon: Mail },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <Icon className="h-5 w-5" />
              </div>
              <p className="text-2xl font-bold text-slate-900">{value}</p>
              <p className="text-xs text-slate-500">{label}</p>
            </div>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Registered Users</h2>
          </div>

          {loading ? (
            <div className="p-5">
              <div className="shimmer h-10 rounded-xl" />
              <div className="mt-3 shimmer h-10 rounded-xl" />
              <div className="mt-3 shimmer h-10 rounded-xl" />
            </div>
          ) : error ? (
            <div className="px-5 py-12 text-center text-sm text-red-600">{error}</div>
          ) : users.length === 0 ? (
            <div className="px-5 py-12 text-center text-sm text-slate-500">No registered users found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-100 text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">User</th>
                    <th className="px-5 py-3 font-semibold">Contact</th>
                    <th className="px-5 py-3 font-semibold">Listings</th>
                    <th className="px-5 py-3 font-semibold">Inquiries</th>
                    <th className="px-5 py-3 font-semibold">Registered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => {
                    const displayName = user.name?.trim() || user.email.split('@')[0];
                    const initials = displayName
                      .split(' ')
                      .map((part) => part[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase();

                    return (
                      <tr key={user.id} className="hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                              {initials}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">{displayName}</p>
                              <p className="text-xs text-slate-400">{user.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="space-y-1 text-slate-600">
                            <p className="flex items-center gap-2">
                              <Mail className="h-3.5 w-3.5 text-slate-400" />
                              {user.email}
                            </p>
                            {user.phone && (
                              <p className="flex items-center gap-2">
                                <Phone className="h-3.5 w-3.5 text-slate-400" />
                                {user.phone}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-4 font-semibold text-slate-900">{user._count.properties}</td>
                        <td className="px-5 py-4 font-semibold text-slate-900">{user._count.inquiries}</td>
                        <td className="px-5 py-4 text-slate-600">{formatDate(user.createdAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
