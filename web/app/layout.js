import './globals.css';

export const metadata = {
  title: 'Scholarly School Management',
  description: 'School management dashboard built with Next.js and Tailwind CSS.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
