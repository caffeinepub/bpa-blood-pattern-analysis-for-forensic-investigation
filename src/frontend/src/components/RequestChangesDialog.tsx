import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useRequestChange } from '../hooks/useFeedback';
import { useInternetIdentity } from '../hooks/useInternetIdentity';

interface RequestChangesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function RequestChangesDialog({ open, onOpenChange }: RequestChangesDialogProps) {
  const [feedback, setFeedback] = useState('');
  const [context, setContext] = useState<string>('general');
  const [showSuccess, setShowSuccess] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  const { identity, login, loginStatus } = useInternetIdentity();
  const requestChangeMutation = useRequestChange();

  const isAuthenticated = !!identity;
  const isLoggingIn = loginStatus === 'logging-in';

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      setShowLoginPrompt(true);
      return;
    }

    if (!feedback.trim()) {
      return;
    }

    const fullFeedback = context !== 'general' 
      ? `[Context: ${context}] ${feedback}`
      : feedback;

    try {
      await requestChangeMutation.mutateAsync(fullFeedback);
      setShowSuccess(true);
      setFeedback('');
      setContext('general');
      setShowLoginPrompt(false);
      
      // Auto-close after showing success
      setTimeout(() => {
        setShowSuccess(false);
        onOpenChange(false);
      }, 2000);
    } catch (error) {
      console.error('Failed to submit feedback:', error);
    }
  };

  const handleLogin = async () => {
    try {
      await login();
      setShowLoginPrompt(false);
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      // Reset state when closing
      setShowSuccess(false);
      setShowLoginPrompt(false);
    }
    onOpenChange(newOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Request Changes</DialogTitle>
          <DialogDescription>
            Tell us what you'd like to see improved or changed in the application.
          </DialogDescription>
        </DialogHeader>

        {showSuccess ? (
          <div className="py-8 flex flex-col items-center justify-center gap-3">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
            <p className="text-lg font-medium">Feedback submitted successfully!</p>
            <p className="text-sm text-muted-foreground">Thank you for helping us improve.</p>
          </div>
        ) : (
          <>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="context">Context (Optional)</Label>
                <Select value={context} onValueChange={setContext}>
                  <SelectTrigger id="context">
                    <SelectValue placeholder="Select context" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General</SelectItem>
                    <SelectItem value="analyze">Analyze Screen</SelectItem>
                    <SelectItem value="history">History Screen</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="feedback">
                  Description <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="feedback"
                  placeholder="Describe the changes you'd like to see..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  rows={6}
                  className="resize-none"
                />
              </div>

              {showLoginPrompt && (
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    You need to log in to submit feedback.
                  </AlertDescription>
                </Alert>
              )}

              {requestChangeMutation.isError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Failed to submit feedback. Please try again.
                  </AlertDescription>
                </Alert>
              )}
            </div>

            <DialogFooter>
              {showLoginPrompt ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setShowLoginPrompt(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleLogin} disabled={isLoggingIn}>
                    {isLoggingIn ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Logging in...
                      </>
                    ) : (
                      'Log In'
                    )}
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => onOpenChange(false)}
                    disabled={requestChangeMutation.isPending}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={!feedback.trim() || requestChangeMutation.isPending}
                  >
                    {requestChangeMutation.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Feedback'
                    )}
                  </Button>
                </>
              )}
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
