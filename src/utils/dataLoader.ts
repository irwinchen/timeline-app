import type { Technology, ProcessedTechnology, ExternalEvent } from '../types';
import { generateTimeSeries, createMasterTimeline, resampleSeries } from './timelineUtils';

export async function loadData(): Promise<{ technologies: ProcessedTechnology[], events: ExternalEvent[] }> {
    const [techResponse, eventsResponse] = await Promise.all([
        fetch(import.meta.env.BASE_URL + 'data/technologies.json'),
        fetch(import.meta.env.BASE_URL + 'data/events.json')
    ]);

    const baseData: Technology[] = (await techResponse.json()).technologies;
    const events: ExternalEvent[] = (await eventsResponse.json()).events;

    const masterTimeline = createMasterTimeline();

    const processedData = baseData.map(tech => {
        const rawSeries = generateTimeSeries(tech);
        const resampledSeries = resampleSeries(rawSeries, masterTimeline);
        
        return {
            ...tech,
            series: resampledSeries
        };
    });

    return { technologies: processedData, events };
}
