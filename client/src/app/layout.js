import './globals.css';
import SiteShell from '@/components/SiteShell';

export const metadata = {
  title: 'Evento — Discover, Plan & Book Unforgettable Events',
  description:
    'Discover curated events, customize your event requirements, manage bookings, and get 24/7 support with Evento.',
};

const themeInitScript = `
(function(){
  try {
    var saved = localStorage.getItem('evento_theme');
    var dark = saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  } catch (e) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased">
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
