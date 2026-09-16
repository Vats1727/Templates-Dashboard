import React, { useState, useEffect } from 'react';
import { 
  ChevronLeft, Plus, Trash2, Edit2, Globe, Key, Package, CheckCircle2, Image, Save, ArrowLeft, ArrowRight, X, Eye, Settings, Sparkles, MoveRight, ZoomIn,
  Bold, Italic, Underline, List, ListOrdered, AlignLeft, AlignCenter, AlignRight, Undo, Redo, Palette, Eraser, Sun, Moon
} from 'lucide-react';
import Footer from '../../../shared/components/Footer/Footer';

export default function TemplateDetailView({
  project,
  isAuth,
  isLight,
  toggleTheme,
  onBack,
  apiUrl,
  showToast,
  getIconUrl,
  getDeployedUrl,
  dbCategories = [],
  setCheckoutTarget,
  handleProjectUpdate,
  onDownload,
  handleLogout
}) {
  const p = project;

  // --- STATE DECLARATIONS ---
  const [description, setDescription] = useState(p.description || 'No description provided.');
  const [features, setFeatures] = useState(p.features || []);
  const [newFeatureText, setNewFeatureText] = useState('');
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [savingDetails, setSavingDetails] = useState(false);
  const [screenshots, setScreenshots] = useState(p.screenshots || []);
  const [uploadingScreenshot, setUploadingScreenshot] = useState(false);
  const [savingDescriptions, setSavingDescriptions] = useState(false);
  const [uploadingPreview, setUploadingPreview] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [adminMode, setAdminMode] = useState('preview'); // 'preview' or 'edit'
  
  const editorRef = React.useRef(null);

  // --- EDITOR UTILITY FUNCTIONS ---
  const handleEditorInput = () => {
    if (editorRef.current) {
      setDescription(editorRef.current.innerHTML);
    }
  };

  const executeEditorCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    handleEditorInput();
  };

  // --- EFFECTS ---
  // Sync contenteditable editor innerHTML with active state when description or adminMode changes
  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== description) {
      editorRef.current.innerHTML = description;
    }
  }, [description, adminMode]);

  // Scroll Reveal triggers
  useEffect(() => {
    const reveals = document.querySelectorAll('.lux-reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('lux-revealed');
        }
      });
    }, { threshold: 0.08 });

    reveals.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [adminMode, screenshots]);

  // Sync states if project prop changes
  useEffect(() => {
    setDescription(p.description || 'No description provided.');
    setFeatures(p.features || []);
    setScreenshots(p.screenshots || []);
  }, [project]);

  // Save details handler
  const saveDetails = async (e) => {
    e.preventDefault();
    setSavingDetails(true);
    try {
      const res = await fetch(`${apiUrl}/projects/${p.id}/details`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, features })
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Template details saved.");
        setIsEditingDetails(false);
        if (handleProjectUpdate) {
          handleProjectUpdate(p.id, { description, features });
        }
      } else {
        showToast(data.message, "error");
      }
    } catch {
      showToast("Connection error saving details.", "error");
    } finally {
      setSavingDetails(false);
    }
  };

  const addFeature = () => {
    const txt = newFeatureText.trim();
    if (!txt) return;
    setFeatures([...features, txt]);
    setNewFeatureText('');
  };

  const removeFeature = (idx) => {
    setFeatures(features.filter((_, i) => i !== idx));
  };

  // Cover Image upload handler
  const handlePreviewImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fData = new FormData();
    fData.append('previewImageFile', file);

    setUploadingPreview(true);
    showToast("Uploading primary cover image...");

    try {
      const res = await fetch(`${apiUrl}/projects/${p.id}/preview-image`, {
        method: 'POST',
        body: fData
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Cover image uploaded successfully.");
        if (handleProjectUpdate) {
          handleProjectUpdate(p.id, { previewImage: data.url });
        }
      } else {
        showToast(data.message, "error");
      }
    } catch {
      showToast("Connection error uploading cover image.", "error");
    } finally {
      setUploadingPreview(false);
    }
  };

  const handleDeletePreviewImage = async () => {
    showToast("Removing cover image...");
    try {
      const res = await fetch(`${apiUrl}/projects/${p.id}/preview-image`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Cover image removed successfully.");
        if (handleProjectUpdate) {
          handleProjectUpdate(p.id, { previewImage: null });
        }
      } else {
        showToast(data.message, "error");
      }
    } catch {
      showToast("Connection error removing cover image.", "error");
    }
  };

  // Screenshot upload handler
  const handleScreenshotUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fData = new FormData();
    fData.append('screenshotFile', file);

    setUploadingScreenshot(true);
    showToast("Uploading template screenshot...");

    try {
      const res = await fetch(`${apiUrl}/projects/${p.id}/screenshots`, {
        method: 'POST',
        body: fData
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Screenshot uploaded successfully.");
        const newScreens = [...screenshots, data.screenshot];
        setScreenshots(newScreens);
        if (handleProjectUpdate) {
          handleProjectUpdate(p.id, { screenshots: newScreens });
        }
      } else {
        showToast(data.message, "error");
      }
    } catch {
      showToast("Connection error uploading image.", "error");
    } finally {
      setUploadingScreenshot(false);
    }
  };

  // Update screenshot descriptions handler
  const handleDescriptionChange = (idx, text) => {
    const updated = screenshots.map((s, i) => {
      if (i === idx) {
        return { ...s, description: text };
      }
      return s;
    });
    setScreenshots(updated);
  };

  const saveScreenshotDescriptions = async () => {
    setSavingDescriptions(true);
    try {
      const res = await fetch(`${apiUrl}/projects/${p.id}/screenshots/descriptions`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ screenshots })
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Screenshot descriptions saved.");
        if (handleProjectUpdate) {
          handleProjectUpdate(p.id, { screenshots });
        }
      } else {
        showToast(data.message, "error");
      }
    } catch {
      showToast("Connection error saving descriptions.", "error");
    } finally {
      setSavingDescriptions(false);
    }
  };

  // Delete screenshot handler
  const deleteScreenshot = async (url) => {
    try {
      const res = await fetch(`${apiUrl}/projects/${p.id}/screenshots`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Screenshot deleted.");
        const newScreens = screenshots.filter(s => s.url !== url);
        setScreenshots(newScreens);
        if (handleProjectUpdate) {
          handleProjectUpdate(p.id, { screenshots: newScreens });
        }
      } else {
        showToast(data.message, "error");
      }
    } catch {
      showToast("Connection error deleting screenshot.", "error");
    }
  };

  const getCategoryTags = () => {
    const ids = p.category ? p.category.split(',').map(c => c.trim()) : [];
    if (ids.length === 0) return ['General'];
    return ids.map(idStr => {
      const match = dbCategories.find(c => String(c.id) === idStr);
      return match ? match.name : 'General';
    });
  };

  // Helper to map index to Roman numerals
  const getRomanNumeral = (num) => {
    const map = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    return map[num] || String(num + 1);
  };

  // Combine cover image and screenshots to form the slides list
  const slides = [];
  if (p.previewImage) {
    slides.push({
      url: getIconUrl(p.previewImage),
      description: "Primary Cover Preview",
      rawDescription: "This is the primary showcase cover and entrance portal mockup for the running template.",
      isCover: true
    });
  }
  
  screenshots.forEach((s, idx) => {
    slides.push({
      url: getIconUrl(s.url),
      description: `Layout Variation ${getRomanNumeral(p.previewImage ? idx : idx + 1)}`,
      rawDescription: s.description ? s.description.trim() : "",
      isCover: false
    });
  });

  return (
    <div className="lux-showcase-view" style={{ animation: 'fadeIn 0.4s ease-out' }}>
      
      {/* Dynamic Inline CSS Style Overrides */}
      <style>{`
        .lux-showcase-view {
          --lux-bg-page: radial-gradient(ellipse 1200px 800px at 50% -10%, #0B1220 0%, #060913 100%);
          --lux-header-bg: rgba(11, 18, 32, 0.92);
          --lux-card-bg: #111C30;
          --lux-subcard-bg: #16233b;
          --lux-text: #ffffff;
          --lux-muted: #94a3b8;
          --lux-gold: var(--accent, #22d3ee);
          --lux-border: rgba(255, 255, 255, 0.10);
          --lux-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
          --lux-section-bg: rgba(17, 28, 48, 0.5);
          
          background: var(--lux-bg-page);
          color: var(--lux-text);
          position: fixed; /* Overrides the dashboard layout, sidebar, and headers completely */
          inset: 0;
          z-index: 9999;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 0;
          font-family: 'Inter', system-ui, -apple-system, sans-serif;
          transition: background 0.3s ease, color 0.3s ease;
        }

        body.light-theme .lux-showcase-view {
          --lux-bg-page: radial-gradient(ellipse 1200px 800px at 50% -10%, #F1F5F9 0%, #F8FAFC 100%);
          --lux-header-bg: #0B1220;
          --lux-card-bg: #ffffff;
          --lux-subcard-bg: #f8fafc;
          --lux-text: #0f172a;
          --lux-muted: #475569;
          --lux-gold: #2f6fed;
          --lux-border: rgba(15, 23, 42, 0.12);
          --lux-shadow: 0 10px 30px rgba(15, 23, 42, 0.08);
          --lux-section-bg: rgba(255, 255, 255, 0.95);
        }

        .lux-showcase-view .container {
          max-width: 95% !important;
          width: 95% !important;
          padding: 20px 0 !important;
          margin: 0 auto !important;
        }

        .lux-header-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 40px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.12);
          background: #0B1220;
          color: #ffffff;
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          z-index: 100;
          position: sticky;
          top: 0;
          transition: background 0.3s ease, border-color 0.3s ease;
        }

        .lux-header-bar .theme-toggle {
          background: rgba(255, 255, 255, 0.12) !important;
          border: 1px solid rgba(255, 255, 255, 0.25) !important;
          color: #ffffff !important;
          padding: 8px 18px;
          border-radius: 50px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.85rem;
          font-weight: 600;
          transition: all 0.2s ease;
        }

        .lux-header-bar .theme-toggle:hover {
          background: rgba(255, 255, 255, 0.22) !important;
          border-color: rgba(255, 255, 255, 0.4) !important;
        }

        .lux-title-serif {
          font-family: 'Space Grotesk', system-ui, sans-serif;
          font-weight: 700;
          letter-spacing: -0.02em;
        }

        .lux-subtitle-italic {
          font-family: 'Inter', system-ui, sans-serif;
          font-style: italic;
          color: var(--lux-gold);
        }

        /* Scroll Reveal animations */
        .lux-reveal {
          opacity: 0;
          transform: translateY(30px);
          transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .lux-reveal.lux-revealed {
          opacity: 1;
          transform: translateY(0);
        }

        /* Full page vertically stacked image layout list */
        .lux-stacked-container {
          display: flex;
          flex-direction: column;
          gap: 60px;
          margin: 60px auto 40px auto;
          max-width: 960px;
          width: 100%;
        }

        .lux-stacked-item {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 15px;
          cursor: zoom-in;
        }

        .lux-stacked-img-wrap {
          width: 100%;
          border-radius: 16px;
          overflow: hidden;
          position: relative;
          border: 1px solid var(--lux-border);
          box-shadow: var(--lux-shadow);
          transition: transform 0.6s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.6s cubic-bezier(0.16, 1, 0.3, 1);
          background: var(--lux-card-bg);
        }

        .lux-stacked-item:hover .lux-stacked-img-wrap {
          transform: scale(1.008);
          box-shadow: 0 30px 60px rgba(0, 0, 0, 0.4);
        }

        .lux-stacked-img {
          width: 100%;
          height: auto;
          display: block;
          transition: transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .lux-stacked-overlay {
          position: absolute;
          inset: 0;
          background: rgba(6, 9, 19, 0.6);
          opacity: 0;
          transition: opacity 0.4s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 5;
        }

        .lux-stacked-item:hover .lux-stacked-overlay {
          opacity: 1;
        }

        /* Elegant buttons */
        .lux-btn-gold {
          background: linear-gradient(135deg, #2f6fed 0%, var(--lux-gold) 100%);
          color: #ffffff !important;
          border: none;
          padding: 14px 30px;
          font-size: 0.9rem;
          font-weight: 600;
          border-radius: 50px;
          cursor: pointer;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
          letter-spacing: 0.05em;
          box-shadow: 0 8px 24px rgba(6, 182, 212, 0.25);
        }
        .lux-btn-gold:hover {
          opacity: 0.92;
          transform: translateY(-2px);
          box-shadow: 0 12px 28px rgba(6, 182, 212, 0.35);
        }

        .lux-btn-outline {
          background: rgba(34, 211, 238, 0.06);
          color: var(--lux-gold) !important;
          border: 1px solid var(--lux-gold);
          padding: 14px 30px;
          font-size: 0.9rem;
          font-weight: 600;
          border-radius: 50px;
          cursor: pointer;
          transition: all 0.3s ease;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          text-decoration: none;
        }
        .lux-btn-outline:hover {
          background: var(--lux-gold);
          color: #ffffff !important;
        }

        /* Secondary inputs styles */
        .lux-spec-input {
          flex-grow: 1;
          background: var(--lux-subcard-bg);
          border: 1px solid var(--lux-border);
          padding: 10px 14px;
          border-radius: 8px;
          color: var(--lux-text);
          font-size: 0.85rem;
          outline: none;
          transition: border-color 0.2s, background 0.3s ease, color 0.3s ease;
        }
        .lux-spec-input:focus {
          border-color: var(--lux-gold);
        }

        /* Rich Text Editor Styling */
        .lux-rich-editor {
          border: 1px solid var(--lux-border);
          border-radius: 8px;
          overflow: hidden;
          background: var(--lux-card-bg);
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
          display: flex;
          flex-direction: column;
          margin-bottom: 8px;
        }
        .lux-editor-toolbar {
          display: flex;
          flex-wrap: wrap;
          gap: 4px;
          padding: 8px;
          background: var(--lux-subcard-bg);
          border-bottom: 1px solid var(--lux-border);
          align-items: center;
        }
        .lux-toolbar-btn {
          background: transparent;
          border: 1px solid transparent;
          width: 32px;
          height: 32px;
          border-radius: 6px;
          color: var(--lux-text);
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.2s ease;
          padding: 0;
        }
        .lux-toolbar-btn:hover {
          background: rgba(34, 211, 238, 0.15);
          color: var(--lux-gold);
        }
        .lux-toolbar-select {
          background: var(--lux-card-bg);
          border: 1px solid var(--lux-border);
          border-radius: 6px;
          padding: 4px 8px;
          font-size: 0.8rem;
          color: var(--lux-text);
          outline: none;
          cursor: pointer;
          height: 32px;
        }
        .lux-editor-content {
          min-height: 250px;
          max-height: 500px;
          overflow-y: auto;
          padding: 16px;
          outline: none;
          font-family: inherit;
          line-height: 1.6;
          color: var(--lux-text);
          background: var(--lux-card-bg);
          text-align: left;
        }
        .lux-editor-content:empty:before {
          content: attr(placeholder);
          color: var(--lux-muted);
          opacity: 0.65;
          cursor: text;
        }
        .lux-editor-content p {
          margin-bottom: 1em;
        }
        .lux-editor-content ul, .lux-editor-content ol {
          margin-left: 20px;
          margin-bottom: 1em;
        }
      `}</style>

      {/* TOP HEADER NAVIGATION BAR */}
      <header className="lux-header-bar">
        <button
          onClick={onBack}
          style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem', fontWeight: 600 }}
        >
          <ChevronLeft size={18} /> BACK TO ENGINE
        </button>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {isAuth && (
            <>
              <button
                onClick={() => setAdminMode(adminMode === 'preview' ? 'edit' : 'preview')}
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.25)',
                  borderRadius: '50px',
                  padding: '8px 20px',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontWeight: 600,
                  color: '#ffffff'
                }}
              >
                <Settings size={13} />
                {adminMode === 'preview' ? 'ADMIN PANEL' : 'SHOWCASE MODE'}
              </button>
              <button
                onClick={handleLogout}
                style={{
                  background: 'none',
                  border: '1px solid #ef4444',
                  color: '#ef4444',
                  borderRadius: '50px',
                  padding: '8px 20px',
                  fontSize: '0.75rem',
                  cursor: 'pointer',
                  fontWeight: 600
                }}
              >
                SIGN OUT
              </button>
            </>
          )}
        </div>
      </header>

      {/* ADMIN CONTROL PANEL */}
      {isAuth && adminMode === 'edit' && (
        <div className="container" style={{ padding: '20px 20px 40px 20px', animation: 'zoomIn 0.35s ease-out' }}>
          
          <div className="dash-grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '30px', alignItems: 'start' }}>
            
            {/* Description & Spec checklist Editor */}
            <div className="p-card" style={{ background: '#111C30', border: '1px solid var(--lux-border)', padding: '30px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h3 className="lux-title-serif" style={{ fontSize: '1.2rem', margin: 0, color: '#ffffff' }}>Template Descriptions & Specifications</h3>
              </div>

              <form onSubmit={saveDetails} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--lux-muted)', display: 'block', marginBottom: 8 }}>Rich Description</label>
                  <div className="lux-rich-editor">
                    <div className="lux-editor-toolbar" onClick={(e) => e.stopPropagation()}>
                      <button type="button" onClick={() => executeEditorCommand('bold')} className="lux-toolbar-btn" title="Bold"><Bold size={15} /></button>
                      <button type="button" onClick={() => executeEditorCommand('italic')} className="lux-toolbar-btn" title="Italic"><Italic size={15} /></button>
                      <button type="button" onClick={() => executeEditorCommand('underline')} className="lux-toolbar-btn" title="Underline"><Underline size={15} /></button>
                      <div style={{ width: 1, height: 20, background: 'var(--lux-border)', margin: '0 4px' }} />
                      <button type="button" onClick={() => executeEditorCommand('insertUnorderedList')} className="lux-toolbar-btn" title="Bullet List"><List size={15} /></button>
                      <button type="button" onClick={() => executeEditorCommand('insertOrderedList')} className="lux-toolbar-btn" title="Number List"><ListOrdered size={15} /></button>
                      <div style={{ width: 1, height: 20, background: 'var(--lux-border)', margin: '0 4px' }} />
                      <button type="button" onClick={() => executeEditorCommand('justifyLeft')} className="lux-toolbar-btn" title="Align Left"><AlignLeft size={15} /></button>
                      <button type="button" onClick={() => executeEditorCommand('justifyCenter')} className="lux-toolbar-btn" title="Align Center"><AlignCenter size={15} /></button>
                      <button type="button" onClick={() => executeEditorCommand('justifyRight')} className="lux-toolbar-btn" title="Align Right"><AlignRight size={15} /></button>
                      <div style={{ width: 1, height: 20, background: 'var(--lux-border)', margin: '0 4px' }} />
                      <select 
                        onChange={(e) => executeEditorCommand('formatBlock', e.target.value)} 
                        className="lux-toolbar-select" 
                        defaultValue="p"
                        title="Formatting"
                      >
                        <option value="p">Paragraph</option>
                        <option value="h1">Heading 1</option>
                        <option value="h2">Heading 2</option>
                      </select>
                      <div style={{ width: 1, height: 20, background: 'var(--lux-border)', margin: '0 4px' }} />
                      <button type="button" onClick={() => executeEditorCommand('undo')} className="lux-toolbar-btn" title="Undo"><Undo size={15} /></button>
                      <button type="button" onClick={() => executeEditorCommand('redo')} className="lux-toolbar-btn" title="Redo"><Redo size={15} /></button>
                    </div>
                    <div 
                      ref={editorRef}
                      contentEditable
                      onInput={handleEditorInput}
                      className="lux-editor-content"
                      placeholder="Write a rich template showcase description..."
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--lux-muted)', display: 'block', marginBottom: 8 }}>Features Checklist highlights</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 12 }}>
                    {features.map((feat, idx) => (
                      <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, background: '#16233b', padding: '6px 12px', borderRadius: '6px', border: '1px solid var(--lux-border)', color: '#ffffff' }}>
                        <span style={{ flexGrow: 1, fontSize: '0.85rem' }}>{feat}</span>
                        <button
                          type="button"
                          onClick={() => removeFeature(idx)}
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="Add a new highlight..."
                      value={newFeatureText}
                      onChange={e => setNewFeatureText(e.target.value)}
                      style={{ margin: 0, background: '#16233b', color: '#ffffff', border: '1px solid var(--lux-border)' }}
                    />
                    <button
                      type="button"
                      onClick={addFeature}
                      className="btn-primary"
                      style={{ width: 'auto', height: '42px', padding: '0 16px', margin: 0, background: 'var(--lux-gold)' }}
                    >
                      Add
                    </button>
                  </div>
                </div>

                <button type="submit" className="btn-primary" style={{ background: 'var(--lux-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }} disabled={savingDetails}>
                  <Save size={16} /> {savingDetails ? 'Saving...' : 'Save Showcase details'}
                </button>
              </form>
            </div>

            {/* Showcase Media & Cover Uploader */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
              
              {/* PRIMARY COVER IMAGE UPLOADER */}
              <div className="p-card" style={{ background: '#111C30', border: '1px solid var(--lux-border)', padding: '30px' }}>
                <h3 className="lux-title-serif" style={{ fontSize: '1.2rem', marginBottom: 20, color: '#ffffff' }}>Primary Showcase Cover Image</h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20, alignItems: 'center' }}>
                  {p.previewImage ? (
                    <div style={{ position: 'relative', width: '100%', maxWidth: '340px', height: '200px', borderRadius: '12px', border: '1px solid var(--lux-border)', overflow: 'visible', background: '#16233b', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img src={getIconUrl(p.previewImage)} alt="Primary Cover" style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '12px' }} />
                      <button
                        type="button"
                        onClick={handleDeletePreviewImage}
                        style={{
                          position: 'absolute',
                          top: '-10px',
                          right: '-10px',
                          background: '#ef4444',
                          color: '#fff',
                          border: 'none',
                          borderRadius: '50%',
                          width: '24px',
                          height: '24px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'pointer',
                          boxShadow: '0 4px 10px rgba(239, 68, 68, 0.35)',
                          zIndex: 10
                        }}
                        title="Remove cover image"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div style={{ width: '100%', maxWidth: '340px', height: '200px', borderRadius: '12px', border: '1px dashed var(--lux-border)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', background: '#16233b', color: 'var(--lux-muted)', fontSize: '0.8rem', gap: 8 }}>
                      <span>No Cover Image Uploaded</span>
                    </div>
                  )}

                  <div style={{ position: 'relative', width: '220px', height: '42px', border: '1px solid var(--lux-gold)', borderRadius: '50px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', background: 'transparent' }}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePreviewImageUpload}
                      disabled={uploadingPreview}
                      style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '0.8rem', color: 'var(--lux-gold)', fontWeight: 600 }}>
                      {uploadingPreview ? 'Uploading cover...' : 'Upload/Change Cover Image'}
                    </span>
                  </div>
                </div>
              </div>

              {/* DYNAMIC SCREENSHOTS & RICH DESCRIPTIONS MANAGER (TEXTAREA GRID) */}
              <div className="p-card" style={{ background: '#111C30', border: '1px solid var(--lux-border)', padding: '30px' }}>
                <h3 className="lux-title-serif" style={{ fontSize: '1.2rem', marginBottom: 20, color: '#ffffff' }}>Showcase Layout Screens</h3>

                <div style={{ marginBottom: 20 }}>
                  <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--lux-muted)', display: 'block', marginBottom: 8 }}>Upload Template Screenshots</label>
                  <div style={{ position: 'relative', width: '100%', height: '80px', border: '2px dashed var(--lux-border)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#16233b', cursor: 'pointer' }}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleScreenshotUpload}
                      disabled={uploadingScreenshot}
                      style={{ position: 'absolute', inset: 0, opacity: 0, cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '0.8rem', color: 'var(--lux-muted)' }}>
                      {uploadingScreenshot ? 'Uploading image...' : '+ Choose screenshot...'}
                    </span>
                  </div>
                </div>

                {screenshots.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--lux-border)', paddingBottom: '8px' }}>
                      <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--lux-muted)', margin: 0 }}>Uploaded Screenshots ({screenshots.length})</label>
                      <button
                        type="button"
                        onClick={saveScreenshotDescriptions}
                        disabled={savingDescriptions}
                        style={{ background: 'none', border: 'none', color: 'var(--lux-gold)', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        <Save size={13} /> {savingDescriptions ? 'Saving...' : 'Save Descriptions'}
                      </button>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: '500px', overflowY: 'auto', paddingRight: '4px' }}>
                      {screenshots.map((s, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#16233b', padding: 8, borderRadius: 8, border: '1px solid var(--lux-border)' }}>
                          <img
                            src={getIconUrl(s.url)}
                            alt=""
                            style={{ width: '50px', height: '40px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--lux-border)', flexShrink: 0 }}
                          />
                          <textarea
                            className="lux-spec-input"
                            placeholder="Write a rich screenshootwise description/explanation for this layout variation..."
                            value={s.description || ''}
                            onChange={e => handleDescriptionChange(idx, e.target.value)}
                            style={{ minHeight: '60px', resize: 'vertical', fontFamily: 'inherit', lineHeight: '1.5' }}
                          />
                          <button
                            type="button"
                            onClick={() => deleteScreenshot(s.url)}
                            style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 4, flexShrink: 0 }}
                            title="Delete screenshot"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p style={{ fontSize: '0.75rem', color: 'var(--lux-muted)', textAlign: 'center', margin: '20px 0' }}>
                    No screenshots uploaded yet. Screenshots will populate the vertically stacked full-page scrollable gallery.
                  </p>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 🌟 USER SHOWCASE VIEW: PREMIUM THEMEFOREST PREVIEW LANDING 🌟 */}
      {/* ============================================================== */}
      {adminMode === 'preview' && (
        <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
          {/* SECTION 1: LUXURY HERO HEADER SECTION (WITH LIVE IFRAME DEPLOYMENT PREVIEW MOCKUP) */}
          <section className="lux-reveal lux-hero-section" style={{ maxWidth: '1280px', margin: '0 auto', width: '100%', padding: '80px 20px', display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: '60px', alignItems: 'center', flexGrow: 1 }}>
            <div>
              <div style={{ display: 'flex', gap: 8, marginBottom: 15 }}>
                {getCategoryTags().map((tag, idx) => (
                  <span key={idx} style={{ fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--lux-gold)', fontWeight: 600 }}>
                    {tag}
                  </span>
                ))}
              </div>
              <h2 className="lux-title-serif" style={{ fontSize: '3.4rem', lineHeight: '1.15', marginBottom: 25, color: 'var(--lux-text)' }}>
                {p.displayName} <br />
                <span className="lux-subtitle-italic">Live Showcase</span>
              </h2>
              <div 
                style={{ fontSize: '1.05rem', lineHeight: '1.8', color: 'var(--lux-muted)', marginBottom: 40, maxWidth: '500px' }}
                dangerouslySetInnerHTML={{ __html: p.description || 'Experience a premium, fully customized system layout designed to integrate bespoke controls and high-fidelity cloud setups. Explore screenshots and features below.' }}
              />
              <div style={{ display: 'flex', gap: 15 }}>
                <a href={getDeployedUrl(p.path)} target="_blank" rel="noopener noreferrer" className="lux-btn-outline">
                  LAUNCH LIVE PREVIEW <MoveRight size={15} />
                </a>
                
                {/* Dynamically displays BUY NOW CTA showing template single license price (Image 3) */}
                {isAuth ? (
                  <button onClick={() => { if (onDownload) onDownload(p.id); }} className="lux-btn-gold">
                    DOWNLOAD ZIP
                  </button>
                ) : (
                  <button onClick={() => setCheckoutTarget(p)} className="lux-btn-gold">
                    BUY NOW — {p.price ? `₹${p.price.toFixed(2)}` : '₹19.99'}
                  </button>
                )}
              </div>
            </div>
            
            <div style={{ position: 'relative' }}>
              <div style={{
                position: 'absolute',
                top: '-20px',
                left: '-20px',
                right: '20px',
                bottom: '20px',
                border: '1px solid var(--lux-gold)',
                borderRadius: '16px',
                zIndex: 1
              }} />
              
              {p.previewImage ? (
                <img
                  src={getIconUrl(p.previewImage)}
                  alt="Featured Showcase"
                  style={{
                    width: '100%',
                    height: '500px',
                    objectFit: 'cover',
                    borderRadius: '16px',
                    boxShadow: '0 30px 60px rgba(0,0,0,0.06)',
                    position: 'relative',
                    zIndex: 2,
                    display: 'block',
                    cursor: 'zoom-in'
                  }}
                  onClick={() => setLightboxImg(getIconUrl(p.previewImage))}
                />
              ) : (
                /* High-fidelity scaled live website iframe mockup */
                <div style={{
                  width: '100%',
                  height: '500px',
                  overflow: 'hidden',
                  position: 'relative',
                  background: '#111C30',
                  borderRadius: '16px',
                  boxShadow: '0 30px 60px rgba(0,0,0,0.4)',
                  border: '1px solid var(--lux-border)',
                  zIndex: 2
                }}>
                  <iframe
                    src={getDeployedUrl(p.path)}
                    style={{
                      width: '200%',
                      height: '1000px',
                      border: 'none',
                      transform: 'scale(0.5)',
                      transformOrigin: '0 0',
                      pointerEvents: 'none',
                      opacity: 0.98
                    }}
                  />
                  <div style={{ position: 'absolute', inset: 0, zIndex: 3 }} />
                </div>
              )}
            </div>
          </section>

          {/* DYNAMIC SPECS CHECKLIST */}
          {features.length > 0 && (
            <section style={{ borderTop: '1px solid var(--lux-border)', padding: '80px 0', background: 'rgba(17, 28, 48, 0.5)' }}>
              <div className="container lux-reveal">
                <div style={{ textAlign: 'center', marginBottom: '50px' }}>
                  <span style={{ fontSize: '0.75rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--lux-gold)' }}>INTELLIGENT SPECS</span>
                  <h3 className="lux-title-serif" style={{ fontSize: '2.2rem', marginTop: 10, color: '#ffffff' }}>Premium Template Feature Checklist</h3>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '30px' }}>
                  {features.map((feat, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: 15, alignItems: 'start' }}>
                      <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'rgba(34, 211, 238, 0.12)',
                        border: '1px solid rgba(34, 211, 238, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--lux-gold)',
                        fontSize: '0.85rem',
                        fontWeight: 'bold',
                        flexShrink: 0
                      }}>
                        ✓
                      </div>
                      <div>
                        <h4 className="lux-title-serif" style={{ fontSize: '1rem', margin: '0 0 6px 0', color: '#ffffff' }}>{feat}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--lux-muted)' }}>Verified and operational with cloud installer.</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* SECTION 2: VERTICALLY STACKED PREVIEWS */}
          <section className="container lux-reveal" style={{ padding: '40px 20px 80px 20px', borderTop: '1px solid var(--lux-border)' }}>
            <div style={{ textAlign: 'center', marginBottom: '50px' }}>
              <span style={{ fontSize: '0.75rem', letterSpacing: '0.25em', textTransform: 'uppercase', color: 'var(--lux-gold)', fontWeight: 600 }}>VISUAL WALKTHROUGH</span>
              <h3 className="lux-title-serif" style={{ fontSize: '2.4rem', marginTop: 10, color: '#ffffff' }}>Complete Layout & Screen Previews</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--lux-muted)', marginTop: 8 }}>Click any screen to view in full resolution</p>
              <div style={{ width: '60px', height: '1px', background: 'var(--lux-gold)', margin: '20px auto 0' }} />
            </div>

            {slides.length > 0 ? (
              <div className="lux-stacked-container">
                {slides.map((slide, idx) => (
                  <div
                    key={idx}
                    className="lux-stacked-item"
                  >
                    {/* Screenshot image wrap */}
                    <div className="lux-stacked-img-wrap" onClick={() => setLightboxImg(slide.url)}>
                      <img src={slide.url} alt="Showcase Preview" className="lux-stacked-img" />
                      <div className="lux-stacked-overlay">
                        <div style={{ background: 'rgba(17,28,48,0.95)', color: '#ffffff', border: '1px solid var(--lux-gold)', padding: '10px 22px', borderRadius: '50px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, boxShadow: '0 20px 40px rgba(0,0,0,0.5)' }}>
                          <ZoomIn size={15} /> VIEW FULLSCREEN
                        </div>
                      </div>
                    </div>

                    {/* Rich Screenshootwise Description block underneath the screenshot card */}
                    {slide.rawDescription && (
                      <div style={{ padding: '15px 0 35px 0' }}>
                        <p style={{ fontSize: '0.95rem', lineHeight: '1.7', color: 'var(--lux-muted)', margin: 0, maxWidth: '850px', whiteSpace: 'pre-line' }}>
                          {slide.rawDescription}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ padding: '80px 20px', border: '1px dashed var(--lux-border)', borderRadius: '12px', textAlign: 'center', background: '#111C30', maxWidth: '700px', margin: '40px auto' }}>
                <Image size={32} style={{ color: 'var(--lux-gold)', marginBottom: 12 }} />
                <p style={{ color: 'var(--lux-muted)', fontSize: '0.85rem' }}>No screenshots uploaded by administrator. Upload screenshots in the Admin Panel to populate layout list.</p>
              </div>
            )}
          </section>

          <Footer isAuth={isAuth} />

        </div>
      )}

      {/* ============================================================== */}
      {/* 🔍 FULL SCREEN LIGHTBOX ENLARGED POPUP MODAL 🔍 */}
      {/* ============================================================== */}
      {lightboxImg && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(9, 9, 8, 0.95)',
            backdropFilter: 'blur(15px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            animation: 'fadeIn 0.25s ease-out',
            cursor: 'zoom-out'
          }}
          onClick={() => setLightboxImg(null)}
        >
          {/* Close button */}
          <button
            onClick={() => setLightboxImg(null)}
            style={{
              position: 'absolute',
              top: '25px',
              right: '25px',
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              borderRadius: '50%',
              width: '44px',
              height: '44px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              zIndex: 100000
            }}
            onMouseEnter={e => e.target.style.background = 'rgba(255, 255, 255, 0.15)'}
            onMouseLeave={e => e.target.style.background = 'rgba(255, 255, 255, 0.08)'}
          >
            <X size={24} />
          </button>

          {/* High-res Enlarged Image */}
          <img
            src={lightboxImg}
            alt="Enlarged layout preview"
            style={{
              maxWidth: '92%',
              maxHeight: '88vh',
              objectFit: 'contain',
              borderRadius: '10px',
              boxShadow: '0 30px 70px rgba(0,0,0,0.6)',
              animation: 'zoomIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
              border: '1px solid rgba(255,255,255,0.1)'
            }}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

    </div>
  );
}
