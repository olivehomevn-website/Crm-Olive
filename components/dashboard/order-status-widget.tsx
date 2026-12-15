
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Clock3,
  Package,
  Truck,
  CheckCircle2,
  XCircle,
} from "lucide-react";

interface OrderStatusSummary {
  pending: number;
  processing: number;
  shipping: number;
  completed: number;
  cancelled: number;
}

interface Props {
  summary: OrderStatusSummary;
}

export function OrderStatusWidget({ summary }: Props) {
  return (
    <Card className="min-w-0 rounded-2xl border shadow-sm">
      <CardHeader className="px-4 pb-3 pt-4 sm:px-6">
        <CardTitle className="text-base sm:text-lg">
          Trạng thái đơn hàng
        </CardTitle>
      </CardHeader>

      <CardContent className="grid min-w-0 grid-cols-2 gap-2 px-4 pb-4 sm:grid-cols-3 sm:gap-3 sm:px-6 sm:pb-6 xl:grid-cols-5">

        <StatusItem
          icon={<Clock3 className="size-4 text-yellow-500 sm:size-5" />}
          label="Chờ xác nhận"
          value={summary.pending}
        />

        <StatusItem
          icon={<Package className="size-4 text-blue-500 sm:size-5" />}
          label="Đang xử lý"
          value={summary.processing}
        />

        <StatusItem
          icon={<Truck className="size-4 text-indigo-500 sm:size-5" />}
          label="Đang giao"
          value={summary.shipping}
        />

        <StatusItem
          icon={<CheckCircle2 className="size-4 text-green-500 sm:size-5" />}
          label="Hoàn thành"
          value={summary.completed}
        />

        <StatusItem
          icon={<XCircle className="size-4 text-red-500 sm:size-5" />}
          label="Đã hủy"
          value={summary.cancelled}
          className="col-span-2 sm:col-span-1"
        />

      </CardContent>
    </Card>
  );
}

function StatusItem({
  icon,
  label,
  value,
  className,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  className?: string;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl border p-3 transition-colors hover:bg-accent sm:gap-2 sm:p-4 ${className ?? ""}`}
    >
      {icon}

      <p className="text-center text-xs leading-tight text-muted-foreground sm:text-sm">
        {label}
      </p>

      <p className="text-2xl font-bold leading-tight tabular-nums sm:text-3xl">
        {value}
      </p>
    </div>
  );
}
