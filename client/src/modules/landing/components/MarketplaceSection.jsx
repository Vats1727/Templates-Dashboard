import React from 'react';
import { Globe, Key, ArrowRight, ExternalLink } from 'lucide-react';
import { marketplaceCategories, showcaseTemplates } from '../models/landingModel';

export default function MarketplaceSection({
  activeCategory,
  setActiveCategory,
  onExploreClick,
  projects = []
}) {
  // Combine dynamic projects from server if available with showcase templates
  const displayTemplates = projects.length > 0 ? projects.map(p => ({
    id: p.id,
    cat: p.category ? 'General' : 'General',
    title: p.displayName || p.id,
    desc: p.description || 'Production website application template.',
    price: p.price ? `₹${p.price.toFixed(2)}` : '₹19.99',
    badge: 'Deployed',
    path: p.path,
    adminPath: p.adminPath,
    previewImage: p.previewImage
  })) : showcaseTemplates;

  const filteredTemplates = activeCategory === 'All'
    ? displayTemplates
    : displayTemplates.filter(t => t.cat.toLowerCase().includes(activeCategory.toLowerCase()) || activeCategory === 'General');

  return (
    <section id="marketplace" className="section-pad marketplace">
      <div className="landing-wrap">
        <div className="section-head">
          <span className="kicker">Marketplace</span>
          <h2>Explore website applications.</h2>
          <p>Find a website template designed for your business model. Every template includes a live website frontend and a dedicated administration environment.</p>
        </div>

        {/* Category Tabs */}
        <div className="cat-tabs">
          {marketplaceCategories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`cat-tab ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Template Grid */}
        <div className="tmpl-grid">
          {filteredTemplates.slice(0, 6).map((tmpl) => (
            <div key={tmpl.id} className="tmpl-card">
              <div className="tmpl-shot">
                <div className="mini-bar">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
                <div className="mini-body">
                  <div className="mb-block w60"></div>
                  <div className="mb-block w40"></div>
                  <div className="mb-tiles">
                    <div></div>
                    <div></div>
                  </div>
                </div>
                <span className="tmpl-badge">{tmpl.badge || 'Production'}</span>
              </div>
              <div className="tmpl-body">
                <span className="tmpl-cat">{tmpl.cat}</span>
                <h4>{tmpl.title}</h4>
                <p className="desc">{tmpl.desc}</p>
                <div className="tmpl-price">{tmpl.price}</div>
                <div className="tmpl-actions">
                  <button type="button" className="landing-btn landing-btn-outline" onClick={onExploreClick}>
                    <Globe size={13} /> Live App
                  </button>
                  <button type="button" className="landing-btn landing-btn-outline" onClick={onExploreClick}>
                    <Key size={13} /> Admin
                  </button>
                </div>
                <button type="button" className="landing-btn landing-btn-primary tmpl-buy" onClick={onExploreClick}>
                  <span>Buy &amp; Deploy Now</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="marketplace-more">
          <button type="button" className="landing-btn landing-btn-outline" onClick={onExploreClick} style={{ padding: '14px 32px' }}>
            <span>View All Templates in Vault ({displayTemplates.length})</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
