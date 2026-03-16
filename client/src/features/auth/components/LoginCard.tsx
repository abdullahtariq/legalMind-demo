import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';

interface LoginCardProps {
  onLogin: () => Promise<void>;
}

export const LoginCard = ({ onLogin }: LoginCardProps) => (
  <Panel className="mx-auto w-full max-w-md p-8">
    <p className="text-2xl font-semibold text-ink">LegalMind</p>
    <p className="mt-2 text-sm text-steel">Secure legal intelligence for enterprise teams.</p>
    <p className="mt-6 text-sm text-steel">
      Sign in with your Auth0 account to access document upload, legal chat, and citation-based review.
    </p>
    <Button className="mt-8 w-full" onClick={onLogin}>
      Login
    </Button>
  </Panel>
);
