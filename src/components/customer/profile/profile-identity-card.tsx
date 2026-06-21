import { Separator } from '@/components/ui/separator';
import { CalendarDays, Camera, ShoppingBag } from 'lucide-react';

type ProfileIdentityCardProps = {
  avatar?: string;
  name?: string;
  email?: string;
  joinedDate?: string;
  totalOrders?: number;
};

export function ProfileIdentityCard({
  name,
  email,
  avatar,
  joinedDate,
  totalOrders,
}: ProfileIdentityCardProps) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border bg-card shadow-sm overflow-hidden">
        <div className="relative h-24 bg-linear-to-br from-primary/20 to-pink-100 dark:from-primary/10 dark:to-pink-950/30" />

        <div className="px-5 pb-5">
          <div className="relative -mt-8 mb-4">
            <div className="relative inline-block">
              <div className="h-16 w-16 rounded-full bg-primary text-white text-xl font-black flex items-center justify-center shadow-md border-2 border-background">
                {name?.charAt(0).toUpperCase()}
              </div>
              {/* <button
                type="button"
                className="absolute -bottom-1 -right-1 h-5 w-5 rounded-full bg-primary text-white flex items-center justify-center shadow"
              >
                <Camera className="h-2.5 w-2.5" />
              </button> */}
            </div>
          </div>

          <p className="font-bold text-lg text-foreground leading-tight">
            {name}
          </p>
          <p className="text-xs text-muted-foreground mb-3">{email}</p>

          <Separator className="my-4" />

          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border bg-muted/40 p-2.5 text-center space-y-1">
              <ShoppingBag className="h-3.5 w-3.5 text-muted-foreground mx-auto" />
              <p className="text-sm font-bold text-foreground">
                {new Date(joinedDate ?? '').toLocaleDateString('en-US', {
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
              <p className="text-[10px] text-muted-foreground leading-tight">
                Member
              </p>
            </div>

            <div className="rounded-xl border bg-muted/40 p-2.5 text-center space-y-1">
              <CalendarDays className="h-3.5 w-3.5 text-muted-foreground mx-auto" />
              <p className="text-sm font-bold text-foreground">
                {String(totalOrders ?? 0)}
              </p>
              <p className="text-[10px] text-muted-foreground leading-tight">
                Total Orders
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
