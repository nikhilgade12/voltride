/** Static export: the whole site is plain files, so Vercel serves it with no server to run. */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};
export default nextConfig;
