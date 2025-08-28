import { useEffect, useState } from "react";
import ChatWidget from "@/components/chat-widget";

interface EmbeddedConfig {
  apiKey: string;
  theme: string;
  languages: string[];
  primaryColor: string;
  accentColor: string;
}

export default function EmbeddedChat() {
  const [config, setConfig] = useState<EmbeddedConfig | null>(null);

  useEffect(() => {
    // Parse URL parameters for embedded configuration
    const urlParams = new URLSearchParams(window.location.search);
    const embedded = urlParams.get('embedded');
    
    if (embedded === 'true') {
      const embeddedConfig: EmbeddedConfig = {
        apiKey: urlParams.get('apiKey') || '',
        theme: urlParams.get('theme') || 'modern',
        languages: (urlParams.get('languages') || 'en').split(','),
        primaryColor: urlParams.get('primaryColor') || '#1d4ed8',
        accentColor: urlParams.get('accentColor') || '#059669',
      };
      
      setConfig(embeddedConfig);
      
      // Apply theme colors to CSS variables
      document.documentElement.style.setProperty('--primary', embeddedConfig.primaryColor);
      document.documentElement.style.setProperty('--accent', embeddedConfig.accentColor);
      
      // Remove default margins and make full screen
      document.body.style.margin = '0';
      document.body.style.padding = '0';
      document.body.style.width = '100%';
      document.body.style.height = '100%';
    }
  }, []);

  if (!config) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-4">ShopSmart Chat SDK</h1>
          <p className="text-muted-foreground">AI-powered e-commerce chat assistant</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-screen bg-background chat-widget-embedded" data-testid="embedded-chat">
      <ChatWidget embedded={true} config={config} />
    </div>
  );
}