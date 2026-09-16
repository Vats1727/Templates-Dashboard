import React, { useState, useEffect } from 'react';
import { Tag, Plus, Edit2, Trash2, RefreshCw, Layers, FolderCheck } from 'lucide-react';
import { getCategoryCount } from '../../../shared/utils/helpers';

export default function CategoriesView({ apiUrl, showToast, isAuth, projects = [] }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formName, setFormName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${apiUrl}/categories`);
      const json = await res.json();
      if (json.status === 'success') {
        setCategories(json.data);
      } else {
        showToast("Failed to fetch categories.", "error");
      }
    } catch {
      showToast("Network error fetching categories.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, [apiUrl]);

  const openModal = (category = null) => {
    setEditingCategory(category);
    setFormName(category ? category.name : '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = formName.trim();
    if (!name) return;

    setSubmitting(true);
    const isEdit = !!editingCategory;
    const method = isEdit ? 'PUT' : 'POST';
    const url = isEdit ? `${apiUrl}/categories/${editingCategory.id}` : `${apiUrl}/categories`;

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast(isEdit ? "Category updated successfully." : "Category created successfully.");
        setIsModalOpen(false);
        fetchCategories();
      } else {
        showToast(data.message, "error");
      }
    } catch {
      showToast("Connection failed.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteCategory = async (cat) => {
    if (cat.name.toLowerCase() === 'general') {
      showToast("The default 'General' category cannot be deleted.", "error");
      return;
    }

    try {
      const res = await fetch(`${apiUrl}/categories/${cat.id}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.status === 'success') {
        showToast("Category removed and templates updated.");
        fetchCategories();
      } else {
        showToast(data.message, "error");
      }
    } catch {
      showToast("Connection failure deleting category.", "error");
    }
  };

  const generalCount = getCategoryCount('General', projects, categories);

  return (
    <div className="table-view" style={{ animation: 'zoomIn 0.3s ease' }}>
      {/* Category Overview Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '28px' }}>
        <div style={{ padding: '20px', borderRadius: '16px', background: 'var(--surface-solid)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6366f1' }}>
            <Tag size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '500' }}>System Categories</div>
            <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--text)' }}>{categories.length}</div>
          </div>
        </div>

        <div style={{ padding: '20px', borderRadius: '16px', background: 'var(--surface-solid)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(6, 182, 212, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
            <Layers size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '500' }}>Total Deployed Templates</div>
            <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--text)' }}>{projects.length}</div>
          </div>
        </div>

        <div style={{ padding: '20px', borderRadius: '16px', background: 'var(--surface-solid)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(16, 185, 129, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981' }}>
            <FolderCheck size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '500' }}>General Category Count</div>
            <div style={{ fontSize: '1.4rem', fontWeight: '700', color: 'var(--text)' }}>{generalCount}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.4rem', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Tag size={22} className="text-accent" /> Dynamic System Categories
        </h2>
        {isAuth && (
          <button
            className="btn-primary"
            style={{ width: 'auto', height: '38px', display: 'flex', alignItems: 'center', gap: 6, padding: '0 16px', margin: 0 }}
            onClick={() => openModal()}
          >
            <Plus size={16} /> Add Category
          </button>
        )}
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th style={{ width: '80px' }}>Sr. No</th>
              <th>Category Name</th>
              <th>Access ID</th>
              <th>Deployed Templates</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  <RefreshCw className="spin" size={24} style={{ display: 'inline-block', marginRight: '8px' }} /> Loading categories...
                </td>
              </tr>
            )}
            {!loading && categories.length === 0 && (
              <tr>
                <td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                  No dynamic categories discovered.
                </td>
              </tr>
            )}
            {!loading && categories.map((cat, index) => {
              const count = getCategoryCount(cat.name, projects, categories);
              return (
                <tr key={cat.id}>
                  <td style={{ color: 'var(--text-muted)' }}>{index + 1}.</td>
                  <td style={{ fontWeight: '600' }}>{cat.name}</td>
                  <td style={{ fontFamily: 'monospace', color: 'var(--accent)', fontSize: '0.85rem' }}>{cat.id}</td>
                  <td>
                    <span style={{
                      background: count > 0 ? 'rgba(6, 182, 212, 0.1)' : 'var(--surface)',
                      color: count > 0 ? 'var(--accent)' : 'var(--text-muted)',
                      border: count > 0 ? '1px solid rgba(6, 182, 212, 0.2)' : '1px solid var(--border)',
                      padding: '4px 10px',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      fontWeight: '600',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      {count} {count === 1 ? 'Template' : 'Templates'}
                    </span>
                  </td>
                  <td>
                    <button
                      className="action-pill"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      onClick={() => openModal(cat)}
                    >
                      <Edit2 size={14} /> Edit
                    </button>
                    {cat.name.toLowerCase() !== 'general' && (
                      <button
                        className="action-pill danger"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                        onClick={() => deleteCategory(cat)}
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="modal-mask">
          <form className="glass-box" onSubmit={handleSubmit} style={{ maxWidth: '400px', width: '90%' }}>
            <h2 style={{ marginBottom: 15 }}>{editingCategory ? 'Modify Category' : 'Create New Category'}</h2>
            <div className="input-wrap" style={{ marginBottom: 20 }}>
              <input
                type="text"
                className="input-field"
                placeholder="Category Name (e.g. Real Estate)"
                value={formName}
                onChange={e => setFormName(e.target.value)}
                required
                disabled={submitting}
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button type="button" className="btn-subtle" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)} disabled={submitting}>
                Close
              </button>
              <button type="submit" className="btn-primary" style={{ flex: 2 }} disabled={submitting}>
                {submitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
