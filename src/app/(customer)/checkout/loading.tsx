import { Skeleton } from '@/components/ui/skeleton';

const loading = () => {
  return (
    <div>
      <Skeleton className="h-8 w-1/3 mb-6" />
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <Skeleton className="h-10 w-1/4" />
        <Skeleton className="h-6 w-16" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2 space-y-6">

          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      </div>
      <div className="lg:col-span-3 space-y-6">
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    </div>
  );
};

export default loading;
