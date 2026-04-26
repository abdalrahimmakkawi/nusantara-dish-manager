// ============================================
// SIDEBAR NAVIGATION COMPONENT
// ============================================
// This component provides the main navigation menu.
// It displays tabs for different sections of the app.
// Also includes the sign-out button.
// Features:
// - Responsive design (collapses on mobile)
// - Collapsible sidebar on desktop
// - Active tab highlighting
// - System health indicator
// TO MODIFY: Add more navigation items or change the layout

import React, { useState, useEffect } from 'react';
import { 
  Home, 
  UtensilsCrossed, 
  Search, 
  Database, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { cn } from '../lib/utils';

interface SidebarProps {
  activeTab: string;           // Currently active tab
  setActiveTab: (tab: string) => void;  // Function to change active tab
  className?: string;         // Additional CSS classes
}

export function Sidebar({ activeTab, setActiveTab, className = "" }: SidebarProps) {
  // ============================================
  // STATE MANAGEMENT
  // ============================================
  // isOpen: Whether sidebar is visible (for mobile responsiveness)
  // isCollapsed: Whether sidebar is collapsed to icon-only mode (desktop)
  // TO MODIFY: Add more state for other sidebar features
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // ============================================
  // RESPONSIVE SIDEBAR EFFECT
  // ============================================
  // Automatically opens sidebar on desktop (>=768px width)
  // Closes sidebar on mobile (<768px width)
  // Listens for window resize events to adjust
  // TO MODIFY: Change the breakpoint or add more responsive behavior
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    };
    
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ============================================
  // SIGN OUT HANDLER
  // ============================================
  // Signs the user out of the application.
  // Clears the Supabase auth session.
  // TO MODIFY: Add confirmation dialog before sign out
  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const toggleSidebar = () => setIsOpen(!isOpen);
  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  // ============================================
  // NAVIGATION ITEMS
  // ============================================
  // Array of navigation menu items.
  // Each item has an ID, label, and icon.
  // TO MODIFY: Add more items or change labels/icons
  const navItems = [
    { id: 'overview', name: 'Overview', icon: Home },
    { id: 'inventory', name: 'Dish Inventory', icon: UtensilsCrossed },
    { id: 'search', name: 'Search & Sort', icon: Search },
    { id: 'import', name: 'Data Sync', icon: Database },
    { id: 'settings', name: 'Settings', icon: Settings },
  ];

  // ============================================
  // NAVIGATION ITEM CLICK HANDLER
  // ============================================
  // Changes the active tab when a nav item is clicked.
  // On mobile, closes the sidebar after selection.
  // TO MODIFY: Add navigation confirmation or other logic
  const handleItemClick = (itemId: string) => {
    setActiveTab(itemId);
    if (window.innerWidth < 768) {
      setIsOpen(false);
    }
  };

  // ============================================
  // SIDEBAR UI RENDER
  // ============================================
  // Renders the sidebar with:
  // - Mobile toggle button (hamburger menu)
  // - Backdrop overlay (mobile only)
  // - Sidebar with header, nav items, and footer
  // - Collapsible state support
  // TO MODIFY: Change the layout or add more UI elements
  return (
    <>
      {/* Mobile toggle button - visible only on small screens */}
      <button
        onClick={toggleSidebar}
        className="fixed top-6 left-6 z-50 p-3 rounded-lg bg-white shadow-md border border-slate-100 md:hidden hover:bg-slate-50 transition-all duration-200"
        aria-label="Toggle sidebar"
      >
        {isOpen ? 
          <X className="h-5 w-5 text-slate-600" /> : 
          <Menu className="h-5 w-5 text-slate-600" />
        }
      </button>

      {/* Backdrop overlay - visible on mobile when sidebar is open */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 md:hidden transition-opacity duration-300" 
          onClick={toggleSidebar} 
        />
      )}

      {/* Main sidebar container */}
      <div
        className={cn(
          "fixed top-0 left-0 h-full bg-sidebar border-r border-border z-40 transition-all duration-300 ease-in-out flex flex-col",
          isOpen ? "translate-x-0" : "-translate-x-full",
          isCollapsed ? "w-20" : "w-64",
          "md:translate-x-0 md:static md:z-auto",
          className
        )}
      >
        {/* Sidebar header with logo and collapse button */}
        <div className={cn(
          "flex items-center justify-between p-5 border-b border-border bg-slate-50/60",
          isCollapsed && "justify-center"
        )}>
          {!isCollapsed && (
            <div className="flex items-center space-x-2.5">
              <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center shadow-sm">
                <UtensilsCrossed className="text-white h-5 w-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-foreground text-base">Nusantara</span>
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Restaurant Suite</span>
              </div>
            </div>
          )}

          {isCollapsed && (
            <div className="w-9 h-9 bg-primary rounded-lg flex items-center justify-center shadow-sm">
              <UtensilsCrossed className="text-white h-5 w-5" />
            </div>
          )}

          {!isCollapsed && (
            <button
              onClick={toggleCollapse}
              className="p-1.5 rounded-md hover:bg-slate-100 transition-all duration-200"
            >
              <ChevronLeft className="h-4 w-4 text-slate-500" />
            </button>
          )}
        </div>

        {/* Navigation items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={cn(
                  "w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-md text-left transition-all duration-200 group relative",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                  isCollapsed && "justify-center px-0"
                )}
                title={isCollapsed ? item.name : undefined}
              >
                <Icon className={cn(
                  "h-5 w-5 flex-shrink-0",
                  isActive ? "text-primary" : "text-slate-500 group-hover:text-slate-700"
                )} />
                
                {!isCollapsed && (
                  <span className={cn("text-sm transition-all", isActive ? "font-semibold" : "font-medium")}>
                    {item.name}
                  </span>
                )}

                {/* Tooltip for collapsed mode */}
                {isCollapsed && (
                  <div className="absolute left-full ml-4 px-2 py-1 bg-slate-800 text-white text-[10px] rounded opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 whitespace-nowrap z-50">
                    {item.name}
                    <div className="absolute left-0 top-1/2 transform -translate-y-1/2 -translate-x-1 w-1.5 h-1.5 bg-slate-800 rotate-45" />
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Expand button (shown when collapsed) */}
        {isCollapsed && (
          <button
            onClick={toggleCollapse}
            className="mx-auto mb-4 p-1.5 rounded-md hover:bg-slate-100 transition-all duration-200"
          >
            <ChevronRight className="h-4 w-4 text-slate-500" />
          </button>
        )}

        {/* Sidebar footer with system health and sign out */}
        <div className="mt-auto border-t border-border p-4">
          {!isCollapsed ? (
            <div className="space-y-4">
              {/* System health indicator */}
              <div className="p-3 bg-slate-50 rounded-xl">
                <div className="text-[11px] font-bold text-muted-foreground uppercase tracking-widest mb-2">System Health</div>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="w-3/4 h-full bg-primary rounded-full" />
                </div>
              </div>
              {/* Sign out button */}
              <button 
                onClick={() => supabase.auth.signOut()}
                className="w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-md text-left transition-all duration-200 text-red-600 hover:bg-red-50"
              >
                <LogOut className="h-5 w-5" />
                <span className="text-sm font-semibold">Sign Out</span>
              </button>
            </div>
          ) : (
            <button 
              onClick={() => supabase.auth.signOut()}
              className="w-full flex justify-center py-2.5 text-red-600 hover:bg-red-50 rounded-md"
              title="Sign Out"
            >
              <LogOut className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
