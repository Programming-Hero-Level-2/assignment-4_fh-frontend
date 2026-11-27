import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';

/** Mirrors `OrderDataTable`'s columns so the layout doesn't jump while loading. */
const SKELETON_HEADERS = [
  { key: 'order', header: 'Order' },
  { key: 'customer', header: 'Customer' },
  { key: 'items', header: 'Items' },
  { key: 'total', header: 'Total' },
  { key: 'status', header: 'Status' },
  { key: 'createdAt', header: 'Placed' },
  { key: 'action', header: '' },
];

function SkeletonRow() {
  return (
    <TableRow className="hover:bg-transparent">
      <TableCell className="px-5 py-4 align-middle">
        <Skeleton className="h-5 w-20 rounded-md" />
      </TableCell>
      <TableCell className="px-5 py-4 align-middle">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-3 w-20" />
        </div>
      </TableCell>
      <TableCell className="px-5 py-4 align-middle">
        <div className="flex flex-col gap-1.5">
          <Skeleton className="h-3.5 w-36" />
          <Skeleton className="h-3.5 w-24" />
        </div>
      </TableCell>
      <TableCell className="px-5 py-4 align-middle">
        <Skeleton className="h-4 w-14" />
      </TableCell>
      <TableCell className="px-5 py-4 align-middle">
        <Skeleton className="h-5 w-16 rounded-full" />
      </TableCell>
      <TableCell className="px-5 py-4 align-middle">
        <Skeleton className="h-3.5 w-24" />
      </TableCell>
      <TableCell className="px-5 py-4 align-middle">
        <div className="flex items-center gap-1.5">
          <Skeleton className="h-7 w-20 rounded-lg" />
          <Skeleton className="h-7 w-14 rounded-lg" />
        </div>
      </TableCell>
    </TableRow>
  );
}

export function OrderTableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div
      className="rounded-2xl border bg-card shadow-sm overflow-hidden"
      role="status"
      aria-label="Loading orders"
    >
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-b bg-muted/30 hover:bg-muted/30">
              {SKELETON_HEADERS.map((column) => (
                <TableHead
                  key={column.key}
                  className="text-xs font-semibold text-muted-foreground px-5 py-3 whitespace-nowrap"
                >
                  {column.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>

          <TableBody>
            {Array.from({ length: rows }).map((_, index) => (
              <SkeletonRow key={index} />
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
