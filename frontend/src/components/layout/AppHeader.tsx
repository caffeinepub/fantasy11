import { Link, useNavigate } from '@tanstack/react-router';
import { Trophy, User, Menu } from 'lucide-react';
import LoginButton from '../auth/LoginButton';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useState } from 'react';

export default function AppHeader() {
  const navigate = useNavigate();
  const { isAuthenticated, userProfile, isAdmin } = useCurrentUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Matches', path: '/' },
    { label: 'My Entries', path: '/my-entries', authRequired: true },
  ];

  if (isAdmin) {
    navItems.push({ label: 'Admin', path: '/admin/scoring', authRequired: true });
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-2">
              <img src="/assets/generated/fantasy11-logo.dim_512x512.png" alt="Fantasy11" className="h-10 w-10" />
              <span className="text-xl font-bold text-primary">Fantasy11</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map((item) => {
                if (item.authRequired && !isAuthenticated) return null;
                return (
                  <Button
                    key={item.path}
                    variant="ghost"
                    onClick={() => navigate({ to: item.path })}
                    className="text-foreground/80 hover:text-foreground"
                  >
                    {item.label}
                  </Button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated && userProfile && (
              <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                <User className="h-4 w-4" />
                <span>{userProfile.name}</span>
              </div>
            )}
            <LoginButton />

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <nav className="flex flex-col gap-4 mt-8">
                  {navItems.map((item) => {
                    if (item.authRequired && !isAuthenticated) return null;
                    return (
                      <Button
                        key={item.path}
                        variant="ghost"
                        onClick={() => {
                          navigate({ to: item.path });
                          setMobileMenuOpen(false);
                        }}
                        className="justify-start"
                      >
                        {item.label}
                      </Button>
                    );
                  })}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
