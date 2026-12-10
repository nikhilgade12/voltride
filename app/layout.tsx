import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'VoltRide | Your electric office commute',description:'Proposed shared electric office commutes in Hyderabad.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
