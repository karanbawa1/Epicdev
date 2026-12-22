import './globals.css';
import { services, site } from '../content/site';

export const metadata = {
  title: site.title,
  description: site.description,
  ...(site.url && { metadataBase: new URL(site.url), alternates: { canonical: '/' } }),
  openGraph: { title: site.title, description: site.description, type: 'website', siteName: site.name },
};
export const viewport = { themeColor: '#0A0A0B', colorScheme: 'dark' };

const schema = {
  '@context': 'https://schema.org',
  '@type': 'ProfessionalService',
  name: site.name,
  description: site.description,
  ...(site.url && { url: site.url }),
  ...(site.email && { email: site.email }),
  ...(site.phone && { telephone: site.phone }),
  founder: { '@type': 'Person', name: site.founder },
  sameAs: Object.values(site.socials).filter(Boolean),
  makesOffer: services.map((s) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: s.name, description: s.desc } })),
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {site.avatarModel && <link rel="preload" href={site.avatarModel} as="fetch" crossOrigin="anonymous" />}
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
      </body>
    </html>
  );
}
