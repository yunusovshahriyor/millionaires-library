import { Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { BookDetailPage } from './pages/BookDetailPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { AudioBooksPage } from './pages/AudioBooksPage';
import { CategoriesPage } from './pages/CategoriesPage';
import { CategoryPage } from './pages/CategoryPage';
import { BookmarksPage } from './pages/BookmarksPage';
import { MyBooksPage } from './pages/MyBooksPage';
import { PlaceholderPage } from './pages/PlaceholderPage';
import { ProfilePage } from './pages/ProfilePage';
import { StoriesPage } from './pages/StoriesPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { EditProfilePage } from './pages/EditProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ReviewPage } from './pages/ReviewPage';
import { AboutPlatformPage } from './pages/AboutPlatformPage';
import { TelegramAuthRedirect } from './components/TelegramAuthRedirect';

function App() {
  return (
    <>
      <TelegramAuthRedirect />
      <Routes>
      <Route path="/" element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route path="catalog" element={<CatalogPage />} />
        <Route path="book/:id" element={<BookDetailPage />} />
        <Route path="category/:categoryId" element={<CategoryPage />} />
        <Route path="stories/:storyId?" element={<StoriesPage />} />
        <Route path="favorites" element={<FavoritesPage />} />
        <Route path="audio" element={<AudioBooksPage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="bookmarks" element={<BookmarksPage />} />
        <Route path="library" element={<MyBooksPage />} />
        <Route
          path="library"
          element={
            <PlaceholderPage
              title="Китобхонаи шахсӣ"
              description="Ин қисм ба зудӣ бо мутобиқсозии пешрафти хонандагон омода мешавад."
            />
          }
        />
        <Route
          path="admin"
          element={
            <PlaceholderPage
              title="Консоли идоракунии Firebase"
              description="Барои илова, навсозӣ ва идораи китобҳо версияи веб-админ омода мешавад."
            />
          }
        />
        <Route
          path="support"
          element={
            <PlaceholderPage
              title="Маркази дастгирӣ"
              description="FAQ, чат ва дархостҳо дар айни замон таҳия мешаванд."
            />
          }
        />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="profile/edit" element={<EditProfilePage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="review" element={<ReviewPage />} />
        <Route path="about-platform" element={<AboutPlatformPage />} />
      </Route>
      {/* Auth Routes - Outside AppLayout */}
      <Route path="login" element={<LoginPage />} />
      <Route path="register" element={<RegisterPage />} />
      <Route path="forgot-password" element={<ForgotPasswordPage />} />
      <Route path="reset-password" element={<ResetPasswordPage />} />
      </Routes>
    </>
  );
}

export default App;
