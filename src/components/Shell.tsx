import { Activity, ArrowUpRight, ChevronDown, Compass, Globe2, Layers3, Menu, Radio, Shield, WalletCards, Wheat, X } from 'lucide-react';
import type { ReactNode } from 'react';
import type { DomainKey } from '../data/domains';
import type { GeoOption } from '../services/worldData';

export type PageKey = 'overview' | DomainKey | 'simulations';

const navigation = [
  { label: 'OVERVIEW', items: [{ key: 'overview' as PageKey, label: 'World overview', icon: Compass }] },
  { label: 'CRITICAL SYSTEMS', items: [
    { key: 'agriculture' as PageKey, label: 'Agriculture', icon: Wheat },
    { key: 'medicine' as PageKey, label: 'Medicine', icon: Activity },
    { key: 'transport' as PageKey, label: 'Transport', icon: Layers3 },
    { key: 'finance' as PageKey, label: 'Financial', icon: WalletCards },
  ] },
  { label: 'SCENARIO LAB', items: [{ key: 'simulations' as PageKey, label: 'Simulations', icon: Radio }] },
];

export function Shell({ children, page, onNavigate, locations, location, onLocationChange, onRefresh, updated, loading, sidebarOpen, setSidebarOpen }: {
  children: ReactNode; page: PageKey; onNavigate: (key: PageKey) => void; locations: GeoOption[]; location: GeoOption; onLocationChange: (id: string) => void; onRefresh: () => void; updated: string; loading: boolean; sidebarOpen: boolean; setSidebarOpen: (open: boolean) => void;
}) {
  const activeLabel = navigation.flatMap((group) => group.items).find((item) => item.key === page)?.label ?? 'World overview';
  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-scrim" aria-label="Close navigation" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><Globe2 size={19} strokeWidth={1.8} /><span /></div>
          <div className="brand-name">butterfly<small>GLOBAL SYSTEMS INTELLIGENCE</small></div>
          <button className="icon-button sidebar-close" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}><X size={18} /></button>
        </div>
        <div className="workspace-switcher"><div className="workspace-avatar"><Shield size={16} /></div><div><strong>Resilience desk</strong><span>Global monitoring</span></div><ChevronDown size={14} /></div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map((group) => <div className="nav-group" key={group.label}>
            <p>{group.label}</p>
            {group.items.map(({ key, label, icon: Icon }) => <button key={key} onClick={() => { onNavigate(key); setSidebarOpen(false); }} className={`nav-link ${page === key ? 'nav-link-active' : ''}`} aria-current={page === key ? 'page' : undefined}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{page === key && <span className="nav-active-mark" />}
            </button>)}
          </div>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="signal-card"><div className="signal-icon"><Radio size={16} /></div><strong>Signal status</strong><span><i /> Public feeds connected</span><small>Weather · World Bank</small></div>
          <div className="profile-row"><div className="profile-avatar">B</div><div><strong>Butterfly monitor</strong><span>Analyst workspace</span></div><button className="icon-button"><ArrowUpRight size={15} /></button></div>
        </div>
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button menu-button" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={19} /></button><div className="breadcrumb"><span>Systems monitor</span><span className="crumb-slash">/</span><strong>{activeLabel}</strong></div></div>
          <div className="topbar-right">
            <div className="connection-status"><span className="live-dot" /> <span>LIVE FEEDS</span></div>
            <div className="location-select-wrap"><Globe2 size={15} /><select aria-label="Select geography" value={location.id} onChange={(event) => onLocationChange(event.target.value)}>{locations.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select><ChevronDown size={13} /></div>
            <button className="refresh-button" onClick={onRefresh} disabled={loading} title="Refresh public data"><span className={loading ? 'refresh-spin' : ''}>↻</span><span>Refresh</span></button>
          </div>
        </header>
        <main className="page-content">{children}</main>
        <footer className="app-footer"><span>BUTTERFLY <i>·</i> EXPLORATORY SYSTEMS MONITOR</span><span>Data freshness varies by source <i>·</i> Last update {updated}</span></footer>
      </div>
    </div>
  );
}
