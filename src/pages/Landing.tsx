import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Check, ArrowRight, Shield, Zap, BarChart3, Users } from 'lucide-react';

export function LandingPage() {
    return (
        <div className="container mx-auto px-6 py-20">
            {/* Hero Section */}
            <section className="text-center max-w-4xl mx-auto mb-32">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold mb-6 animate-fade-in">
                    <Zap className="w-3 h-3 fill-primary" />
                    <span>SMART BUSINESS MANAGEMENT IS HERE</span>
                </div>
                <h1 className="text-6xl md:text-7xl font-bold font-outfit tracking-tight mb-8 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent leading-[1.1]">
                    Run Your Entire Business <br /> In One Premium Dashboard
                </h1>
                <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
                    GST-compliant inventory, smart orders, and professional invoicing for high-growth Indian businesses.
                    Scalable, multi-tenant, and beautiful.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Button asChild size="lg" className="rounded-full px-8 h-12 text-md group shadow-lg shadow-primary/20">
                        <Link to="/register">
                            Start 7-Day Free Trial
                            <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </Button>
                    <Button asChild variant="outline" size="lg" className="rounded-full px-8 h-12 text-md">
                        <Link to="/pricing">View Pricing</Link>
                    </Button>
                </div>
            </section>

            {/* Features Grid */}
            <section className="grid md:grid-cols-3 gap-8 mb-32">
                {[
                    { icon: Shield, title: 'GST Ready', desc: 'Auto-calculate CGST, SGST, IGST. Generate proforma and tax invoices in one click.' },
                    { icon: BarChart3, title: 'Real-time Analytics', desc: 'Track P&L, stock aging, and sales trends with beautiful interactive charts.' },
                    { icon: Users, title: 'Multi-User Support', desc: 'Collaborate with your team using role-based access for Admin, Managers, and Staff.' },
                ].map((f, i) => (
                    <div key={i} className="glass-panel p-8 rounded-3xl group hover:border-primary/50 transition-all duration-300">
                        <div className="bg-primary/10 w-14 h-14 rounded-2xl flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                            <f.icon className="w-7 h-7" />
                        </div>
                        <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                        <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
                    </div>
                ))}
            </section>

            {/* CTA Section */}
            <section className="glass-panel p-12 md:p-20 rounded-[40px] text-center relative overflow-hidden">
                <div className="absolute inset-0 bg-primary/5 -z-10" />
                <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to scale your business?</h2>
                <p className="text-lg text-muted-foreground mb-10 max-w-xl mx-auto">
                    Join thousands of merchants who trust OMNI to handle their daily operations seamlessly.
                </p>
                <Button asChild size="lg" className="rounded-full px-12 h-14 text-lg">
                    <Link to="/register">Claim Your Free Trial</Link>
                </Button>
                <p className="mt-6 text-sm text-muted-foreground">No credit card required. Cancel anytime.</p>
            </section>
        </div>
    );
}
