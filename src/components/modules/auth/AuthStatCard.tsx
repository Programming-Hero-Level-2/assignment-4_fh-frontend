type AuthStatCardProps = {
  value: string;
  label: string;
};

export function AuthStatCard({ value, label }: AuthStatCardProps) {
  return (
    <div className="rounded-2xl bg-white/10 p-4 text-center backdrop-blur-sm">
      <p className="text-xl font-black">{value}</p>
      <p className="text-xs text-white/60 mt-0.5">{label}</p>
    </div>
  );
}
