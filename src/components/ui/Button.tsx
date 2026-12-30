import type { ButtonHTMLAttributes } from "react";

interface ButtonProps
    extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "secondary" | "ghost";
}

export function Button({
                           children,
                           variant = "primary",
                           className = "",
                           type = "button",
                           ...props
                       }: ButtonProps) {
    const variants = {
        primary: "bg-[var(--color-primary)] text-white hover:opacity-90",
        secondary: "bg-[var(--color-primary)]/10 text-[var(--color-primary)] hover:bg-[var(--color-primary)]/20",
        ghost: "bg-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-background)]",
    };

    return (
        <button
            type={type}
            className={`flex items-center justify-center gap-2 rounded-2xl px-4 py-3 font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
