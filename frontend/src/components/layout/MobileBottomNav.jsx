import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Building2, 
  Map, 
  FileCheck2, 
  User, 
  Sparkles,
  Bot
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const MobileBottomNav = () => {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const currentPath = location.pathname;

  const navItems = [
    {
      label: 'Home',
      path: isAuthenticated ? '/dashboard' : '/',
      icon: Home,
      isActive: currentPath === '/dashboard' || currentPath === '/',
    },
    {
      label: 'Companies',
      path: '/companies',
      icon: Building2,
      isActive: currentPath.startsWith('/companies'),
    },
    {
      label: 'Roadmaps',
      path: '/roadmaps',
      icon: Map,
      isActive: currentPath.startsWith('/roadmaps'),
    },
    {
      label: 'Assessments',
      path: '/assessments',
      icon: FileCheck2,
      isActive: currentPath.startsWith('/assessments'),
    },
    {
      label: isAuthenticated ? 'Profile' : 'Sign In',
      path: isAuthenticated ? '/profile' : '/login',
      icon: User,
      isActive: currentPath === '/profile' || currentPath === '/login' || currentPath === '/settings',
    },
  ];

  return (
    <nav 
      aria-label="Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-dark-card/95 backdrop-blur-lg border-t border-slate-200/80 dark:border-dark-border shadow-[0_-4px_20px_rgba(0,0,0,0.05)] pb-[env(safe-area-inset-bottom,0px)] transition-colors duration-200"
    >
      <div className="flex items-center justify-around h-14 max-w-md mx-auto px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              to={item.path}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all duration-150 ${
                item.isActive
                  ? 'text-teal-600 dark:text-teal-400 font-semibold scale-105'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${item.isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} />
                {item.isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-teal-600 dark:bg-teal-400" />
                )}
              </div>
              <span className="text-[10px] tracking-tight mt-0.5">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
