import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'EMS Dashboard',
    short_name: 'EMS Dashboard',
    description: '',
    start_url: '/',
    display: 'standalone',
    background_color: '#ffffff',
    theme_color: '#000000',
    icons: [
      {
        src: 'AppLogo.png',
        sizes: '256x256',
        type: 'image/png',
      },
    ],
  }
}
