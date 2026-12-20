import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, Lock } from 'lucide-react';
import type { FactoryInfo } from '@/types/metalmagic';

interface AdminLoginProps {
    factory: FactoryInfo;
    assets: {
        brands: {
            logo_512?: string;
            emblem_192: string;
        };
    };
}

export default function AdminLogin({ factory, assets }: AdminLoginProps) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: true,
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        post('/admin/login');
    };

    const logoSrc = assets.brands.logo_512 ?? assets.brands.emblem_192;

    return (
        <>
            <Head title="Staff Quote Desk Login" />
            <main className="min-h-screen bg-[var(--canvas-dark)] text-[var(--text-on-dark)] flex items-center justify-center px-4 py-12">
                <div className="w-full max-w-md rounded-sm border border-[var(--border-subtle)] bg-[var(--surface)] text-[var(--text-primary)] p-7 sm:p-9 shadow-2xl">
                    <div className="flex items-center gap-3.5 pb-6 border-b border-[var(--border-subtle)] group">
                        <img
                            src={logoSrc}
                            alt="Metal Magic India emblem"
                            width={48}
                            height={48}
                            className="w-11 h-11 object-contain nav-logo-spin"
                        />
                        <div>
                            <h1 className="font-display font-semibold text-2xl text-[var(--text-primary)]">
                                Factory Quote Desk
                            </h1>
                            <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.16em] text-[var(--accent)]">
                                {factory.name} · {factory.city}
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                        <div>
                            <label
                                htmlFor="admin-email"
                                className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5"
                            >
                                Staff Email
                            </label>
                            <input
                                id="admin-email"
                                name="email"
                                type="email"
                                autoComplete="username"
                                autoCapitalize="none"
                                autoCorrect="off"
                                spellCheck={false}
                                required
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                aria-invalid={errors.email ? 'true' : undefined}
                                className="mm-modern-input"
                                placeholder="admin@metalmagicindia.in"
                            />
                            {errors.email && (
                                <p className="mt-1.5 text-xs font-semibold text-[var(--secondary-text)]">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        <div>
                            <label
                                htmlFor="admin-password"
                                className="block text-sm font-semibold text-[var(--text-primary)] mb-1.5"
                            >
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="admin-password"
                                    name="password"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    required
                                    value={data.password}
                                    onChange={(e) => setData('password', e.target.value)}
                                    aria-invalid={errors.password ? 'true' : undefined}
                                    className="mm-modern-input pr-12"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-pressed={showPassword}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[var(--primary)] hover:text-[var(--secondary)] cursor-pointer"
                                >
                                    {showPassword ? (
                                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                                    ) : (
                                        <Eye className="w-4 h-4" aria-hidden="true" />
                                    )}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="mt-1.5 text-xs font-semibold text-[var(--secondary-text)]">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)] cursor-pointer">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="accent-[var(--primary)]"
                            />
                            <span>Keep staff session signed in</span>
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="btn btn-primary w-full py-3.5"
                        >
                            <Lock className="w-4 h-4" aria-hidden="true" />
                            <span>{processing ? 'Signing in...' : 'Sign In to Quote Desk'}</span>
                        </button>
                    </form>

                    <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
                        <Link
                            href="/"
                            className="text-[var(--primary)] font-semibold hover:underline underline-offset-4"
                        >
                            Back to Showcase
                        </Link>
                        <span className="font-mono-tech">Session Auth Protected</span>
                    </div>
                </div>
            </main>
        </>
    );
}
