import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

const HIDE_NAV_ROUTES = ['/login', '/register'];

export default function Layout() {
  const { isAuthenticated } = useAuth();
  const { pathname } = useLocation();
  const showNav = !HIDE_NAV_ROUTES.includes(pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {showNav && <Navbar onMenuClick={() => setSidebarOpen(true)} />}
      <div className="flex flex-1">
        {isAuthenticated && showNav && (
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        )}
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
