import './globals.css';

export const metadata = {
  title: 'Scholarly School Management',
  description: 'School management dashboard built with Next.js and Tailwind CSS.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="min-h-screen font-sans antialiased">
        <div className="min-h-screen">{children}</div>
      </body>
    </html>
  );
}
