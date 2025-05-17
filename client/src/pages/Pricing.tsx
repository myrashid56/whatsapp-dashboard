import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { CheckCircle2, X, HelpCircle } from "lucide-react";
import LeadForm from "@/components/LeadForm";

interface PricingFeature {
  name: string;
  freeTier: boolean | string | number;
  proTier: boolean | string | number;
  businessTier: boolean | string | number;
}

export default function Pricing() {
  const { isAuthenticated, user } = useAuth();
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [leadFormOpen, setLeadFormOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState("");
  
  const currentPlan = user?.subscription?.plan || null;
  
  const handlePlanSelection = (plan: string) => {
    if (isAuthenticated) {
      // If authenticated, go to dashboard/upgrade flow
      window.location.href = `/billing/upgrade/${plan}`;
    } else {
      // If not authenticated, open lead form
      setSelectedPlan(plan);
      setLeadFormOpen(true);
    }
  };
  
  const features: PricingFeature[] = [
    { name: "Templates", freeTier: "5", proTier: "25", businessTier: "40" },
    { name: "Bulk Messages", freeTier: "500/month", proTier: "10,000", businessTier: "Unlimited" },
    { name: "Workflows", freeTier: "1", proTier: "5", businessTier: "20" },
    { name: "Broadcast to Groups", freeTier: false, proTier: true, businessTier: true },
    { name: "Live Chat Inbox", freeTier: false, proTier: true, businessTier: true },
    { name: "Webhooks", freeTier: "1", proTier: "3", businessTier: "Unlimited" },
    { name: "Notes", freeTier: false, proTier: "Unlimited", businessTier: "Unlimited" },
    { name: "Contact Labels", freeTier: true, proTier: true, businessTier: true },
    { name: "Schedule Broadcast", freeTier: false, proTier: true, businessTier: true },
    { name: "HubSpot CRM", freeTier: false, proTier: false, businessTier: true },
    { name: "ChatGPT Rewriter", freeTier: false, proTier: true, businessTier: true },
    { name: "ChatGPT Grammar Fix", freeTier: false, proTier: true, businessTier: true },
    { name: "Start New Chat", freeTier: true, proTier: true, businessTier: true },
    { name: "Copy Message", freeTier: true, proTier: true, businessTier: true },
    { name: "Number Validator", freeTier: false, proTier: true, businessTier: true },
    { name: "Support", freeTier: "Email Only", proTier: "Chat", businessTier: "Priority Chat" },
    { name: "Branding", freeTier: "Default", proTier: "White Label", businessTier: "White Label" },
    { name: "Export Contacts", freeTier: false, proTier: true, businessTier: true },
  ];

  const getFeatureDisplay = (value: boolean | string | number) => {
    if (typeof value === "boolean") {
      return value ? (
        <CheckCircle2 className="h-5 w-5 text-green-500" />
      ) : (
        <X className="h-5 w-5 text-red-500" />
      );
    }
    return <span>{value}</span>;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="border-b border-neutral-200">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <Link href="/">
            <a className="text-primary-dark font-heading font-bold text-xl mr-2">
              WhatsApp<span className="text-primary">Cloud</span>
            </a>
          </Link>
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/">
              <a className="text-neutral-600 hover:text-neutral-800">Home</a>
            </Link>
            <Link href="/pricing">
              <a className="text-neutral-800 font-medium">Pricing</a>
            </Link>
            <Link href="/features">
              <a className="text-neutral-600 hover:text-neutral-800">Features</a>
            </Link>
            <Link href="/contact">
              <a className="text-neutral-600 hover:text-neutral-800">Contact</a>
            </Link>
          </nav>
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button>Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <a className="text-neutral-600 hover:text-neutral-800 font-medium">Login</a>
                </Link>
                <Link href="/register">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Pricing Section */}
      <section className="py-16 bg-neutral-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-heading font-bold text-neutral-800 mb-4">
              Simple, Transparent Pricing
            </h1>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto mb-8">
              Choose the plan that's right for your business. All plans include access to the WhatsApp Cloud API.
            </p>
            
            <div className="flex items-center justify-center gap-3 mb-8">
              <span className={`text-sm ${billingCycle === "monthly" ? "font-semibold text-neutral-800" : "text-neutral-500"}`}>
                Monthly
              </span>
              <Switch
                checked={billingCycle === "yearly"}
                onCheckedChange={(checked) => setBillingCycle(checked ? "yearly" : "monthly")}
              />
              <span className={`text-sm ${billingCycle === "yearly" ? "font-semibold text-neutral-800" : "text-neutral-500"}`}>
                Yearly 
                <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded ml-1">
                  Save 20%
                </span>
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {/* Free Plan */}
            <div className="bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6 border-b border-neutral-200">
                <h3 className="text-lg font-heading font-semibold text-neutral-800 mb-2">Free</h3>
                <div className="flex items-baseline mb-4">
                  <span className="text-3xl font-bold">$0</span>
                  <span className="text-neutral-500 ml-1">/month</span>
                </div>
                <p className="text-neutral-600 text-sm mb-4">
                  Perfect for small businesses just getting started with WhatsApp.
                </p>
                <Button 
                  variant={currentPlan === "free" ? "outline" : "default"} 
                  className="w-full"
                  onClick={() => handlePlanSelection("free")}
                >
                  {currentPlan === "free" ? "Current Plan" : "Get Started"}
                </Button>
              </div>
              <div className="p-6">
                <p className="font-medium mb-4">Includes:</p>
                <ul className="space-y-3">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-center justify-between">
                      <span className="text-neutral-700">{feature.name}</span>
                      <span>{getFeatureDisplay(feature.freeTier)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Pro Plan */}
            <div className="bg-white rounded-lg shadow-md border-2 border-primary overflow-hidden relative">
              <div className="absolute top-0 right-0 bg-primary text-white text-xs font-medium px-3 py-1 rounded-bl">
                POPULAR
              </div>
              <div className="p-6 border-b border-neutral-200 bg-primary-light">
                <h3 className="text-lg font-heading font-semibold text-neutral-800 mb-2">Pro</h3>
                <div className="flex items-baseline mb-4">
                  <span className="text-3xl font-bold">
                    {billingCycle === "monthly" ? "$39.99" : "$383.90"}
                  </span>
                  <span className="text-neutral-500 ml-1">
                    /{billingCycle === "monthly" ? "month" : "year"}
                  </span>
                </div>
                <p className="text-neutral-600 text-sm mb-4">
                  For growing businesses with more messaging needs.
                </p>
                <Button 
                  className="w-full bg-primary-dark hover:bg-primary"
                  onClick={() => handlePlanSelection("pro")}
                >
                  {currentPlan === "pro" ? "Current Plan" : "Upgrade to Pro"}
                </Button>
              </div>
              <div className="p-6">
                <p className="font-medium mb-4">Everything in Free, plus:</p>
                <ul className="space-y-3">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-center justify-between">
                      <span className="text-neutral-700">{feature.name}</span>
                      <span>{getFeatureDisplay(feature.proTier)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Business Plan */}
            <div className="bg-white rounded-lg shadow-sm border border-neutral-200 overflow-hidden hover:shadow-md transition-shadow">
              <div className="p-6 border-b border-neutral-200">
                <h3 className="text-lg font-heading font-semibold text-neutral-800 mb-2">Business</h3>
                <div className="flex items-baseline mb-4">
                  <span className="text-3xl font-bold">
                    {billingCycle === "monthly" ? "$79.99" : "$767.90"}
                  </span>
                  <span className="text-neutral-500 ml-1">
                    /{billingCycle === "monthly" ? "month" : "year"}
                  </span>
                </div>
                <p className="text-neutral-600 text-sm mb-4">
                  For power users who need maximum features and control.
                </p>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={() => handlePlanSelection("business")}
                >
                  {currentPlan === "business" ? "Current Plan" : "Upgrade to Business"}
                </Button>
              </div>
              <div className="p-6">
                <p className="font-medium mb-4">Everything in Pro, plus:</p>
                <ul className="space-y-3">
                  {features.map((feature, index) => (
                    <li key={index} className="flex items-center justify-between">
                      <span className="text-neutral-700">{feature.name}</span>
                      <span>{getFeatureDisplay(feature.businessTier)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-heading font-bold text-neutral-800 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-neutral-600">
              Have questions about our pricing? Find answers to common questions below.
            </p>
          </div>

          <div className="space-y-6">
            <div className="border border-neutral-200 rounded-lg p-6">
              <h3 className="text-lg font-medium text-neutral-800 mb-2">
                Do I need a WhatsApp Business account to use this platform?
              </h3>
              <p className="text-neutral-600">
                Yes, you need a WhatsApp Business account to use our platform. We'll guide you through the process of setting up and connecting your account during onboarding.
              </p>
            </div>

            <div className="border border-neutral-200 rounded-lg p-6">
              <h3 className="text-lg font-medium text-neutral-800 mb-2">
                Are there any additional fees from Meta/WhatsApp?
              </h3>
              <p className="text-neutral-600">
                Meta charges per conversation after the first 1,000 conversations each month. Our platform fees cover your access to our tools, but Meta's conversation charges will apply separately based on your usage.
              </p>
            </div>

            <div className="border border-neutral-200 rounded-lg p-6">
              <h3 className="text-lg font-medium text-neutral-800 mb-2">
                Can I upgrade or downgrade my plan at any time?
              </h3>
              <p className="text-neutral-600">
                Yes, you can upgrade your plan at any time, and the new features will be immediately available. If you downgrade, the changes will take effect at the start of your next billing cycle.
              </p>
            </div>

            <div className="border border-neutral-200 rounded-lg p-6">
              <h3 className="text-lg font-medium text-neutral-800 mb-2">
                Do you offer custom enterprise plans?
              </h3>
              <p className="text-neutral-600">
                Yes, we offer custom enterprise plans for businesses with specific requirements or higher volume needs. Please contact our sales team for a personalized quote.
              </p>
            </div>

            <div className="border border-neutral-200 rounded-lg p-6">
              <h3 className="text-lg font-medium text-neutral-800 mb-2">
                Is there a limit on the number of contacts I can have?
              </h3>
              <p className="text-neutral-600">
                No, there is no limit on the number of contacts you can have in your account across all plans. However, bulk messaging limits apply based on your plan.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-neutral-900 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-heading font-bold mb-6">
            Ready to get started with WhatsApp Cloud API?
          </h2>
          <p className="text-xl text-neutral-300 mb-8 max-w-3xl mx-auto">
            Sign up for free and explore the platform. No credit card required.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto">
                Create Free Account
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline" size="lg" className="w-full sm:w-auto border-white text-white hover:bg-white hover:text-neutral-900">
                Contact Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Lead Form */}
      <LeadForm 
        open={leadFormOpen} 
        onOpenChange={setLeadFormOpen} 
        initialPlan={selectedPlan}
      />
      
      {/* Footer */}
      <footer className="bg-neutral-900 text-neutral-400 py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="text-white font-heading font-bold text-xl mb-4">
                WhatsApp<span className="text-primary">Cloud</span>
              </div>
              <p className="mb-4">
                The complete WhatsApp Cloud API platform for businesses of all sizes.
              </p>
              <div className="flex gap-4">
                <a href="#" className="text-neutral-400 hover:text-white">
                  <i className="fab fa-facebook-f"></i>
                </a>
                <a href="#" className="text-neutral-400 hover:text-white">
                  <i className="fab fa-twitter"></i>
                </a>
                <a href="#" className="text-neutral-400 hover:text-white">
                  <i className="fab fa-linkedin-in"></i>
                </a>
                <a href="#" className="text-neutral-400 hover:text-white">
                  <i className="fab fa-instagram"></i>
                </a>
              </div>
            </div>
            <div>
              <h3 className="text-white font-medium mb-4">Product</h3>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white">Features</a></li>
                <li><a href="#" className="hover:text-white">Pricing</a></li>
                <li><a href="#" className="hover:text-white">API Documentation</a></li>
                <li><a href="#" className="hover:text-white">Integrations</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-medium mb-4">Resources</h3>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Guides</a></li>
                <li><a href="#" className="hover:text-white">Help Center</a></li>
                <li><a href="#" className="hover:text-white">Community</a></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-medium mb-4">Company</h3>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white">About Us</a></li>
                <li><a href="#" className="hover:text-white">Careers</a></li>
                <li><a href="#" className="hover:text-white">Contact</a></li>
                <li><a href="#" className="hover:text-white">Partners</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-neutral-800 mt-8 pt-8 flex flex-col md:flex-row justify-between items-center">
            <div className="mb-4 md:mb-0">
              &copy; 2023 WhatsAppCloud. All rights reserved.
            </div>
            <div className="flex gap-6">
              <a href="#" className="hover:text-white">Terms</a>
              <a href="#" className="hover:text-white">Privacy</a>
              <a href="#" className="hover:text-white">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
