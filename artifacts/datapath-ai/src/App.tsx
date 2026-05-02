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

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Nav />
          <Router />
          <AiBuddyPanel />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
