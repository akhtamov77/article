import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import NewsHomePage from './pages/NewsHomePage.jsx';
import ArticleDetailPage from './pages/ArticleDetailPage.jsx';
import EditorialLoginPage from './pages/EditorialLoginPage.jsx';
import EditorialAdminPage from './pages/EditorialAdminPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<NewsHomePage />} />
        <Route path="/articles/:slug" element={<ArticleDetailPage />} />
        <Route path="/admin/login" element={<EditorialLoginPage />} />
        <Route path="/admin" element={<EditorialAdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
