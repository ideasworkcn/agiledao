import withBundleAnalyzer from '@next/bundle-analyzer';

/** @type {import('next').NextConfig} */
const nextConfig = {
    assetPrefix: '',
    basePath: '',
    trailingSlash: false, // 禁用尾部斜杠
    experimental: {
        forceSwcTransforms: true,
    },
    webpack: (config) => {
        config.optimization.splitChunks = false;
        return config;
    }
};

// 使用 withBundleAnalyzer 包装配置
export default withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true'
})(nextConfig);
