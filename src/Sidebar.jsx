export default function Sidebar({ pinnedSite, websites, onSelect, onOpenSettings, currentUrl = '' }) {
    return (
        <div className="sidebar">
            {/* Top pinned item */}
            <div className="sidebar-top">
                <div
                    className={`sidebar-item${pinnedSite.url === currentUrl ? ' active' : ''}`}
                    onClick={() => onSelect(pinnedSite.url)}
                    title={pinnedSite.name}
                >
                    <div className="sidebar-icon">
                        {pinnedSite.icon ? (
                            <img src={pinnedSite.icon} alt={pinnedSite.name} style={{ width: '32px', height: '32px', objectFit: 'contain' }} />
                        ) : null}
                    </div>
                    <div className="sidebar-label">{pinnedSite.name}</div>
                </div>
            </div>

            {/* Middle centered list */}
            <div className="sidebar-middle">
                {websites.map((site, index) => (
                    <div
                        key={index}
                        className={`sidebar-item${site.url === currentUrl ? ' active' : ''}`}
                        onClick={() => onSelect(site.url)}
                        title={site.name}
                    >
                        <div className="sidebar-icon">
                            {site.icon ? (
                                <img src={site.icon} alt={site.name} style={{ width: '30px', height: '30px', objectFit: 'contain' }} />
                            ) : null}
                        </div>
                        <div className="sidebar-label">{site.name}</div>
                    </div>
                ))}
            </div>
            
            {/* Bottom settings */}
            <div 
                className="sidebar-item settings-btn"
                onClick={onOpenSettings}
                title="Settings"
            >
                <div className="sidebar-icon">
                    <img src="assets/settings.png" alt="Settings" style={{ width: '35px', height: '35px', objectFit: 'contain' }} />
                </div>
                <div className="sidebar-label">Settings</div>
            </div>
        </div>
    );
}
