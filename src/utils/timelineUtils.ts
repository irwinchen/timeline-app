import type { Technology, TimePoint, DeclineInfo } from '../types';

export const CATEGORIES = ["Oral", "Writing", "Print", "Visual", "Audio", "Electronic", "Broadcast", "Digital"];

export const CATEGORY_COLORS: Record<string, string> = {
    "Oral": "#E53E33",
    "Writing": "#F4A460",
    "Print": "#9370DB",
    "Visual": "#FF6B6B",
    "Audio": "#4ECDC4",
    "Electronic": "#45B7D1",
    "Broadcast": "#96CEB4",
    "Digital": "#DDA15E"
};

export const DECLINING_TECHNOLOGIES: Record<string, DeclineInfo> = {
    "Cuneiform": { declineStart: -1000, declineYears: 1100, endYear: 100, gradient: true, fadeOpacity: 0.05 },
    "Hieroglyphics": { declineStart: 394, declineYears: 56, endYear: 450, gradient: true, fadeOpacity: 0.05 },
    "Telegraph": { declineStart: 1920, declineYears: 86, endYear: 2006, gradient: true, fadeOpacity: 0.05 },
    "Telephone": { declineStart: 1983, declineYears: 42, endYear: 2025, gradient: true, fadeOpacity: 0.5 },
    "Woodblock Printing": { declineStart: 1500, declineYears: 100, endYear: 2025, gradient: true, fadeOpacity: 0.05 },
    "Phonograph": { declineStart: 1980, declineYears: 30, endYear: 2025, gradient: true, fadeOpacity: 0.2 }
};

// Interpolate value at a specific year from a series
export function interpolateValue(series: TimePoint[], targetYear: number): number {
    for (let i = 0; i < series.length - 1; i++) {
        if (series[i].year <= targetYear && series[i + 1].year >= targetYear) {
            const before = series[i];
            const after = series[i + 1];
            const progress = (targetYear - before.year) / (after.year - before.year);
            return before.value + (after.value - before.value) * progress;
        }
    }

    if (targetYear < series[0].year) return 0;
    return series[series.length - 1].value;
}

// Add adaptive sampling points to timeline
function addTimelineRange(timeline: number[], start: number, end: number, step: number) {
    for (let year = start; year <= end; year += step) {
        timeline.push(year);
    }
}

// Create master timeline with adaptive density
export function createMasterTimeline(): number[] {
    const timeline: number[] = [];
    addTimelineRange(timeline, -50000, -10000, 2000);
    addTimelineRange(timeline, -10000, -1000, 500);
    addTimelineRange(timeline, -1000, 0, 100);
    addTimelineRange(timeline, 0, 1800, 50);
    addTimelineRange(timeline, 1800, 1900, 10);
    addTimelineRange(timeline, 1901, 2030, 1);
    return timeline;
}

// Generate time series data with adoption/decline curves
export function generateTimeSeries(tech: Technology): TimePoint[] {
    const series: TimePoint[] = [];
    const startYear = tech.Year_Numeric;
    const peakPercent = tech.Access_Pop_Percent;

    // Special case: Oral (Speech) - constant baseline
    if (tech.Category === "Oral") {
        for (let year = -50000; year < -40000; year += 100) {
            const progress = (year - (-50000)) / 10000;
            const logistic = 100 / (1 + Math.exp(-10 * (progress - 0.5)));
            series.push({ year, value: logistic });
        }
        for (let year = -40000; year <= 0; year += 1000) {
            series.push({ year, value: 100 });
        }
        for (let year = 0; year <= 2030; year += 50) {
            series.push({ year, value: 100 });
        }
        series.push({ year: 2030, value: 100 });
        return series;
    }

    // Determine adoption and decline patterns
    const declineInfo = DECLINING_TECHNOLOGIES[tech.Watershed];
    let adoptionYears;

    if (declineInfo) {
        adoptionYears = (declineInfo.declineStart - startYear) * 0.3;
    } else {
        adoptionYears = Math.max(20, (2030 - startYear) * 0.15);
    }

    // Before technology starts - very sparse
    for (let year = -50000; year < startYear - 500; year += 1000) {
        series.push({ year, value: 0 });
    }

    // Just before start - medium density
    for (let year = Math.max(-50000, startYear - 500); year < startYear; year += 50) {
        series.push({ year, value: 0 });
    }

    // During active period - high density
    const activeEnd = declineInfo ? declineInfo.declineStart + declineInfo.declineYears : 2030;
    for (let year = startYear; year <= activeEnd; year += 5) {
        if (declineInfo && year > declineInfo.declineStart + declineInfo.declineYears) {
            series.push({ year, value: peakPercent * 0.05 });
        } else if (declineInfo && year > declineInfo.declineStart) {
            const declineProgress = (year - declineInfo.declineStart) / declineInfo.declineYears;
            const remaining = 1 - Math.pow(declineProgress, 0.7);
            series.push({ year, value: peakPercent * Math.max(0.05, remaining) });
        } else if (year < startYear + adoptionYears) {
            const progress = (year - startYear) / adoptionYears;
            const logistic = 1 / (1 + Math.exp(-8 * (progress - 0.5)));
            series.push({ year, value: peakPercent * logistic });
        } else {
            series.push({ year, value: peakPercent });
        }
    }

    // After active period - sparse sampling to 2030
    if (activeEnd < 2030) {
        const value = declineInfo && activeEnd > declineInfo.declineStart + declineInfo.declineYears
            ? peakPercent * 0.05
            : peakPercent;
        for (let year = activeEnd + 50; year <= 2030; year += 50) {
            series.push({ year, value });
        }
    }

    // Ensure endpoint
    if (series[series.length - 1].year !== 2030) {
        series.push({ year: 2030, value: series[series.length - 1].value });
    }

    return series;
}

// Resample series to master timeline
export function resampleSeries(rawSeries: TimePoint[], masterTimeline: number[]): TimePoint[] {
    return masterTimeline.map(targetYear => ({
        year: targetYear,
        value: interpolateValue(rawSeries, targetYear)
    }));
}

// Format year for display
export function formatYear(year: number): string {
    const rounded = Math.round(year);
    if (rounded < 0) return `${Math.abs(rounded)} BCE`;
    if (rounded === 0) return '0';
    return `${rounded} CE`;
}
