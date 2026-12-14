'use client'

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
  LabelList,
} from 'recharts'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

type PlatformItem = {
  platform: string
  orders: number
  revenue: number
  share: number
}

type CityItem = {
  city: string
  orders: number
  revenue: number
  share: number
}

const CYAN = '#12B8D0'
const GREEN = '#10B981'
const MUTED_GREEN = '#0D9878'

const money = (value: number) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(value || 0) + ' đ'

const compactMoney = (value: number) => {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toLocaleString('vi-VN', {
      maximumFractionDigits: 1,
    })}tr`
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toLocaleString('vi-VN', {
      maximumFractionDigits: 0,
    })}k`
  }

  return String(value)
}

const axisStyle = {
  fill: '#718096',
  fontSize: 11,
}

const tooltipStyle = {
  backgroundColor: '#172432',
  border: '1px solid #304253',
  borderRadius: 12,
  color: '#F8FAFC',
  fontSize: 12,
  padding: '10px 14px',
}

function PlatformTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: PlatformItem }>
}) {
  if (!active || !payload?.length) return null

  const item = payload[0].payload

  return (
    <div style={tooltipStyle}>
      <p className="mb-2 font-semibold text-white">{item.platform}</p>
      <p className="text-cyan-400">{item.orders} đơn hoàn thành</p>
      <p className="mt-1 text-slate-300">
        Doanh thu: {money(item.revenue)}
      </p>
      <p className="mt-1 text-slate-400">
        Tỷ trọng: {Number(item.share || 0).toFixed(1)}%
      </p>
    </div>
  )
}

function CityTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: CityItem }>
}) {
  if (!active || !payload?.length) return null

  const item = payload[0].payload

  return (
    <div style={tooltipStyle}>
      <p className="mb-2 font-semibold text-white">{item.city}</p>
      <p className="text-emerald-400">{money(item.revenue)}</p>
      <p className="mt-1 text-slate-300">
        {item.orders} đơn hoàn thành
      </p>
      <p className="mt-1 text-slate-400">
        Tỷ trọng: {Number(item.share || 0).toFixed(1)}%
      </p>
    </div>
  )
}

function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-[300px] items-center justify-center rounded-xl border border-dashed border-slate-700/70 bg-slate-900/30 text-sm text-slate-500">
      {children}
    </div>
  )
}

export function PlatformSalesChart({
  data,
}: {
  data: PlatformItem[]
}) {
  const sorted = [...data].sort((a, b) => b.orders - a.orders)
  const leader = sorted[0]
  const totalOrders = sorted.reduce((sum, item) => sum + item.orders, 0)

  return (
    <Card className="h-full min-w-0 overflow-hidden rounded-[18px] border border-[#263746] bg-[#0D1722] shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
      <CardHeader className="space-y-1 px-5 pb-3 pt-5 sm:px-6">
        <CardTitle className="text-[15px] font-bold tracking-tight text-slate-100">
          Nền tảng có nhiều đơn nhất
        </CardTitle>
        <CardDescription className="text-xs text-slate-400">
          Số đơn hoàn thành theo nguồn khách hàng
        </CardDescription>
      </CardHeader>

      <CardContent className="px-5 pb-5 sm:px-6">
        {sorted.length === 0 ? (
          <EmptyState>
            Chưa có dữ liệu nguồn khách hàng trong kỳ này
          </EmptyState>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-700/40 bg-[#14212D] px-4 py-3.5">
              <p className="text-[11px] font-medium text-slate-400">
                Nền tảng dẫn đầu
              </p>

              <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-lg font-bold tracking-tight text-white">
                  {leader.platform}
                </span>

                <span className="text-sm font-bold text-cyan-400">
                  {leader.orders} đơn
                </span>

                <span className="text-xs text-slate-400">
                  {Number(leader.share || 0).toFixed(1)}% tổng đơn
                </span>
              </div>
            </div>

            <div className="h-[245px] min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sorted}
                  margin={{ top: 22, right: 12, left: -18, bottom: 4 }}
                  barCategoryGap="34%"
                >
                  <CartesianGrid
                    vertical={false}
                    stroke="#263746"
                    strokeDasharray="3 5"
                    opacity={0.55}
                  />

                  <XAxis
                    dataKey="platform"
                    tick={axisStyle}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={10}
                    interval={0}
                  />

                  <YAxis
                    allowDecimals={false}
                    tick={axisStyle}
                    axisLine={false}
                    tickLine={false}
                    width={32}
                    tickMargin={5}
                  />

                  <Tooltip
                    content={<PlatformTooltip />}
                    cursor={false}
                    wrapperStyle={{ outline: 'none' }}
                  />

                  <Bar
                    dataKey="orders"
                    name="Số đơn"
                    fill={CYAN}
                    radius={[7, 7, 0, 0]}
                    maxBarSize={54}
                    isAnimationActive={false}
                  >
                    <LabelList
                      dataKey="orders"
                      position="top"
                      fill="#DCEAF2"
                      fontSize={11}
                      fontWeight={600}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 border-t border-slate-700/50 pt-3">
              {sorted.slice(0, 6).map((item, index) => (
                <div
                  key={item.platform}
                  className="grid grid-cols-[20px_minmax(0,1fr)_auto_auto] items-center gap-2 text-xs"
                >
                  <span className="text-slate-500">
                    {index + 1}.
                  </span>

                  <span className="truncate font-semibold text-slate-200">
                    {item.platform}
                  </span>

                  <span className="whitespace-nowrap font-semibold tabular-nums text-slate-200">
                    {item.orders} đơn
                  </span>

                  <span className="w-[48px] text-right tabular-nums text-slate-400">
                    {Number(item.share || 0).toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>

            <p className="text-[10px] text-slate-500">
              Tổng cộng {totalOrders.toLocaleString('vi-VN')} đơn hoàn thành
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

export function CitySalesChart({
  data,
}: {
  data: CityItem[]
}) {
  const sorted = [...data]
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10)

  const leader = sorted[0]

  return (
    <Card className="h-full min-w-0 overflow-hidden rounded-[18px] border border-[#263746] bg-[#0D1722] shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
      <CardHeader className="space-y-1 px-5 pb-3 pt-5 sm:px-6">
        <CardTitle className="text-[15px] font-bold tracking-tight text-slate-100">
          Thành phố bán nhiều nhất
        </CardTitle>

        <CardDescription className="text-xs text-slate-400">
          Xếp hạng theo doanh thu đơn hoàn thành
        </CardDescription>
      </CardHeader>

      <CardContent className="px-5 pb-5 sm:px-6">
        {sorted.length === 0 ? (
          <EmptyState>
            Chưa có dữ liệu tỉnh/thành trong kỳ này
          </EmptyState>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-700/40 bg-[#14212D] px-4 py-3.5">
              <p className="text-[11px] font-medium text-slate-400">
                Tỉnh/thành dẫn đầu
              </p>

              <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-lg font-bold tracking-tight text-white">
                  {leader.city}
                </span>

                <span className="text-sm font-bold text-emerald-400">
                  {money(leader.revenue)}
                </span>
              </div>

              <p className="mt-1 text-xs text-slate-400">
                {leader.orders} đơn · {Number(leader.share || 0).toFixed(1)}% doanh thu
              </p>
            </div>

            <div
              className="min-w-0"
              style={{ height: Math.max(230, sorted.length * 35 + 28) }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={sorted}
                  layout="vertical"
                  margin={{ top: 4, right: 46, left: 4, bottom: 4 }}
                  barCategoryGap="32%"
                >
                  <CartesianGrid
                    horizontal={false}
                    vertical
                    stroke="#263746"
                    strokeDasharray="3 5"
                    opacity={0.45}
                  />

                  <XAxis
                    type="number"
                    tick={axisStyle}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={8}
                    tickFormatter={(value) => compactMoney(Number(value))}
                  />

                  <YAxis
                    type="category"
                    dataKey="city"
                    width={96}
                    tick={{ fill: '#9AAABA', fontSize: 10 }}
                    axisLine={false}
                    tickLine={false}
                    tickMargin={8}
                    interval={0}
                  />

                  <Tooltip
                    content={<CityTooltip />}
                    cursor={false}
                    wrapperStyle={{ outline: 'none' }}
                  />

                  <Bar
                    dataKey="revenue"
                    name="Doanh thu"
                    radius={[0, 7, 7, 0]}
                    maxBarSize={23}
                    isAnimationActive={false}
                  >
                    {sorted.map((item, index) => (
                      <Cell
                        key={`${item.city}-${index}`}
                        fill={index === 0 ? GREEN : MUTED_GREEN}
                      />
                    ))}

                    <LabelList
                      dataKey="revenue"
                      position="right"
                      formatter={(value) => compactMoney(Number(value))}
                      fill="#A9BAC7"
                      fontSize={10}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex items-center justify-between border-t border-slate-700/50 pt-3 text-[11px] text-slate-500">
              <span>Top {sorted.length} tỉnh/thành</span>
              <span>Xếp theo doanh thu giảm dần</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
