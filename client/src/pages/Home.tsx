import { Link } from "wouter";
import { Button } from "@/components/ui/button";
// Temporarily comment out auth to fix rendering issues
// import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  // Temporary fix for rendering issues
  const isAuthenticated = false;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header */}
      <header className="border-b border-neutral-200">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <div className="text-primary-dark font-heading font-bold text-xl mr-2">
            WhatsApp<span className="text-primary">Cloud</span>
          </div>
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-neutral-800 font-medium">
              Home
            </Link>
            <Link href="/pricing" className="text-neutral-600 hover:text-neutral-800">
              Pricing
            </Link>
            <Link href="/features" className="text-neutral-600 hover:text-neutral-800">
              Features
            </Link>
            <Link href="/contact" className="text-neutral-600 hover:text-neutral-800">
              Contact
            </Link>
          </nav>
          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button>Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-neutral-600 hover:text-neutral-800 font-medium">
                  Login
                </Link>
                <Link href="/register">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-primary-light via-white to-blue-50">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/2 mb-10 md:mb-0">
              <h1 className="text-4xl md:text-5xl font-heading font-bold text-neutral-800 mb-6 leading-tight">
                Simplify Your Business Messaging with WhatsApp Cloud API
              </h1>
              <p className="text-xl text-neutral-600 mb-8">
                Connect with customers instantly through WhatsApp. Send notifications, provide support, and drive sales with automated messaging.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/register">
                  <Button size="lg" className="w-full sm:w-auto">
                    Get Started for Free
                  </Button>
                </Link>
                <Link href="/pricing">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    View Pricing
                  </Button>
                </Link>
              </div>
              <div className="mt-6 text-neutral-500 text-sm flex items-center">
                <i className="fas fa-check-circle text-primary mr-2"></i>
                No credit card required for free plan
              </div>
            </div>
            <div className="md:w-1/2 md:pl-12">
              <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-neutral-200">
                <div className="bg-neutral-800 px-6 py-4 flex items-center">
                  <div className="w-3 h-3 rounded-full bg-red-500 mr-2"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500 mr-2"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <div className="ml-4 text-white text-sm">WhatsApp Business Dashboard</div>
                </div>
                <img 
                  src="https://cdn.pixabay.com/photo/2022/05/21/03/00/whatsapp-7211137_1280.jpg" 
                  alt="WhatsApp Dashboard" 
                  className="w-full"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold text-neutral-800 mb-4">
              Everything You Need for WhatsApp Marketing
            </h2>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
              Our platform provides all the tools to engage with your customers on WhatsApp effectively.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200 hover:shadow-md transition-shadow">
              <div className="h-12 w-12 bg-primary-light rounded-lg flex items-center justify-center text-primary mb-4">
                <i className="fas fa-paper-plane text-xl"></i>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-3">Bulk Messaging</h3>
              <p className="text-neutral-600">
                Send personalized messages to thousands of contacts simultaneously with just a few clicks.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200 hover:shadow-md transition-shadow">
              <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 mb-4">
                <i className="fas fa-robot text-xl"></i>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-3">AI Message Writer</h3>
              <p className="text-neutral-600">
                Create perfect responses with AI assistance. Improve your communication with smart suggestions.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200 hover:shadow-md transition-shadow">
              <div className="h-12 w-12 bg-purple-100 rounded-lg flex items-center justify-center text-purple-600 mb-4">
                <i className="fas fa-chart-line text-xl"></i>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-3">Advanced Analytics</h3>
              <p className="text-neutral-600">
                Track message delivery, read rates, and engagement metrics to optimize your campaigns.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200 hover:shadow-md transition-shadow">
              <div className="h-12 w-12 bg-yellow-100 rounded-lg flex items-center justify-center text-yellow-600 mb-4">
                <i className="fas fa-file-alt text-xl"></i>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-3">Template Management</h3>
              <p className="text-neutral-600">
                Create and manage approved message templates for consistent business communication.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200 hover:shadow-md transition-shadow">
              <div className="h-12 w-12 bg-green-100 rounded-lg flex items-center justify-center text-green-600 mb-4">
                <i className="fas fa-comments text-xl"></i>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-3">Live Chat Inbox</h3>
              <p className="text-neutral-600">
                Respond to customer inquiries in real-time with our intuitive live chat interface.
              </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200 hover:shadow-md transition-shadow">
              <div className="h-12 w-12 bg-red-100 rounded-lg flex items-center justify-center text-red-600 mb-4">
                <i className="fas fa-cogs text-xl"></i>
              </div>
              <h3 className="text-xl font-heading font-semibold mb-3">Custom Workflows</h3>
              <p className="text-neutral-600">
                Automate responses and create custom workflows based on customer interactions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-neutral-50 border-y border-neutral-200">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-dark mb-2">2B+</div>
              <p className="text-neutral-600">WhatsApp Users Worldwide</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-dark mb-2">98%</div>
              <p className="text-neutral-600">Message Open Rate</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-dark mb-2">40%</div>
              <p className="text-neutral-600">Higher Response Rate</p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary-dark mb-2">24/7</div>
              <p className="text-neutral-600">Customer Support</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-heading font-bold text-neutral-800 mb-4">
              Trusted by Businesses Worldwide
            </h2>
            <p className="text-xl text-neutral-600 max-w-3xl mx-auto">
              See what our customers have to say about our WhatsApp Cloud API platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-lg shadow border border-neutral-200">
              <div className="text-yellow-400 flex mb-4">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
              </div>
              <p className="text-neutral-700 mb-4">
                "This platform has transformed how we engage with customers. The automation workflows save us hours every day."
              </p>
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-3">
                  <span className="text-sm font-medium">JD</span>
                </div>
                <div>
                  <p className="font-medium">John Doe</p>
                  <p className="text-sm text-neutral-500">Marketing Director, TechCorp</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow border border-neutral-200">
              <div className="text-yellow-400 flex mb-4">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
              </div>
              <p className="text-neutral-700 mb-4">
                "The analytics dashboard gives us incredible insights into our messaging campaigns. Our engagement has increased by 40%."
              </p>
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center mr-3">
                  <span className="text-sm font-medium">SJ</span>
                </div>
                <div>
                  <p className="font-medium">Sarah Johnson</p>
                  <p className="text-sm text-neutral-500">CEO, Retail Solutions</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow border border-neutral-200">
              <div className="text-yellow-400 flex mb-4">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star-half-alt"></i>
              </div>
              <p className="text-neutral-700 mb-4">
                "Setting up was incredibly easy, and the AI tools have helped us craft better messages. Our customers love the quick responses."
              </p>
              <div className="flex items-center">
                <div className="h-10 w-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center mr-3">
                  <span className="text-sm font-medium">MR</span>
                </div>
                <div>
                  <p className="font-medium">Michael Rodriguez</p>
                  <p className="text-sm text-neutral-500">Support Manager, CloudServices</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-6">
            Ready to Transform Your Business Communication?
          </h2>
          <p className="text-xl text-white opacity-90 mb-8 max-w-3xl mx-auto">
            Start connecting with your customers on WhatsApp today. No credit card required for free plan.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="bg-white text-primary hover:bg-neutral-100">
                Start Free Trial
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline" size="lg" className="text-white border-white hover:bg-primary-dark">
                Contact Sales
              </Button>
            </Link>
          </div>
        </div>
      </section>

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
