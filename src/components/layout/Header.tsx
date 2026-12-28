import { Heart } from "lucide-react";

export function Header() {
    return (
        <header className="flex items-center justify-between px-5 py-5">
            <div className="flex items-center gap-2">
                <div className="rounded-xl bg-[#159C86] p-2 text-white">
                    <Heart size={21} />
                </div>
                <span className="text-xl font-bold tracking-tight">
                  bloodly
                </span>
            </div>
        </header>
    );
}
