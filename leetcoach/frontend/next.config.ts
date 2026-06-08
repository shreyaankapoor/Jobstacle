import path from 'path';

// Trust corporate root CA (e.g. Cisco Umbrella) for all server-side fetches
process.env.NODE_EXTRA_CA_CERTS = path.join('C:\\college\\certs\\cisco-umbrella-root.pem');

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['res.cloudinary.com', 'html.tailus.io'],
  },
}

module.exports = nextConfig