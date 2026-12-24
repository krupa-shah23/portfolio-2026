import { Tektur } from 'next/font/google';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import './portfolio.css';

const tektur = Tektur({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-display' });

const title = 'Krupa Shah | Full-Stack & AI Developer';
const description = 'Computer Engineering student in Mumbai building reliable backends and AI. Zoom from the Milky Way to the studio.';

// The preview shown when the link is shared. Its picture is app/opengraph-image.jpg.
export const metadata = {
  metadataBase: new URL('https://krupa-shah-portfolio.vercel.app'),
  title,
  description,
  openGraph: { title, description, url: '/', siteName: 'Krupa Shah', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={tektur.variable}>
      <body>{children}</body>
    </html>
  );
}
