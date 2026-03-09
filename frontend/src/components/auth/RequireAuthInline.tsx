import { useCurrentUser } from '../../hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import { useInternetIdentity } from '../../hooks/useInternetIdentity';
import { LogIn } from 'lucide-react';

interface RequireAuthInlineProps {
  children: React.ReactNode;
  message?: string;
}

export default function RequireAuthInline({ children, message }: RequireAuthInlineProps) {
  const { isAuthenticated } = useCurrentUser();
  const { login } = useInternetIdentity();

  if (!isAuthenticated) {
    return (
      <div className="text-center py-8 space-y-4">
        <p className="text-muted-foreground">{message || 'Please sign in to continue'}</p>
        <Button onClick={login}>
          <LogIn className="mr-2 h-4 w-4" />
          Sign In
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
