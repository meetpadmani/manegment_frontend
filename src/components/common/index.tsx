import React from 'react';
import { cn } from '@/lib/utils';

export { TrialBanner } from './TrialBanner';

export function LoadingSkeleton({ className, rows = 5 }: { className?: string; rows?: number }) {
    return (
        <div className={cn("space-y-3", className)}>
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="skeleton h-12 w-full rounded-md" />
            ))}
        </div>
    );
}

export function EmptyState({ icon: Icon, title, description, action }: {
    icon: React.ComponentType<{ className?: string }>;
    title: string;
    description: string;
    action?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
                <Icon className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">{title}</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">{description}</p>
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 mb-4">
                <span className="text-2xl">⚠️</span>
            </div>
            <h3 className="text-lg font-semibold text-foreground">Something went wrong</h3>
            <p className="mt-1 text-sm text-muted-foreground">{message}</p>
            {onRetry && (
                <button onClick={onRetry} className="mt-4 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors cursor-pointer">
                    Try Again
                </button>
            )}
        </div>
    );
}

export function PageHeader({ title, description, children }: {
    title: string;
    description?: string;
    children?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <div>
                <h1 className="text-3xl font-heading font-bold text-foreground tracking-tight">{title}</h1>
                {description && <p className="text-sm text-muted-foreground mt-1.5">{description}</p>}
            </div>
            {children && <div className="flex items-center gap-2">{children}</div>}
        </div>
    );
}

export function StatCard({ title, value, subtitle, icon: Icon, trend }: {
    title: string;
    value: string;
    subtitle?: string;
    icon: React.ComponentType<{ className?: string }>;
    trend?: { value: string; positive: boolean };
}) {
    return (
        <div className="glass-panel border border-border/50 rounded-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl group cursor-pointer">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">{title}</p>
                    <p className="text-2xl font-bold text-foreground mt-1">{value}</p>
                    {subtitle && <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>}
                    {trend && (
                        <p className={cn("text-xs font-medium mt-1", trend.positive ? "text-success" : "text-destructive")}>
                            {trend.positive ? '↑' : '↓'} {trend.value}
                        </p>
                    )}
                </div>
                <div className="h-12 w-12 rounded-xl bg-gradient-to-tr from-primary/20 to-purple-500/20 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-6 w-6 text-primary" />
                </div>
            </div>
        </div>
    );
}
