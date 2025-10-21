import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import { Providers } from './providers'

// Font configurations
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

// PWA metadata
export const metadata: Metadata = {
  title: {
    default: 'StudentsMCQ - Interactive MCQ Platform',
    template: '%s | StudentsMCQ'
  },
  description: 'Modern, interactive Multiple Choice Question platform for competitive exam preparation with engaging UI, AI-powered content, and comprehensive analytics.',
  keywords: [
    'MCQ', 'Multiple Choice Questions', 'Competitive Exams', 'SSC', 'Banking', 'UPSC',
    'Online Test', 'Practice Questions', 'Exam Preparation', 'Study Platform'
  ],
  authors: [{ name: 'StudentsMCQ Team' }],
  creator: 'StudentsMCQ',
  publisher: 'StudentsMCQ',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
    siteName: 'StudentsMCQ',
    title: 'StudentsMCQ - Interactive MCQ Platform',
    description: 'Modern, interactive Multiple Choice Question platform for competitive exam preparation',
    images: [
      {
        url: '/images/og-image.png',
        width: 1200,
        height: 630,
        alt: 'StudentsMCQ - Interactive MCQ Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'StudentsMCQ - Interactive MCQ Platform',
    description: 'Modern, interactive Multiple Choice Question platform for competitive exam preparation',
    images: ['/images/twitter-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  ...(process.env.GOOGLE_VERIFICATION_TOKEN && {
    verification: {
      google: process.env.GOOGLE_VERIFICATION_TOKEN,
    },
  }),
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'StudentsMCQ',
  },
  other: {
    'msapplication-TileColor': '#0073E6',
    'theme-color': '#0073E6',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0073E6' },
    { media: '(prefers-color-scheme: dark)', color: '#005BB3' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: 'cover',
}

interface RootLayoutProps {
  children: React.ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html 
      lang="en" 
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Preconnect to external domains for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://lcnjjcdxelwzgvqpqakd.supabase.co" />
        
        {/* Favicons and app icons */}
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/favicon-16x16.png" />
        <link rel="mask-icon" href="/icons/safari-pinned-tab.svg" color="#0073E6" />
        <link rel="shortcut icon" href="/favicon.ico" />
        
        {/* PWA meta tags */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="StudentsMCQ" />
        <meta name="application-name" content="StudentsMCQ" />
        <meta name="msapplication-config" content="/icons/browserconfig.xml" />
        <meta name="msapplication-starturl" content="/" />
        
        {/* Performance and preload hints */}
        <link rel="dns-prefetch" href="https://lcnjjcdxelwzgvqpqakd.supabase.co" />
        <link rel="preload" href="/fonts/inter-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        
        {/* Security headers */}
        <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
        <meta httpEquiv="Referrer-Policy" content="strict-origin-when-cross-origin" />
        <meta httpEquiv="Permissions-Policy" content="camera=(), microphone=(), geolocation=()" />
      </head>
      <body>
        {/* Global loading indicator */}
        <div id="global-loading" className="fixed inset-0 z-50 hidden">
          <div className="flex items-center justify-center min-h-screen bg-white bg-opacity-80">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
          </div>
        </div>
        
        {/* Main application */}
        <Providers>
          {children}
        </Providers>
        
        {/* Skip to main content for accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-brand-500 text-white px-4 py-2 rounded-md z-50"
        >
          Skip to main content
        </a>
      </body>
    </html>
  )
}