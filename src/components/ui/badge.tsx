import * as React from "react";
import { cn } from "@/lib/utils";

const Badge = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" }>(
    ({ className, variant = "default", ...props }, ref) => {
        const variants: Record<string, string> = {
            default: "bg-primary text-primary-foreground",
            secondary: "bg-secondary text-secondary-foreground",
            destructive: "bg-destructive text-destructive-foreground",
            outline: "border border-input text-foreground",
            success: "bg-success/10 text-success border border-success/20",
            warning: "bg-warning/10 text-warning border border-warning/20",
        };

        return (
            <div ref={ref} className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors", variants[variant], className)} {...props} />
        );
    }
);
Badge.displayName = "Badge";

export { Badge };
