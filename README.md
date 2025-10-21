# StudentsMCQ - Interactive MCQ Platform

A modern, enterprise-level Multiple Choice Question platform designed for competitive exam preparation with engaging UI, AI-powered content generation, and comprehensive analytics.

## 🎯 Features

### For Students
- **Interactive Test Interface**: Clean, distraction-free question display with micro-interactions
- **Real-time Analytics**: Progress tracking, performance insights, and personalized recommendations
- **Gamification**: Achievement badges, leaderboards, score streaks, and level progression
- **Offline Support**: PWA capabilities with auto-save functionality
- **Accessibility**: Screen reader support, keyboard navigation, and reduced motion preferences

### For Administrators
- **Content Management**: Rich text editor, bulk operations, and version control
- **AI Integration**: Automated question generation with review workflow
- **Analytics Dashboard**: User metrics, content performance, and system monitoring
- **Review System**: Collaborative content review with quality scoring

### Technical Highlights
- **Enterprise Architecture**: Scalable, maintainable, and future-ready
- **Modern Tech Stack**: Next.js 14, TypeScript, Chakra UI, Supabase
- **Performance Optimized**: Bundle splitting, lazy loading, CDN integration
- **Security First**: Role-based access control, RLS policies, JWT authentication

## 🏗️ Architecture

```
StudentsMCQ/
├── frontend/           # Next.js 14 + TypeScript + Chakra UI
├── backend/            # Next.js API routes + Supabase integration
├── scrapers/           # Python FastAPI service for content scraping
├── db/                 # Database schemas, migrations, and seed data
├── docs/               # API documentation and guides
└── admin/              # Admin panel components and utilities
```

## 🚀 Tech Stack

| Layer | Technology | Justification |
|-------|------------|---------------|
| **Frontend** | Next.js 14, TypeScript, Chakra UI | Server-side rendering, type safety, modern UI components |
| **Backend** | Next.js API Routes, Supabase | Unified deployment, PostgreSQL with real-time features |
| **Database** | PostgreSQL (Supabase) | Relational data, RLS policies, built-in auth |
| **Scraping** | Python, FastAPI, BeautifulSoup | Robust content extraction and processing |
| **Authentication** | Supabase Auth | Social logins, JWT tokens, role management |
| **Animations** | Framer Motion | Performance-optimized micro-interactions |
| **Deployment** | Vercel, Supabase | Auto-scaling, global CDN, managed infrastructure |

## 📊 Database Schema

### Core Entities
- **Users & Roles**: Student, Admin, Moderator role-based access
- **Exam Taxonomy**: Exams → Subjects → Topics → Questions
- **Question Management**: Multi-choice questions with metadata and versioning
- **Attempt Tracking**: Detailed attempt history and performance analytics
- **AI Metadata**: Source tracking for AI/scraped content with review status

### Key Features
- Row Level Security (RLS) for data protection
- Audit trails for all content changes
- Optional pgvector for semantic search
- Structured tagging and difficulty classification

## 🔧 Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+
- Supabase account
- Vercel account (for deployment)

### Development Setup

1. **Clone and Initialize**
```bash
git clone <repository>
cd StudentsMCQ
npm install
```

2. **Environment Setup**
```bash
cp .env.example .env.local
# Add your Supabase and API keys
```

3. **Database Setup**
```bash
cd db
npx supabase db reset
npx supabase db push
```

4. **Start Development**
```bash
# Terminal 1: Frontend
cd frontend
npm run dev

# Terminal 2: Scrapers
cd scrapers
python -m uvicorn main:app --reload
```

## 🎨 Design System

### Chakra UI Theme
- Custom brand colors and typography
- Responsive breakpoint system
- Dark/light mode support
- Accessibility-compliant components

### Animation Philosophy
- **Micro-interactions**: Subtle hover effects, form feedback
- **High-value moments**: Test completion celebrations, achievement unlocks
- **Performance-first**: Reduced motion preferences, optimized presets

## 📱 Mobile Strategy

### Progressive Web App (PWA)
- Service worker for offline functionality
- App-like installation experience
- Push notifications for engagement
- Responsive design across all devices

### Future App Development
- React Native/Expo ready architecture
- Shared business logic and API layer
- Code reuse between web and mobile platforms

## 🔒 Security

### Authentication & Authorization
- JWT token-based authentication
- Role-based access control (RBAC)
- Row Level Security (RLS) policies
- API rate limiting and abuse prevention

### Data Protection
- Environment variable security
- CORS and security headers
- Input validation and sanitization
- Audit trails for all operations

## 📈 Performance

### Optimization Strategies
- Bundle splitting and code optimization
- Image lazy loading and compression
- CDN integration for static assets
- Database query optimization
- Caching strategies for API responses

### Monitoring
- Real-time performance metrics
- Error tracking with Sentry
- User behavior analytics
- System health monitoring

## 🧪 Testing Strategy

### Comprehensive Testing
- **Unit Tests**: Jest + React Testing Library
- **Integration Tests**: API endpoint testing
- **E2E Tests**: Playwright for user workflows
- **Performance Tests**: Load testing and monitoring
- **Accessibility Tests**: Automated a11y compliance

## 🚀 Deployment

### Production Pipeline
- **Frontend**: Vercel with automatic deployments
- **Database**: Supabase managed PostgreSQL
- **Scrapers**: Railway or Render for Python services
- **CDN**: Vercel Edge Network for global distribution

### Environment Management
- Development, staging, and production environments
- Database migration strategies
- Feature flag management
- Monitoring and alerting setup

## 📚 Contributing

### Development Workflow
1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Run tests (`npm test`)
4. Commit changes (`git commit -m 'Add amazing feature'`)
5. Push to branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

### Code Standards
- TypeScript strict mode
- ESLint + Prettier enforcement
- Husky pre-commit hooks
- Conventional commit messages

## 📋 Exam Coverage

### Initial Focus (Phase 1)
- **SSC Exams**: SSC CGL, CHSL, MTS, JE
- **Banking Exams**: IBPS PO, Clerk, SBI, RBI

### Future Expansion
- UPSC Civil Services
- Railway examinations
- State government exams
- Engineering entrance exams

## 📞 Support

- **Documentation**: [docs/](./docs/)
- **API Reference**: [docs/api.md](./docs/api.md)
- **Contributing Guide**: [CONTRIBUTING.md](./CONTRIBUTING.md)
- **Security**: [SECURITY.md](./SECURITY.md)

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

**Built with ❤️ for students preparing for competitive exams**