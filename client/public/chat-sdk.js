// Embeddable Chat SDK for external websites
(function() {
  'use strict';

  // Chat SDK Class
  class ChatSDK {
    constructor() {
      this.config = null;
      this.widget = null;
      this.iframe = null;
      this.eventListeners = new Map();
    }

    init(config) {
      this.config = {
        theme: 'modern',
        languages: ['en'],
        position: 'bottom-right',
        primaryColor: '#1d4ed8',
        accentColor: '#059669',
        apiEndpoint: window.location.origin,
        ...config,
      };

      this.createWidget();
      this.setupEventListeners();
    }

    createWidget() {
      if (!this.config) return;

      // Create widget container
      this.widget = document.createElement('div');
      this.widget.id = 'shopsmart-chat-widget';
      this.widget.style.cssText = `
        position: fixed;
        ${this.config.position === 'bottom-right' ? 'bottom: 24px; right: 24px;' : 'bottom: 24px; left: 24px;'}
        z-index: 9999;
        font-family: Inter, -apple-system, BlinkMacSystemFont, sans-serif;
      `;

      // Create toggle button
      const toggleButton = document.createElement('button');
      toggleButton.innerHTML = `
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 12H16M8 8H16M8 16H12M21 12C21 16.418 16.418 21 12 21C10.6 21 9.3 20.7 8.2 20.1L3 21L4.9 15.8C4.3 14.7 4 13.4 4 12C4 7.582 7.582 4 12 4C16.418 4 21 7.582 21 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `;
      toggleButton.style.cssText = `
        width: 56px;
        height: 56px;
        border-radius: 50%;
        border: none;
        background: ${this.config.primaryColor};
        color: white;
        cursor: pointer;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        transition: all 0.2s;
        display: flex;
        align-items: center;
        justify-content: center;
      `;

      const self = this;
      toggleButton.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.05)';
      });

      toggleButton.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
      });

      toggleButton.addEventListener('click', function() {
        self.toggleChat();
      });

      this.widget.appendChild(toggleButton);
      document.body.appendChild(this.widget);
    }

    toggleChat() {
      if (this.iframe) {
        this.close();
      } else {
        this.open();
      }
    }

    open() {
      if (!this.config || !this.widget) return;

      // Create iframe
      this.iframe = document.createElement('iframe');
      const params = new URLSearchParams({
        apiKey: this.config.apiKey,
        theme: this.config.theme || 'modern',
        languages: (this.config.languages || ['en']).join(','),
        primaryColor: this.config.primaryColor || '#1d4ed8',
        accentColor: this.config.accentColor || '#059669',
      });
      
      this.iframe.src = `${this.config.apiEndpoint}/?embedded=true&${params.toString()}`;
      
      this.iframe.style.cssText = `
        position: absolute;
        ${this.config.position === 'bottom-right' ? 'bottom: 70px; right: 0;' : 'bottom: 70px; left: 0;'}
        width: 384px;
        height: 500px;
        border: none;
        border-radius: 12px;
        box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
        background: white;
        animation: slideUp 0.3s ease-out;
      `;

      // Add animation keyframes
      if (!document.getElementById('shopsmart-chat-animations')) {
        const style = document.createElement('style');
        style.id = 'shopsmart-chat-animations';
        style.textContent = `
          @keyframes slideUp {
            from { transform: translateY(20px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }
        `;
        document.head.appendChild(style);
      }

      this.widget.appendChild(this.iframe);
      this.emit('opened');
    }

    close() {
      if (this.iframe) {
        this.iframe.remove();
        this.iframe = null;
        this.emit('closed');
      }
    }

    destroy() {
      if (this.widget) {
        this.widget.remove();
        this.widget = null;
      }
      this.iframe = null;
      this.eventListeners.clear();
      this.emit('destroyed');
    }

    async sendMessage(message) {
      if (!this.config) return;

      try {
        const response = await fetch(`${this.config.apiEndpoint}/api/chat/sessions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.config.apiKey}`,
          },
          body: JSON.stringify({ message }),
        });

        if (!response.ok) {
          throw new Error('Failed to send message');
        }

        const data = await response.json();
        this.emit('messageReceived', data);
        return data;
      } catch (error) {
        this.emit('error', error);
        throw error;
      }
    }

    on(event, callback) {
      if (!this.eventListeners.has(event)) {
        this.eventListeners.set(event, []);
      }
      this.eventListeners.get(event).push(callback);
    }

    off(event, callback) {
      const listeners = this.eventListeners.get(event);
      if (listeners) {
        const index = listeners.indexOf(callback);
        if (index > -1) {
          listeners.splice(index, 1);
        }
      }
    }

    emit(event, data) {
      const listeners = this.eventListeners.get(event);
      if (listeners) {
        listeners.forEach(function(callback) {
          callback(data);
        });
      }
    }

    setupEventListeners() {
      const self = this;
      
      // Listen for messages from iframe
      window.addEventListener('message', function(event) {
        if (event.origin !== self.config?.apiEndpoint) return;

        switch (event.data.type) {
          case 'chat-close':
            self.close();
            break;
          case 'chat-message':
            self.emit('messageReceived', event.data.payload);
            break;
          case 'chat-error':
            self.emit('error', event.data.payload);
            break;
        }
      });
    }
  }

  // Initialize global SDK instance
  window.ShopSmartChat = new ChatSDK();

  // Auto-initialize if config is provided via data attributes
  document.addEventListener('DOMContentLoaded', function() {
    const script = document.querySelector('script[data-api-key]');
    if (script) {
      const config = {
        apiKey: script.getAttribute('data-api-key'),
        theme: script.getAttribute('data-theme') || 'modern',
        languages: (script.getAttribute('data-languages') || 'en').split(','),
        position: script.getAttribute('data-position') || 'bottom-right',
        primaryColor: script.getAttribute('data-primary-color') || '#1d4ed8',
        accentColor: script.getAttribute('data-accent-color') || '#059669',
        apiEndpoint: script.getAttribute('data-api-endpoint') || window.location.origin,
      };
      
      window.ShopSmartChat.init(config);
    }
  });

})();
