import React, { useState, useEffect } from 'react';
import { Server, FileCode, HelpCircle, AlertTriangle, Plus, Edit2, Trash2, Save, RefreshCw, X, Monitor, Cpu, Globe, ChevronLeft, Download } from 'lucide-react';

export default function GuideView({ apiUrl, isAuth, showToast, onBack }) {
  const [guide, setGuide] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [platform, setPlatform] = useState('xampp'); // xampp, wamp, custom
  const [copiedText, setCopiedText] = useState('');
  const [expandedFaq, setExpandedFaq] = useState(null);

  // Generates a beautifully styled, print-ready HTML layout and prompts the native PDF printing dialogue
  const handleDownloadGuide = () => {
    if (!guide) return;

    let htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>${guide.bannerTitle || 'System Configuration & Deployment Hub'}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
          
          * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
          }

          body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            color: #1e293b;
            background: #ffffff;
            line-height: 1.6;
            padding: 40px;
            max-width: 850px;
            margin: 0 auto;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }

          .header-banner {
            background: linear-gradient(135deg, #0891b2 0%, #0369a1 100%);
            color: #ffffff;
            padding: 40px;
            border-radius: 20px;
            margin-bottom: 40px;
            box-shadow: 0 10px 25px rgba(8, 145, 178, 0.15);
          }

          .banner-tag {
            display: inline-block;
            background: rgba(255, 255, 255, 0.2);
            color: #ffffff;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.75rem;
            font-weight: 600;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            marginBottom: 16px;
            backdrop-filter: blur(4px);
          }

          h1 {
            font-size: 2.2rem;
            font-weight: 800;
            color: #ffffff;
            line-height: 1.25;
            letter-spacing: -0.02em;
            margin-top: 8px;
            margin-bottom: 12px;
          }

          .subtitle {
            font-size: 1.05rem;
            color: rgba(255, 255, 255, 0.9);
            max-width: 700px;
            margin: 0;
          }

          h2 {
            font-size: 1.5rem;
            font-weight: 700;
            color: #0f172a;
            margin-top: 45px;
            margin-bottom: 20px;
            padding-bottom: 8px;
            border-bottom: 2px solid #e2e8f0;
            position: relative;
            page-break-after: avoid;
          }

          h2::after {
            content: '';
            position: absolute;
            bottom: -2px;
            left: 0;
            width: 60px;
            height: 2px;
            background: #0891b2;
          }

          h3 {
            font-size: 1.15rem;
            font-weight: 600;
            color: #0f172a;
            margin-top: 24px;
            margin-bottom: 12px;
            page-break-after: avoid;
          }

          p {
            margin-bottom: 18px;
            font-size: 0.95rem;
            color: #475569;
          }

          ol, ul {
            padding-left: 24px;
            margin-bottom: 24px;
            font-size: 0.95rem;
            color: #475569;
          }

          li {
            margin-bottom: 8px;
          }

          code {
            font-family: Menlo, Monaco, Consolas, "Courier New", monospace;
            background: #f1f5f9;
            color: #0f172a;
            padding: 2px 6px;
            border-radius: 6px;
            font-size: 0.85rem;
            border: 1px solid #e2e8f0;
          }

          pre {
            background: #0f172a;
            color: #f8fafc;
            padding: 18px;
            border-radius: 12px;
            overflow-x: auto;
            font-family: Menlo, Monaco, Consolas, "Courier New", monospace;
            font-size: 0.85rem;
            line-height: 1.5;
            margin: 18px 0;
            border: 1px solid #1e293b;
          }

          .card {
            border: 1px solid #e2e8f0;
            border-radius: 14px;
            padding: 24px;
            margin-bottom: 24px;
            background: #f8fafc;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.02);
            page-break-inside: avoid;
          }

          .card h3 {
            margin-top: 0;
            color: #0891b2;
            display: flex;
            align-items: center;
            gap: 8px;
          }

          .faq-item {
            margin-bottom: 24px;
            padding: 20px;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
            background: #ffffff;
            page-break-inside: avoid;
          }

          .faq-q {
            font-weight: 700;
            color: #0f172a;
            font-size: 1rem;
            margin-bottom: 8px;
            display: flex;
            gap: 6px;
          }

          .faq-a {
            color: #475569;
            font-size: 0.95rem;
            padding-left: 20px;
            border-left: 2px solid #e2e8f0;
          }

          .limit-item {
            padding: 12px 18px;
            border-left: 4px solid #ef4444;
            background: rgba(239, 68, 68, 0.03);
            border-radius: 0 8px 8px 0;
            margin-bottom: 12px;
            font-size: 0.9rem;
            color: #475569;
            page-break-inside: avoid;
          }

          .limit-title {
            font-weight: 700;
            color: #ef4444;
            margin-bottom: 2px;
          }

          .check-item {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 10px;
            font-size: 0.9rem;
          }

          .check-box {
            width: 16px;
            height: 16px;
            border: 2px solid #10b981;
            background: rgba(16, 185, 129, 0.1);
            color: #10b981;
            font-weight: bold;
            font-size: 10px;
            display: flex;
            align-items: center;
            justifyContent: center;
            border-radius: 4px;
            flex-shrink: 0;
          }

          .contact-item {
            display: flex;
            gap: 8px;
            margin-bottom: 12px;
            font-size: 0.9rem;
          }

          .bullet {
            color: #0891b2;
            font-weight: bold;
          }

          @media print {
            body {
              padding: 0;
              color: #000000;
            }
            .header-banner {
              background: #0891b2 !important;
              color: #ffffff !important;
              padding: 30px;
              border-radius: 12px;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .card {
              border: 1px solid #cbd5e1;
              background: #f8fafc !important;
              box-shadow: none;
            }
            .faq-item {
              border: 1px solid #cbd5e1;
            }
            pre {
              background: #0f172a !important;
              color: #f8fafc !important;
            }
          }
        </style>
      </head>
      <body>
        <div class="header-banner">
          <div class="banner-tag">${guide.bannerButtonText || 'PORTAL DOCUMENTATION'}</div>
          <h1>${guide.bannerTitle || 'System Configuration & Deployment Hub'}</h1>
          <p class="subtitle">${guide.bannerDesc || 'Everything you need to know about setting up your downloaded templates...'}</p>
        </div>
        
        <h2>${guide.step1Title || 'Step 1: Local Environment & Directory Setup'}</h2>
        <p>${guide.step1Desc || ''}</p>
    `;

    if (guide.platforms && guide.platforms.length > 0) {
      guide.platforms.forEach(plat => {
        htmlContent += `
          <div class="card">
            <h3>${plat.label} - ${plat.title || 'Installation Steps'}</h3>
        `;
        if (plat.steps && plat.steps.length > 0) {
          htmlContent += `<ol>`;
          plat.steps.forEach(step => {
            if (step.includes('my_extracted_template')) {
              const pathText = plat.id === 'xampp' ? 'C:\\xampp\\htdocs\\my_extracted_template\\' : 'C:\\wamp64\\www\\my_extracted_template\\';
              htmlContent += `<li>${step} <code>${pathText}</code></li>`;
            } else {
              htmlContent += `<li>${step}</li>`;
            }
          });
          htmlContent += `</ol>`;
        }
        htmlContent += `</div>`;
      });
    }

    htmlContent += `<h2>${guide.step2Title || 'Step 2: Database Connection & Schema Setup'}</h2>`;
    htmlContent += `<p>${guide.step2Desc || ''}</p>`;

    if (guide.dbSteps && guide.dbSteps.length > 0) {
      guide.dbSteps.forEach(step => {
        htmlContent += `
          <div class="card">
            <h3>${step.title}</h3>
            <p style="white-space: pre-line; color: #475569; font-size: 0.9rem; margin-bottom: 12px;">${step.text}</p>
        `;
        
        if (step.title.toLowerCase().includes('connection') || step.title.toLowerCase().includes('credential')) {
          htmlContent += `
            <pre>&lt;?php
// Typical Database Settings
define('DB_HOST', 'localhost');
define('DB_USER', 'root');      // Default user is 'root'
define('DB_PASS', '');          // Default password is blank
define('DB_NAME', 'your_created_db_name');
?&gt;</pre>
          `;
        }
        htmlContent += `</div>`;
      });
    }

    htmlContent += `<h2>${guide.faqTitle || 'Frequently Asked Questions'}</h2>`;
    if (guide.faqs && guide.faqs.length > 0) {
      guide.faqs.forEach(faq => {
        htmlContent += `
          <div class="faq-item">
            <div class="faq-q"><span>Q:</span> ${faq.q}</div>
            <div class="faq-a">${faq.a.split('\n').map(line => `<p style="margin: 0 0 8px 0;">${line}</p>`).join('')}</div>
          </div>
        `;
      });
    }

    htmlContent += `<h2>System Limitations</h2>`;
    if (guide.limitations && guide.limitations.length > 0) {
      htmlContent += `<div style="margin-bottom: 24px;">`;
      guide.limitations.forEach(limit => {
        const parts = limit.split(':');
        const title = parts.length > 1 ? parts[0] + ':' : '';
        const desc = parts.length > 1 ? parts.slice(1).join(':') : limit;
        htmlContent += `
          <div class="limit-item">
            ${title ? `<div class="limit-title">${title}</div>` : ''}
            <div>${desc}</div>
          </div>
        `;
      });
      htmlContent += `</div>`;
    }

    htmlContent += `<h2>Quick Start Checklist</h2>`;
    if (guide.checklist && guide.checklist.length > 0) {
      htmlContent += `<div style="margin-bottom: 24px;">`;
      guide.checklist.forEach(item => {
        htmlContent += `
          <div class="check-item">
            <div class="check-box">✓</div>
            <div style="color: #475569;">${item}</div>
          </div>
        `;
      });
      htmlContent += `</div>`;
    }

    htmlContent += `<h2>Need Configuration Help?</h2>`;
    if (guide.contacts && guide.contacts.length > 0) {
      htmlContent += `<div style="margin-bottom: 24px;">`;
      guide.contacts.forEach(contact => {
        const parts = contact.split(':');
        const title = parts.length > 1 ? parts[0] + ':' : '';
        const desc = parts.length > 1 ? parts.slice(1).join(':') : contact;
        htmlContent += `
          <div class="contact-item">
            <span class="bullet">•</span>
            <div>
              ${title ? `<strong style="color: #0f172a;">${title}</strong> ` : ''}
              <span style="color: #475569;">${desc}</span>
            </div>
          </div>
        `;
      });
      htmlContent += `</div>`;
    }

    htmlContent += `
      </body>
      </html>
    `;

    // Dynamic clean rendering via print window to create absolute PDF
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(htmlContent);
      printWindow.document.close();
      
      // Auto-trigger native print dialogues cleanly
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 500);
    } else {
      if (showToast) {
        showToast("Please allow popups to open the PDF print manager.");
      }
    }
  };

  // Edit states
  const [faqModal, setFaqModal] = useState({ isOpen: false, idx: null, q: '', a: '' });
  const [limitModal, setLimitModal] = useState({ isOpen: false, idx: null, text: '' });
  const [checkModal, setCheckModal] = useState({ isOpen: false, idx: null, text: '' });
  const [stepModal, setStepModal] = useState({ isOpen: false, platId: null, idx: null, text: '' });
  const [dbModal, setDbModal] = useState({ isOpen: false, idx: null, title: '', text: '' });
  const [contactModal, setContactModal] = useState({ isOpen: false, idx: null, text: '' });
  const [textModal, setTextModal] = useState({ isOpen: false, field: '', label: '', value: '' });

  const openTextEdit = (field, label) => {
    setTextModal({
      isOpen: true,
      field,
      label,
      value: guide[field] || ''
    });
  };

  const saveTextEdit = (e) => {
    e.preventDefault();
    setGuide({ ...guide, [textModal.field]: textModal.value });
    setHasUnsavedChanges(true);
    setTextModal({ isOpen: false, field: '', label: '', value: '' });
  };

  // Fetch guide configuration from API
  const loadGuide = () => {
    setLoading(true);
    fetch(`${apiUrl}/guide`)
      .then(res => res.json())
      .then(data => {
        setGuide(data);
        setHasUnsavedChanges(false);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load guide configuration", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadGuide();
  }, [apiUrl]);

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(''), 2000);
  };

  // 💾 Publish to DB
  const handlePublish = async () => {
    try {
      const res = await fetch(`${apiUrl}/guide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(guide)
      });
      const data = await res.json();
      if (data.status === 'success') {
        setHasUnsavedChanges(false);
        if (showToast) {
          showToast("Setup guide changes published successfully!");
        }
      } else {
        if (showToast) {
          showToast("Save error: " + data.message);
        }
      }
    } catch {
      if (showToast) {
        showToast("Failed to reach backend configuration server.");
      }
    }
  };

  // Discard changes
  const handleDiscard = () => {
    loadGuide();
  };

  // --- CRUD ACTIONS FOR FAQS ---
  const saveFaq = (e) => {
    e.preventDefault();
    const updatedFaqs = [...(guide.faqs || [])];
    if (faqModal.idx === 'new') {
      updatedFaqs.push({ q: faqModal.q, a: faqModal.a });
    } else {
      updatedFaqs[faqModal.idx] = { q: faqModal.q, a: faqModal.a };
    }
    setGuide({ ...guide, faqs: updatedFaqs });
    setHasUnsavedChanges(true);
    setFaqModal({ isOpen: false, idx: null, q: '', a: '' });
  };

  const deleteFaq = (idx, e) => {
    e.stopPropagation();
    const updatedFaqs = (guide.faqs || []).filter((_, i) => i !== idx);
    setGuide({ ...guide, faqs: updatedFaqs });
    setHasUnsavedChanges(true);
  };

  // --- CRUD ACTIONS FOR LIMITATIONS ---
  const saveLimit = (e) => {
    e.preventDefault();
    const updatedLimits = [...(guide.limitations || [])];
    if (limitModal.idx === 'new') {
      updatedLimits.push(limitModal.text);
    } else {
      updatedLimits[limitModal.idx] = limitModal.text;
    }
    setGuide({ ...guide, limitations: updatedLimits });
    setHasUnsavedChanges(true);
    setLimitModal({ isOpen: false, idx: null, text: '' });
  };

  const deleteLimit = (idx) => {
    const updatedLimits = (guide.limitations || []).filter((_, i) => i !== idx);
    setGuide({ ...guide, limitations: updatedLimits });
    setHasUnsavedChanges(true);
  };

  // --- CRUD ACTIONS FOR CHECKLIST ---
  const saveCheck = (e) => {
    e.preventDefault();
    const updatedChecklist = [...(guide.checklist || [])];
    if (checkModal.idx === 'new') {
      updatedChecklist.push(checkModal.text);
    } else {
      updatedChecklist[checkModal.idx] = checkModal.text;
    }
    setGuide({ ...guide, checklist: updatedChecklist });
    setHasUnsavedChanges(true);
    setCheckModal({ isOpen: false, idx: null, text: '' });
  };

  const deleteCheck = (idx) => {
    const updatedChecklist = (guide.checklist || []).filter((_, i) => i !== idx);
    setGuide({ ...guide, checklist: updatedChecklist });
    setHasUnsavedChanges(true);
  };

  // --- CRUD ACTIONS FOR PLATFORM STEPS ---
  const saveStep = (e) => {
    e.preventDefault();
    const updatedPlats = (guide.platforms || []).map(plat => {
      if (plat.id === stepModal.platId) {
        const updatedSteps = [...(plat.steps || [])];
        if (stepModal.idx === 'new') {
          updatedSteps.push(stepModal.text);
        } else {
          updatedSteps[stepModal.idx] = stepModal.text;
        }
        return { ...plat, steps: updatedSteps };
      }
      return plat;
    });
    setGuide({ ...guide, platforms: updatedPlats });
    setHasUnsavedChanges(true);
    setStepModal({ isOpen: false, platId: null, idx: null, text: '' });
  };

  const deleteStep = (platId, idx) => {
    const updatedPlats = (guide.platforms || []).map(plat => {
      if (plat.id === platId) {
        const updatedSteps = (plat.steps || []).filter((_, i) => i !== idx);
        return { ...plat, steps: updatedSteps };
      }
      return plat;
    });
    setGuide({ ...guide, platforms: updatedPlats });
    setHasUnsavedChanges(true);
  };

  // --- CRUD ACTIONS FOR DATABASE STEPS ---
  const saveDbStep = (e) => {
    e.preventDefault();
    const updatedDbSteps = [...(guide.dbSteps || [])];
    if (dbModal.idx === 'new') {
      updatedDbSteps.push({ title: dbModal.title, text: dbModal.text });
    } else {
      updatedDbSteps[dbModal.idx] = { title: dbModal.title, text: dbModal.text };
    }
    setGuide({ ...guide, dbSteps: updatedDbSteps });
    setHasUnsavedChanges(true);
    setDbModal({ isOpen: false, idx: null, title: '', text: '' });
  };

  const deleteDbStep = (idx) => {
    const updatedDbSteps = (guide.dbSteps || []).filter((_, i) => i !== idx);
    setGuide({ ...guide, dbSteps: updatedDbSteps });
    setHasUnsavedChanges(true);
  };

  // --- CRUD ACTIONS FOR CONTACTS ---
  const saveContact = (e) => {
    e.preventDefault();
    const updatedContacts = [...(guide.contacts || [])];
    if (contactModal.idx === 'new') {
      updatedContacts.push(contactModal.text);
    } else {
      updatedContacts[contactModal.idx] = contactModal.text;
    }
    setGuide({ ...guide, contacts: updatedContacts });
    setHasUnsavedChanges(true);
    setContactModal({ isOpen: false, idx: null, text: '' });
  };

  const deleteContact = (idx) => {
    const updatedContacts = (guide.contacts || []).filter((_, i) => i !== idx);
    setGuide({ ...guide, contacts: updatedContacts });
    setHasUnsavedChanges(true);
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '300px', color: 'var(--text-muted)' }}>
        <RefreshCw className="spin" size={32} style={{ color: 'var(--accent)', marginBottom: '16px' }} />
        <p style={{ fontSize: '0.95rem' }}>Loading dynamic guide configurations...</p>
      </div>
    );
  }

  if (!guide) return null;

  const activePlat = (guide.platforms || []).find(p => p.id === platform) || (guide.platforms || [])[0];

  return (
    <div style={{ animation: 'zoomIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)', color: 'var(--text)' }}>
      
      {/* 🚀 TOP NAVIGATION AND ACTIONS ROW */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '24px',
        gap: '16px',
        flexWrap: 'wrap'
      }}>
        {/* Back Button */}
        <button
          onClick={onBack || (() => window.history.back())}
          className="theme-toggle"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 18px',
            fontSize: '0.85rem',
            fontWeight: '600',
            background: 'var(--surface)',
            color: 'var(--text)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.border = '1px solid var(--accent)';
            e.currentTarget.style.color = 'var(--accent)';
            e.currentTarget.style.transform = 'translateX(-2px)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.border = '1px solid var(--border)';
            e.currentTarget.style.color = 'var(--text)';
            e.currentTarget.style.transform = 'translateX(0)';
          }}
        >
          <ChevronLeft size={16} />
          <span>Back to Templates</span>
        </button>

        {/* Download Button */}
        <button
          onClick={handleDownloadGuide}
          className="btn-primary"
          style={{
            width: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            fontSize: '0.85rem',
            fontWeight: '600',
            borderRadius: '12px',
            cursor: 'pointer',
            background: 'var(--accent-gradient)',
            color: '#ffffff',
            border: 'none',
            transition: 'all 0.2s ease',
            boxShadow: '0 4px 12px rgba(6, 182, 212, 0.25)'
          }}
          onMouseEnter={e => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = '0 6px 16px rgba(6, 182, 212, 0.35)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(6, 182, 212, 0.25)';
          }}
        >
          <Download size={16} />
          <span>Download Guide (PDF)</span>
        </button>
      </div>

      {/* 🌟 HERO BANNER */}
      <div className="guide-hero" style={{
        background: 'var(--accent-gradient)',
        borderRadius: '24px',
        padding: '40px',
        marginBottom: '40px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 20px 40px rgba(6, 182, 212, 0.15)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center'
      }}>
        {/* Decorative subtle background shapes */}
        <div style={{ position: 'absolute', top: '-20%', right: '-10%', width: '300px', height: '300px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '50%', filter: 'blur(30px)' }} />
        <div style={{ position: 'absolute', bottom: '-30%', left: '20%', width: '200px', height: '200px', background: 'rgba(255, 255, 255, 0.05)', borderRadius: '50%', filter: 'blur(20px)' }} />

        <div style={{ position: 'relative', zIndex: 2 }}>
          <span style={{
            background: 'rgba(255, 255, 255, 0.2)',
            color: '#ffffff',
            padding: '6px 14px',
            borderRadius: '20px',
            fontSize: '0.75rem',
            fontWeight: '600',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px',
            backdropFilter: 'blur(4px)'
          }}>
            <span>{guide.bannerButtonText || 'Download Portal Documentation'}</span>
            {isAuth && (
              <button
                type="button"
                onClick={() => openTextEdit('bannerButtonText', 'Banner Button Text')}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center' }}
              >
                <Edit2 size={12} />
              </button>
            )}
          </span>
          <h1 style={{ fontSize: '2.4rem', fontWeight: '800', color: '#ffffff', marginBottom: '12px', letterSpacing: '-0.02em', lineHeight: '1.2', display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <span>{guide.bannerTitle || 'System Configuration & Deployment Hub'}</span>
            {isAuth && (
              <button
                type="button"
                onClick={() => openTextEdit('bannerTitle', 'Banner Title')}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center' }}
              >
                <Edit2 size={18} />
              </button>
            )}
          </h1>
          <p style={{ fontSize: '1.05rem', color: 'rgba(255, 255, 255, 0.85)', maxWidth: '650px', lineHeight: '1.6', margin: 0, display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <span>{guide.bannerDesc || 'Everything you need to know about setting up your downloaded templates...'}</span>
            {isAuth && (
              <button
                type="button"
                onClick={() => openTextEdit('bannerDesc', 'Banner Description')}
                style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: 0, marginTop: 4, display: 'flex', alignItems: 'center' }}
              >
                <Edit2 size={14} />
              </button>
            )}
          </p>
        </div>
      </div>

      <div className="guide-main-grid" style={{ display: 'grid', gridTemplateColumns: '3fr 1fr', gap: '30px', alignItems: 'start' }}>
        
        {/* LEFT COLUMN: GUIDES & CONFIGS */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '35px' }}>
          
          {/* SECTION 1: SYSTEM SETUP & DIRECTORY SCHEME */}
          <section className="p-card" style={{ padding: '30px', margin: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <div style={{ background: 'var(--accent)', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                <Server size={20} />
              </div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: '700', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>{guide.step1Title || 'Step 1: Local Environment & Directory Setup'}</span>
                {isAuth && (
                  <button
                    type="button"
                    onClick={() => openTextEdit('step1Title', 'Step 1 Title')}
                    style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                  >
                    <Edit2 size={14} />
                  </button>
                )}
              </h2>
            </div>
            
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '20px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <span>{guide.step1Desc || 'Because these templates utilize backend engines (such as PHP and databases) to power their dynamic dashboards, contact forms, and client portals, double-clicking files directly from your file explorer will NOT work. You must run them inside a local web server environment.'}</span>
              {isAuth && (
                <button
                  type="button"
                  onClick={() => openTextEdit('step1Desc', 'Step 1 Description')}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, marginTop: 2, display: 'flex', alignItems: 'center' }}
                >
                  <Edit2 size={12} />
                </button>
              )}
            </p>

            {/* Platform Selector Tabs */}
            <div className="guide-selector-tabs" style={{ display: 'flex', gap: '8px', marginBottom: '20px', background: 'var(--border)', padding: '4px', borderRadius: '12px' }}>
              {(guide.platforms || []).map(plat => (
                <button
                  key={plat.id}
                  type="button"
                  onClick={() => setPlatform(plat.id)}
                  style={{
                    flex: 1,
                    padding: '10px',
                    borderRadius: '8px',
                    border: 'none',
                    background: platform === plat.id ? 'var(--surface-solid)' : 'transparent',
                    color: platform === plat.id ? 'var(--accent)' : 'var(--text-muted)',
                    fontWeight: platform === plat.id ? '600' : '500',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                    transition: 'all 0.2s ease',
                    boxShadow: platform === plat.id ? '0 4px 10px rgba(0,0,0,0.1)' : 'none'
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                    {plat.id === 'xampp' ? <Monitor size={16} /> :
                     plat.id === 'wamp' ? <Cpu size={16} /> :
                     <Globe size={16} />}
                  </span>
                  <span>{plat.label}</span>
                </button>
              ))}
            </div>

            {/* Contextual Platform Content */}
            <div style={{
              background: 'var(--input-bg)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              padding: '20px',
              animation: 'zoomIn 0.3s ease'
            }}>
              {activePlat && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <h4 style={{ color: 'var(--text)', fontSize: '0.95rem', margin: 0 }}>{activePlat.title}</h4>
                    {isAuth && (
                      <button
                        type="button"
                        onClick={() => setStepModal({ isOpen: true, platId: activePlat.id, idx: 'new', text: '' })}
                        className="action-pill"
                        style={{ display: 'flex', alignItems: 'center', gap: 4, padding: '4px 8px', fontSize: '0.75rem', margin: 0 }}
                      >
                        <Plus size={12} /> Add Step
                      </button>
                    )}
                  </div>

                  <ol style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                    {(activePlat.steps || []).map((step, idx) => (
                      <li key={idx} style={{ position: 'relative' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                          <span style={{ lineHeight: '1.5' }}>{step}</span>
                          {isAuth && (
                            <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                              <button
                                type="button"
                                onClick={() => setStepModal({ isOpen: true, platId: activePlat.id, idx, text: step })}
                                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}
                              >
                                <Edit2 size={12} />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteStep(activePlat.id, idx)}
                                style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 2 }}
                              >
                                <Trash2 size={12} />
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Copy paths check helpers */}
                        {step.includes('my_extracted_template') && (
                          <div style={{
                            background: '#030712',
                            padding: '8px 12px',
                            borderRadius: '8px',
                            marginTop: '8px',
                            fontFamily: 'monospace',
                            fontSize: '0.8rem',
                            color: '#67e8f9',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            border: '1px solid var(--border)'
                          }}>
                            <span>{activePlat.id === 'xampp' ? 'C:\\xampp\\htdocs\\my_extracted_template\\' : 'C:\\wamp64\\www\\my_extracted_template\\'}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(activePlat.id === 'xampp' ? 'C:\\xampp\\htdocs\\my_extracted_template\\' : 'C:\\wamp64\\www\\my_extracted_template\\', activePlat.id + '_path')}
                              style={{ background: 'transparent', border: 'none', color: copiedText === activePlat.id + '_path' ? '#10b981' : 'var(--text-muted)', cursor: 'pointer', fontSize: '0.75rem', fontWeight: '600' }}
                            >
                              {copiedText === activePlat.id + '_path' ? 'Copied ✓' : 'Copy'}
                            </button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </section>

          {/* SECTION 2: DATABASE & CREDENTIAL MANAGEMENT */}
          <section className="p-card" style={{ padding: '30px', margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ background: 'var(--accent)', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                  <FileCode size={20} />
                </div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: '700', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>{guide.step2Title || 'Step 2: Database Connection & Schema Setup'}</span>
                  {isAuth && (
                    <button
                      type="button"
                      onClick={() => openTextEdit('step2Title', 'Step 2 Title')}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                    >
                      <Edit2 size={14} />
                    </button>
                  )}
                </h2>
              </div>
              {isAuth && (
                <button
                  type="button"
                  onClick={() => setDbModal({ isOpen: true, idx: 'new', title: '', text: '' })}
                  className="btn-primary"
                  style={{ width: 'auto', padding: '6px 14px', fontSize: '0.8rem', height: '34px', display: 'flex', alignItems: 'center', gap: 4, margin: 0 }}
                >
                  <Plus size={14} /> Add DB Step
                </button>
              )}
            </div>
            
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '20px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
              <span>{guide.step2Desc || 'Most templates containing administration portals, authentication protocols, or user managers rely on SQLite or MySQL databases. Follow these instructions to set up the data source for your extracted project files:'}</span>
              {isAuth && (
                <button
                  type="button"
                  onClick={() => openTextEdit('step2Desc', 'Step 2 Description')}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0, marginTop: 2, display: 'flex', alignItems: 'center' }}
                >
                  <Edit2 size={12} />
                </button>
              )}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {(guide.dbSteps || []).map((step, idx) => (
                <div key={idx} style={{ borderLeft: '3px solid var(--accent)', paddingLeft: '16px', position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                    <h4 style={{ fontSize: '1rem', color: 'var(--text)', marginBottom: '6px' }}>{step.title}</h4>
                    {isAuth && (
                      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                        <button
                          type="button"
                          onClick={() => setDbModal({ isOpen: true, idx, title: step.title, text: step.text })}
                          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}
                        >
                          <Edit2 size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDbStep(idx)}
                          style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 2 }}
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    )}
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', lineHeight: '1.5', whiteSpace: 'pre-line' }}>
                    {step.text}
                  </p>
                  
                  {(step.title.toLowerCase().includes('connection') || step.title.toLowerCase().includes('credential')) && (
                    <div style={{ position: 'relative', marginTop: 10 }}>
                      <pre style={{
                        background: '#030712',
                        padding: '16px',
                        borderRadius: '10px',
                        fontFamily: 'monospace',
                        fontSize: '0.8rem',
                        color: '#e2e8f0',
                        border: '1px solid var(--border)',
                        overflowX: 'auto',
                        margin: 0
                      }}>
{`<?php
// Typical Database Settings
define('DB_HOST', 'localhost');
define('DB_USER', 'root');      // Default user is 'root'
define('DB_PASS', '');          // Default password is blank
define('DB_NAME', 'your_created_db_name');
`}
                      </pre>
                      <button
                        type="button"
                        onClick={() => handleCopy(`<?php\ndefine('DB_HOST', 'localhost');\ndefine('DB_USER', 'root');\ndefine('DB_PASS', '');\ndefine('DB_NAME', 'your_created_db_name');`, 'db_code')}
                        style={{
                          position: 'absolute',
                          top: '10px',
                          right: '10px',
                          background: 'rgba(255,255,255,0.06)',
                          border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: '6px',
                          color: copiedText === 'db_code' ? '#10b981' : 'var(--text)',
                          padding: '4px 8px',
                          cursor: 'pointer',
                          fontSize: '0.7rem',
                          fontWeight: '600'
                        }}
                      >
                        {copiedText === 'db_code' ? 'Copied ✓' : 'Copy'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* SECTION 3: FAQ ACCORDION */}
          <section className="p-card" style={{ padding: '30px', margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ background: 'var(--accent)', width: '36px', height: '36px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>
                  <HelpCircle size={20} />
                </div>
                <h2 style={{ fontSize: '1.4rem', fontWeight: '700', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>{guide.faqTitle || 'Frequently Asked Questions'}</span>
                  {isAuth && (
                    <button
                      type="button"
                      onClick={() => openTextEdit('faqTitle', 'FAQ Title')}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                    >
                      <Edit2 size={14} />
                    </button>
                  )}
                </h2>
              </div>
              {isAuth && (
                <button
                  type="button"
                  onClick={() => setFaqModal({ isOpen: true, idx: 'new', q: '', a: '' })}
                  className="btn-primary"
                  style={{ width: 'auto', padding: '6px 14px', fontSize: '0.8rem', height: '34px', display: 'flex', alignItems: 'center', gap: 4 }}
                >
                  <Plus size={14} /> Add FAQ
                </button>
              )}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {(guide.faqs || []).map((faq, idx) => {
                const isExpanded = expandedFaq === idx;
                return (
                  <div
                    key={idx}
                    style={{
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      background: 'var(--surface)',
                      overflow: 'hidden',
                      transition: 'all 0.25s ease'
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedFaq(isExpanded ? null : idx)}
                      style={{
                        width: '100%',
                        background: 'none',
                        border: 'none',
                        padding: '16px 20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        textAlign: 'left',
                        cursor: 'pointer',
                        color: isExpanded ? 'var(--accent)' : 'var(--text)',
                        fontWeight: '600',
                        fontSize: '0.95rem',
                        outline: 'none',
                        transition: 'color 0.2s ease'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, width: '90%' }}>
                        <span>{faq.q}</span>
                        {isAuth && (
                          <div style={{ display: 'inline-flex', gap: 6, marginLeft: 8 }}>
                            <span
                              onClick={(e) => {
                                e.stopPropagation();
                                setFaqModal({ isOpen: true, idx, q: faq.q, a: faq.a });
                              }}
                              style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', padding: '2px 6px', border: '1px solid var(--border)', borderRadius: 4, background: 'var(--input-bg)' }}
                            >
                              Edit
                            </span>
                            <span
                              onClick={(e) => deleteFaq(idx, e)}
                              style={{ color: '#ef4444', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', padding: '2px 6px', border: '1px solid var(--border)', borderRadius: 4, background: 'var(--input-bg)' }}
                            >
                              Delete
                            </span>
                          </div>
                        )}
                      </div>
                      <span style={{
                        fontSize: '1.1rem',
                        transform: isExpanded ? 'rotate(45deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                        display: 'inline-block'
                      }}>
                        +
                      </span>
                    </button>
                    <div style={{
                      maxHeight: isExpanded ? '200px' : '0px',
                      opacity: isExpanded ? 1 : 0,
                      overflow: 'hidden',
                      transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                      borderTop: isExpanded ? '1px solid var(--border)' : 'none'
                    }}>
                      <div style={{
                        padding: '16px 20px',
                        color: 'var(--text-muted)',
                        fontSize: '0.9rem',
                        lineHeight: '1.6',
                        background: 'var(--input-bg)'
                      }}>
                        {faq.a.split('\n').map((line, lIdx) => <p key={lIdx} style={{ margin: lIdx > 0 ? '8px 0 0 0' : 0 }}>{line}</p>)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

        </div>

        {/* RIGHT COLUMN: SYSTEM LIMITATIONS & IMPORTANT INFO */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          <div className="p-card" style={{
            background: 'linear-gradient(180deg, var(--surface) 0%, rgba(239, 68, 68, 0.03) 100%)',
            border: '1px solid var(--border)',
            padding: '24px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#ef4444', marginBottom: '15px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertTriangle size={18} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0 }}>System Limitations</h3>
              </div>
              {isAuth && (
                <button
                  type="button"
                  onClick={() => setLimitModal({ isOpen: true, idx: 'new', text: '' })}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', padding: 2 }}
                >
                  <Plus size={14} />
                </button>
              )}
            </div>
            
            <ul style={{
              padding: 0,
              listStyleType: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              lineHeight: '1.5'
            }}>
              {(guide.limitations || []).map((limit, idx) => {
                const parts = limit.split(':');
                const title = parts.length > 1 ? parts[0] + ':' : '';
                const desc = parts.length > 1 ? parts.slice(1).join(':') : limit;
                return (
                  <li key={idx} style={{ display: 'flex', gap: '10px' }}>
                    <span style={{ color: '#ef4444', fontWeight: 'bold' }}>•</span>
                    <div style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%', gap: 6 }}>
                        <div style={{ fontSize: '0.85rem' }}>
                          {title && <strong style={{ color: 'var(--text)', display: 'block', marginBottom: 2 }}>{title}</strong>}
                          <p style={{ marginTop: '2px' }}>{desc}</p>
                        </div>
                        {isAuth && (
                          <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                            <button
                              type="button"
                              onClick={() => setLimitModal({ isOpen: true, idx, text: limit })}
                              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}
                            >
                              <Edit2 size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteLimit(idx)}
                              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 2 }}
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* CHECKLIST */}
          <div className="p-card" style={{ padding: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0 }}>Quick Start Checklist</h3>
              {isAuth && (
                <button
                  type="button"
                  onClick={() => setCheckModal({ isOpen: true, idx: 'new', text: '' })}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', padding: 2 }}
                >
                  <Plus size={14} />
                </button>
              )}
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {(guide.checklist || []).map((item, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', fontSize: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '4px',
                      background: 'rgba(16, 185, 129, 0.1)',
                      border: '1px solid rgba(16, 185, 129, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#10b981',
                      fontSize: '0.65rem',
                      fontWeight: 'bold',
                      flexShrink: 0
                    }}>
                      ✓
                    </div>
                    <span style={{ color: 'var(--text-muted)' }}>{item}</span>
                  </div>
                  {isAuth && (
                    <div style={{ display: 'flex', gap: 2 }}>
                      <button
                        type="button"
                        onClick={() => setCheckModal({ isOpen: true, idx, text: item })}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}
                      >
                        <Edit2 size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCheck(idx)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 2 }}
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* DYNAMIC CONTACT CARD */}
          <div className="p-card" style={{
            background: 'linear-gradient(180deg, var(--surface) 0%, rgba(6, 182, 212, 0.03) 100%)',
            border: '1px solid var(--border)',
            padding: '24px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--accent)', marginBottom: '15px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <HelpCircle size={18} />
                <h3 style={{ fontSize: '1.1rem', fontWeight: '700', margin: 0 }}>Need Configuration Help?</h3>
              </div>
              {isAuth && (
                <button
                  type="button"
                  onClick={() => setContactModal({ isOpen: true, idx: 'new', text: '' })}
                  style={{ background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', padding: 2 }}
                >
                  <Plus size={14} />
                </button>
              )}
            </div>
            
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: '1.5', marginBottom: '15px' }}>
              Our engineering team is ready to assist you in importing databases, configuring custom connection files, SMTP emails, or deploying live on your own custom domain.
            </p>

            <ul style={{
              padding: 0,
              listStyleType: 'none',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              fontSize: '0.85rem',
              color: 'var(--text-muted)',
              lineHeight: '1.5',
              marginBottom: '20px'
            }}>
              {(guide.contacts || []).map((contact, idx) => {
                const parts = contact.split(':');
                const title = parts.length > 1 ? parts[0] + ':' : '';
                const desc = parts.length > 1 ? parts.slice(1).join(':') : contact;
                return (
                  <li key={idx} style={{ display: 'flex', gap: '10px' }}>
                    <span style={{ color: 'var(--accent)', fontWeight: 'bold' }}>•</span>
                    <div style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', width: '100%', gap: 6 }}>
                        <div style={{ fontSize: '0.85rem' }}>
                          {title && <strong style={{ color: 'var(--text)', display: 'block', marginBottom: 2 }}>{title}</strong>}
                          <p style={{ marginTop: '2px' }}>{desc}</p>
                        </div>
                        {isAuth && (
                          <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                            <button
                              type="button"
                              onClick={() => setContactModal({ isOpen: true, idx, text: contact })}
                              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 2 }}
                            >
                              <Edit2 size={11} />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteContact(idx)}
                              style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 2 }}
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <a
              href={`mailto:${(guide.contacts || []).find(c => c.includes('@'))?.split(':').pop()?.trim() || 'support@trivenibrass.com'}`}
              style={{
                display: 'block',
                textAlign: 'center',
                background: 'var(--accent-gradient)',
                color: '#ffffff',
                padding: '10px',
                borderRadius: '8px',
                fontWeight: '600',
                fontSize: '0.85rem',
                textDecoration: 'none',
                boxShadow: '0 4px 12px rgba(6, 182, 212, 0.2)',
                transition: 'transform 0.2s ease'
              }}
              onMouseEnter={e => e.target.style.transform = 'translateY(-2px)'}
              onMouseLeave={e => e.target.style.transform = 'translateY(0)'}
            >
              Contact Support
            </a>
          </div>

        </div>

      </div>

      {/* 💾 FLOATING SAVE CHANGES BANNER */}
      {isAuth && hasUnsavedChanges && (
        <div style={{
          position: 'fixed',
          bottom: '24px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(15, 23, 42, 0.9)',
          backdropFilter: 'blur(12px)',
          border: '1px solid var(--accent)',
          borderRadius: '16px',
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
          boxShadow: '0 10px 30px rgba(6, 182, 212, 0.25)',
          zIndex: 10000,
          animation: 'slideUp 0.3s ease'
        }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: '700', color: '#ffffff' }}>Unsaved Setup Guide Changes</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Publish your new steps and FAQ modifications to live.</span>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handleDiscard}
              className="btn-subtle"
              style={{ padding: '8px 16px', fontSize: '0.8rem', height: '36px', cursor: 'pointer' }}
            >
              Discard
            </button>
            <button
              onClick={handlePublish}
              className="btn-primary"
              style={{
                width: 'auto',
                padding: '0 20px',
                fontSize: '0.8rem',
                height: '36px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                background: 'var(--accent-gradient)'
              }}
            >
              <Save size={14} /> Publish Changes
            </button>
          </div>
        </div>
      )}

      {/* MODAL: EDIT FAQ */}
      {faqModal.isOpen && (
        <div className="modal-mask">
          <form className="glass-box" onSubmit={saveFaq} style={{ maxWidth: '450px', width: '90%' }}>
            <h2 style={{ marginBottom: 15 }}>{faqModal.idx === 'new' ? 'Add FAQ Item' : 'Edit FAQ Item'}</h2>
            <div className="input-wrap">
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Question</label>
              <input
                type="text"
                className="input-field"
                value={faqModal.q}
                onChange={e => setFaqModal({ ...faqModal, q: e.target.value })}
                placeholder="Type question here..."
                required
              />
            </div>
            <div className="input-wrap" style={{ marginBottom: 25 }}>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Answer</label>
              <textarea
                className="input-field"
                value={faqModal.a}
                onChange={e => setFaqModal({ ...faqModal, a: e.target.value })}
                placeholder="Type answer here..."
                style={{ minHeight: '120px', resize: 'vertical', fontFamily: 'inherit' }}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={() => setFaqModal({ ...faqModal, isOpen: false })}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }}>Save Item</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT LIMITATION */}
      {limitModal.isOpen && (
        <div className="modal-mask">
          <form className="glass-box" onSubmit={saveLimit} style={{ maxWidth: '400px', width: '90%' }}>
            <h2 style={{ marginBottom: 15 }}>{limitModal.idx === 'new' ? 'Add Limitation' : 'Edit Limitation'}</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 15 }}>
              Format as <strong>Title: Description</strong> to render a bold header.
            </p>
            <div className="input-wrap" style={{ marginBottom: 25 }}>
              <textarea
                className="input-field"
                value={limitModal.text}
                onChange={e => setLimitModal({ ...limitModal, text: e.target.value })}
                placeholder="Example: Contact Forms / Mail: Local SMTP configs are required..."
                style={{ minHeight: '100px', resize: 'vertical', fontFamily: 'inherit' }}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={() => setLimitModal({ ...limitModal, isOpen: false })}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }}>Save Item</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT CHECKLIST */}
      {checkModal.isOpen && (
        <div className="modal-mask">
          <form className="glass-box" onSubmit={saveCheck} style={{ maxWidth: '400px', width: '90%' }}>
            <h2 style={{ marginBottom: 15 }}>{checkModal.idx === 'new' ? 'Add Checklist Item' : 'Edit Checklist Item'}</h2>
            <div className="input-wrap" style={{ marginBottom: 25 }}>
              <input
                type="text"
                className="input-field"
                value={checkModal.text}
                onChange={e => setCheckModal({ ...checkModal, text: e.target.value })}
                placeholder="Type checklist step..."
                required
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={() => setCheckModal({ ...checkModal, isOpen: false })}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }}>Save Item</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT PLATFORM STEP */}
      {stepModal.isOpen && (
        <div className="modal-mask">
          <form className="glass-box" onSubmit={saveStep} style={{ maxWidth: '400px', width: '90%' }}>
            <h2 style={{ marginBottom: 15 }}>{stepModal.idx === 'new' ? 'Add Platform Step' : 'Edit Platform Step'}</h2>
            <div className="input-wrap" style={{ marginBottom: 25 }}>
              <textarea
                className="input-field"
                value={stepModal.text}
                onChange={e => setStepModal({ ...stepModal, text: e.target.value })}
                placeholder="Type setup step..."
                style={{ minHeight: '100px', resize: 'vertical', fontFamily: 'inherit' }}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={() => setStepModal({ ...stepModal, isOpen: false })}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }}>Save Step</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT DATABASE STEP */}
      {dbModal.isOpen && (
        <div className="modal-mask">
          <form className="glass-box" onSubmit={saveDbStep} style={{ maxWidth: '450px', width: '90%' }}>
            <h2 style={{ marginBottom: 15 }}>{dbModal.idx === 'new' ? 'Add Database Step' : 'Edit Database Step'}</h2>
            <div className="input-wrap">
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Step Title</label>
              <input
                type="text"
                className="input-field"
                value={dbModal.title}
                onChange={e => setDbModal({ ...dbModal, title: e.target.value })}
                placeholder="Example: C. Binding Connection Credentials..."
                required
              />
            </div>
            <div className="input-wrap" style={{ marginBottom: 25 }}>
              <label style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Instructions</label>
              <textarea
                className="input-field"
                value={dbModal.text}
                onChange={e => setDbModal({ ...dbModal, text: e.target.value })}
                placeholder="Type installation database steps..."
                style={{ minHeight: '120px', resize: 'vertical', fontFamily: 'inherit' }}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={() => setDbModal({ ...dbModal, isOpen: false })}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }}>Save Step</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT CONTACT */}
      {contactModal.isOpen && (
        <div className="modal-mask">
          <form className="glass-box" onSubmit={saveContact} style={{ maxWidth: '400px', width: '90%' }}>
            <h2 style={{ marginBottom: 15 }}>{contactModal.idx === 'new' ? 'Add Contact Detail' : 'Edit Contact Detail'}</h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 15 }}>
              Format as <strong>Label: Detail</strong> (e.g. Email Support: support@trivenibrass.com) to render a bold header.
            </p>
            <div className="input-wrap" style={{ marginBottom: 25 }}>
              <textarea
                className="input-field"
                value={contactModal.text}
                onChange={e => setContactModal({ ...contactModal, text: e.target.value })}
                placeholder="Example: Email Support: support@trivenibrass.com"
                style={{ minHeight: '100px', resize: 'vertical', fontFamily: 'inherit' }}
                required
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={() => setContactModal({ ...contactModal, isOpen: false })}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }}>Save Detail</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: EDIT TEXT FIELD */}
      {textModal.isOpen && (
        <div className="modal-mask">
          <form className="glass-box" onSubmit={saveTextEdit} style={{ maxWidth: '500px', width: '90%' }}>
            <h2 style={{ marginBottom: 15 }}>Edit {textModal.label}</h2>
            <div className="input-wrap" style={{ marginBottom: 25 }}>
              {textModal.field.toLowerCase().includes('desc') ? (
                <textarea
                  className="input-field"
                  value={textModal.value}
                  onChange={e => setTextModal({ ...textModal, value: e.target.value })}
                  style={{ minHeight: '120px', resize: 'vertical', fontFamily: 'inherit', width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--input-bg)', color: 'var(--text)' }}
                  required
                />
              ) : (
                <input
                  type="text"
                  className="input-field"
                  value={textModal.value}
                  onChange={e => setTextModal({ ...textModal, value: e.target.value })}
                  style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--input-bg)', color: 'var(--text)' }}
                  required
                />
              )}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={() => setTextModal({ ...textModal, isOpen: false })}>Cancel</button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }}>Save Title/Description</button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
