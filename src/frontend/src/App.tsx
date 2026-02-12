import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toaster } from '@/components/ui/sonner';
import { ThemeProvider } from 'next-themes';
import AuthHeader from './components/AuthHeader';
import ProfileSetupDialog from './components/ProfileSetupDialog';
import BpaWorkflow from './components/BpaWorkflow';
import HistoryPanel from './components/HistoryPanel';
import { useInternetIdentity } from './hooks/useInternetIdentity';

export default function App() {
  const { identity } = useInternetIdentity();
  const isAuthenticated = !!identity;

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <div className="min-h-screen bg-background">
        <AuthHeader />
        <ProfileSetupDialog />
        
        <main className="container mx-auto px-4 py-8 max-w-7xl">
          <div className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight mb-2">
              Blood Pattern Analysis
            </h1>
            <p className="text-muted-foreground text-lg">
              Forensic investigation tool for bloodstain pattern categorization and angle estimation
            </p>
          </div>

          <Tabs defaultValue="analyze" className="w-full">
            <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
              <TabsTrigger value="analyze">Analyze</TabsTrigger>
              <TabsTrigger value="history" disabled={!isAuthenticated}>
                History {!isAuthenticated && '(Login Required)'}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="analyze" className="mt-0">
              <BpaWorkflow />
            </TabsContent>

            <TabsContent value="history" className="mt-0">
              {isAuthenticated ? (
                <HistoryPanel />
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  Please log in to view your analysis history
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>

        <footer className="border-t mt-16 py-6">
          <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
            <p>
              © {new Date().getFullYear()} BPA Forensic Tool · Built with love using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </footer>

        <Toaster />
      </div>
    </ThemeProvider>
  );
}
