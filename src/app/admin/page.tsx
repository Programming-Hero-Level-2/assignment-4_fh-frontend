'use client';

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingBag,
  DollarSign,
  Store,
} from 'lucide-react';
import {
  mockOrders,
  revenueChartData,
  weeklyChartData,
  mockUsers,
} from '@/data/mock-data';
import { cn } from '@/lib/utils';

const stats = [
  {
    label: 'Total Revenue',
    value: '$48,295',
    change: '+12.5%',
    up: true,
    icon: DollarSign,
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
  {
    label: 'Total Orders',
    value: '1,284',
    change: '+8.3%',
    up: true,
    icon: ShoppingBag,
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  {
    label: 'Total Users',
    value: '3,512',
    change: '+5.1%',
    up: true,
    icon: Users,
    color: 'text-violet-500',
    bg: 'bg-violet-500/10',
  },
  {
    label: 'Active Restaurants',
    value: '142',
    change: '-2.4%',
    up: false,
    icon: Store,
    color: 'text-amber-500',
    bg: 'bg-amber-500/10',
  },
];

const rolePieData = [
  {
    name: 'Customers',
    value: mockUsers.filter((u) => u.role === 'customer').length,
  },
  {
    name: 'Providers',
    value: mockUsers.filter((u) => u.role === 'provider').length,
  },
  { name: 'Admins', value: mockUsers.filter((u) => u.role === 'admin').length },
];
const PIE_COLORS = ['#E21B70', '#6D28D9', '#F59E0B'];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Platform overview & key metrics
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, change, up, icon: Icon, color, bg }) => (
          <div key={label} className="rounded-2xl border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-muted-foreground font-medium">
                {label}
              </span>
              <div
                className={cn(
                  'h-8 w-8 rounded-xl flex items-center justify-center',
                  bg,
                )}
              >
                <Icon className={cn('h-4 w-4', color)} />
              </div>
            </div>
            <p className="text-2xl font-bold">{value}</p>
            <div
              className={cn(
                'flex items-center gap-1 mt-1 text-xs font-medium',
                up ? 'text-emerald-500' : 'text-red-500',
              )}
            >
              {up ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {change} vs last month
            </div>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue area chart */}
        <div className="lg:col-span-2 rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="text-sm font-semibold mb-4">
            Platform Revenue (6 Months)
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={revenueChartData}>
              <defs>
                <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E21B70" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#E21B70" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(var(--border))"
              />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid hsl(var(--border))',
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#E21B70"
                strokeWidth={2}
                fill="url(#rev)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* User role pie */}
        <div className="rounded-2xl border bg-card p-5 shadow-sm flex flex-col">
          <h2 className="text-sm font-semibold mb-4">User Roles</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={rolePieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={3}
                dataKey="value"
              >
                {rolePieData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i]} />
                ))}
              </Pie>
              <Legend
                iconSize={10}
                iconType="circle"
                wrapperStyle={{ fontSize: 12 }}
              />
              <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weekly orders bar */}
      <div className="rounded-2xl border bg-card p-5 shadow-sm">
        <h2 className="text-sm font-semibold mb-4">Weekly Orders</h2>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={weeklyChartData} barSize={28}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="day" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                border: '1px solid hsl(var(--border))',
                fontSize: 12,
              }}
            />
            <Bar dataKey="orders" fill="#E21B70" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent orders */}
      <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
        <div className="p-5 border-b">
          <h2 className="text-sm font-semibold">Recent Orders</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground border-b bg-muted/40">
                <th className="text-left px-5 py-3 font-medium">Order ID</th>
                <th className="text-left px-5 py-3 font-medium">Restaurant</th>
                <th className="text-left px-5 py-3 font-medium">Customer</th>
                <th className="text-left px-5 py-3 font-medium">Items</th>
                <th className="text-left px-5 py-3 font-medium">Total</th>
                <th className="text-left px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {mockOrders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b last:border-0 hover:bg-muted/30 transition-colors"
                >
                  <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">
                    {order.id}
                  </td>
                  <td className="px-5 py-3.5 font-medium">
                    {order.restaurantName}
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground">
                    {order.userId}
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground">
                    {order.items.length} items
                  </td>
                  <td className="px-5 py-3.5 font-semibold">
                    ${order.total.toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={cn(
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                        order.status === 'delivered'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          : order.status === 'cancelled'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
                      )}
                    >
                      {order.status.replace(/_/g, ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
