import React from 'react';
import TemplateList from '../../templates/views/TemplateList';
import UsersTable from '../../users/views/UsersTable';
import CategoriesView from '../../categories/views/CategoriesView';
import GuideView from '../../guide/views/GuideView';
import PaymentsView from '../../payments/views/PaymentsView';

export default function Dashboard({
  activeView,
  setActiveView,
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
  users,
  openUserModal,
  deleteUser,
  showToast
}) {
  switch (activeView) {
    case 'projects':
      return (
        <TemplateList
          projects={projects}
          loading={loading}
          isAuth={isAuth}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          dbCategories={dbCategories}
          openSettingsCardIds={openSettingsCardIds}
          setOpenSettingsCardIds={setOpenSettingsCardIds}
          handleProjectUpdate={handleProjectUpdate}
          promptDelete={promptDelete}
          setCheckoutTarget={setCheckoutTarget}
          getIconUrl={getIconUrl}
          getDeployedUrl={getDeployedUrl}
          API_URL={API_URL}
          onViewDetails={onViewDetails}
          onDownload={onDownload}
          getFilteredProjects={getFilteredProjects}
          showToast={showToast}
        />
      );
    case 'users':
      return (
        <UsersTable
          users={users}
          loading={loading}
          openUserModal={openUserModal}
          deleteUser={deleteUser}
        />
      );
    case 'categories':
      return (
        <CategoriesView
          apiUrl={API_URL}
          showToast={showToast}
          isAuth={isAuth}
          projects={projects}
        />
      );
    case 'guide':
      return (
        <GuideView
          apiUrl={API_URL}
          isAuth={isAuth}
          showToast={showToast}
          onBack={() => setActiveView('projects')}
        />
      );
    case 'payments':
      return (
        <PaymentsView
          apiUrl={API_URL}
          showToast={showToast}
          isAuth={isAuth}
        />
      );
    default:
      return null;
  }
}
