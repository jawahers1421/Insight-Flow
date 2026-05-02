import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { Nav } from "@/components/nav";
import { AiBuddyPanel } from "@/components/ai-buddy-panel";
import Home from "@/pages/home";
import Paths from "@/pages/paths";
import ChallengesPage from "@/pages/challenges-page";
import Lab from "@/pages/lab";
import Assistant from "@/pages/assistant";
import LessonPage from "@/pages/lesson";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/paths" component={Paths} />
      <Route path="/challenges" component={ChallengesPage} />
      <Route path="/lab" component={Lab} />
      <Route path="/assistant" component={Assistant} />
      <Route path="/lesson/:pathId/:moduleId/:lessonId" component={LessonPage} />
      <Route path="/lesson/:pathId/:moduleId" component={LessonPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/40 bg-background/80 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground">
        <span className="font-medium text-foreground/70">
          DataPath AI — Built by <span className="text-primary font-semibold">Jawaher Al-Mufarreh</span>
        </span>
        <div className="flex items-center gap-4">
          {/* Email */}
          <a
            href="mailto:Jawahers1421@gmail.com"
            className="flex items-center gap-1.5 hover:text-primary transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
              <rect width="20" height="16" x="2" y="4" rx="2"/>
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
            </svg>
            Jawahers1421@gmail.com
          </a>
          {/* LinkedIn */}
          <a
            href="https://www.linkedin.com/in/jawaher-al-mufarreh-493195268/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 hover:text-primary transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <div className="flex flex-col min-h-screen">
            <Nav />
            <main className="flex-1">
              <Router />
            </main>
            <Footer />
          </div>
          <AiBuddyPanel />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
