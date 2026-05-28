import React, { useState, useEffect } from 'react';
import { Tag, Plus, Edit2, Trash2, RefreshCw } from 'lucide-react';

export default function CategoriesView({ apiUrl, showToast, isAuth }) {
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

  return (
    <div className="table-view" style={{ animation: 'zoomIn 0.3s ease' }}>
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
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  <RefreshCw className="spin" size={24} style={{ display: 'inline-block', marginRight: '8px' }} /> Loading categories...
                </td>
              </tr>
            )}
            {!loading && categories.length === 0 && (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                  No dynamic categories discovered.
                </td>
              </tr>
            )}
            {!loading && categories.map((cat, index) => (
              <tr key={cat.id}>
                <td style={{ color: 'var(--text-muted)' }}>{index + 1}.</td>
                <td style={{ fontWeight: '500' }}>{cat.name}</td>
                <td style={{ fontFamily: 'monospace', color: 'var(--accent)', fontSize: '0.85rem' }}>{cat.id}</td>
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
            ))}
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
