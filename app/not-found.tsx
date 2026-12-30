import { ArrowRight } from "lucide-react";
import Robot from "@/components/journey/robot";
export const metadata = {
  title: { absolute: "Page not found | Lokesh Reddy V" },
  robots: { index: false, follow: true },
  alternates: { canonical: null },
};

export default function NotFound(){return <main className="not-found shell"><Robot /><p className="kicker">ERROR / 404</p><h1>You walked off the map.</h1><p>There’s nothing at this address. Head back to the start.</p><a href="/" className="button">Back to the start <ArrowRight/></a></main>}
