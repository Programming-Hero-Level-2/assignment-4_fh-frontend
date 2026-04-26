import { User, Mail, Phone, MapPin } from 'lucide-react';
import type { ProfileFormValues } from '@/types/profile';

type ProfileDetailsCardProps = {
  profile: ProfileFormValues;
};

export function ProfileDetailsCard({ profile }: ProfileDetailsCardProps) {
  return (
    <div className="rounded-2xl border bg-card shadow-sm divide-y divide-border overflow-hidden">
      {[
        {
          icon: User,
          iconBg: 'bg-primary/10',
          iconColor: 'text-primary',
          label: 'Name',
          value: profile.name,
        },
        {
          icon: Mail,
          iconBg: 'bg-blue-500/10',
          iconColor: 'text-blue-500',
          label: 'Email',
          value: profile.email,
        },
        {
          icon: Phone,
          iconBg: 'bg-green-500/10',
          iconColor: 'text-green-600',
          label: 'Phone',
          value: profile.phone || 'N/A',
        },
        {
          icon: MapPin,
          iconBg: 'bg-orange-500/10',
          iconColor: 'text-orange-500',
          label: 'Address',
          value: profile.address || 'N/A',
        },
      ].map(({ icon: Icon, iconBg, iconColor, label, value }) => (
        <div key={label} className="flex items-center gap-4 px-5 py-4">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${iconBg}`}
          >
            <Icon className={`h-4 w-4 ${iconColor}`} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wide">
              {label}
            </p>
            <p className="text-sm font-medium text-foreground truncate mt-0.5">
              {value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
