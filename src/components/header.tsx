
'use client';

import { Clapperboard, LogOut } from "lucide-react";
import { useAuth } from '@/hooks/use-auth';
import { Button } from "./ui/button";

export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-card border-b p-4 shadow-sm">
      <div className="container mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Clapperboard className="w-7 h-7 text-primary" />
          <h1 className="text-2xl font-bold text-foreground">ShotMaker</h1>
        </div>
        {user && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground hidden sm:inline">Welcome, {user.name}</span>
            <Button variant="ghost" size="icon" onClick={logout} aria-label="Log out">
              <LogOut className="w-5 h-5" />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
