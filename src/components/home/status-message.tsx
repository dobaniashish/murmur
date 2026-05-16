import { Spinner } from '@/components/ui/spinner';

type StatusMessageProps = {
  variant: 'loading' | 'error';
  message: string;
};

export function StatusMessage({ variant, message }: StatusMessageProps) {
  if (variant === 'error') {
    return <p className="text-destructive">Error: {message}</p>;
  }

  return (
    <p className="text-muted-foreground flex items-center gap-2 text-center">
      <Spinner /> {message}
    </p>
  );
}
