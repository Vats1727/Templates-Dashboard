import React, { useState, useEffect } from 'react';
import { CreditCard, Plus, Search, Edit2, Trash2, Copy, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import PaymentModal from '../modals/PaymentModal';

export default function PaymentsView({
  apiUrl,
  showToast,
  isAuth
}) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [sortBy, setSortBy] = useState('date-asc'); // default: oldest to newest (newest at bottom)
  
  // Dynamic list of templates for select list
  const [templates, setTemplates] = useState([]);

  const fetchPayments = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/payments`);
      const json = await res.json();
      if (json.status === 'success') {
        setPayments(json.data);
      } else {
        showToast(json.message || "Failed to load payments.", "error");
      }
    } catch (err) {
      showToast("Network failure fetching payments.", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      const res = await fetch(`${apiUrl}/projects`);
      const json = await res.json();
      if (json.status === 'success') {
        setTemplates(json.data);
      }
    } catch (err) {
      console.error("Failed to load templates lists", err);
    }
  };

  useEffect(() => {
    if (isAuth) {
      fetchPayments();
      fetchTemplates();
    }
  }, [isAuth]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this payment record?")) return;
    try {
      const res = await fetch(`${apiUrl}/payments/${id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Payment record removed successfully.");
        fetchPayments();
      } else {
        showToast(data.message || "Deletion failed.", "error");
      }
    } catch (err) {
      showToast("Failed to communicate with server.", "error");
    }
  };

  const handleOpenCreateModal = () => {
    setSelectedPayment(null);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (payment) => {
    setSelectedPayment(payment);
    setIsModalOpen(true);
  };

  // Filter logic
  const filteredPayments = payments.filter(p => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      (p.template_id || '').toLowerCase().includes(q) ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.email || '').toLowerCase().includes(q) ||
      (p.phone || '').toLowerCase().includes(q) ||
      (p.payment_id || '').toLowerCase().includes(q) ||
      (p.license_key || '').toLowerCase().includes(q)
    );
  });

  // Sort logic
  const sortedPayments = [...filteredPayments].sort((a, b) => {
    if (sortBy === 'date-asc') {
      return new Date(a.created_at) - new Date(b.created_at);
    }
    if (sortBy === 'date-desc') {
      return new Date(b.created_at) - new Date(a.created_at);
    }
    if (sortBy === 'name-asc') {
      return (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' });
    }
    if (sortBy === 'name-desc') {
      return (b.name || '').localeCompare(a.name || '', undefined, { sensitivity: 'base' });
    }
    if (sortBy === 'email-asc') {
      return (a.email || '').localeCompare(b.email || '', undefined, { sensitivity: 'base' });
    }
    if (sortBy === 'email-desc') {
      return (b.email || '').localeCompare(a.email || '', undefined, { sensitivity: 'base' });
    }
    return 0;
  });

  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    // If it's a standard SQLite YYYY-MM-DD HH:MM:SS string, parse it as UTC
    let cleanStr = dateStr;
    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(dateStr)) {
      cleanStr = dateStr.replace(' ', 'T') + 'Z';
    }
    const dateObj = new Date(cleanStr);
    if (isNaN(dateObj.getTime())) return dateStr;

    // Retrieve local system timezone components
    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();
    
    const hours = String(dateObj.getHours()).padStart(2, '0');
    const minutes = String(dateObj.getMinutes()).padStart(2, '0');

    return `${day}:${month}:${year} ${hours}:${minutes}`;
  };


  const getTemplateDisplayName = (templateId) => {
    const match = templates.find(t => t.id === templateId);
    return match ? match.displayName : templateId;
  };

  return (
    <div className="table-view" style={{ animation: 'zoomIn 0.3s ease' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: 16 }}>
        <h2 style={{ fontSize: '1.4rem', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <CreditCard className="text-accent" /> Payments & Licenses Log
        </h2>
        
        <div style={{ display: 'flex', gap: 10 }}>
          <button 
            type="button"
            className="btn-subtle" 
            onClick={fetchPayments} 
            disabled={loading}
            style={{ 
              display: 'inline-flex', 
              alignItems: 'center', 
              gap: 6, 
              height: '36px', 
              borderRadius: '30px', 
              width: 'auto',
              padding: '0 16px',
              border: '1px solid var(--border)',
              background: 'transparent',
              color: 'var(--text)',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '0.8rem'
            }}
          >
            <RefreshCw size={14} className={loading ? 'spin' : ''} /> Refresh
          </button>
          
          <button className="btn-primary" onClick={handleOpenCreateModal} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, height: '36px', borderRadius: '30px', width: 'auto' }}>
            <Plus size={16} /> Add Payment
          </button>
        </div>
      </div>

      {/* Toolbar row with Search and Sorting */}
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', marginBottom: '20px', width: '100%' }}>
        {/* Filter / Search Bar */}
        <div className="input-wrap" style={{ position: 'relative', display: 'flex', alignItems: 'center', flex: 1, maxWidth: '360px', margin: 0 }}>
          <Search size={18} style={{ position: 'absolute', left: '14px', color: 'var(--text-muted)', opacity: 0.6 }} />
          <input
            type="text"
            className="input-field"
            placeholder="Search Name, Email, Payment ID or License Key"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ paddingLeft: '44px', margin: 0 }}
          />
        </div>

        {/* Sort Selector */}
        <div style={{ position: 'relative', minWidth: '220px' }}>
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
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
              height: '48px',
              boxSizing: 'border-box',
              appearance: 'none',
              WebkitAppearance: 'none'
            }}
          >
            <option value="date-asc">Date (Oldest first)</option>
            <option value="date-desc">Date (Newest first)</option>
            <option value="name-asc">Name (A to Z)</option>
            <option value="name-desc">Name (Z to A)</option>
            <option value="email-asc">Email (A to Z)</option>
            <option value="email-desc">Email (Z to A)</option>
          </select>
          <div style={{
            position: 'absolute',
            right: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            pointerEvents: 'none',
            color: 'var(--text-muted)',
            opacity: 0.8,
            fontSize: '0.8rem'
          }}>
            ▼
          </div>
        </div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th style={{ width: '80px' }}>Sr. No</th>
              <th>Template</th>
              <th>Customer Details</th>
              <th>Payment Info</th>
              <th>License Details</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  Loading transaction records...
                </td>
              </tr>
            )}
            {!loading && sortedPayments.length === 0 && (
              <tr>
                <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  No payment records found matching search criteria.
                </td>
              </tr>
            )}
            {!loading && sortedPayments.map((p, index) => (
              <tr key={p.id}>
                <td style={{ color: 'var(--text-muted)' }}>{index + 1}.</td>
                <td>
                  <div style={{ fontWeight: '600', color: 'var(--text)' }}>{getTemplateDisplayName(p.template_id)}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>ID: {p.template_id}</div>
                </td>
                <td>
                  <div style={{ fontWeight: '600', color: 'var(--text)' }}>{p.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.email}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.phone}</div>
                </td>
                <td>
                  <div style={{ fontFamily: 'monospace', fontSize: '0.85rem' }}>{p.payment_id}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>
                    {formatDateTime(p.created_at)}
                  </div>
                  <div style={{ marginTop: 6, display: 'flex' }}>
                    <span style={{
                      padding: '2px 8px',
                      borderRadius: '10px',
                      fontSize: '0.7rem',
                      fontWeight: '700',
                      textTransform: 'uppercase',
                      background: p.payment_mode === 'cash' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(16, 185, 129, 0.15)',
                      color: p.payment_mode === 'cash' ? '#f59e0b' : '#10b981',
                      border: p.payment_mode === 'cash' ? '1px solid rgba(245, 158, 11, 0.3)' : '1px solid rgba(16, 185, 129, 0.3)',
                      display: 'inline-flex',
                      alignItems: 'center'
                    }}>
                      {p.payment_mode === 'cash' ? 'Cash' : 'Online'}
                    </span>
                  </div>
                </td>
                <td>
                  {p.license_key ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <code style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 'bold', fontFamily: 'monospace' }}>
                          {p.license_key}
                        </code>
                        <button 
                          type="button" 
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2, display: 'inline-flex' }}
                          onClick={() => {
                            navigator.clipboard.writeText(p.license_key);
                            showToast("License copied!", "success");
                          }}
                          title="Copy License Key"
                        >
                          <Copy size={12} />
                        </button>
                      </div>
                      <div style={{ fontSize: '0.8rem', marginTop: 4 }}>
                        {parseInt(p.license_used) === 1 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                            <span style={{ color: '#10b981', display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: '600' }}>
                              <CheckCircle2 size={12} /> Active
                            </span>
                            <span style={{ color: 'var(--text)', fontSize: '0.8rem' }}>
                              Used on: <span style={{ color: 'var(--accent)', textDecoration: 'underline', fontFamily: 'monospace' }}>{p.license_domain || 'N/A'}</span>
                            </span>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                            <XCircle size={12} /> Unused (Available)
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>None</span>
                  )}
                </td>
                <td>
                  <button className="action-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }} onClick={() => handleOpenEditModal(p)}>
                    <Edit2 size={14} /> Edit
                  </button>
                  <button className="action-pill danger" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }} onClick={() => handleDelete(p.id)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <PaymentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        payment={selectedPayment}
        templates={templates}
        apiUrl={apiUrl}
        showToast={showToast}
        onSuccess={fetchPayments}
      />
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
}
