interface QuickDemoCredentialProps {
  fillDemo: (email: string, password: string) => void;
}

export const QuickDemoCredential = ({ fillDemo }: QuickDemoCredentialProps) => {
  return (
    <div className="rounded-xl border bg-muted/50 p-4 space-y-2">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        Quick Demo Access
      </p>
      <div className="flex gap-2 flex-wrap">
        {[
          {
            role: 'Customer',
            email: 'alice@example.com',
            password: 'customer12345',
          },
          {
            role: 'Provider',
            email: 'carol@example.com',
            password: 'provider12345',
          },
          {
            role: 'Admin',
            email: 'grace@example.com',
            password: 'admin12345',
          },
        ].map(({ role, email, password }) => (
          <button
            key={role}
            onClick={() => fillDemo(email, password)}
            className="text-xs px-3 py-1.5 rounded-lg border border-primary/30 text-primary hover:bg-primary/10 transition-colors font-medium"
          >
            {role}
          </button>
        ))}
      </div>
    </div>
  );
};

QuickDemoCredential.displayName = 'QuickDemoCredential';
