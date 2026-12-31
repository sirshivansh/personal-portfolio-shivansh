import type { Metadata, Viewport } from 'next'
import { JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import { SmoothScrollProvider } from '@/components/smooth-scroll-provider'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-jetbrains',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://personal-portfolio-shivansh.vercel.app'),
  title: "Shivansh Mishra — Full-Stack, Backend & AI Systems Engineer",
  description:
    'Portfolio of Shivansh Mishra, B.E. Computer Engineering (’27) designing fault-tolerant backend APIs, deterministic AI workflows, and interactive web applications using TypeScript, Java, Python, and PostgreSQL.',
  keywords: [
    'Shivansh Mishra',
    'Full-Stack Engineer',
    'Backend Engineer',
    'AI Systems Engineer',
    'TypeScript',
    'Java',
    'Python',
    'PostgreSQL',
    'Mumbai',
  ],
  authors: [{ name: 'Shivansh Mishra' }],
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    title: "Shivansh Mishra — Full-Stack, Backend & AI Systems Engineer",
    description:
      'Fault-tolerant backend APIs, deterministic AI workflows, and interactive web applications using TypeScript, Java, Python, and PostgreSQL.',
    siteName: 'Shivansh Mishra',
    images: [
      {
        url: '/shivansh-photo.jpg',
        width: 1280,
        height: 720,
        alt: 'Shivansh Mishra — Full-Stack, Backend & AI Systems Engineer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: "Shivansh Mishra — Full-Stack, Backend & AI Systems Engineer",
    description:
      'Fault-tolerant backend APIs, deterministic AI workflows, and interactive web applications.',
    images: ['/shivansh-photo.jpg'],
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/icon-dark-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FBFBFD' },
    { media: '(prefers-color-scheme: dark)', color: '#09090B' },
  ],
}

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('portfolio-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrains.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="bg-canvas text-ink font-sans antialiased overflow-x-clip selection:bg-accent selection:text-white dark:selection:text-[#09090B]">
        <SmoothScrollProvider>{children}</SmoothScrollProvider>
      </body>
    </html>
  )
}
