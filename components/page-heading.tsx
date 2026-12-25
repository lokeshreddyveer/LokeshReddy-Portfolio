import { ArrowLeft } from "lucide-react";
import NotesClock from "@/components/notes-clock";

export function PageHeading({ eyebrow, title, intro, back, showClock, quote, sideLabel }: { eyebrow: string; title: string; intro: string; back?: string; showClock?: boolean; quote?: string; sideLabel?: string }) {
  return <header className="page-heading shell">{back && <a href={back} className="text-link"><ArrowLeft size={15}/> Back</a>}{sideLabel && <span className="page-heading-side-label">{sideLabel}</span>}<div className="page-heading-top"><p className="kicker">{eyebrow}</p>{showClock && <><NotesClock />{quote && <p className="notes-hero-quote">{quote}</p>}</>}</div><h1>{title}</h1><p>{intro}</p></header>;
}
