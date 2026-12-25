'use client';

import { useState } from 'react';
import { House, Tv, CirclePlay, Layers } from 'lucide-react';

const mediaScreens = [
  { title: 'Home', src: '/apps/streamsetu/mac-home.jpg', description: 'Your library. Your favourites. Where you left off.', icon: House },
  { title: 'Live TV', src: '/apps/streamsetu/mac-live.jpg', description: 'Your channels, organised and ready to play.', icon: Tv },
  { title: 'Movies', src: '/apps/streamsetu/mac-movies.jpg', description: 'Your own film collection, with room to explore.', icon: CirclePlay },
  { title: 'Series', src: '/apps/streamsetu/mac-series.jpg', description: 'Find the next episode. Pick up the story.', icon: Layers },
];
export function StreamCinema() {
  const [active, setActive] = useState(0);
  const screen = mediaScreens[active];
  return <div className="ss-cinema"><div className="ss-player-top"><div className="ss-player-wordmark"><img src="/apps/streamsetu/icon.png" width={25} height={25} alt="" /><span>Stream<span>Setu</span></span></div><div className="ss-player-tabs" role="group" aria-label="Explore actual StreamSetu screens">{mediaScreens.map(({ title, icon: Icon }, index) => <button type="button" key={title} aria-pressed={active === index} onClick={() => setActive(index)}><Icon size={14} /><span>{title}</span></button>)}</div><a href="#download" className="ss-player-get" aria-label="Get StreamSetu"><ArrowDownIcon /></a></div><div className="ss-cinema-screen"><img key={screen.src} src={screen.src} alt={`Actual StreamSetu Mac ${screen.title} screen`} width={1600} height={866} fetchPriority="high" /><div className="ss-cinema-edge" /></div><div className="ss-player-bottom"><div><span className="ss-live-dot" /><span aria-live="polite">{screen.description}</span></div><span>ACTUAL APP SCREENS</span><span className="ss-player-counter">0{active + 1} / 04</span></div><p className="product-demo-caption">Screenshots show a user-provided library. StreamSetu supplies no media content.</p></div>;
}
function ArrowDownIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4" /></svg>; }
