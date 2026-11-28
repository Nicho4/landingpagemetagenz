import type { Metadata, Viewport } from "next";
import {
  Fraunces,
  Plus_Jakarta_Sans,
  Lora,
  Caveat,
} from "next/font/google";
import { BackgroundMusicProvider } from "./components/BackgroundMusicContext";
import SmoothScroll from "./components/SmoothScroll";
import "./globals.css";

const SITE_URL = "https://metagenzbukitcarmel.vercel.app";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FDFBF7",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "MetaGenz Bukit Carmel",
  title: {
    default: "MetaGenz Surabaya: Youth GBT Bukit Carmel (Ibadah Sabtu)",
    template: "%s | MetaGenz Bukit Carmel",
  },
  description:
    "Komunitas youth GBT Bukit Carmel Surabaya. Ibadah pemuda setiap Sabtu pukul 18.30 WIB di Jl. Kupang Jaya No.102, small group, galeri, dan Dinding Kenangan.",
  authors: [{ name: "MetaGenz Bukit Carmel" }],
  creator: "MetaGenz Bukit Carmel",
  publisher: "MetaGenz Bukit Carmel",
  category: "Community",
  formatDetection: {
    telephone: false,
    email: false,
    address: false,
  },
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: "MetaGenz Surabaya: Youth GBT Bukit Carmel",
    description:
      "Komunitas youth GBT Bukit Carmel Surabaya. Ibadah pemuda setiap Sabtu pukul 18.30 WIB di Jl. Kupang Jaya No.102, small group, dan event Gen Z.",
    url: SITE_URL,
    siteName: "MetaGenz Bukit Carmel",
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: "/Images/hero.webp",
        width: 1200,
        height: 630,
        alt: "Kebersamaan komunitas youth MetaGenz GBT Bukit Carmel Surabaya",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "MetaGenz Surabaya: Youth GBT Bukit Carmel",
    description:
      "Ibadah pemuda setiap Sabtu pukul 18.30 WIB di GBT Bukit Carmel, Jl. Kupang Jaya No.102, Surabaya.",
    images: ["/Images/hero.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
};

// Unified @graph structured data for Google Search, Schema.org, and AI answer engines.
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Church",
      "@id": `${SITE_URL}/#church`,
      name: "GBT Bukit Carmel",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Jl. Kupang Jaya No.102, Simomulyo, Kec. Sukomanunggal",
        addressLocality: "Surabaya",
        addressRegion: "Jawa Timur",
        postalCode: "60281",
        addressCountry: "ID",
      },
      hasMap: "https://maps.app.goo.gl/YZFLxaPUyzh1UWrT8?g_st=aw",
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: "https://schema.org/Saturday",
          opens: "18:00",
          closes: "20:00",
        },
      ],
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "MetaGenz Bukit Carmel",
      alternateName: ["MetaGenz", "Metanoia Generationz", "Youth GBT Bukit Carmel"],
      url: SITE_URL,
      logo: `${SITE_URL}/Images/hero.webp`,
      image: `${SITE_URL}/Images/hero.webp`,
      foundingDate: "2021-12-11",
      description:
        "MetaGenz adalah komunitas youth GBT Bukit Carmel di Surabaya dengan ibadah pemuda setiap Sabtu pukul 18.30 WIB (opengate 18.00 WIB), small group, dan kegiatan Gen Z.",
      parentOrganization: {
        "@id": `${SITE_URL}/#church`,
      },
      location: {
        "@id": `${SITE_URL}/#church`,
      },
      areaServed: {
        "@type": "City",
        name: "Surabaya",
      },
      sameAs: ["https://www.instagram.com/metagenz/"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "MetaGenz Bukit Carmel",
      alternateName: ["MetaGenz", "metagenzbukitcarmel.vercel.app"],
      url: SITE_URL,
      inLanguage: "id-ID",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: "MetaGenz Surabaya: Youth GBT Bukit Carmel (Ibadah Sabtu)",
      description:
        "Komunitas youth GBT Bukit Carmel Surabaya. Ibadah pemuda setiap Sabtu pukul 18.30 WIB di Jl. Kupang Jaya No.102, small group, galeri, dan Dinding Kenangan.",
      inLanguage: "id-ID",
      dateModified: "2026-11-27",
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      about: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "VideoObject",
      "@id": `${SITE_URL}/#highlight-reel`,
      name: "Highlight Reel Youth Camp 2026 MetaGenz",
      description:
        "Cuplikan 47 detik kebersamaan Youth Camp 2026 komunitas youth MetaGenz GBT Bukit Carmel Surabaya.",
      thumbnailUrl: "https://img.youtube.com/vi/6AsZGKh5qcw/hqdefault.jpg",
      embedUrl: "https://www.youtube.com/embed/6AsZGKh5qcw",
      contentUrl: "https://youtu.be/6AsZGKh5qcw",
      duration: "PT47S",
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: [
        {
          "@type": "Question",
          name: "Kapan dan di mana ibadah youth MetaGenz diadakan?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Ibadah youth MetaGenz diadakan setiap hari Sabtu pukul 18.30 WIB dengan opengate pukul 18.00 WIB di GBT Bukit Carmel, Jl. Kupang Jaya No.102, Simomulyo, Kec. Sukomanunggal, Surabaya.",
          },
        },
        {
          "@type": "Question",
          name: "Apakah boleh datang sendiri atau baru pertama kali ke MetaGenz?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Boleh. Kamu bisa datang sendiri maupun mengajak teman tanpa harus sudah mengenal siapa pun sebelumnya. Tim dan jemaat MetaGenz siap menyambut dari pintu masuk saat opengate pukul 18.00 WIB.",
          },
        },
        {
          "@type": "Question",
          name: "Siapa saja yang bisa ikut komunitas MetaGenz?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "MetaGenz terbuka bagi generasi muda dan Gen Z di Surabaya, baik pelajar, mahasiswa, maupun pekerja muda yang ingin bertumbuh dalam iman dan menemukan komunitas yang mendukung.",
          },
        },
        {
          "@type": "Question",
          name: "Apakah ibadah Sabtu MetaGenz perlu mendaftar atau berbayar?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Ibadah rutin Sabtu MetaGenz gratis dan tidak memerlukan pendaftaran sebelumnya. Kamu cukup langsung hadir di GBT Bukit Carmel, Jl. Kupang Jaya No.102, Surabaya.",
          },
        },
        {
          "@type": "Question",
          name: "Bagaimana cara ikut Small Group atau menghubungi pengurus MetaGenz?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Kamu bisa langsung berkenalan dengan pengurus setelah ibadah Sabtu selesai atau mengirim pesan langsung lewat Instagram resmi @metagenz.",
          },
        },
      ],
    },
  ],
};

// Escape `<` so JSON-LD strings cannot prematurely close the script element.
const serializedStructuredData = JSON.stringify(structuredData).replace(/</g, "\\u003c");

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fraunces.variable} ${plusJakartaSans.variable} ${lora.variable} ${caveat.variable}`}
    >
      <head>
        <link rel="alternate" type="text/plain" href="/llms.txt" title="MetaGenz LLMs Summary" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializedStructuredData }}
        />
      </head>
      <body className="antialiased bg-[#FDFBF7] text-[#1C1917]">
        <BackgroundMusicProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </BackgroundMusicProvider>
      </body>
    </html>
  );
}
