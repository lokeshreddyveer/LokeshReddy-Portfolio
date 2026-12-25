import updates from './product-content/updates.json';
import browserGuide from './product-content/browsersetu.json';
import streamGuide from './product-content/streamsetu.json';
import vayuGuide from './product-content/vayusetu.json';
/** Verified public app facts. Downloads are pinned to inspected GitHub release assets.
 * Update this catalog when publishing a release; no visitor-side GitHub polling. */
export type AppDownload = { platform: string; version?: string; label: string; href?: string; detail: string; sha256?: string; steps: string[] };
export type IndependentApp = {
  slug: string; name: string; kind: string; tagline: string; summary: string; seoDescription: string; status: string;
  icon: string; accent: string; repo: string; release: string; stack: string[]; platforms: string[];
  highlights: { title: string; text: string }[];
  architecture: { name: string; detail: string }[];
  decisions: { title: string; text: string }[];
  privacy: string; limitations: string[]; downloads: AppDownload[];
  evidence: { label: string; href: string }[];
};
const github = 'https://github.com/lokeshreddyveer';
export const independentApps: IndependentApp[] = [
  {
    slug: 'streamsetu', name: 'StreamSetu', kind: 'Native media player', tagline: 'Your streams. One home.',
    summary: 'A native home for your playlists, media servers, and local videos. Built for the remote in your hand, the phone in your pocket, and the Mac on your desk.',
    seoDescription: 'StreamSetu plays your own live TV, movies and series. Explore franchise timelines, local search, platform features, screenshots, setup and downloads.',
    status: 'Available to download', icon: '/apps/streamsetu/icon.png', accent: '#a9d7bd',
    repo: `${github}/streamsetu`, release: `${github}/streamsetu/releases/tag/2026.10.14.2`,
    stack: ['SwiftUI', 'Kotlin', 'Jetpack Compose', 'SQLite', 'AVPlayer', 'Media3 / ExoPlayer', 'mpv'],
    platforms: ['Mac', 'iPhone & iPad', 'Android', 'Fire TV & Android TV'],
    highlights: [
      { title: 'Bring your own library', text: 'Connect M3U, Xtream Codes, Jellyfin, Emby, Plex, and more. Browse your connections together without signing up for a StreamSetu account.' },
      { title: 'Pick up where you paused', text: 'Continue Watching, favourites, collections, and remembered audio and subtitle choices keep your library familiar.' },
      { title: 'Find it without a round trip', text: 'Search channels, films, series, and the guide on your device. Local search works offline; playback still needs access to the source.' },
      { title: 'A player with room to adjust', text: 'Choose audio and subtitles, tune timing, inspect playback statistics, or watch multiple channels. Available controls depend on the platform and playback engine.' },
    ],
    architecture: [
      { name: 'Your sources', detail: 'Playlists, media servers, guide data, local files' },
      { name: 'Local catalog', detail: 'Source adapters, SQLite, search and library state' },
      { name: 'Native interface', detail: 'Desktop, touch, and remote navigation' },
      { name: 'Playback engines', detail: 'AVPlayer or ExoPlayer, with mpv support' },
    ],
    decisions: [
      { title: 'Native where interaction matters', text: 'SwiftUI on Apple devices and Kotlin / Compose on Android allow distinct desktop, touch, and television layouts instead of stretching one interface across every screen.' },
      { title: 'Playback is a capability boundary', text: 'Apple uses AVPlayer and mpv; Android uses ExoPlayer and mpv. AirPlay and Apple Picture in Picture depend on AVPlayer, so the page makes those limits explicit.' },
      { title: 'Your library is the starting point', text: 'Catalogs and viewing state live locally. Optional iCloud sync connects Apple devices; external artwork, subtitles, and trailer services have their own data flows.' },
    ],
    privacy: 'No StreamSetu account or advertising. Your library is stored locally. Automatic playback-error reports are enabled by default in the documented Mac implementation and can be switched off in Settings → Send Feedback. Optional sync and metadata services also send data as described in the app privacy policy.',
    limitations: ['A player only: no channels, films, subscriptions, or content are supplied. Bring sources you are entitled to use.', 'iPhone and iPad distribution is through TestFlight. Windows is not released.', 'Platform features differ. Picture in Picture and AirPlay on Apple require an AVPlayer-compatible stream.'],
    downloads: [
      { platform: 'Mac', version: '2.6.0', label: 'Download for Mac', href: `${github}/streamsetu/releases/download/2026.10.14.2/StreamSetu-2.6.0.dmg`, detail: 'Apple silicon & Intel · macOS 14+', sha256: '043bb0f0c3b6692eef7a1215607e10c00bf4b80120be57a9447c5be47316cd08', steps: ['Download the DMG and open it.', 'Move StreamSetu to Applications, then open it.', 'Add your own playlist, media server, or local video.'] },
      { platform: 'iPhone & iPad', version: '0.7.0', label: 'Open TestFlight', href: 'https://testflight.apple.com/join/wYZ3vysQ', detail: 'iOS 18+ · TestFlight beta · availability depends on open places', steps: ['Open the invitation on your iPhone or iPad.', 'Install TestFlight if prompted, then accept the invitation.', 'Install StreamSetu and connect your own library.'] },
      { platform: 'Android', version: '0.11.0', label: 'Download Android APK', href: `${github}/streamsetu/releases/download/2026.10.14.2/StreamSetu-Android-0.11.0.apk`, detail: 'Phone & tablet · Android 5.1+', sha256: 'c12dabf8ccc0d45a805ce8c5504e2fd120f72e683688617b9098bde0dc734675', steps: ['Download the APK on your phone or tablet.', 'Allow installation from your browser or Files app when Android asks.', 'Open the app and add your own library.'] },
      { platform: 'Fire TV & Android TV', version: '0.11.0', label: 'Download TV APK', href: `${github}/streamsetu/releases/download/2026.10.14.2/StreamSetu-FireTV-0.11.0.apk`, detail: 'Remote interface · Android 5.1+', sha256: 'c12dabf8ccc0d45a805ce8c5504e2fd120f72e683688617b9098bde0dc734675', steps: ['Enable Install unknown apps for your chosen downloader in the TV settings.', 'Use the TV APK link above in your downloader and install it.', 'Open StreamSetu from your apps and add your own source.'] },
    ],
    evidence: [{ label: 'Feature matrix & source', href: `${github}/streamsetu#readme` }, { label: 'Release notes & checksums', href: `${github}/streamsetu/releases/tag/2026.10.14.2` }, { label: 'App privacy policy', href: `${github}/streamsetu/blob/main/web/content/legal/privacy.md` }],
  },
  {
    slug: 'browsersetu', name: 'BrowserSetu', kind: 'Native web browser', tagline: 'A little more room for the web.',
    summary: 'A native WebKit browser for Mac, iPhone, and iPad. Shape your tabs, separate your profiles, and keep useful research close, with a small Rust core underneath.',
    seoDescription: 'Explore BrowserSetu build 12: native layouts, resource profiles, session recovery, privacy, search, PDFs, real screenshots and Apple-platform downloads.',
    status: 'Release candidate', icon: '/apps/browsersetu/icon.png', accent: '#b3c9ee',
    repo: `${github}/browsersetu`, release: `${github}/browsersetu/releases/tag/v0.3.3`,
    stack: ['SwiftUI', 'WebKit', 'Rust', 'UniFFI', 'SQLite', 'SetuPrivacyKit'],
    platforms: ['Mac', 'iPhone & iPad'],
    highlights: [
      { title: 'Make space for how you browse', text: 'Mac layouts, workspaces, nested groups, linked split scrolling and session checkpoints help organise and recover your browsing.' },
      { title: 'Give quiet tabs a rest', text: 'Balanced, Performance, Memory Saver, Battery Saver and Custom profiles release eligible tabs, with explicit protections for active and pinned pages.' },
      { title: 'Keep boundaries visible', text: 'Profiles, private tabs, site permissions, content blocking, and extension permissions make control part of the browsing experience.' },
      { title: 'Keep the useful parts', text: 'Reading lists, research collections, highlights, notes, and local search help turn a session of open tabs into something you can return to.' },
    ],
    architecture: [
      { name: 'Native shell', detail: 'SwiftUI layouts, tabs, workspaces, and page tools' },
      { name: 'Engine contract', detail: 'Navigation, permissions, lifecycle, and events' },
      { name: 'System WebKit', detail: 'Page rendering and supported web extensions' },
      { name: 'Rust core & storage', detail: 'Policy logic, UniFFI, and per-profile SQLite' },
    ],
    decisions: [
      { title: 'Use the system web engine', text: 'WebKit supplies rendering on both Apple platforms. The engine contract separates browser interaction from rendering details. No Chrome-style site-isolation claim is made.' },
      { title: 'A small core with explicit rules', text: 'Rust handles domain logic and storage behind UniFFI. Navigation policy and profile boundaries are explicit, while the platform shell owns native interaction.' },
      { title: 'Keep evidence beside the feature', text: 'The repository distinguishes checked, built, and parked capabilities. A compiled feature is not presented as proof of real-device reliability.' },
    ],
    privacy: 'The repository documents no browser accounts, analytics, or telemetry. Websites still receive normal browsing traffic. Search suggestions, list updates, extension downloads, password-leak checks, updates, and opt-in sync have documented network flows. See the data-flow documentation for the boundaries.',
    limitations: ['Release candidate in production hardening. Real-device sync, accessibility, and other release gates are still open.', 'WebKit extension compatibility varies. Chrome Web Store installation does not imply every extension works; native messaging is parked.', 'Passkeys are not available. iPhone and iPad TestFlight access is by invitation; no Windows, Android, or Linux release exists.', 'Performance measurements are scoped to specific tests and exclude WebKit page-process memory. No Safari comparison or battery advantage is established.'],
    downloads: [
      { platform: 'Mac', version: '0.3.3 · build 12', label: 'Download for Mac', href: `${github}/browsersetu/releases/download/v0.3.3/BrowserSetu-0.3.3.dmg`, detail: 'Apple silicon · macOS 14+ · release candidate', sha256: '3f87e6d29a8da5298d30e9d9b94723fb9d1c850cd669bcce9baac1a973bce2c4', steps: ['Download the signed and notarized DMG.', 'Move BrowserSetu to Applications, then open it.', 'Use the first-run setup to choose your layout, search engine, and protections.'] },
      { platform: 'iPhone & iPad', version: '0.3.3 · build 12', label: 'Request an invitation', href: 'https://lokeshreddy.dev/contact', detail: 'iOS 17+ · TestFlight by invitation', steps: ['Request a BrowserSetu TestFlight invitation through the contact page.', 'After receiving an invitation, open it on your device in TestFlight.', 'Install the beta and review the documented limitations.'] },
    ],
    evidence: [{ label: 'Build 12 additions & limits', href: `${github}/browsersetu/blob/main/docs/releases/0.3.3-build-12.md` }, { label: 'Capabilities & verification', href: `${github}/browsersetu/blob/main/docs/capabilities.md` }, { label: 'Release criteria', href: `${github}/browsersetu/blob/main/docs/RELEASE-BAR.md` }, { label: 'Data flows', href: `${github}/browsersetu/blob/main/docs/privacy/DATA-FLOW.md` }, { label: 'Performance scope', href: `${github}/browsersetu/blob/main/docs/performance.md` }, { label: 'Source-use terms', href: `${github}/browsersetu#licence` }],
  },
  {
    slug: 'vayusetu', name: 'VayuSetu', kind: 'Network control & privacy', tagline: 'Your network. Your control.',
    summary: 'A native VPN client, encrypted DNS app, Safari ad blocker, and Mac network filter. Bring your own server and see what the system actually observed.',
    seoDescription: 'Explore VayuSetu for Mac and iPhone: bring-your-own VPN, encrypted DNS, Safari blocking, Mac network filtering, evidence-based checks, privacy, and limits.',
    status: 'Mac 1.0 · iPhone submitted', icon: '/apps/vayusetu/icon.png', accent: '#73d6c2',
    repo: `${github}/vayusetu`, release: `${github}/vayusetu/releases/tag/v1.0-mac-build17`,
    stack: ['SwiftUI', 'Network Extension', 'NEFilterDataProvider', 'WireGuard', 'DNS-over-HTTPS', 'DNS-over-TLS', 'Keychain'],
    platforms: ['Mac', 'iPhone'],
    highlights: [
      { title: 'Bring your own tunnel', text: 'Import WireGuard files, text or QR codes, configure WireGuard manually, or add IKEv2/IPsec. VayuSetu does not sell VPN service or run VPN servers.' },
      { title: 'Three protections, one view', text: 'Run VPN, encrypted DNS, and Safari content blocking alone or together, with live status and evidence for each layer.' },
      { title: 'Check what happened', text: 'Tunnel health, handshake, public IP, DNS reachability, resolver, blocked-domain, speed, quality, traffic, and adblock checks explain what the app observed.' },
      { title: 'Filter Mac network context', text: 'The Mac Network page can inspect app, signer, parent process, destination, port, and protocol without reading traffic contents, with modes, lists, schedules, and expirations.' },
    ],
    architecture: [
      { name: 'Protection controls', detail: 'VPN, encrypted DNS, Safari blockers, Privacy Lock' },
      { name: 'Tunnel runtime', detail: 'WireGuard Apple adapter / wireguard-go and native IKEv2' },
      { name: 'Filter system extension', detail: 'NEFilterDataProvider, XPC checks, rules, lists and modes' },
      { name: 'Evidence layer', detail: 'Checks, status, history, local settings and transparent limits' },
    ],
    decisions: [
      { title: 'Bring your own server', text: 'The product controls the client experience while the user supplies a WireGuard or IKEv2 endpoint.' },
      { title: 'Evidence before certainty', text: 'Checks report observations and their limits instead of claiming that a tunnel proves every packet is protected.' },
      { title: 'Separate system responsibilities', text: 'VPN, DNS, Safari blockers, and Mac network filtering use platform extensions with explicit boundaries.' },
    ],
    privacy: 'No VayuSetu account, analytics, tracking, or VayuSetu servers. Profiles, keys, and settings stay local, with credentials in Keychain. Network contacts are limited to configured VPN/DNS services, enabled list sources, and services requested by checks such as public-IP, speed, RIPEstat, and adblock tests.',
    limitations: ['VayuSetu is not a VPN provider; you need your own server. OpenVPN and certificate-based IKEv2 are unsupported.', 'Privacy Lock is not an absolute kill switch, resolver traffic can have documented tradeoffs, and Safari blockers only affect Safari.', 'The Mac filter is an app-level context filter, not a packet inspector. It can be switched off and has not had heavy traffic validation or an independent security audit.', 'Mac 1.0 is signed, notarized, and stapled. The iPhone build was submitted but is blocked by the organization developer-account requirement.'],
    downloads: [
      { platform: 'Mac', version: '1.0 · build 17', label: 'Download for Mac', href: `${github}/vayusetu/releases/download/v1.0-mac-build17/VayuSetu-1.0-17-macOS.dmg`, detail: 'Apple silicon & Intel · macOS 14+ · signed, notarized, stapled', sha256: '8e7c62b01d98299f848ce04932b43b3f08e06892994799ffb978109ef5f4c1b0', steps: ['Download the signed DMG and open it.', 'Move VayuSetu to Applications, then open it.', 'Add your own WireGuard or IKEv2 profile and choose the protections to enable.'] },
      { platform: 'iPhone', version: 'Submitted', label: 'See iPhone release status', href: `${github}/vayusetu#readme`, detail: 'iOS 17+ · App Review pending organization-account requirement', steps: ['Read the current iPhone release status in the repository.', 'When available, install through the official App Store or TestFlight flow.', 'Add your own profile and review the protection and privacy settings.'] },
    ],
    evidence: [{ label: 'Feature guide & source', href: `${github}/vayusetu#readme` }, { label: 'Mac 1.0 release & checksum', href: `${github}/vayusetu/releases/tag/v1.0-mac-build17` }, { label: 'Screenshots and product notes', href: `${github}/vayusetu/tree/main/assets/screenshots` }],
  },
];
export const appBySlug = (slug: string) => independentApps.find((app) => app.slug === slug);
const guideFor = (slug: string) => slug === 'browsersetu' ? browserGuide : slug === 'vayusetu' ? vayuGuide : streamGuide;
export const appsKnowledge = independentApps.map((app) => `${app.name}: ${app.kind}. ${app.summary} Status: ${app.status}. Current highlights: ${updates[app.slug as keyof typeof updates].cards.map(card => `${card.title}: ${card.text}`).join(" ")}. Platforms: ${app.platforms.join(', ')}. Feature guide chapters: ${guideFor(app.slug).chapters.map(chapter => chapter.title).join("; ")}. Stack: ${app.stack.join(', ')}. Privacy: ${app.privacy} Limits: ${app.limitations.join(' ')}. Downloads: ${app.downloads.map(d => `${d.platform} ${d.version || ''}: ${d.href || 'not released'}`).join('; ')}. Page: https://lokeshreddy.dev/apps/${app.slug}. Source: ${app.repo}.`).join('\n');
