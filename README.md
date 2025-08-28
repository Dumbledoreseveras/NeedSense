# ShopSmart Chat SDK

An intelligent e-commerce chat SDK with AI-powered product recommendations, supporting text, image, and voice inputs in multiple languages (English, Hindi, Arabic).

## Features

### 🤖 AI-Powered Chat Assistant
- Natural language processing for product inquiries
- Context-aware responses with conversation history
- Smart product recommendations based on user behavior

### 🎯 Multi-Modal Input Support
- **Text Chat**: Natural language product search and inquiries
- **Image Upload**: Visual product search with AI image analysis
- **Voice Input**: Multilingual voice recording (English, Hindi, Arabic)

### 🌐 Easy Integration
- **Widget Mode**: Floating chat button for existing websites
- **Embedded Mode**: Full-screen chat interface for iframe integration
- **Customizable**: Theme colors, languages, and branding options

### 🛍️ E-commerce Optimized
- Product recommendation engine
- Shopping behavior analysis
- Seamless integration with existing e-commerce platforms

## Quick Start

### Prerequisites
- Node.js 18+ and npm
- OpenAI API key for AI features

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd shopsmart-chat-sdk
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   DATABASE_URL=your_database_url_here
   NODE_ENV=development
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

The application will be available at `http://localhost:5000`

## Integration Guide

### Widget Mode Integration

Add this script to your website's HTML:

```html
<script src="https://your-domain.com/chat-sdk.js"></script>
<script>
  ShopSmartChat.init({
    apiKey: 'your-api-key',
    theme: 'modern',
    languages: ['en', 'hi', 'ar'],
    primaryColor: '#1d4ed8',
    accentColor: '#059669'
  });
</script>
```

### Embedded Mode Integration

Use an iframe to embed the full chat interface:

```html
<iframe 
  src="https://your-domain.com/embedded-chat?embedded=true&apiKey=your-key&languages=en,hi,ar"
  width="100%" 
  height="600px"
  frameborder="0">
</iframe>
```

## API Endpoints

### Chat Sessions
- `POST /api/chat/sessions` - Create new chat session
- `GET /api/chat/sessions/:id` - Get chat session with messages
- `POST /api/chat/sessions/:id/messages` - Send message to chat

### File Processing
- `POST /api/chat/analyze-image` - Analyze uploaded image for product search
- `POST /api/chat/transcribe-audio` - Transcribe voice input to text

### Products
- `GET /api/products` - Get product catalog
- `GET /api/recommendations` - Get AI-powered product recommendations

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** with shadcn/ui components
- **TanStack React Query** for state management
- **Wouter** for client-side routing

### Backend
- **Node.js** with Express.js
- **TypeScript** for type safety
- **OpenAI API** for AI features
- **Multer** for file uploads
- **Drizzle ORM** for database operations

### Database
- **PostgreSQL** with Neon serverless hosting
- **Session storage** for chat persistence
- **Product catalog** with recommendation data

## Development

### Project Structure
```
├── client/          # React frontend
├── server/          # Express.js backend
├── shared/          # Shared TypeScript schemas
├── attached_assets/ # File uploads
└── Configuration files
```

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:generate` - Generate database migrations
- `npm run db:push` - Push schema changes to database

### Adding New Features

1. **Define schemas** in `shared/schema.ts`
2. **Create API routes** in `server/routes.ts`
3. **Build UI components** in `client/src/components/`
4. **Add pages** in `client/src/pages/`

## Configuration

### Environment Variables
- `OPENAI_API_KEY` - Required for AI features
- `DATABASE_URL` - PostgreSQL connection string
- `NODE_ENV` - Environment mode (development/production)

### Chat Widget Configuration
```typescript
interface ChatConfig {
  apiKey: string;           // Your API authentication key
  theme: string;            // UI theme ('modern', 'minimal')
  languages: string[];      // Supported languages ['en', 'hi', 'ar']
  primaryColor: string;     // Primary brand color
  accentColor: string;      // Accent brand color
}
```

## Deployment

### Replit Deployment
1. Connect your Replit to this repository
2. Set environment variables in Replit Secrets
3. Click "Deploy" in the Replit interface

### Manual Deployment
1. Build the application: `npm run build`
2. Set production environment variables
3. Deploy to your hosting platform
4. Ensure database is accessible from production

## Support

### Documentation
- [Integration Guide](docs/integration.md)
- [API Reference](docs/api.md)
- [Customization Guide](docs/customization.md)

### Troubleshooting
- Check environment variables are set correctly
- Ensure OpenAI API key has sufficient credits
- Verify database connection string
- Check CORS settings for cross-domain integration

## License

MIT License - see LICENSE file for details

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

---

Built for the Full Stack Development internship assignment at "On Demand Experts"