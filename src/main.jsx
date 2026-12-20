import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { NAV_GROUPS, NOTION_LINKS, TRIP_CONFIG, WEEK_ONE_CARDS } from './config';
import ParticipantForm from './ParticipantForm.jsx';
import './styles.css';

const ICONS = {
  home: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z" />,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  megaphone: <><path d="m3 11 18-5v12L3 13v-2Z" /><path d="M11.6 15.5 13 21H9l-1.5-6" /></>,
  check: <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="m8 12 2.5 2.5L16 9" /></>,
  utensils: <><path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3v18M17 3c2 1.1 3 2.8 3 5s-1 3.9-3 5" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  calendar: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  close: <><path d="m6 6 12 12M18 6 6 18" /></>,
  external: <><path d="M14 3h7v7M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></>,
  mountain: <><path d="m3 19 6.3-8 3.1 3.2L16 8l5 11H3Z" /><path d="m7 14 2.3-3L12 14M15.9 10.2l2.2 2.3" /></>
};

function Icon({ name, size = 20, strokeWidth = 1.8 }) {
  return <svg aria-hidden="true" className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">{ICONS[name]}</svg>;
}

function Logo({ compact = false }) {
  return <a className={`brand ${compact ? 'brand--compact' : ''}`} href="/" onClick={handleInternalClick} aria-label="Cabin Trip HQ home">
    <span className="brand-mark"><Icon name="mountain" size={compact ? 27 : 36} strokeWidth={1.35} /></span>
    <span className="brand-copy"><strong>Cabin Trip <em>HQ</em></strong></span>
  </a>;
}

function handleInternalClick(event) {
  const href = event.currentTarget.getAttribute('href');
  if (href?.startsWith('/')) {
    event.preventDefault();
    window.history.pushState({}, '', href);
    window.dispatchEvent(new PopStateEvent('popstate'));
  }
}

function NavItem({ item, onNavigate }) {
  const content = <>
    <span className="nav-icon"><Icon name={item.icon} size={19} /></span>
    <span className="nav-item-copy"><span>{item.label}</span>{item.meta && <small>{item.meta}</small>}</span>
    {item.badge && <span className="nav-badge">{item.badge}</span>}
  </>;

  if (item.external) return <a className={`nav-item ${item.muted ? 'is-muted' : ''}`} href={item.external} target="_blank" rel="noreferrer" onClick={onNavigate}>{content}</a>;
  return <a className={`nav-item ${item.muted ? 'is-muted' : ''}`} href={item.path} onClick={(event) => { handleInternalClick(event); onNavigate?.(); }}>{content}</a>;
}

function Sidebar({ onNavigate }) {
  return <aside className="sidebar">
    <div className="sidebar-top"><Logo /></div>
    <nav className="sidebar-nav" aria-label="Trip navigation">
      {NAV_GROUPS.map((group, groupIndex) => <div className="nav-group" key={group.label}>
        {groupIndex > 0 && <p className="nav-section-label">{group.label}</p>}
        {group.items.map((item) => <NavItem key={item.label} item={item} onNavigate={onNavigate} />)}
      </div>)}
    </nav>
    <div className="sidebar-footnote"><span>Good people.</span><span>Great memories.</span><i /></div>
  </aside>;
}

function MobileHeader({ onOpen }) {
  return <header className="mobile-header"><Logo compact /><button className="icon-button" onClick={onOpen} aria-label="Open navigation"><Icon name="menu" size={25} /></button></header>;
}

function MobileDrawer({ open, onClose }) {
  return <>
    <div className={`drawer-backdrop ${open ? 'is-open' : ''}`} onClick={onClose} />
    <aside className={`mobile-drawer ${open ? 'is-open' : ''}`} aria-hidden={!open}>
      <div className="drawer-head"><Logo compact /><button className="icon-button" onClick={onClose} aria-label="Close navigation"><Icon name="close" size={23} /></button></div>
      <nav className="drawer-nav" aria-label="Mobile trip navigation">
        {NAV_GROUPS.map((group, groupIndex) => <div className="nav-group" key={group.label}>
          {groupIndex > 0 && <p className="nav-section-label">{group.label}</p>}
          {group.items.map((item) => <NavItem key={item.label} item={item} onNavigate={onClose} />)}
        </div>)}
      </nav>
    </aside>
  </>;
}

function PageShell({ children, pageClass = '' }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  useEffect(() => { document.body.classList.toggle('drawer-lock', drawerOpen); return () => document.body.classList.remove('drawer-lock'); }, [drawerOpen]);
  return <div className="app-shell">
    <Sidebar onNavigate={() => setDrawerOpen(false)} />
    <MobileHeader onOpen={() => setDrawerOpen(true)} />
    <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    <main className={`main-content ${pageClass}`}>{children}</main>
  </div>;
}

function ExternalArrow() { return <Icon name="arrow" size={17} />; }

function Hero() {
  return <section className="hero" style={{ '--hero-image': `url(${TRIP_CONFIG.heroImage})` }}>
    <div className="hero-overlay" />
    <div className="hero-content">
      <div className="hero-kicker"><span className="kicker-rule" /> Cabin Trip Headquarters</div>
      <h1>Cabin Trip <em>HQ</em></h1>
      <p>{TRIP_CONFIG.tagline}</p>
      <div className="hero-meta"><span><Icon name="mountain" size={15} /> {TRIP_CONFIG.location}</span><span className="meta-dot" /><span>Planning now · {TRIP_CONFIG.activeWeek}</span></div>
    </div>
    <div className="hero-scroll-note">Scroll to plan <span /></div>
  </section>;
}

function SectionHeader({ overline, title, text, action }) {
  return <div className="section-header"><div><p className="overline">{overline}</p><h2>{title}</h2>{text && <p className="section-intro">{text}</p>}</div>{action}</div>;
}

function CardArt({ type }) {
  return <div className={`card-art card-art--${type}`} style={{ '--card-image': `url(${TRIP_CONFIG.cardImages[type]})` }} aria-hidden="true"><span className="card-art-stamp">{type === 'registration' ? '1' : type === 'coordinator' ? '2' : '3'}</span></div>;
}

function ActionCard({ card }) {
  return <article className="action-card">
    <CardArt type={card.imagePosition} />
    <div className="action-card-body">
      <div className="card-title-row"><div><h3>{card.title}</h3></div></div>
      <p>{card.description}</p>
      {card.deadline && <div className="deadline"><Icon name="calendar" size={15} /><span>Deadline</span><strong>{card.deadline}</strong></div>}
      <a className="button button--dark" href={card.href} target="_blank" rel="noreferrer">{card.action}<ExternalArrow /></a>
      <a className="notion-link" href={card.href} target="_blank" rel="noreferrer">Open in Notion <Icon name="external" size={12} /></a>
    </div>
  </article>;
}

function AnnouncementsTeaser() {
  return <section className="announcement-teaser">
    <div className="announcement-icon"><Icon name="megaphone" size={22} /></div>
    <div className="announcement-copy"><p className="overline">Stay in the loop</p><h3>Announcements</h3><p>Meeting recaps, planning notes, and trip updates will live here as the plan takes shape.</p></div>
    <a className="text-link text-link--light" href="/announcements" onClick={handleInternalClick}>View announcements <ExternalArrow /></a>
  </section>;
}

function HomePage() {
  return <PageShell>
    <Hero />
    <div className="content-wrap">
      <section className="week-section">
        <SectionHeader overline="Getting ready for the cabin" title="Week One tasks" />
        <div className="week-rule" />
        <div className="cards-grid">{WEEK_ONE_CARDS.map((card) => <ActionCard key={card.id} card={card} />)}</div>
      </section>
      <AnnouncementsTeaser />
      <footer className="site-footer"><span>Colorado Cabin Trip 2027</span><span>Breckenridge, Colorado</span><a href={NOTION_LINKS.participantPortal} target="_blank" rel="noreferrer">Participant portal <Icon name="external" size={12} /></a></footer>
    </div>
  </PageShell>;
}

function PageIntro({ overline, title, text, icon }) {
  return <section className="page-intro"><div className="page-intro-mark"><Icon name={icon} size={26} /></div><div><p className="overline">{overline}</p><h1>{title}</h1><p>{text}</p></div></section>;
}

const PAGE_PHOTO_POSITIONS = {
  '/assets/signup-tech-cabin.jpg': '58% 46%',
  '/assets/cooking-alfredo-steak.jpg': '50% 58%'
};

function PagePhoto({ src }) {
  return <div className="page-photo" style={{ backgroundImage: `url(${src})`, backgroundPosition: PAGE_PHOTO_POSITIONS[src] || 'center' }} aria-hidden="true" />;
}

function DirectoryPage() {
  return <PageShell pageClass="inner-page"><PageIntro overline="Community" title="Group directory" text="Find the people joining us for the cabin trip. The directory stays in Notion so participants can keep their information current." icon="users" /><PagePhoto src={TRIP_CONFIG.pageImages.directory} /><section className="notion-panel"><div><p className="overline">Participant-facing page</p><h2>Open the group directory in Notion</h2><p>Only approved public nicknames and city/state details should appear in the directory. Private registration details stay private.</p></div><a className="button button--dark" href={NOTION_LINKS.groupDirectory} target="_blank" rel="noreferrer">Open directory <ExternalArrow /></a></section></PageShell>;
}

function AnnouncementsPage() {
  return <PageShell pageClass="inner-page"><PageIntro overline="Community" title="Announcements" text="A single place for meeting recaps, planning notes, and updates for anyone who missed a week." icon="megaphone" /><PagePhoto src={TRIP_CONFIG.pageImages.announcements} /><section className="empty-state"><div className="empty-state-icon"><Icon name="megaphone" size={29} /></div><p className="overline">Updates will appear here</p><h2>Keep the plan close.</h2><p>Open the shared Notion page for the latest announcements and meeting recaps.</p><a className="button button--dark" href={NOTION_LINKS.announcements} target="_blank" rel="noreferrer">View announcements <ExternalArrow /></a></section></PageShell>;
}

function WeeksPage() {
  return <PageShell pageClass="inner-page"><PageIntro overline="Planning timeline" title="See all weeks" text="Week One is active now. Future weeks remain visible here so the trip can grow without losing earlier steps." icon="calendar" /><PagePhoto src={TRIP_CONFIG.pageImages.weeks} /><div className="timeline"><div className="timeline-item timeline-item--active"><div className="timeline-marker">01</div><div className="timeline-copy"><div className="timeline-label"><span className="status-dot" /> Active now</div><h2>Week One</h2><p>Register for the cabin, volunteer for a coordinator role, and choose a cooking slot.</p><div className="timeline-actions"><a className="text-link" href={NOTION_LINKS.weekOne} target="_blank" rel="noreferrer">Open Week One in Notion <ExternalArrow /></a><a className="text-link" href="/" onClick={handleInternalClick}>Back to home <ExternalArrow /></a></div></div></div><div className="timeline-item timeline-item--muted"><div className="timeline-marker">02</div><div className="timeline-copy"><div className="timeline-label">Coming soon</div><h2>Week Two</h2><p>Upcoming tasks will be added here as the planning team is ready to share them.</p></div></div></div></PageShell>;
}

function ItineraryPage() {
  return <PageShell pageClass="inner-page"><PageIntro overline="Trip information" title="Trip itinerary" text="The official schedule will take shape here once the cabin, activities, meals, and timing are confirmed." icon="calendar" /><PagePhoto src={TRIP_CONFIG.pageImages.itinerary} /><section className="empty-state empty-state--itinerary"><div className="itinerary-lines"><span /><span /><span /><span /></div><p className="overline">Coming soon</p><h2>The best parts are still being planned.</h2><p>The official trip itinerary is still being planned. Check back for updates as we confirm the cabin, activities, meals, and schedule.</p><a className="text-link" href="/" onClick={handleInternalClick}>Return to trip HQ <ExternalArrow /></a></section></PageShell>;
}

function useNotionStatus() {
  const [status, setStatus] = useState({ loaded: false, forms: {} });
  useEffect(() => {
    let cancelled = false;
    fetch('/api/notion/status')
      .then((response) => response.json())
      .then((body) => { if (!cancelled) setStatus({ loaded: true, forms: body.forms || {}, enabled: Boolean(body.formSubmissionsEnabled) }); })
      .catch(() => { if (!cancelled) setStatus({ loaded: true, forms: {}, enabled: false }); });
    return () => { cancelled = true; };
  }, []);
  return status;
}

function LinkedTaskPage({ type }) {
  const card = WEEK_ONE_CARDS.find((item) => item.id === type);
  const status = useNotionStatus();
  const form = status.forms?.[type];
  const formsEnabled = Boolean(form?.enabled);
  return <PageShell pageClass="inner-page"><PageIntro overline="Week One task" title={card.title} text={card.description} icon={type === 'cooking' ? 'utensils' : type === 'coordinator' ? 'users' : 'check'} /><PagePhoto src={TRIP_CONFIG.pageImages[type]} /><section className="task-panel"><div className="task-panel-number">{type === 'registration' ? '01' : type === 'coordinator' ? '02' : '03'}</div><div><p className="overline">{formsEnabled ? 'Website form' : 'Continue in Notion'}</p><h2>{type === 'registration' ? 'Registration lives in the shared portal.' : type === 'coordinator' ? 'Choose a role that helps the trip come together.' : 'Help make the meals feel like home.'}</h2><p>{formsEnabled ? 'Submit the form below. The shared Notion database remains the source of truth for planning records.' : 'This page is the navigation layer. The shared Notion page remains the source of truth for responses and planning records.'}</p>{card.deadline && <div className="deadline deadline--large"><Icon name="calendar" size={16} /><span>Deadline</span><strong>{card.deadline}</strong></div>}{formsEnabled ? <ParticipantForm kind={type} schema={form} notionHref={card.href} /> : <a className="button button--dark" href={card.href} target="_blank" rel="noreferrer">Open in Notion <ExternalArrow /></a>}</div></section></PageShell>;
}

function NotFoundPage() { return <PageShell pageClass="inner-page"><PageIntro overline="Cabin Trip HQ" title="That trail is not mapped yet." text="Use the navigation to return to the trip home base." icon="mountain" /><a className="button button--dark" href="/" onClick={handleInternalClick}>Return home <ExternalArrow /></a></PageShell>; }

function usePath() {
  const [path, setPath] = useState(window.location.pathname);
  useEffect(() => { const onPop = () => setPath(window.location.pathname); window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop); }, []);
  return path;
}

function App() {
  const path = usePath();
  useMemo(() => { document.title = path === '/' ? 'Cabin Trip HQ · Colorado Cabin Trip 2027' : `${path.replace('/', '').replace('-', ' ')} · Cabin Trip HQ`; }, [path]);
  if (path === '/') return <HomePage />;
  if (path === '/directory') return <DirectoryPage />;
  if (path === '/announcements') return <AnnouncementsPage />;
  if (path === '/weeks') return <WeeksPage />;
  if (path === '/itinerary') return <ItineraryPage />;
  if (path === '/register') return <LinkedTaskPage type="registration" />;
  if (path === '/coordinators') return <LinkedTaskPage type="coordinator" />;
  if (path === '/cooking') return <LinkedTaskPage type="cooking" />;
  return <NotFoundPage />;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
