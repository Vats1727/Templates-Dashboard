import React from 'react';
import { User, Edit2, Trash2 } from 'lucide-react';

export default function UsersTable({
  users,
  loading,
  openUserModal,
  deleteUser
}) {
  return (
    <div className="table-view" style={{ animation: 'zoomIn 0.3s ease' }}>
      <h2 style={{ marginBottom: '20px', fontSize: '1.4rem' }}>System Authorized Users</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th style={{ width: '80px' }}>Sr. No</th>
              <th>Full Name</th>
              <th>Email Address</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && !loading && (
              <tr>
                <td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '40px' }}>
                  No system users discovered.
                </td>
              </tr>
            )}
            {users.map((user, index) => (
              <tr key={user.id}>
                <td style={{ color: 'var(--text-muted)' }}>{index + 1}.</td>
                <td style={{ fontWeight: '500', display: 'flex', alignItems: 'center', gap: 8, height: 'inherit', borderBottom: 'none' }}>
                  <User size={16} className="text-muted" /> {user.name}
                </td>
                <td>{user.email}</td>
                <td>
                  <button className="action-pill" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }} onClick={() => openUserModal(user)}>
                    <Edit2 size={14} /> Edit
                  </button>
                  <button className="action-pill danger" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }} onClick={() => deleteUser(user.id)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
