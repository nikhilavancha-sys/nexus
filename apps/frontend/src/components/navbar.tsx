'use client';

import Link from 'next/link';
import { useAuthStore } from '@/state/useAuthStore';
import { Terminal, Search, FolderPlus, User as UserIcon, LogOut } from 'lucide-react';

export function Navbar() {
  const { user, logout } = useAuthStore();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="flex items-center space-x-2">
          <Terminal className="h-6 w-6 text-primary" />
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
            NEXUS
          </span>
        </Link>

        <nav className="flex items-center space-x-6 text-sm font-medium">
          <Link href="/search" className="flex items-center space-x-1 hover:text-primary transition-colors">
            <Search className="h-4 w-4" />
            <span>Problem Intelligence</span>
          </Link>
          {user ? (
            <>
              <Link href="/dashboard" className="hover:text-primary transition-colors">
                Dashboard
              </Link>
              <Link href="/projects/new" className="flex items-center space-x-1 bg-primary text-primary-foreground px-3 py-1.5 rounded-md hover:bg-primary/90 transition-colors">
                <FolderPlus className="h-4 w-4" />
                <span>Submit Project</span>
              </Link>
              <Link href="/profile" className="flex items-center space-x-1 hover:text-primary transition-colors">
                <UserIcon className="h-4 w-4" />
                <span>{user.username}</span>
              </Link>
              <button onClick={logout} className="text-gray-400 hover:text-red-400 transition-colors">
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-primary transition-colors">
                Log In
              </Link>
              <Link href="/register" className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors">
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
