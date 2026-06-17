import React, { useState } from 'react';
import { Search } from 'lucide-react';
import CategoryBar from '../components/CategoryBar';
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
  getFilteredProjects
}) {
  const [searchQuery, setSearchQuery] = useState('');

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
      {/* Search Input Bar */}
      <div className="input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center', marginBottom: '20px', maxWidth: '400px' }}>
        <Search size={18} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)', opacity: 0.6 }} />
        <input
          type="text"
          className="input-field"
          placeholder="Search templates by name or description..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          style={{ paddingLeft: '44px', margin: 0 }}
        />
      </div>

      <CategoryBar
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        availableCategories={dbCategories.map(c => c.name)}
      />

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
          />
        ))}
      </div>
    </div>
  );
}
