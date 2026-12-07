import { Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { onAuthChange, getCurrentUser } from './services/auth';
import type { User } from 'firebase/auth';
import { SearchProvider } from './contexts/SearchContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import TermsPage from './pages/TermsPage';
import DashboardPage from './pages/DashboardPage';
import AddBookPage from './pages/AddBookPage';
import EditBookPage from './pages/EditBookPage';
import BooksListPage from './pages/BooksListPage';
import CategoriesListPage from './pages/CategoriesListPage';
import AddCategoryPage from './pages/AddCategoryPage';
import EditCategoryPage from './pages/EditCategoryPage';
import AuthorsListPage from './pages/AuthorsListPage';
import AddAuthorPage from './pages/AddAuthorPage';
import EditAuthorPage from './pages/EditAuthorPage';
import ProfilePage from './pages/ProfilePage';
import AccessManagementPage from './pages/AccessManagementPage';
import StoriesListPage from './pages/StoriesListPage';
import AddStoryPage from './pages/AddStoryPage';
import EditStoryPage from './pages/EditStoryPage';
import NotificationsListPage from './pages/NotificationsListPage';
import AddNotificationPage from './pages/AddNotificationPage';
import EditNotificationPage from './pages/EditNotificationPage';
import Layout from './components/Layout';

function App() {
  const [user, setUser] = useState<User | null>(getCurrentUser());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange((user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Бор шуда истодааст...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <SearchProvider>
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/books" element={<BooksListPage />} />
        <Route path="/books/add" element={<AddBookPage />} />
        <Route path="/books/edit/:id" element={<EditBookPage />} />
          <Route path="/categories" element={<CategoriesListPage />} />
          <Route path="/categories/add" element={<AddCategoryPage />} />
          <Route path="/categories/edit/:id" element={<EditCategoryPage />} />
          <Route path="/authors" element={<AuthorsListPage />} />
          <Route path="/authors/add" element={<AddAuthorPage />} />
          <Route path="/authors/edit/:id" element={<EditAuthorPage />} />
          <Route path="/stories" element={<StoriesListPage />} />
          <Route path="/stories/add" element={<AddStoryPage />} />
          <Route path="/stories/edit/:id" element={<EditStoryPage />} />
          <Route path="/notifications" element={<NotificationsListPage />} />
          <Route path="/notifications/add" element={<AddNotificationPage />} />
          <Route path="/notifications/edit/:id" element={<EditNotificationPage />} />
          <Route path="/access" element={<AccessManagementPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
    </SearchProvider>
  );
}

export default App;


