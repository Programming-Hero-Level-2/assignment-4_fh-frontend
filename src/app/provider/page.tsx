'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { revenueChartData, weeklyChartData } from '@/data/mock-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import type { OrderStatus } from '@/types';
import { useEffect, useState } from 'react';
import { getProviderOrders } from '@/services/order';
import {
  normalizeProviderOrders,
  type ProviderOrder,
} from '@/components/provider/order/lib/order-utils';

const stats = [
  {
    title: 'Total Revenue',
    value: '$9,482',
    change: '+18.2%',
    type: 'positive' as const,
    icon: DollarSign,
    sub: 'vs last month',
  },
  {
    title: 'Total Orders',
    value: '298',
    change: '+12.5%',
    type: 'positive' as const,
    icon: ShoppingBag,
    sub: 'this month',
  },
  {
    title: 'Avg Order Value',
    value: '$31.82',
    change: '+4.1%',
    type: 'positive' as const,
    icon: TrendingUp,
    sub: 'per order',
  },
  {
    title: 'New Customers',
    value: '84',
    change: '-3.2%',
    type: 'negative' as const,
    icon: Users,
    sub: 'this month',
  },
];

const statusColors: Record<OrderStatus, string> = {
  placed:
    'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  preparing:
    'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
  ready: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  delivered:
    'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

export default function ProviderDashboard() {
  const [recentOrders, setRecentOrders] = useState<ProviderOrder[]>([]);

  useEffect(() => {
    let cancelled = false;

    getProviderOrders({ page: 1, pageSize: 5 })
      .then((response) => {
        if (cancelled) return;
        setRecentOrders(
          normalizeProviderOrders(response.success ? response.data : []),
        );
      })
      .catch(() => {
        if (!cancelled) setRecentOrders([]);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Welcome back, The Burger Co. 👋
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground rounded-xl bg-green-50 dark:bg-green-950/30 px-3 py-2 border border-green-200 dark:border-green-900">
          <span className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          Store is Open
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map(({ title, value, change, type, icon: Icon, sub }) => (
          <div
            key={title}
            className="rounded-2xl border bg-card p-5 space-y-3 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted-foreground">
                {title}
              </p>
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10">
                <Icon className="h-4 w-4 text-primary" />
              </div>
            </div>
            <div>
              <p className="text-2xl font-black text-foreground">{value}</p>
              <div className="flex items-center gap-1 mt-1">
                {type === 'positive' ? (
                  <ArrowUpRight className="h-3 w-3 text-green-500" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-red-500" />
                )}
                <span
                  className={`text-xs font-semibold ${
                    type === 'positive' ? 'text-green-600' : 'text-red-500'
                  }`}
                >
                  {change}
                </span>
                <span className="text-xs text-muted-foreground">{sub}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Revenue Area Chart — 2/3 width */}
        <div className="lg:col-span-2 rounded-2xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                Revenue Overview
              </h2>
              <p className="text-xs text-muted-foreground">Last 6 months</p>
            </div>
            <span className="text-xs bg-primary/10 text-primary px-2.5 py-1 rounded-full font-medium">
              Monthly
            </span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueChartData}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E21B70" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#E21B70" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="currentColor"
                opacity={0.06}
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${v}`}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid hsl(var(--border))',
                  fontSize: 12,
                }}
                formatter={(v: number) => [`$${v.toLocaleString()}`, 'Revenue']}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#E21B70"
                strokeWidth={2.5}
                fill="url(#revenueGrad)"
                dot={{ fill: '#E21B70', r: 3.5 }}
                activeDot={{ r: 5 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Weekly Orders Bar Chart — 1/3 width */}
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-sm font-semibold text-foreground">
              Weekly Orders
            </h2>
            <p className="text-xs text-muted-foreground">This week</p>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={weeklyChartData} barSize={24}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="currentColor"
                opacity={0.06}
                vertical={false}
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                tick={{ fontSize: 11 }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: '1px solid hsl(var(--border))',
                  fontSize: 12,
                }}
                formatter={(v: number) => [v, 'Orders']}
              />
              <Bar
                dataKey="orders"
                fill="#E21B70"
                radius={[6, 6, 0, 0]}
                opacity={0.85}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="text-sm font-semibold text-foreground">
            Recent Orders
          </h2>
          <Button
            variant="ghost"
            size="sm"
            className="text-primary hover:text-primary/80 text-xs"
            asChild
          >
            <Link href="/provider/orders">View All →</Link>
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                {[
                  'Order ID',
                  'Customer',
                  'Items',
                  'Amount',
                  'Status',
                  'Time',
                ].map((h) => (
                  <th
                    key={h}
                    className="text-left text-xs font-semibold text-muted-foreground px-5 py-3"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-3.5 text-center text-sm text-muted-foreground"
                  >
                    No orders placed yet.
                  </td>
                </tr>
              )}
              {recentOrders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b last:border-0 hover:bg-muted/20 transition-colors"
                >
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-foreground">
                    {order.orderNumber}
                  </td>
                  <td className="px-5 py-3.5 text-foreground">
                    {order.customerName}
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground">
                    {order.items.length} item
                    {order.items.length !== 1 ? 's' : ''}
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-foreground">
                    ${order.total.toFixed(2)}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge
                      className={`text-xs border-0 font-medium ${statusColors[order.status]}`}
                    >
                      {order.status.replace(/_/g, ' ')}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground text-xs flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(order.createdAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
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
