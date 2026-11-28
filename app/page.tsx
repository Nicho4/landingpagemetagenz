import { Navbar } from "./components/Navbar";
import { SplashScreen } from "./components/SplashScreen";
import { Hero } from "./components/Hero";
import { AboutUs } from "./components/AboutUs";
import { WhatWeDo } from "./components/WhatWeDo";
import { OurJourney } from "./components/OurJourney";
import { Memories } from "./components/Memories";
import { HighlightReel } from "./components/HighlightReel";
import { DindingKenangan } from "./components/DindingKenangan";
import { Testimonials } from "./components/Testimonials";
import { Connect } from "./components/Connect";
import { FaqSection } from "./components/FaqSection";
import { ServiceCountdown } from "./components/ServiceCountdown";

// Revalidate every 5 minutes so newly approved Dinding Kenangan notes appear without redeploying.
export const revalidate = 300;

const PAPER_GRAIN = `url("data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='4' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>")`;

function PaperTear({
  fill,
  className = "",
}: {
  fill: string;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`absolute left-0 right-0 z-20 pointer-events-none ${className}`}
      style={{ lineHeight: 0 }}
    >
      <svg
        viewBox="0 0 1440 28"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ display: "block", width: "100%", height: "28px" }}
      >
        <path
          d="M0,28 L0,18 Q36,10 72,16 Q108,22 144,14 Q180,6 216,12 Q252,18 288,10
             Q324,2 360,8 Q396,14 432,8 Q468,2 504,9 Q540,16 576,10
             Q612,4 648,11 Q684,18 720,12 Q756,6 792,13 Q828,20 864,13
             Q900,6 936,12 Q972,18 1008,10 Q1044,2 1080,8 Q1116,14 1152,8
             Q1188,2 1224,9 Q1260,16 1296,10 Q1332,4 1368,11 Q1404,18 1440,12
             L1440,28 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}

function WashiMarker({ color = "#D97757" }: { color?: string }) {
  return (
    <div
      aria-hidden="true"
      className="relative z-0 flex justify-center -mt-3 mb-0 pointer-events-none"
    >
      <div
        className="w-20 h-5 opacity-35"
        style={{
          background: color,
          transform: "rotate(-2deg)",
        }}
      />
    </div>
  );
}

export default function Page() {
  return (
    <div className="min-h-screen font-sans selection:bg-[#A84B2E] selection:text-[#FDFBF7] bg-[#FDFBF7] overflow-x-clip">
      <a href="#main-content" className="skip-link">
        Lewati ke konten utama
      </a>

      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          zIndex: 5,
          opacity: 0.04,
          backgroundImage: PAPER_GRAIN,
          backgroundSize: "200px 200px",
        }}
      />

      {/* Shared SVG grain filters referenced by cards and the dark film frame. */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <filter id="paper-grain-dark">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.03 0"
          />
        </filter>
        <filter id="paper-grain-light">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix
            in="noise"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.045 0"
          />
        </filter>
      </svg>

      <SplashScreen />
      <Navbar />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <div id="hero" className="relative">
          <Hero />
          <PaperTear fill="#FDFBF7" className="-bottom-1" />
        </div>

        <div id="about">
          <AboutUs />
        </div>

        <WashiMarker />
        <div id="program">
          <WhatWeDo />
        </div>

        <WashiMarker color="#B8A389" />
        <div id="journey" className="relative">
          <OurJourney />
          <PaperTear fill="#FDFBF7" className="-bottom-1" />
        </div>

        <div id="memories">
          <Memories />
        </div>

        <div id="highlight">
          <HighlightReel />
        </div>

        <div id="testimoni">
          <Testimonials />
        </div>

        <div id="connect">
          <Connect />
        </div>

        <div id="dinding">
          <DindingKenangan />
        </div>

        <div id="faq">
          <FaqSection />
        </div>

        <div id="countdown" className="relative">
          <div
            aria-hidden="true"
            className="absolute -top-1 left-0 right-0 z-20 pointer-events-none rotate-180"
            style={{ lineHeight: 0 }}
          >
            <svg
              viewBox="0 0 1440 28"
              preserveAspectRatio="none"
              xmlns="http://www.w3.org/2000/svg"
              style={{ display: "block", width: "100%", height: "28px" }}
            >
              <path
                d="M0,28 L0,18 Q36,10 72,16 Q108,22 144,14 Q180,6 216,12 Q252,18 288,10
                   Q324,2 360,8 Q396,14 432,8 Q468,2 504,9 Q540,16 576,10
                   Q612,4 648,11 Q684,18 720,12 Q756,6 792,13 Q828,20 864,13
                   Q900,6 936,12 Q972,18 1008,10 Q1044,2 1080,8 Q1116,14 1152,8
                   Q1188,2 1224,9 Q1260,16 1296,10 Q1332,4 1368,11 Q1404,18 1440,12
                   L1440,28 Z"
                fill="#140E0A"
              />
            </svg>
          </div>

          <ServiceCountdown />
        </div>
      </main>
    </div>
  );
}
