
'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useMemo, useState } from 'react'

import {
  ArrowRight,
  Crown,
  PackageX,
  TrendingUp,
  ChevronDown,
} from 'lucide-react'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'

import {
  OrderStatusBadge,
  StockStatusBadge,
} from '@/components/status-badges'

import type {
  LowStockProduct,
  TopProduct,
  TopCustomer,
} from '@/lib/types/dashboard'

import { formatVND, formatNumber } from '@/lib/format'

// ==========================================
// COMMON
// ==========================================

function initials(name: string) {
  const parts = name.trim().split(' ').filter(Boolean)

  if (parts.length === 0) return '?'

  return (
    (parts[0][0] ?? '') +
    (parts[parts.length - 1][0] ?? '')
  ).toUpperCase()
}

interface RecentOrder {
  id: string
  order_code: string
  customer_name: string
  total_amount: number
  status: string
}

// ==========================================
// RECENT ORDERS
// ==========================================

export function RecentOrdersWidget({
  orders,
}: {
  orders: RecentOrder[]
}) {
  return (
    <Card className="flex h-full min-w-0 flex-col">
      <CardHeader className="flex-row items-center justify-between gap-2">
        <div className="min-w-0">
          <CardTitle>Đơn hàng mới nhất</CardTitle>

          <CardDescription>
            Các đơn vừa được tạo gần đây
          </CardDescription>
        </div>

        <Link href="/don-hang" className="shrink-0">
          <Button variant="ghost" size="sm">
            Xem tất cả
            <ArrowRight data-icon="inline-end" />
          </Button>
        </Link>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {orders.map((o) => (
          <Link
            key={o.id}
            href="/don-hang"
            className="flex min-w-0 items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-accent"
          >
            <Avatar className="size-9 shrink-0">
              <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                {initials(o.customer_name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {o.customer_name}
              </p>

              <p className="truncate font-mono text-xs text-muted-foreground">
                {o.order_code}
              </p>
            </div>

            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="text-sm font-semibold">
                {formatVND(o.total_amount)}
              </span>

              <OrderStatusBadge status={o.status} />
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}

// ==========================================
// TOP PRODUCTS - FILTER
// ==========================================

type ProductSortMode = 'quantity' | 'revenue'

export function TopProductsWidget({
  products,
}: {
  products: TopProduct[]
}) {
  const [sortMode, setSortMode] =
    useState<ProductSortMode>('quantity')

  const sortedProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => {
        if (sortMode === 'revenue') {
          return b.revenue - a.revenue
        }

        return b.quantity - a.quantity
      })
      .slice(0, 5)
  }, [products, sortMode])

  const maxValue = Math.max(
    ...sortedProducts.map((p) =>
      sortMode === 'revenue' ? p.revenue : p.quantity
    ),
    1
  )

  return (
    <Card className="h-full min-w-0 overflow-hidden rounded-2xl">

      {/* HEADER */}
      <CardHeader className="space-y-2 p-4 sm:p-5">

        {/* TITLE + FILTER SAME ROW */}
        <div className="flex min-w-0 items-center justify-between gap-3">

          {/* TITLE LEFT */}
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <TrendingUp className="size-4 shrink-0 text-primary" />

            <CardTitle className="truncate text-base">
              Sản phẩm nổi bật
            </CardTitle>
          </div>

          {/* FILTER RIGHT */}
          <div className="relative w-[254px] max-w-[52%] shrink-0">
            <select
              value={sortMode}
              onChange={(e) =>
                setSortMode(e.target.value as ProductSortMode)
              }
              aria-label="Sắp xếp sản phẩm"
              className="h-10 w-full cursor-pointer appearance-none rounded-xl border border-border bg-background px-3 pr-9 text-xs font-semibold text-foreground outline-none transition-colors focus:ring-2 focus:ring-primary/30 sm:text-sm"
            >
              <option value="quantity">
                Sản phẩm bán nhiều nhất
              </option>

              <option value="revenue">
                Sản phẩm có doanh số cao nhất
              </option>
            </select>

            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          </div>
        </div>

        {/* DESCRIPTION BELOW */}
        <CardDescription className="text-xs sm:text-sm">
          {sortMode === 'quantity'
            ? 'Xếp hạng theo số lượng sản phẩm đã bán'
            : 'Xếp hạng theo tổng doanh thu sản phẩm'}
        </CardDescription>

      </CardHeader>

      {/* PRODUCT LIST */}
      <CardContent className="px-4 pb-4 pt-0 sm:px-5 sm:pb-5">
        {sortedProducts.length === 0 ? (
          <div className="flex min-h-32 items-center justify-center text-sm text-muted-foreground">
            Chưa có dữ liệu sản phẩm
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {sortedProducts.map((p, i) => {
              const currentValue =
                sortMode === 'revenue'
                  ? p.revenue
                  : p.quantity

              const progress =
                (currentValue / maxValue) * 100

              return (
                <div
                  key={p.sku || p.name}
                  className="flex min-w-0 flex-col gap-1.5"
                >
                  <div className="flex min-w-0 items-center justify-between gap-2 text-sm">

                    {/* PRODUCT NAME */}
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold text-muted-foreground">
                        {i + 1}
                      </span>

                      <div className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-xs font-semibold sm:text-sm">
                          {p.name}
                        </span>

                        <span className="truncate text-[10px] text-muted-foreground sm:text-xs">
                          {p.sku}
                        </span>
                      </div>
                    </div>

                    {/* VALUE */}
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold tabular-nums">
                        {sortMode === 'quantity'
                          ? formatNumber(p.quantity)
                          : formatVND(p.revenue)}
                      </p>

                      <p className="text-[10px] text-muted-foreground sm:text-xs">
                        {sortMode === 'quantity'
                          ? formatVND(p.revenue)
                          : `${formatNumber(p.quantity)} sản phẩm`}
                      </p>
                    </div>
                  </div>

                  {/* PROGRESS */}
                  <Progress
                    value={progress}
                    className="h-1.5"
                  />
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// ==========================================
// LOW STOCK
// ==========================================

export function LowStockWidget({
  products,
}: {
  products: LowStockProduct[]
}) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <PackageX className="size-4 text-warning" />
          Cần nhập hàng
        </CardTitle>

        <CardDescription>
          Ưu tiên nhập các sản phẩm bán tốt
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-3">
        {products.map((p) => (
          <div
            key={p.id}
            className="rounded-xl border p-3 transition hover:bg-accent/40"
          >
            <div className="flex min-w-0 gap-3">
              <Image
                src={p.image || '/placeholder.png'}
                alt={p.name}
                width={56}
                height={56}
                className="size-14 shrink-0 rounded-lg border object-cover"
              />

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-semibold">
                  {p.name}
                </p>

                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span>🔥 {p.sold} đơn</span>
                  <span>{p.stock} còn</span>
                </div>
              </div>

              <div className="shrink-0">
                {p.stock === 0 ? (
                  <StockStatusBadge status="out" />
                ) : (
                  <StockStatusBadge status="low" />
                )}
              </div>
            </div>

            <Progress
              value={Math.min((p.stock / 5) * 100, 100)}
              className="mt-3 h-2"
            />
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

// ==========================================
// VIP CUSTOMERS
// ==========================================

export function VipCustomersWidget({
  customers,
}: {
  customers: TopCustomer[]
}) {
  return (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Crown className="size-4 text-warning" />
          Khách hàng VIP
        </CardTitle>

        <CardDescription>
          Top khách hàng có doanh thu cao nhất
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-2">
        {customers.map((c) => (
          <Link
            key={c.id}
            href="/khach-hang"
            className="flex min-w-0 items-center gap-3 rounded-lg px-2 py-2 hover:bg-accent"
          >
            <Avatar className="size-9 shrink-0">
              <AvatarFallback className="bg-warning/15 font-semibold text-warning">
                {initials(c.name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">
                {c.name}
              </p>

              <p className="text-xs text-muted-foreground">
                {formatNumber(c.orders)} đơn hàng
              </p>
            </div>

            <div className="shrink-0 text-right">
              <p className="text-sm font-semibold text-primary">
                {formatVND(c.revenue)}
              </p>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  )
}
