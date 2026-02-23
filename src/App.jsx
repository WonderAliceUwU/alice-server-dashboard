import { useState, useEffect, useCallback } from 'react';
import Sidebar from './Sidebar';
// default websites now come from the server's config.json; websites.js removed

export default function App() {
    const pinnedSite = { name: 'Server', url: 'https://lobby.wonderaliceserver.uk', icon: 'assets/alice.png' };
    const [sites, setSites] = useState([]);
    const [url, setUrl] = useState(() => {
        if (typeof window === 'undefined') return pinnedSite.url;
        return localStorage.getItem('dashboard_default_url') ?? pinnedSite.url;
    });
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [newSite, setNewSite] = useState({ name: '', url: '', icon: '' });

    const updateUrl = useCallback((nextUrl) => {
        setUrl(nextUrl);
        if (typeof window !== 'undefined') {
            localStorage.setItem('dashboard_default_url', nextUrl);
        }
    }, []);

    useEffect(() => {
        const loadFallback = () => {
            const saved = localStorage.getItem('dashboard_sites');
            const savedUrl = localStorage.getItem('dashboard_default_url');
            if (saved) setSites(JSON.parse(saved));
            if (savedUrl) setUrl(savedUrl);
        };

        const fetchConfig = async () => {
            try {
                const response = await fetch('/api/config', { cache: 'no-store' });
                if (response.ok) {
                    const config = await response.json();
                    if (config.websites && Array.isArray(config.websites)) {
                        setSites(config.websites);
                    }
                    if (config.defaultUrl) {
                        const hasSaved = typeof window !== 'undefined' && localStorage.getItem('dashboard_default_url');
                        if (!hasSaved) {
                            updateUrl(config.defaultUrl);
                        }
                    }
                } else {
                    console.warn('Failed to load /api/config, status', response.status);
                    loadFallback();
                }
            } catch (e) {
                console.log('No server config available; using local fallback. ' + e);
                loadFallback();
            }
        };
        fetchConfig();
    }, []);

    const onFileIconChange = (file) => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => setNewSite((s) => ({ ...s, icon: reader.result }));
        reader.readAsDataURL(file);
    };

    const persist = async (nextSites, nextDefaultUrl = url) => {
        // Instant persistence for this computer
        localStorage.setItem('dashboard_sites', JSON.stringify(nextSites));
        localStorage.setItem('dashboard_default_url', nextDefaultUrl);

        try {
            await fetch('/api/config', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ websites: nextSites, defaultUrl: nextDefaultUrl })
            });
        } catch (e) {
            console.error('Failed to persist to server (local backup saved):', e);
        }
    };

    const addSite = async () => {
        if (newSite.name && newSite.url) {
            const updated = [...sites, newSite];
            setSites(updated);
            setNewSite({ name: '', url: '', icon: '' });
            await persist(updated);
        }
    };

    const removeSite = async (index) => {
        const updated = sites.filter((_, i) => i !== index);
        setSites(updated);
        await persist(updated);
    };

    const selectSite = (nextUrl) => {
        updateUrl(nextUrl);
    };

    return (
        <div className="app-container">
            <Sidebar 
                pinnedSite={pinnedSite}
                websites={sites} 
                currentUrl={url}
                onSelect={selectSite} 
                onOpenSettings={() => setIsSettingsOpen(true)} 
            />
            <div className="content-container">
                <div className="iframe-wrapper">
                    <div className="iframe-shadow"></div>
                    <iframe
                        src={url}
                        title="Dashboard Viewer"
                        allowFullScreen
                    />
                </div>
            </div>

            {isSettingsOpen && (
                <div className="modal-overlay" onClick={() => setIsSettingsOpen(false)}>
                    <div className="modal" onClick={e => e.stopPropagation()}>
                        <h3>Manage Websites</h3>
                        <div style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '20px' }}>
                            {/* Pinned site row for default setting */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px', padding: '5px', background: url === pinnedSite.url ? 'rgba(78, 204, 163, 0.2)' : 'transparent', borderRadius: '5px' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                    <img src={pinnedSite.icon} alt={pinnedSite.name} style={{ width: '20px', height: '20px', objectFit: 'contain' }} />
                                    <span>{pinnedSite.name}</span>
                                </div>
                                    <button 
                                        onClick={async () => { updateUrl(pinnedSite.url); await persist(sites, pinnedSite.url); }} 
                                        style={{ background: url === pinnedSite.url ? '#4ecca3' : '#666', color: '#1a1a2e', padding: '2px 8px', fontSize: '12px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
                                    >
                                        {url === pinnedSite.url ? 'Default' : 'Set Default'}
                                </button>
                            </div>
                            {sites.map((site, i) => (
                                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px', padding: '5px', background: url === site.url ? 'rgba(78, 204, 163, 0.2)' : 'transparent', borderRadius: '5px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        {site.icon && <img src={site.icon} alt={site.name} style={{ width: '20px', height: '20px', objectFit: 'contain' }} />}
                                        <span>{site.name}</span>
                                    </div>
                                    <div style={{ display: 'flex', gap: '5px' }}>
                                        <button 
                                            onClick={async () => { updateUrl(site.url); await persist(sites, site.url); }} 
                                            style={{ background: url === site.url ? '#4ecca3' : '#666', color: '#1a1a2e', padding: '2px 8px', fontSize: '12px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}
                                        >
                                            {url === site.url ? 'Default' : 'Set Default'}
                                        </button>
                                        <button onClick={() => removeSite(i)} style={{ background: '#ff4d4d', color: 'white', padding: '2px 8px', fontSize: '12px', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>Delete</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <hr />
                        <h4>Add New Site</h4>
                        <input 
                            placeholder="Name" 
                            value={newSite.name} 
                            onChange={e => setNewSite({...newSite, name: e.target.value})} 
                        />
                        <input 
                            placeholder="URL (https://...)" 
                            value={newSite.url} 
                            onChange={e => setNewSite({...newSite, url: e.target.value})} 
                        />
                        <input 
                            placeholder="Icon URL (PNG)" 
                            value={newSite.icon} 
                            onChange={e => setNewSite({...newSite, icon: e.target.value})} 
                        />
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <input 
                                type="file" 
                                accept="image/png"
                                onChange={e => onFileIconChange(e.target.files?.[0])}
                                style={{ flex: '1' }}
                            />
                            {newSite.icon && (
                                <img src={newSite.icon} alt="icon preview" style={{ width: '24px', height: '24px', objectFit: 'contain' }} />
                            )}
                        </div>
                        <button onClick={addSite} style={{ width: '100%' }}>Add Website</button>
                        <button onClick={() => setIsSettingsOpen(false)} style={{ width: '100%', background: '#666', color: 'white', marginTop: '10px' }}>Close</button>
                    </div>
                </div>
            )}
        </div>
    );
}
