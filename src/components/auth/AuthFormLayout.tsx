interface AuthFormLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export const AuthFormLayout = ({
  children,
  title,
  subtitle,
}: AuthFormLayoutProps) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1 className="text-2xl font-black text-foreground">{title}</h1>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>

      {children}
    </div>
  );
};

AuthFormLayout.displayName = 'AuthFormLayout';
