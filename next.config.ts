import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Lets React's <ViewTransition> animate route changes (project card -> project hero)
    viewTransition: true,
  },
  // Renamed sections: keep old links and search results working
  async redirects() {
    return [
      { source: '/articles', destination: '/writing', permanent: true },
      { source: '/articles/:slug', destination: '/writing/:slug', permanent: true },
      // /lab was renamed to /playground. Only the pages move: static files and the built apps under
      // public/lab keep their /lab/... paths (their builds reference them), so match one level only.
      { source: '/lab', destination: '/playground', permanent: true },
      { source: '/lab/:slug', destination: '/playground/:slug', permanent: true },
    ];
  },
  async rewrites() {
    return {
      // world.willbooth.dev serves the pixel-art town at its root. beforeFiles, because
      // the normal homepage would otherwise match "/" first.
      beforeFiles: [
        { source: '/', has: [{ type: 'host', value: 'world.willbooth.dev' }], destination: '/world' },
      ],
      afterFiles: [
      {
        source: '/lab/sprite-monsters/app',
        destination: '/lab/sprite-monsters/app/index.html',
      },
      {
        source: '/lab/parlay-pilot/app',
        destination: '/lab/parlay-pilot/app/index.html',
      },
      {
        source: '/lab/youtube-tool/app',
        destination: '/youtube-tool/index.html',
      },
      {
        source: '/lab/apex-legends/app',
        destination: '/lab/apex-legends/app/index.html',
      },
      {
        source: '/lab/apex-legends/app/:path*',
        destination: '/lab/apex-legends/app/index.html',
      },
      ],
    };
  },
};

export default nextConfig;
