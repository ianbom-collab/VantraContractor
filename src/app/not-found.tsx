import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return <main id="main-content" className="not-found section"><div className="container"><p className="eyebrow accent">404</p><h1>Page not found</h1><p>The page you are looking for is not available.</p><Link className="back-link" href="/works"><ArrowLeft size={14} />Back to our work</Link></div></main>;
}
