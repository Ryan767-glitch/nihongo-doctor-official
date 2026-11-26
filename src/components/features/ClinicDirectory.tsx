import { Suspense, type ReactNode } from 'react';
import Link from 'next/link';
import { Clinic, Embassy } from '@/types';
import { ClinicList } from '@/components/features/ClinicList';
import type { DirectoryLink } from '@/lib/seo';
import { CONTINENT_JA } from '@/lib/slugs';

type Crumb = { href?: string; label: string };

export function ClinicDirectory({
    title,
    clinics,
    embassies,
    crumbs,
    links,
    linksLabel,
    emergency,
    children,
}: {
    title: string;
    clinics: Clinic[];
    embassies: Embassy[];
    crumbs: Crumb[];
    links?: DirectoryLink[];
    linksLabel?: string;
    emergency?: string | null;
    children?: ReactNode;
}) {
    return (
        <div className="container mx-auto max-w-7xl py-10 px-4 min-h-[100dvh]">
            <div className="text-sm text-muted-foreground mb-6 flex flex-wrap items-center gap-2">
                {crumbs.map((crumb, index) => (
                    <span key={`${crumb.label}-${index}`} className="flex items-center gap-2">
                        {index > 0 && <span>/</span>}
                        {crumb.href ? (
                            <Link href={crumb.href} className="hover:text-primary transition-colors">
                                {crumb.label}
                            </Link>
                        ) : (
                            <span className="text-foreground">{crumb.label}</span>
                        )}
                    </span>
                ))}
            </div>

            <h1 className="mb-6 text-3xl font-bold break-keep">{title}</h1>
            {links && links.length > 0 && (
                <nav aria-label={linksLabel} className="mb-6 flex flex-wrap gap-2">
                    {links.map((link) => (
                        <Link key={link.href} href={link.href} className="rounded-full border px-3 py-1.5 text-sm hover:border-primary hover:text-primary">
                            {link.name}
                        </Link>
                    ))}
                </nav>
            )}
            {emergency && <p className="mb-6 text-sm">緊急番号　{emergency}</p>}

            <Suspense fallback={<div className="h-40 rounded-2xl bg-slate-50 animate-pulse" />}>
                <ClinicList clinics={clinics} embassies={embassies} />
            </Suspense>
            {children}
        </div>
    );
}

export function continentLabel(name: string) {
    return CONTINENT_JA[name] || name;
}
