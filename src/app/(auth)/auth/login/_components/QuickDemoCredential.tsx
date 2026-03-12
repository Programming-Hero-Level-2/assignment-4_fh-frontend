import { Button } from '@/components/ui/button';
import { CircleCheck, Copy } from 'lucide-react';
import { useState } from 'react';

const demoCredentials = [
  {
    role: 'Customer',
    email: 'john.carter@example.com',
    password: 'Pass@1234',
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
];

interface QuickDemoCredentialProps {
  fillDemo: (email: string, password: string) => void;
}

export const QuickDemoCredential = ({ fillDemo }: QuickDemoCredentialProps) => {
  const [autoFilledButton, setAutoFilledButton] = useState<string | null>(null);

  const handleFill = (email: string, password: string, role: string) => {
    fillDemo(email, password);
    setAutoFilledButton(role);
    setTimeout(() => setAutoFilledButton(null), 500);
  };

  return (
    <div className="rounded-xl border bg-muted/50 p-4 space-y-2">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
        Quick Demo Access
      </p>
      <div className="flex gap-2 flex-wrap">
        {demoCredentials.map(({ role, email, password }) => (
          <>
            {autoFilledButton === role ? (
              <Button className="shrink-0 h-8 px-3 text-xs bg-green-700 hover:bg-green-600">
                <CircleCheck className="w-3 h-3" /> Filled!
              </Button>
            ) : (
              <Button
                onClick={() => handleFill(email, password, role)}
                className="shrink-0 cursor-pointer h-8 px-3 text-xs bg-orange-600 hover:bg-orange-700"
              >
                <Copy className="w-3 h-3" /> {role}
              </Button>
            )}
          </>
        ))}
      </div>
    </div>
  );
};

QuickDemoCredential.displayName = 'QuickDemoCredential';
