import { useQuery } from "@tanstack/react-query";
import { Search, ShoppingCart, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/product-card";
import ChatWidget from "@/components/chat-widget";
import { Product } from "@shared/schema";

export default function Home() {
  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const featuredProducts = products.slice(0, 4);

  return (
    <div className="min-h-screen bg-background font-sans">
      {/* Navigation */}
      <nav className="bg-card border-b border-border" data-testid="navigation">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-bold text-primary" data-testid="logo">ShopSmart</h1>
              </div>
              <div className="hidden md:block ml-10">
                <div className="flex items-baseline space-x-4">
                  <a href="#" className="text-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium" data-testid="nav-home">Home</a>
                  <a href="#" className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium" data-testid="nav-products">Products</a>
                  <a href="#" className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium" data-testid="nav-categories">Categories</a>
                  <a href="#" className="text-muted-foreground hover:text-primary px-3 py-2 rounded-md text-sm font-medium" data-testid="nav-about">About</a>
                </div>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-muted-foreground hover:text-primary" data-testid="button-search">
                <Search className="h-5 w-5" />
              </button>
              <button className="text-muted-foreground hover:text-primary" data-testid="button-cart">
                <ShoppingCart className="h-5 w-5" />
              </button>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="button-signin">
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground" data-testid="hero-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6" data-testid="hero-title">
              Smart Shopping Made Simple
            </h1>
            <p className="text-xl md:text-2xl mb-8 opacity-90" data-testid="hero-subtitle">
              Discover products with our AI-powered chat assistant
            </p>
            <Button className="bg-accent text-accent-foreground px-8 py-3 rounded-lg text-lg font-semibold hover:bg-accent/90 transition-colors" data-testid="button-start-shopping">
              Start Shopping
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-background" data-testid="featured-products">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4" data-testid="featured-title">Featured Products</h2>
            <p className="text-lg text-muted-foreground" data-testid="featured-subtitle">Discover our most popular items</p>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-card rounded-lg shadow-lg overflow-hidden animate-pulse" data-testid={`skeleton-product-${i}`}>
                  <div className="w-full h-48 bg-muted"></div>
                  <div className="p-6">
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-4 bg-muted rounded mb-4"></div>
                    <div className="flex justify-between items-center">
                      <div className="h-6 bg-muted rounded w-16"></div>
                      <div className="h-8 bg-muted rounded w-20"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8" data-testid="products-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Chat SDK Demo Section */}
      <section className="py-16 bg-muted" data-testid="sdk-demo-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4" data-testid="ai-assistant-title">AI Shopping Assistant</h2>
            <p className="text-lg text-muted-foreground" data-testid="ai-assistant-subtitle">Experience our intelligent chat SDK in action</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-bold text-foreground mb-6" data-testid="features-title">Features</h3>
              <ul className="space-y-4">
                <li className="flex items-start" data-testid="feature-text-chat">
                  <MessageCircle className="text-accent mt-1 mr-3 h-5 w-5" />
                  <div>
                    <h4 className="font-semibold text-foreground">Smart Text Chat</h4>
                    <p className="text-muted-foreground">Natural language processing for product inquiries</p>
                  </div>
                </li>
                <li className="flex items-start" data-testid="feature-image-search">
                  <Search className="text-accent mt-1 mr-3 h-5 w-5" />
                  <div>
                    <h4 className="font-semibold text-foreground">Image Search</h4>
                    <p className="text-muted-foreground">Upload photos to find similar products</p>
                  </div>
                </li>
                <li className="flex items-start" data-testid="feature-voice-input">
                  <MessageCircle className="text-accent mt-1 mr-3 h-5 w-5" />
                  <div>
                    <h4 className="font-semibold text-foreground">Voice Input</h4>
                    <p className="text-muted-foreground">Multilingual voice support (English, Hindi, Arabic)</p>
                  </div>
                </li>
                <li className="flex items-start" data-testid="feature-recommendations">
                  <Search className="text-accent mt-1 mr-3 h-5 w-5" />
                  <div>
                    <h4 className="font-semibold text-foreground">Smart Recommendations</h4>
                    <p className="text-muted-foreground">AI-powered suggestions based on user behavior</p>
                  </div>
                </li>
              </ul>
            </div>
            
            <div className="bg-card rounded-lg shadow-xl p-6" data-testid="integration-code">
              <h3 className="text-xl font-bold text-foreground mb-4">Integration Code</h3>
              <div className="bg-muted rounded-md p-4">
                <code className="text-sm text-muted-foreground" data-testid="code-snippet">
                  {`<script src="https://cdn.shopsmart.ai/chat-sdk.js"></script>
<script>
  ShopSmartChat.init({
    apiKey: 'your-api-key',
    theme: 'modern',
    languages: ['en', 'hi', 'ar']
  });
</script>`}
                </code>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border" data-testid="footer">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <h3 className="text-lg font-bold text-foreground mb-4" data-testid="footer-title">ShopSmart</h3>
              <p className="text-muted-foreground" data-testid="footer-description">AI-powered e-commerce solutions for modern businesses.</p>
            </div>
            <div>
              <h4 className="text-md font-semibold text-foreground mb-4" data-testid="footer-products-title">Products</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary" data-testid="footer-chat-sdk">Chat SDK</a></li>
                <li><a href="#" className="hover:text-primary" data-testid="footer-api">API</a></li>
                <li><a href="#" className="hover:text-primary" data-testid="footer-analytics">Analytics</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-md font-semibold text-foreground mb-4" data-testid="footer-support-title">Support</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary" data-testid="footer-documentation">Documentation</a></li>
                <li><a href="#" className="hover:text-primary" data-testid="footer-help">Help Center</a></li>
                <li><a href="#" className="hover:text-primary" data-testid="footer-contact">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-md font-semibold text-foreground mb-4" data-testid="footer-company-title">Company</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary" data-testid="footer-about">About</a></li>
                <li><a href="#" className="hover:text-primary" data-testid="footer-blog">Blog</a></li>
                <li><a href="#" className="hover:text-primary" data-testid="footer-careers">Careers</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p data-testid="footer-copyright">&copy; 2024 ShopSmart. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Chat Widget */}
      <ChatWidget />
    </div>
  );
}
