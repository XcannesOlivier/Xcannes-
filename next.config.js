/** @type {import('next').NextConfig} */
const { i18n } = require("./next-i18next.config");
const { PHASE_DEVELOPMENT_SERVER } = require("next/constants");

const securityHeaders = [
  {
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
  {
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
];

const frameSources = ["'self'"];
if (process.env.MOONPAY_UI_ENABLED === "true") {
  frameSources.push("https://moonpay.com", "https://*.moonpay.com");
}
if (process.env.TOPPER_UI_ENABLED === "true") {
  frameSources.push(
    "https://app.topperpay.com",
    "https://app.sandbox.topperpay.com",
    "https://*.topperpay.com",
  );
}

const framePolicy = {
  key: "Content-Security-Policy",
  value: `frame-src ${frameSources.join(" ")}`,
};

const contactFramePolicy = {
  ...framePolicy,
  value: `${framePolicy.value} https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/`,
};

const serverTranslationFiles = [
  "./public/locales/*/common.json",
  "./public/locales/ar-regional.json",
];

const nextConfig = {
  reactStrictMode: true,
  i18n,
  experimental: {
    externalDir: true,
    // These pages read common.json from disk through serverSideTranslations.
    outputFileTracingIncludes: {
      "/{disclaimer,success,wallet}": serverTranslationFiles,
    },
  },

  // Expose selected non-sensitive flags to the client bundle.
  // (Next.js only exposes env vars to client when declared here or prefixed with NEXT_PUBLIC_.)
  env: {
    MOONPAY_UI_ENABLED: process.env.MOONPAY_UI_ENABLED,
    MOONPAY_STATEMENT_TAG_FALLBACK: process.env.MOONPAY_STATEMENT_TAG_FALLBACK,
    MOONPAY_SELL_STATUS_ENABLED: process.env.MOONPAY_SELL_STATUS_ENABLED,
    TOPPER_UI_ENABLED: process.env.TOPPER_UI_ENABLED,
    RAMP_DEFAULT_PROVIDER: process.env.RAMP_DEFAULT_PROVIDER,
  },

  // ✅ Optimisation des images
  images: {
    // Autoriser toutes les images HTTPS distantes (news, logos, etc.)
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**',
      },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },

  // ✅ Compression pour performance
  compress: true,

  // ✅ Proxy wallet-relay vers le VPS API (permet au PWA sur Vercel d'atteindre le backend)
  async rewrites() {
    const apiUrl = (process.env.NEXT_PUBLIC_XCANNES_API_URL || 'http://localhost:3001').replace(/\/$/, '');
    return [
      // Wallet-app PWA: serve index.html for directory-style URLs
      {
        source: '/wallet-app',
        destination: '/wallet-app/index.html',
      },
      {
        source: '/wallet-relay/:path*',
        destination: `${apiUrl}/wallet-relay/:path*`,
      },
    ];
  },

  // ✅ Headers sécurité pour production
  async headers() {
    return [
      {
        source: "/_next/static/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source:
          "/((?!api|_next/static|_next/image|_next/data|favicon.ico|robots.txt|sitemap.xml).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "no-store, must-revalidate",
          },
        ],
      },
      {
        source: "/:path*",
        headers: [...securityHeaders, framePolicy],
      },
      {
        source: "/contact",
        headers: [contactFramePolicy],
      },
    ];
  },
};

module.exports = (phase) => ({
  ...nextConfig,
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? ".next-dev" : ".next",
});
