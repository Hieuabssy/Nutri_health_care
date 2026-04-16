/** @type {import('next').NextConfig} */
const nextConfig = {
    logging: {
        fetches: {
            fullUrl: true,
        },
    },
    experimental: {
        // Thêm dòng này để cho phép IP từ Docker/WSL/LAN truy cập
        allowedDevOrigins: ['http://172.30.0.1:3000'],
    },
};
module.exports = nextConfig;
