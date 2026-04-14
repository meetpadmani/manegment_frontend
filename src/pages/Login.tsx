import { useState, useEffect } from 'react';
import { Navigate, useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Receipt, Lock, Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { Toaster } from 'react-hot-toast';

const loginSchema = z.object({
    email: z.string().email('Enter a valid email'),
    password: z.string().min(1, 'Password is required')
});

type LoginForm = z.infer<typeof loginSchema>;

export function LoginPage() {
    const { isAuthenticated, user, login } = useAuthStore();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
        resolver: zodResolver(loginSchema)
    });

    useEffect(() => {
        if (isAuthenticated && user) {
            if (user.superAdmin) {
                navigate('/super-admin', { replace: true });
            } else {
                navigate('/app', { replace: true });
            }
        }
    }, [isAuthenticated, user, navigate]);

    const onLogin = async (data: LoginForm) => {
        setLoading(true);
        try {
            await login(data.email, data.password);
            toast.success('Welcome back!');
            // Navigation handled by useEffect
        } catch (e: any) {
            toast.error(e.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden p-4">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 blur-[120px] rounded-full pointer-events-none" />

            <Toaster position="top-right" />

            <div className="w-full max-w-md relative z-10">
                {/* Logo */}
                <div className="flex flex-col items-center mb-10 group">
                    <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center shadow-xl shadow-primary/25 group-hover:rotate-6 transition-transform">
                        <Receipt className="h-8 w-8 text-primary-foreground" />
                    </div>
                    <h1 className="mt-4 text-3xl font-bold font-outfit tracking-tight">
                        OMNI
                    </h1>
                </div>

                {/* Card */}
                <div className="glass-panel p-10 rounded-[40px] shadow-2xl">
                    <div className="mb-8 text-center">
                        <h2 className="text-2xl font-bold mb-2 font-outfit">Welcome Back</h2>
                        <p className="text-muted-foreground">Sign in to manage your business operations</p>
                    </div>

                    <form onSubmit={handleSubmit(onLogin)} className="space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium ml-1 flex items-center gap-2">
                                <Mail className="w-4 h-4 text-primary" /> Email Address
                            </label>
                            <Input
                                type="email"
                                placeholder="name@company.com"
                                {...register('email')}
                                className="rounded-xl bg-muted/20 border-white/10"
                            />
                            {errors.email && <p className="text-xs text-destructive mt-1 ml-1">{errors.email.message}</p>}
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium ml-1 flex items-center gap-2 text-foreground justify-between w-full">
                                <span className="flex items-center gap-2"><Lock className="w-4 h-4 text-primary" /> Password</span>
                                <a href="#" className="text-xs text-primary hover:underline">Forgot?</a>
                            </label>
                            <Input
                                type="password"
                                placeholder="••••••••"
                                {...register('password')}
                                className="rounded-xl bg-muted/20 border-white/10"
                            />
                            {errors.password && <p className="text-xs text-destructive mt-1 ml-1">{errors.password.message}</p>}
                        </div>

                        <Button type="submit" size="lg" className="w-full rounded-xl py-7 text-lg group shadow-lg" disabled={loading}>
                            {loading ? 'Authenticating...' : 'Sign In'}
                            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </Button>
                    </form>

                    <div className="mt-10 pt-8 border-t border-white/10 text-center">
                        <p className="text-muted-foreground text-sm mb-4">New to OMNI?</p>
                        <Button asChild variant="outline" className="rounded-xl w-full py-6">
                            <Link to="/pricing">Explore Plans & Sign Up</Link>
                        </Button>
                    </div>
                </div>

                <p className="mt-8 text-center text-xs text-muted-foreground tracking-widest uppercase">
                    Trusted by 2,000+ businesses across India
                </p>
            </div>
        </div>
    );
}
