import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

interface Props {
  title: string;
  error: unknown;
  onRetry: () => void;
  isRetrying: boolean;
  className?: string;
}

export function QueryError({ title, error, onRetry, isRetrying, className }: Props) {
  return (
    <Alert variant="destructive" className={className}>
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{error instanceof Error ? error.message : "Try again."}</AlertDescription>
      <AlertAction>
        <Button variant="outline" size="sm" onClick={onRetry} disabled={isRetrying}>
          Retry
        </Button>
      </AlertAction>
    </Alert>
  );
}
