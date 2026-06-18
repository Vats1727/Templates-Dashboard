import React, { useState, useEffect, useRef } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import ProjectCard from '../components/ProjectCard';
import EmptyState from '../../../shared/components/EmptyState/EmptyState';

export default function TemplateList({
  projects,
  loading,
  isAuth,
  selectedCategory,
  setSelectedCategory,
  dbCategories,
  openSettingsCardIds,
  setOpenSettingsCardIds,
  handleProjectUpdate,
  promptDelete,
  setCheckoutTarget,
  getIconUrl,
  getDeployedUrl,
  API_URL,
  onViewDetails,
  onDownload,
  getFilteredProjects,
  showToast
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredProjects = getFilteredProjects().filter(p => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;

    // Resolve category names to match against the query
    const catIds = p.category ? p.category.split(',').map(c => c.trim()) : [];
    const catNames = catIds.map(idStr => {
      const match = dbCategories.find(c => String(c.id) === idStr);
      return match ? match.name.toLowerCase() : '';
    });

    return (
      (p.displayName || '').toLowerCase().includes(q) ||
      (p.id || '').toLowerCase().includes(q) ||
      (p.description || '').toLowerCase().includes(q) ||
      catNames.some(name => name.includes(q))
    );
  });

  return (
    <div>
      {/* Search & Filter Toolbar Row */}
      <div style={{
        display: 'flex',
        gap: '16px',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        width: '100%',
        marginBottom: '28px'
      }}>
        {/* Search Input */}
        <div className="input-wrap" style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          flex: '1',
          maxWidth: '500px',
          minWidth: '280px',
          margin: 0
        }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)', opacity: 0.6 }} />
          <input
            type="text"
            className="input-field"
            placeholder="Search templates by name, description, or category..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '44px', margin: 0, width: '100%' }}
          />
        </div>

        {/* Custom Category Dropdown Selector */}
        <div ref={dropdownRef} style={{ position: 'relative', minWidth: '180px' }}>
          <button
            type="button"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="input-field"
            style={{
              margin: 0,
              width: '100%',
              padding: '12px 36px 12px 16px',
              cursor: 'pointer',
              fontWeight: '600',
              color: 'var(--text)',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '30px',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
              height: '48px',
              boxSizing: 'border-box'
            }}
          >
            <span>{selectedCategory === 'All' ? 'All Categories' : selectedCategory}</span>
            <ChevronDown 
              size={16} 
              style={{ 
                color: 'var(--text-muted)', 
                transition: 'transform 0.2s',
                transform: isDropdownOpen ? 'rotate(180deg)' : 'none'
              }} 
            />
          </button>

          {/* Floating Dropdown Menu Panel */}
          {isDropdownOpen && (
            <div 
              className="dropdown-menu-scrollbar"
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                left: 0,
                width: '100%',
                background: 'var(--surface-solid)',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.05)',
                padding: '6px',
                zIndex: 100,
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                gap: '2px',
                maxHeight: '210px',
                overflowY: 'auto',
                animation: 'fadeIn 0.15s ease-out'
              }}
            >
              {['All', ...dbCategories.filter(c => c.name !== 'General').map(c => c.name)].map(catName => {
                const label = catName === 'All' ? 'All Categories' : catName;
                const isSelected = selectedCategory === catName;
                return (
                  <button
                    key={catName}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(catName);
                      setIsDropdownOpen(false);
                    }}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: '10px',
                      border: 'none',
                      background: isSelected ? 'rgba(6, 182, 212, 0.08)' : 'transparent',
                      color: isSelected ? 'var(--accent)' : 'var(--text)',
                      textAlign: 'left',
                      fontWeight: isSelected ? '600' : '500',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      boxSizing: 'border-box'
                    }}
                    className="dropdown-item-hover"
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          )}
          <style>{`
            .dropdown-item-hover:hover {
              background: var(--input-bg) !important;
              color: var(--accent) !important;
            }
            .dropdown-menu-scrollbar::-webkit-scrollbar {
              width: 6px;
            }
            .dropdown-menu-scrollbar::-webkit-scrollbar-track {
              background: transparent;
            }
            .dropdown-menu-scrollbar::-webkit-scrollbar-thumb {
              background: var(--border);
              border-radius: 10px;
            }
            .dropdown-menu-scrollbar::-webkit-scrollbar-thumb:hover {
              background: var(--text-muted);
            }
            @keyframes fadeIn {
              from { opacity: 0; transform: translateY(-4px); }
              to { opacity: 1; transform: translateY(0); }
            }
          `}</style>
        </div>
      </div>

      <div className="dash-grid" style={{ alignItems: 'start' }}>
        {filteredProjects.length === 0 && !loading && (
          <EmptyState
            title="No templates in this category"
            description="Deploy a new template under this category to get started."
          />
        )}
        {filteredProjects.map(p => (
          <ProjectCard
            key={p.id}
            project={p}
            isAuth={isAuth}
            openSettingsCardIds={openSettingsCardIds}
            setOpenSettingsCardIds={setOpenSettingsCardIds}
            handleProjectUpdate={handleProjectUpdate}
            promptDelete={promptDelete}
            setCheckoutTarget={setCheckoutTarget}
            getIconUrl={getIconUrl}
            getDeployedUrl={getDeployedUrl}
            API_URL={API_URL}
            dbCategories={dbCategories}
            onViewDetails={onViewDetails}
            onDownload={onDownload}
            showToast={showToast}
          />
        ))}
      </div>
    </div>
  );
}
