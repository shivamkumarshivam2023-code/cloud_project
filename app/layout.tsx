import './globals.css';
import Link from 'next/link';
import type { Metadata } from 'next';
export const metadata:Metadata={title:'CloudWise | ABES Cloud Hackathon 2026',description:'Cloud service model advisor, cost estimator and elasticity simulator.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><div className="shell"><header className="topbar"><Link href="/" className="brand"><span className="brandmark">C</span>CloudWise <span className="tag">ABES 2026</span></Link><nav className="nav"><Link href="/">Workspace</Link><Link href="/how-we-decide">How we decide</Link><a href="https://github.com" target="_blank" rel="noreferrer">GitHub ↗</a></nav></header>{children}<footer className="footer"><span>CloudWise · Cloud Hackathon 2026 · Problem 2</span><span>All prices are simulated fictional ABES Cloud rates.</span></footer></div></body></html>}
