import type { Clinic, ClinicServiceHours, OpeningHours } from '@/types';
import { checkIsOpen } from '@/lib/utils';

export type OpenState = 'open' | 'closed' | 'unknown';

const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const DAY_NAMES = '月火水木金土日';

// A bare "24時間" can refer to a phone line, a home visit or a hospital building.
export function getServiceHours(clinic: Clinic): ClinicServiceHours {
    if (clinic.serviceHours) return clinic.serviceHours;
    const text = clinic.hoursDescription?.trim();
    if (!text || /^(要確認|要問合せ|直接お問い合わせください)$/.test(text)) return {};
    if (text === '要予約。救急は24時間') return { outpatient: '要予約', emergency: '24時間' };
    if (text === '要予約。救急あり') return { outpatient: '要予約', emergency: '救急外来あり（時間は要確認）' };
    if (clinic.emergencyAvailable && /^(?:救急(?:外来)?(?:は)?24時間(?:対応|受入|・週7日)?|24時間(?:救急(?:対応|（ED）)?|（救急）))$/.test(text)) {
        return { emergency: '24時間' };
    }
    if (text === '24時間') return { additional: '24時間（対象の診療科・窓口は要確認）' };
    if (clinic.emergencyAvailable || /往診|訪問診療|救急|Urgent Care|日本語|日本人|窓口|電話受付|NZ\$/.test(text)) {
        return { additional: text };
    }
    return { outpatient: text };
}

export function isTwentyFourHourEmergency(clinic: Clinic) {
    return getServiceHours(clinic).emergency === '24時間';
}

// Read only complete, unqualified weekday/time ranges. When a description includes
// holidays, appointments, a doctor's rota or another service, keep it as text.
function parseWeeklyHours(description?: string): OpeningHours | undefined {
    if (!description) return;
    const hours: OpeningHours = { mon: [], tue: [], wed: [], thu: [], fri: [], sat: [], sun: [] };
    const text = description.replace(/[～〜]/g, '-').replace(/曜(?:日)?/g, '').replace(/。$/, '').trim();
    for (const group of text.split(/、|\s*\/\s*(?=[月火水木金土日])/)) {
        const match = group.trim().match(/^(毎日|[月火水木金土日]+(?:-[月火水木金土日])?)\s*((?:[0-2]?\d:[0-5]\d-[0-2]?\d:[0-5]\d)(?:\s*\/\s*[0-2]?\d:[0-5]\d-[0-2]?\d:[0-5]\d)*)$/);
        if (!match) return;
        const [, weekdays, ranges] = match;
        let days = weekdays;
        if (weekdays === '毎日') days = DAY_NAMES;
        if (weekdays.includes('-')) {
            const start = DAY_NAMES.indexOf(weekdays[0]);
            const end = DAY_NAMES.indexOf(weekdays[2]);
            days = (DAY_NAMES + DAY_NAMES).slice(start, (end < start ? end + 7 : end) + 1);
        }
        const times = ranges.split(/\s*\/\s*|-/).map((time) => time.padStart(5, '0'));
        if (times.some((time) => time > '23:59')) return;
        for (const day of days) {
            const key = DAYS[DAY_NAMES.indexOf(day)];
            if (hours[key].length) return;
            hours[key] = times;
        }
    }
    return hours;
}

export function getOutpatientSchedule(clinic: Clinic): OpeningHours | undefined {
    const { outpatient } = getServiceHours(clinic);
    if (clinic.serviceHours) return parseWeeklyHours(outpatient);
    if (clinic.openingHours && !clinic.emergencyAvailable && (outpatient || !clinic.hoursDescription)) {
        return clinic.openingHours;
    }
    return parseWeeklyHours(outpatient);
}

export function getOpenState(clinic: Clinic, now: Date | null = new Date()): OpenState {
    const hours = getOutpatientSchedule(clinic);
    if (!now || !hours || !clinic.timeZone) return 'unknown';
    try {
        return checkIsOpen(hours, clinic.timeZone, now) ? 'open' : 'closed';
    } catch (error) {
        if (error instanceof RangeError) return 'unknown';
        throw error;
    }
}
