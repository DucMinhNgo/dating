import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Dating Planner - Lên Lịch Dating',
  description: 'Chọn lịch và món ăn cho buổi Dating của chúng ta',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
