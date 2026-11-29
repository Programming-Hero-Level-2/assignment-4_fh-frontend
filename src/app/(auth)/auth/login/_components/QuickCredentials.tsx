'use client';

import { Button } from '@/components/ui/button';
import { CircleCheck, Copy, Zap } from 'lucide-react';
import { useState } from 'react';
import { LoginFormType } from './LoginForm';

interface Credential {
  role: string;
  email: string;
  password: string;
}

const CREDENTIALS: Credential[] = [
  {
    role: 'Customer',
    email: 'john.customer@example.com',
    password: 'Pass@1234',
  },
  {
    role: 'Provider',
    email: 'steve.provider@example.com',
    password: 'Pass@1234',
  },
  {
    role: 'Admin',
    email: 'admin@gmail.com',
    password: 'admin123',
  },
];

interface CredentialRowProps {
  credential: Credential;
  isActive: boolean;
  onAutoFill: () => void;
}

const CredentialRow = ({
  credential,
  isActive,
  onAutoFill,
}: CredentialRowProps) => (
  <div className="flex justify-between gap-3">
    <div className="space-y-1">
      <div className="text-xs space-x-4">
        <span className="text-gray-500">Email:</span>
        <span className="font-mono text-orange-700">{credential.email}</span>
      </div>
      <div className="text-xs space-x-4">
        <span className="text-gray-500">Password:</span>
        <span className="font-mono text-orange-700">{credential.password}</span>
      </div>
    </div>
    {isActive ? (
      <Button className="shrink-0 h-8 px-3 text-xs bg-green-700 hover:bg-green-600">
        <CircleCheck className="w-3 h-3" /> Filled!
      </Button>
    ) : (
      <Button
        onClick={onAutoFill}
        className="shrink-0 cursor-pointer h-8 px-3 text-xs bg-orange-600 hover:bg-orange-700"
      >
        <Copy className="w-3 h-3" /> Auto-Fill
      </Button>
    )}
  </div>
);

export const QuickCredentials = ({
  setCredentials,
}: {
  setCredentials: (credentials: LoginFormType) => void;
}) => {
  const [autoFilledButton, setAutoFilledButton] = useState<string | null>(null);

  const handleAutoFill = (email: string, password: string, role: string) => {
    setCredentials({ email, password });
    setAutoFilledButton(role);
    setTimeout(() => setAutoFilledButton(null), 1500);
  };

  return (
    <div className="mt-6 pt-6 border-t border-2 border-orange-200 rounded-xl p-4 bg-linear-to-br from-orange-50 to-orange-50">
      <p className="text-xs font-semibold text-orange-800 mb-3 flex items-center gap-1.5">
        <Zap className="w-4 h-4 text-orange-600" /> Quick Login Credentials
      </p>
      <div className="space-y-3">
        {CREDENTIALS.map((credential) => (
          <CredentialRow
            key={credential.role}
            credential={credential}
            isActive={autoFilledButton === credential.role}
            onAutoFill={() =>
              handleAutoFill(
                credential.email,
                credential.password,
                credential.role,
              )
            }
          />
        ))}
      </div>
    </div>
  );
};

QuickCredentials.displayName = 'QuickCredentials';
