import React, { useState, useEffect } from 'react';
import { Bell, Search as SearchIcon } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface TopBarProps {
  title: string;
}

export function TopBar({ title }: TopBarProps) {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user));
  }, []);

  const displayName = user?.user_metadata?.full_name || user?.user_metadata?.name || '';
  const email = user?.email || '';
  const initials = displayName
    ? displayName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase()
    : email?.slice(0, 2).toUpperCase() || '??';

  return (
    <header className="h-[72px] px-8 flex items-center justify-between bg-sidebar border-bottom border-border">
      <div className="flex items-center gap-4">
        <h1 className="text-xl font-semibold text-text-main">{title}</h1>
        <div className="px-3 py-1.5 bg-slate-100 rounded-md text-[13px] text-text-muted">
          Dish Management Suite
        </div>
      </div>

      <div className="flex items-center gap-5">
        <div className="relative hidden md:block">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
          <input 
            type="text" 
            placeholder="Search dashboard..."
            className="pl-10 pr-4 py-2 bg-slate-50 border border-border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 w-64"
          />
        </div>
        
        <button className="p-2 text-text-muted hover:bg-slate-50 rounded-full transition-colors relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>

        <div className="flex items-center gap-3 pl-2 border-l border-border">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-semibold text-text-main">{displayName || 'Administrator'}</div>
            <div className="text-[12px] text-text-muted">{email || 'Nusantara Admin'}</div>
          </div>
          <div className="avatar bg-primary/10 text-primary">
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}
