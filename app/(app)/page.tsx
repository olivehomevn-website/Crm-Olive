
import {
  getDashboardKPIs,
  getRevenueChart,
  getTopProducts,
  getTopCustomers,
  getRecentOrders,
  getLowStockProducts,
  getOrderStatusSummary,
  getSalesBreakdown,
} from '@/lib/services/dashboard.service'

import { DashboardMobileMenu } from '@/components/dashboard/dashboard-mobile-menu'
import { DateFilter } from '@/components/dashboard/date-filter'

import {
  PlatformSalesChart,
  CitySalesChart,
} from '@/src/components/dashboard/sales-breakdown-charts'

import { OrderStatusWidget } from '@/components/dashboard/order-status-widget'

import {
  DollarSign,
  TrendingUp,
  ShoppingCart,
  Users,
  RefreshCcw,
} from 'lucide-react'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card'

import { Button } from '@/components/ui/button'
import { PageShell } from '@/components/page-shell'
import { KpiCard } from '@/components/kpi-card'

import {
  StaggerGrid,
  StaggerItem,
  FadeIn,
} from '@/components/motion'

import { RevenueAreaChart } from '@/components/dashboard/dashboard-charts'

import {
  RecentOrdersWidget,
  TopProductsWidget,
  LowStockWidget,
  VipCustomersWidget,
} from '@/components/dashboard/widgets'

import {
  formatVND,
  formatNumber,
} from '@/lib/format'

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    range?: string
    from?: string
    to?: string
  }>
}) {
  const params = await searchParams

  const range = params.range ?? '7d'
  const customFrom = params.from
  const customTo = params.to

  const [
    kpis,
    revenueData,
    topProducts,
    topCustomers,
    recentOrders,
    lowStock,
    orderStatus,
    salesBreakdown,
  ] = await Promise.all([
    getDashboardKPIs(range, customFrom, customTo),
    getRevenueChart(range, customFrom, customTo),
    getTopProducts(range, customFrom, customTo),
    getTopCustomers(range, customFrom, customTo),
    getRecentOrders(range, customFrom, customTo),
    getLowStockProducts(),
    getOrderStatusSummary(range, customFrom, customTo),
    getSalesBreakdown(range, customFrom, customTo),
  ])

  return (
    <PageShell title="Dashboard">
      <div className="mx-auto w-full min-w-0 max-w-[1800px]">

        {/* HEADER */}
        <div className="mb-4 flex min-w-0 flex-col gap-3 sm:mb-8 xl:flex-row xl:items-center xl:justify-between">

          {/* TITLE */}
          <div className="flex min-w-0 items-center gap-2">
            <DashboardMobileMenu />

            <div className="min-w-0">
              <h1 className="truncate text-xl font-bold tracking-tight sm:text-3xl">
                Dashboard
              </h1>

              <p className="mt-1 hidden text-sm text-muted-foreground sm:block">
                Theo dõi tình hình kinh doanh theo thời gian thực
              </p>
            </div>
          </div>

          

{/* DATE FILTER + REFRESH */}
<div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)_104px] items-center gap-2 sm:flex sm:w-auto">

  {/* DATE FILTER - NÚT DÀI */}
  <div className="min-w-0">
    <DateFilter value={range} />
  </div>

  {/* REFRESH - NÚT NGẮN */}
  <Button
    type="button"
    className="h-10 w-full min-w-0 rounded-xl px-2 sm:w-auto sm:px-4"
  >
    <RefreshCcw className="size-4 shrink-0" />
    <span className="ml-1 truncate text-xs sm:text-sm">
      Làm mới
    </span>
  </Button>

</div>


        </div>

        {/* KPI */}
        <StaggerGrid className="grid min-w-0 grid-cols-2 gap-2 sm:gap-4 xl:grid-cols-4">

          <StaggerItem className="min-w-0">
            <KpiCard
              label="Tổng doanh thu"
              value={formatVND(kpis.revenue)}
              change={kpis.revenueChange}
              icon={DollarSign}
            />
          </StaggerItem>

          <StaggerItem className="min-w-0">
            <KpiCard
              label="Giá trị đơn TB"
              value={formatVND(kpis.aov)}
              change={kpis.aovChange}
              icon={TrendingUp}
            />
          </StaggerItem>

          <StaggerItem className="min-w-0">
            <KpiCard
              label="Tổng đơn hàng"
              value={formatNumber(kpis.orders)}
              change={kpis.ordersChange}
              icon={ShoppingCart}
            />
          </StaggerItem>

          <StaggerItem className="min-w-0">
            <KpiCard
              label="Khách hàng"
              value={formatNumber(kpis.customers)}
              change={kpis.customersChange}
              icon={Users}
            />
          </StaggerItem>

        </StaggerGrid>

        {/* ORDER STATUS */}
        <div className="mt-5 min-w-0 sm:mt-6">
          <OrderStatusWidget summary={orderStatus} />
        </div>

        {/* REVENUE + RECENT ORDERS */}
        <div className="mt-6 grid min-w-0 grid-cols-1 items-stretch gap-4 sm:mt-8 xl:grid-cols-12 xl:gap-5">

          <FadeIn
            delay={0.1}
            className="min-w-0 xl:col-span-8"
          >
            <Card className="flex h-full min-w-0 flex-col rounded-2xl border shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle>Doanh thu</CardTitle>

                <CardDescription>
                  Doanh thu và số lượng đơn hàng theo từng ngày
                </CardDescription>
              </CardHeader>

              <CardContent className="min-w-0 flex-1 pt-0">
                <RevenueAreaChart data={revenueData} />
              </CardContent>
            </Card>
          </FadeIn>

          <FadeIn
            delay={0.2}
            className="min-w-0 xl:col-span-4"
          >
            <RecentOrdersWidget orders={recentOrders} />
          </FadeIn>

        </div>

        {/* SALES BREAKDOWN */}
        <div className="mt-6 grid min-w-0 grid-cols-1 items-stretch gap-4 sm:mt-8 xl:grid-cols-2 xl:gap-5">

          <FadeIn
            delay={0.15}
            className="min-w-0"
          >
            <PlatformSalesChart data={salesBreakdown.platforms} />
          </FadeIn>

          <FadeIn
            delay={0.2}
            className="min-w-0"
          >
            <CitySalesChart data={salesBreakdown.cities} />
          </FadeIn>

        </div>

        {/* WIDGETS */}
        <div className="mt-6 grid min-w-0 grid-cols-1 items-stretch gap-4 sm:mt-8 xl:grid-cols-3 xl:gap-5">

          <FadeIn
            delay={0.3}
            className="min-w-0"
          >
            <TopProductsWidget products={topProducts} />
          </FadeIn>

          <FadeIn
            delay={0.35}
            className="min-w-0"
          >
            <VipCustomersWidget customers={topCustomers} />
          </FadeIn>

          <FadeIn
            delay={0.4}
            className="min-w-0"
          >
            <LowStockWidget products={lowStock} />
          </FadeIn>

        </div>

        {/* FOOTER */}
        <div className="mt-8 border-t pt-5 sm:pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            <div className="min-w-0">
              <h3 className="text-sm font-semibold">
                OLIVE CRM Dashboard
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                Dữ liệu được đồng bộ trực tiếp từ Supabase.
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-xs text-muted-foreground">
                Phiên bản
              </p>

              <p className="font-semibold">
                v1.0.0
              </p>
            </div>

          </div>
        </div>

      </div>
    </PageShell>
  )
}
