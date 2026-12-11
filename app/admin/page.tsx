import '../app/app.css';
import { AdminApp } from '@/components/admin/AdminApp';

export const metadata = { title: 'VoltRide admin', robots: { index: false } };

export default function AdminPage() {
  return <AdminApp />;
}
