
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { BookOpenText, LogIn, LogOut, UserPlus, LayoutDashboard, UserCircle, Search, Star } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

export default function Header() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const getInitials = (name: string = '') => {
    if (!name) return '?';
    return name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase();
  };

  const dashboardPath = user?.role === 'student' ? '/dashboard/student' : user?.role === 'tutor' ? '/dashboard/tutor' : '/profile';


  return (
      <header className="bg-card shadow-md sticky top-0 z-40 border-b border-border/70">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-20">
          <Link href="/" className="flex items-center space-x-2">
            <BookOpenText className="h-9 w-9 text-primary" />
            <span className="font-headline text-3xl font-bold text-foreground">ENSA TUTOLink</span>
          </Link>
          <nav className="hidden md:flex items-center space-x-6">
            <Button variant="ghost" asChild>
              <Link href="/" className="text-md font-medium text-muted-foreground hover:text-primary transition-colors">
                Accueil
              </Link>
            </Button>
            <Button variant="ghost" asChild>
              <Link href="/find-tutor" className="text-md font-medium text-muted-foreground hover:text-primary transition-colors">
                <Search className="mr-2 h-4 w-4" /> Trouver un tuteur
              </Link>
            </Button>
            {user && user.role === 'student' && ( // Only show feedback link if user is student for now
                <Button variant="ghost" asChild>
                  <Link href="/session-feedback" className="text-md font-medium text-muted-foreground hover:text-primary transition-colors">
                    <Star className="mr-2 h-4 w-4" /> Feedback Session
                  </Link>
                </Button>
            )}
          </nav>
          <div className="flex items-center space-x-3">
            {loading ? (
                <div className="h-10 w-24 animate-pulse bg-muted rounded-lg"></div>
            ) : user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-12 w-12 rounded-full">
                      <Avatar className="h-11 w-11 border-2 border-primary/50">
                        <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="profile avatar" />
                        <AvatarFallback className="text-lg">{getInitials(user.name)}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-60 rounded-lg shadow-xl" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal p-3">
                      <div className="flex flex-col space-y-1">
                        <p className="text-md font-semibold leading-none">{user.name}</p>
                        <p className="text-sm leading-none text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => router.push(dashboardPath)} className="text-md p-3 cursor-pointer">
                      <LayoutDashboard className="mr-3 h-5 w-5" />
                      <span>Tableau de bord</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => router.push('/profile')} className="text-md p-3 cursor-pointer">
                      <UserCircle className="mr-3 h-5 w-5" />
                      <span>Profil</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-md p-3 cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10">
                      <LogOut className="mr-3 h-5 w-5" />
                      <span>Déconnexion</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
            ) : (
                <>
                  <Button variant="ghost" className="text-md font-medium px-5 py-2.5" asChild>
                    <Link href="/auth/login">
                      <LogIn className="mr-2 h-5 w-5" /> Se connecter
                    </Link>
                  </Button>
                  <Button className="text-md font-semibold px-6 py-2.5 rounded-lg" asChild>
                    <Link href="/auth/signup">
                      <UserPlus className="mr-2 h-5 w-5" /> S'inscrire
                    </Link>
                  </Button>
                </>
            )}
          </div>
        </div>
      </header>
  );
}
