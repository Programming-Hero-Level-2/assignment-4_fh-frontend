import Link from 'next/link';

interface AuthPromptLinkProps {
  question: string;
  linkText: string;
  href: string;
}

export function AuthPromptLink({
  question,
  linkText,
  href,
}: AuthPromptLinkProps) {
  return (
    <p className="text-center text-sm text-muted-foreground">
      {question}{' '}
      <Link href={href} className="text-primary font-semibold hover:underline">
        {linkText}
      </Link>
    </p>
  );
}
