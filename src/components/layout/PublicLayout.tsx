import { Link, Outlet } from 'react-router-dom';
import { Button } from '../ui/button';
import { useThemeStore } from '@/store/themeStore';
import { Sun, Moon, Rocket } from 'lucide-react';

export function PublicLayout() {
    const { isDark, toggle } = useThemeStore();


    return (
        <div className="min-h-screen bg-background transition-colors duration-300 relative overflow-hidden">
            {/* Animated Background Mesh */}
            <div className="fixed inset-0 z-0 pointer-events-none opacity-30">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/20 blur-[120px] animate-pulse" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-violet-500/20 blur-[120px] animate-pulse delay-700" />
            </div>

            {/* Navbar */}
            <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/10 bg-background/60 backdrop-blur-md">
                <div className="container mx-auto px-6 h-16 flex items-center justify-between">
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="bg-primary p-1.5 rounded-lg group-hover:rotate-12 transition-transform">
                            <Rocket className="w-6 h-6 text-primary-foreground" />
                        </div>
                        <span className="text-xl font-bold font-outfit tracking-tight">OMNI</span>
                    </Link>

                    <nav className="hidden md:flex items-center gap-8">
                        <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">Features</Link>
                        <Link to="/pricing" className="text-sm font-medium hover:text-primary transition-colors">Pricing</Link>
                        <Link to="/login" className="text-sm font-medium hover:text-primary transition-colors">Login</Link>
                        <Button asChild className="rounded-full px-6">
                            <Link to="/register">Get Started</Link>
                        </Button>
                        <button
                            onClick={toggle}
                            className="p-2 rounded-full hover:bg-muted transition-colors"
                        >
                            {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                        </button>
                    </nav>
                </div>
            </header>

            <main className="relative z-10 pt-16">
                <Outlet />
            </main>

            <footer className="relative z-10 border-t border-white/10 py-12 mt-20 bg-muted/30">
                <div className="container mx-auto px-6 text-center">
                    <p className="text-muted-foreground text-sm">
                        &copy; 2026 OMNI. Built for Modern Indian Businesses.
                    </p>
                </div>
            </footer>
        </div>
    );
}
