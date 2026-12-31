import type { Metadata, Viewport } from 'next'
import Script from 'next/script'
import { Bricolage_Grotesque, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import { SmoothScrollProvider } from '@/components/smooth-scroll-provider'
import { MicroSfxProvider } from '@/components/micro-sfx-provider'
import { CursorAura } from '@/components/cursor-aura'

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-bricolage',
})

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
  title: 'Shivansh Mishra — Java & Full-Stack Engineer',
  description:
    'Portfolio of Shivansh Mishra, a Computer Engineering student (B.E. ’27) specializing in Java backend systems, autonomous AI workflows, cloud-native architecture, and Android engineering.',
  keywords: [
    'Shivansh Mishra',
    'Java Developer',
    'Full-Stack Engineer',
    'Computer Engineering',
    'AI Systems',
    'Backend Developer',
    'Kotlin',
    'AWS',
    'Mumbai',
  ],
  authors: [{ name: 'Shivansh Mishra' }],
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    title: 'Shivansh Mishra — Java & Full-Stack Engineer',
    description:
      'Engineering reliable backend systems, autonomous AI workflows, and production-grade web & mobile applications built on clean architecture.',
    siteName: 'Shivansh Mishra',
    images: [
      {
        url: '/shivansh-photo.jpg',
        width: 1280,
        height: 720,
        alt: 'Shivansh Mishra — Java & Full-Stack Engineer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Shivansh Mishra — Java & Full-Stack Engineer',
    description:
      'Backend systems, autonomous AI workflows, and production-grade web & mobile applications.',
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
    { media: '(prefers-color-scheme: light)', color: '#F5F7FB' },
    { media: '(prefers-color-scheme: dark)', color: '#05070E' },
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
      className={`${bricolage.variable} ${plusJakarta.variable} ${jetbrains.variable}`}
    >
      <body className="bg-canvas text-ink font-sans antialiased overflow-x-clip selection:bg-accent selection:text-white dark:selection:text-[#05070E]">
        <Script id="theme-init" strategy="beforeInteractive">
          {themeInitScript}
        </Script>
        <MicroSfxProvider>
          <CursorAura />
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </MicroSfxProvider>
      </body>
    </html>
  )
}
