import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import Home from "@/pages/home";
import Login from "@/pages/login";
import Signup from "@/pages/signup";
import VerifyPending from "@/pages/verify-pending";
import VerifyEmail from "@/pages/verify-email";
import CreatorOnboarding from "@/pages/creator-onboarding";
import CreatorDashboard from "@/pages/creator-dashboard";
import BrandDashboard from "@/pages/brand-dashboard";
import Discover from "@/pages/discover";
import Wallet from "@/pages/wallet";
import Analytics from "@/pages/analytics";
import Accounts from "@/pages/accounts";
import AdminWithdrawals from "@/pages/admin-withdrawals";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminUsers from "@/pages/admin-users";
import AdminCampaigns from "@/pages/admin-campaigns";
import AdminApplications from "@/pages/admin-applications";
import AdminCreatorVerification from "@/pages/admin-creator-verification";
import AdminBrandVerification from "@/pages/admin-brand-verification";
import AdminCampaignApproval from "@/pages/admin-campaign-approval";
import BrandCreateCampaign from "@/pages/brand-create-campaign";
import BrandMyCampaigns from "@/pages/brand-my-campaigns";
import BrandCampaignDetail from "@/pages/brand-campaign-detail";
import BrandFindCreators from "@/pages/brand-find-creators";
import BrandOnboarding from "@/pages/brand-onboarding";
import CreatorCampaignDetail from "@/pages/creator-campaign-detail";
import CreatorApplications from "@/pages/creator-applications";
import AdminLogin from "@/pages/admin-login";
import AdminViewManagement from "@/pages/admin-view-management";
import AdminCreators from "@/pages/admin-creators";
import BrandApplications from "@/pages/brand-applications";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/signup" component={Signup} />
      <Route path="/verify-pending" component={VerifyPending} />
      <Route path="/verify-email" component={VerifyEmail} />
      <Route path="/onboarding/creator" component={CreatorOnboarding} />
      <Route path="/dashboard/creator" component={CreatorDashboard} />
      <Route path="/dashboard/brand" component={BrandDashboard} />
      <Route path="/discover" component={Discover} />
      <Route path="/wallet" component={Wallet} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/accounts" component={Accounts} />
      <Route path="/admin-secure" component={AdminLogin} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/users" component={AdminUsers} />
      <Route path="/admin/creator-verification" component={AdminCreatorVerification} />
      <Route path="/admin/brand-verification" component={AdminBrandVerification} />
      <Route path="/admin/campaign-approval" component={AdminCampaignApproval} />
      <Route path="/admin/campaigns" component={AdminCampaigns} />
      <Route path="/admin/applications" component={AdminApplications} />
      <Route path="/admin/payouts" component={AdminWithdrawals} />
      <Route path="/admin/withdrawals" component={AdminWithdrawals} />
      <Route path="/admin/views" component={AdminViewManagement} />
      <Route path="/admin/creators" component={AdminCreators} />
      <Route path="/onboarding/brand" component={BrandOnboarding} />
      <Route path="/brand/create-campaign" component={BrandCreateCampaign} />
      <Route path="/brand/my-campaigns" component={BrandMyCampaigns} />
      <Route path="/brand/campaigns/:id" component={BrandCampaignDetail} />
      <Route path="/brand/find-creators" component={BrandFindCreators} />
      <Route path="/brand/applications" component={BrandApplications} />
      <Route path="/campaign/:id" component={CreatorCampaignDetail} />
      <Route path="/creator/applications" component={CreatorApplications} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
