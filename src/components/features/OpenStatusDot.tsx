"use client";

import { useSyncExternalStore } from 'react';
import { getOpenState, getServiceHours, type OpenState } from '@/lib/open-status';
import type { Clinic } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';

const clockListeners = new Set<() => void>();
let snapshot: Date | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;
const getTime = () => snapshot;
const getServerTime = () => null;

function updateClock() {
    snapshot = new Date();
    for (const listener of clockListeners) listener();
    timer = setTimeout(updateClock, 60_000 - snapshot.getTime() % 60_000);
}

function subscribeClock(listener: () => void) {
    clockListeners.add(listener);
    if (clockListeners.size === 1) updateClock();
    return () => {
        clockListeners.delete(listener);
        if (clockListeners.size === 0) {
            clearTimeout(timer);
            snapshot = null;
        }
    };
}

// Static pages have no current clinic time until the client mounts.
export function useClinicTime() {
    return useSyncExternalStore(subscribeClock, getTime, getServerTime);
}

const STATUS: Record<OpenState, { dot: string; text: string; label: string; en: string }> = {
    open: { dot: 'bg-emerald-500', text: 'text-emerald-700', label: '診療時間内', en: 'Within regular hours' },
    closed: { dot: 'bg-slate-400', text: 'text-slate-600', label: '診療時間外', en: 'Outside regular hours' },
    unknown: { dot: 'bg-amber-400', text: 'text-amber-800', label: '時間要確認', en: 'Check hours' },
};

function Status({ state, prefix = '' }: { state: OpenState; prefix?: string }) {
    const { t } = useLanguage();
    const { dot, text, label, en } = STATUS[state];
    return (
        <span
            className={`inline-flex items-center gap-1.5 text-xs font-medium ${text}`}
            title={state === 'unknown' ? undefined : t('現地の曜日と時刻を通常の外来時間に照らして表示', 'Based on regular outpatient hours in the local time zone')}
        >
            <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
            {prefix}{t(label, en)}
        </span>
    );
}

export function OpenStatusDot({ clinic }: { clinic: Clinic }) {
    const now = useClinicTime();
    const { t } = useLanguage();
    return <Status state={getOpenState(clinic, now)} prefix={t('一般外来 ', 'Outpatient: ')} />;
}

export function ClinicServiceHours({ clinic }: { clinic: Clinic }) {
    const now = useClinicTime();
    const state = getOpenState(clinic, now);
    const { t } = useLanguage();
    const hours = getServiceHours(clinic);
    return (
        <div className="space-y-2 text-sm">
            <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1.5">
                <dt className="font-semibold">{t('一般外来', 'Outpatient')}</dt>
                <dd className="flex flex-wrap items-baseline gap-x-2">
                    {hours.outpatient && <span>{hours.outpatient}</span>}
                    {(!hours.outpatient || state !== 'unknown') && <Status state={state} />}
                </dd>
                <dt className="font-semibold">{t('救急', 'Emergency')}</dt>
                <dd>{hours.emergency === '24時間' ? t('24時間', '24 hours') : hours.emergency || t('対応の有無・時間は要確認', 'Check availability and hours')}</dd>
                <dt className="font-semibold">{t('日本語窓口', 'Japanese service')}</dt>
                <dd>{hours.japaneseDesk || t('受付時間は要確認', 'Check service hours')}</dd>
            </dl>
            {hours.additional && <p className="text-xs text-muted-foreground">{hours.additional}</p>}
        </div>
    );
}
