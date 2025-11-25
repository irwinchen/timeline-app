import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import type { ProcessedTechnology, Category, ExternalEvent } from '../types';
import { CATEGORY_COLORS, DECLINING_TECHNOLOGIES, formatYear } from '../utils/timelineUtils';

interface TimelineChartProps {
    data: ProcessedTechnology[];
    events: ExternalEvent[];
    onTooltip: (event: React.MouseEvent | MouseEvent, tech: ProcessedTechnology | null) => void;
    onTechClick: (tech: ProcessedTechnology) => void;
}

export const TimelineChart: React.FC<TimelineChartProps> = ({ data, events, onTooltip, onTechClick }) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!svgRef.current || !containerRef.current || data.length === 0) return;

        const svg = d3.select(svgRef.current);
        svg.selectAll("*").remove(); // Clear previous render

        const width = containerRef.current.clientWidth;
        const height = containerRef.current.clientHeight;
        svg.attr('width', width).attr('height', height);

        const margin = { top: 80, right: 40, bottom: 40, left: 120 };
        const chartWidth = width - margin.left - margin.right;
        const chartHeight = height - margin.top - margin.bottom;

        const g = svg.append('g')
            .attr('transform', `translate(${margin.left},${margin.top})`);

        // Use data order directly (reversed in JSON)
        const orderedTechnologies = data;

        // Scales
        const xScale = d3.scaleLinear()
            .domain([-70000, 2050])
            .range([0, chartWidth]);

        const bandHeight = chartHeight / Math.max(1, orderedTechnologies.length);
        const getYPosition = (techIndex: number) => techIndex * bandHeight + bandHeight / 2;

        // Defs for gradients and clip path
        const defs = g.append('defs');

        defs.append('clipPath')
            .attr('id', 'chart-clip')
            .append('rect')
            .attr('x', 0)
            .attr('y', 0)
            .attr('width', chartWidth)
            .attr('height', chartHeight);

        // Create gradients for declining technologies
        interface GradientConfig {
            startYear: number;
            endYear: number;
            fadeStart: number;
            fadeOpacity: number;
        }

        const createOpacityGradient = (techName: string, config: GradientConfig) => {
            const gradientId = `${techName.toLowerCase().replace(/\s+/g, '-')}-opacity-gradient`;
            const gradient = defs.append('linearGradient')
                .attr('id', gradientId)
                .attr('gradientUnits', 'userSpaceOnUse')
                .attr('x1', xScale(config.startYear))
                .attr('x2', xScale(config.endYear))
                .attr('y1', 0)
                .attr('y2', 0);

            const tech = data.find(d => d.Watershed === techName);
            if (!tech) return;
            
            const color = CATEGORY_COLORS[tech.Category];

            gradient.append('stop')
                .attr('offset', '0%')
                .attr('stop-color', color)
                .attr('stop-opacity', 0.7);

            const fadeStartPercent = ((config.fadeStart - config.startYear) / (config.endYear - config.startYear)) * 100;
            gradient.append('stop')
                .attr('offset', `${Math.max(0, Math.min(100, fadeStartPercent))}%`)
                .attr('stop-color', color)
                .attr('stop-opacity', 0.7);

            gradient.append('stop')
                .attr('offset', '100%')
                .attr('stop-color', color)
                .attr('stop-opacity', config.fadeOpacity);
        };

        const gradientConfigs: Record<string, GradientConfig> = {
            "Phonograph": { startYear: 1877, endYear: 2025, fadeStart: 1995, fadeOpacity: 0.2 },
            "Woodblock Printing": { startYear: 700, endYear: 2025, fadeStart: 1800, fadeOpacity: 0.05 },
            "Telegraph": { startYear: 1844, endYear: 2006, fadeStart: 1920, fadeOpacity: 0.05 },
            "Telephone": { startYear: 1876, endYear: 2025, fadeStart: 1983, fadeOpacity: 0.5 },
            "Cuneiform": { startYear: -3200, endYear: 100, fadeStart: -1000, fadeOpacity: 0.05 },
            "Hieroglyphics": { startYear: -3100, endYear: 450, fadeStart: 394, fadeOpacity: 0.05 }
        };

        Object.entries(gradientConfigs).forEach(([tech, config]) => {
            createOpacityGradient(tech, config);
        });

        // Grid
        const xAxisGrid = d3.axisBottom(xScale)
            .tickSize(chartHeight)
            .tickFormat(() => '');

        g.append('g')
            .attr('class', 'grid')
            .call(xAxisGrid)
            .selectAll('line')
            .style('stroke', '#1a1a1a')
            .style('stroke-opacity', 0.5);
            
        g.select('.grid').select('.domain').remove();

        // Main group for zoomable content
        const zoomG = g.append('g')
            .attr('clip-path', 'url(#chart-clip)');

        const linesGroup = zoomG.append('g');
        const dotsGroup = zoomG.append('g').attr('class', 'dots');
        const labelsTextGroup = zoomG.append('g').attr('class', 'tech-labels');
        const eventsGroup = zoomG.append('g').attr('class', 'events');

        // Helper to get stroke style
        const getStrokeStyle = (techName: string, category: Category) => {
            const declineInfo = DECLINING_TECHNOLOGIES[techName];
            if (declineInfo && declineInfo.gradient) {
                return `url(#${techName.toLowerCase().replace(/\s+/g, '-')}-opacity-gradient)`;
            }
            return CATEGORY_COLORS[category];
        };

        // Helper to get arrow opacity
        const getArrowOpacity = (techName: string) => {
            const declineInfo = DECLINING_TECHNOLOGIES[techName];
            return declineInfo ? declineInfo.fadeOpacity : 1;
        };

        // Draw Events
        const eventMarkers = eventsGroup.selectAll('.event-marker')
            .data(events)
            .enter()
            .append('g')
            .attr('class', 'event-marker')
            .attr('transform', d => `translate(${xScale(d.year)}, 0)`);

        eventMarkers.append('line')
            .attr('y1', 0)
            .attr('y2', chartHeight)
            .attr('stroke', '#444')
            .attr('stroke-width', 1)
            .attr('stroke-dasharray', '2,2')
            .attr('opacity', 0.5);

        eventMarkers.append('text')
            .attr('y', -10)
            .attr('text-anchor', 'middle')
            .style('fill', '#888')
            .style('font-size', '9px')
            .style('font-family', 'Outfit, sans-serif')
            .text(d => d.title)
            .style('opacity', 0.7);

        // Draw technologies
        orderedTechnologies.forEach((tech, techIndex) => {
            const yPos = getYPosition(techIndex);
            const line = d3.line<{year: number, value: number}>()
                .x(d => xScale(d.year))
                .y(yPos)
                .curve(d3.curveMonotoneX);

            const declineInfo = DECLINING_TECHNOLOGIES[tech.Watershed];
            const endYear = declineInfo
                ? (declineInfo.endYear || declineInfo.declineStart + declineInfo.declineYears)
                : 2025;

            // Filter series for display
            const filteredSeries = tech.series.filter(d =>
                d.year >= tech.Year_Numeric && d.year <= endYear
            );
            
            // Ensure start/end points exist in filtered series
            if (filteredSeries.length > 0) {
                 if (filteredSeries[0].year > tech.Year_Numeric) {
                     filteredSeries.unshift({ year: tech.Year_Numeric, value: tech.series.find(s => s.year === tech.Year_Numeric)?.value || 0 });
                 }
                 if (filteredSeries[filteredSeries.length - 1].year < endYear && tech.Year_Numeric < endYear) {
                     filteredSeries.push({ year: endYear, value: tech.series.find(s => s.year === endYear)?.value || 0 });
                 }
            }


            const strokeStyle = getStrokeStyle(tech.Watershed, tech.Category);

            // Draw line
            linesGroup.append('path')
                .datum(filteredSeries)
                .attr('class', 'line-path')
                .attr('data-tech-index', techIndex)
                .attr('d', line)
                .attr('fill', 'none')
                .style('stroke', strokeStyle)
                .style('stroke-width', '3px')
                .style('opacity', 1)
                .style('cursor', 'pointer')
                .on('mouseover', function(event) {
                    d3.select(this)
                        .style('stroke-width', '4px')
                        .style('opacity', 1);
                    onTooltip(event, tech);
                })
                .on('mousemove', (event: MouseEvent) => onTooltip(event, tech))
                .on('mouseout', function() {
                    d3.select(this)
                        .style('stroke-width', '3px')
                        .style('opacity', declineInfo && declineInfo.gradient ? 1 : 0.7);
                    onTooltip(event as unknown as MouseEvent, null);
                })
                .on('click', (event: MouseEvent) => {
                    event.stopPropagation();
                    onTechClick(tech);
                });

            // Arrow
            const showArrow = !declineInfo || declineInfo.endYear === 2025;
            if (showArrow) {
                const arrowOpacity = getArrowOpacity(tech.Watershed);
                linesGroup.append('path')
                    .attr('d', `M ${xScale(2025) - 8} ${yPos - 4} L ${xScale(2025)} ${yPos} L ${xScale(2025) - 8} ${yPos + 4}`)
                    .attr('fill', 'none')
                    .attr('stroke', CATEGORY_COLORS[tech.Category])
                    .attr('stroke-width', '3px')
                    .attr('stroke-opacity', arrowOpacity)
                    .attr('class', 'arrow-end')
                    .attr('data-tech-index', techIndex);
            }

            // Dot
            const x = xScale(tech.Year_Numeric);
            dotsGroup.append('circle')
                .attr('cx', x)
                .attr('cy', yPos)
                .attr('r', 4)
                .attr('fill', CATEGORY_COLORS[tech.Category])
                .attr('stroke', '#fff')
                .attr('stroke-width', 1.5)
                .attr('data-tech-index', techIndex)
                .style('cursor', 'pointer')
                .on('mouseover', function(event) {
                    d3.select(this).attr('r', 6);
                    onTooltip(event, tech);
                })
                .on('mousemove', (event: MouseEvent) => onTooltip(event, tech))
                .on('mouseout', function() {
                    d3.select(this).attr('r', 4);
                    onTooltip(event as unknown as MouseEvent, null);
                })
                .on('click', (event: MouseEvent) => {
                    event.stopPropagation();
                    onTechClick(tech);
                });

            // Label
            labelsTextGroup.append('text')
                .attr('x', x - 8)
                .attr('y', yPos + 4)
                .attr('data-tech-index', techIndex)
                .attr('text-anchor', 'end')
                .style('font-size', '9px')
                .style('font-family', 'Outfit, sans-serif')
                .style('fill', CATEGORY_COLORS[tech.Category])
                .style('font-weight', '600')
                .style('pointer-events', 'none')
                .text(tech.Watershed);
        });

        // Axes
        const xAxis = d3.axisBottom(xScale).tickFormat((d) => formatYear(d as number));
        const xAxisG = g.append('g')
            .attr('class', 'axis')
            .attr('transform', `translate(0,${chartHeight})`)
            .call(xAxis);
        
        xAxisG.selectAll('text')
            .style('fill', '#666')
            .style('font-family', 'Sono, monospace')
            .style('font-size', '9px');
        
        xAxisG.selectAll('line, path')
            .style('stroke', '#333');

        // Left labels
        const leftLabelsGroup = g.append('g').attr('class', 'left-labels');
        orderedTechnologies.forEach((tech, techIndex) => {
            leftLabelsGroup.append('text')
                .attr('x', -10)
                .attr('y', getYPosition(techIndex) + 4)
                .attr('data-tech-index', techIndex)
                .attr('text-anchor', 'end')
                .style('font-size', '10px')
                .style('font-family', 'Outfit, sans-serif')
                .style('fill', CATEGORY_COLORS[tech.Category])
                .style('font-weight', '500')
                .style('opacity', 0)
                .text(tech.Watershed);
        });

        // Present Day Line
        const presentDayLine = g.append('line')
            .attr('class', 'present-day-line')
            .attr('x1', xScale(2025))
            .attr('x2', xScale(2025))
            .attr('y1', 0)
            .attr('y2', chartHeight)
            .attr('stroke', '#E53E33')
            .attr('stroke-width', 2)
            .attr('stroke-dasharray', '5,5')
            .attr('opacity', 0.5);

        const presentDayLabel = g.append('text')
            .attr('class', 'present-day-label')
            .attr('x', xScale(2025) + 5)
            .attr('y', 15)
            .attr('fill', '#E53E33')
            .attr('font-size', '10px')
            .attr('font-family', 'Outfit, sans-serif')
            .attr('font-weight', '600')
            .text('Present Day');

        // Zoom
        const initialScale = chartWidth / (xScale(2050) - xScale(1900));
        const initialTranslateX = -xScale(1900) * initialScale;
        const initialTransform = d3.zoomIdentity
            .translate(initialTranslateX, 0)
            .scale(initialScale);

        const zoom = d3.zoom<SVGSVGElement, unknown>()
            .scaleExtent([1, initialScale * 50])
            .on('zoom', (event) => {
                const transform = event.transform;
                const newXScale = transform.rescaleX(xScale);

                // Update gradients
                Object.entries(gradientConfigs).forEach(([tech, config]) => {
                     const gradientId = `${tech.toLowerCase().replace(/\s+/g, '-')}-opacity-gradient`;
                     defs.select(`#${gradientId}`)
                        .attr('x1', newXScale(config.startYear))
                        .attr('x2', newXScale(config.endYear));
                });

                // Update axis
                xAxisG.call(d3.axisBottom(newXScale).tickFormat((d) => formatYear(d as number)));
                xAxisG.selectAll('text')
                    .style('fill', '#666')
                    .style('font-family', 'Sono, monospace')
                    .style('font-size', '9px');

                // Update Grid
                g.select<SVGGElement>('.grid')
                    .call(d3.axisBottom(newXScale)
                        .tickSize(chartHeight)
                        .tickFormat(() => ''))
                    .selectAll('line')
                    .style('stroke', '#1a1a1a')
                    .style('stroke-opacity', 0.5);
                
                g.select('.grid').select('.domain').remove();

                // Update Present Day
                const presentDayX = newXScale(2025);
                presentDayLine.attr('x1', presentDayX).attr('x2', presentDayX);
                presentDayLabel.attr('x', presentDayX + 5);

                // Update Events
                eventsGroup.selectAll<SVGGElement, ExternalEvent>('.event-marker')
                    .attr('transform', d => `translate(${newXScale(d.year)}, 0)`);

                // Update lines, arrows, dots, labels
                orderedTechnologies.forEach((tech, techIndex) => {
                    const yPos = getYPosition(techIndex);
                    const line = d3.line<{year: number, value: number}>()
                        .x(d => newXScale(d.year))
                        .y(yPos)
                        .curve(d3.curveMonotoneX);

                    const declineInfo = DECLINING_TECHNOLOGIES[tech.Watershed];
                    const endYear = declineInfo
                        ? (declineInfo.endYear || declineInfo.declineStart + declineInfo.declineYears)
                        : 2025;
                    
                    const filteredSeries = tech.series.filter(d =>
                        d.year >= tech.Year_Numeric && d.year <= endYear
                    );
                    
                    // Ensure start/end points exist in filtered series
                    if (filteredSeries.length > 0) {
                        if (filteredSeries[0].year > tech.Year_Numeric) {
                            filteredSeries.unshift({ year: tech.Year_Numeric, value: tech.series.find(s => s.year === tech.Year_Numeric)?.value || 0 });
                        }
                        if (filteredSeries[filteredSeries.length - 1].year < endYear && tech.Year_Numeric < endYear) {
                            filteredSeries.push({ year: endYear, value: tech.series.find(s => s.year === endYear)?.value || 0 });
                        }
                    }

                    linesGroup.selectAll(`path.line-path[data-tech-index="${techIndex}"]`)
                        .attr('d', line(filteredSeries));

                    const showArrow = !declineInfo || declineInfo.endYear === 2025;
                    if (showArrow) {
                        const arrowX = newXScale(2025);
                        linesGroup.selectAll(`path.arrow-end[data-tech-index="${techIndex}"]`)
                            .attr('d', `M ${arrowX - 8} ${yPos - 4} L ${arrowX} ${yPos} L ${arrowX - 8} ${yPos + 4}`);
                    }

                    const x = newXScale(tech.Year_Numeric);
                    dotsGroup.selectAll(`circle[data-tech-index="${techIndex}"]`)
                        .attr('cx', x);
                    
                    labelsTextGroup.selectAll(`text[data-tech-index="${techIndex}"]`)
                        .attr('x', x - 8);
                    
                    // Left labels visibility
                    leftLabelsGroup.selectAll(`text[data-tech-index="${techIndex}"]`)
                        .style('opacity', x < 0 ? 1 : 0);
                });
            });

        svg.call(zoom);
        svg.call(zoom.transform, initialTransform);

    }, [data, events, onTooltip, onTechClick]);


    return (
        <div ref={containerRef} className="w-full h-full relative bg-background">
            <svg ref={svgRef} className="w-full h-full cursor-grab active:cursor-grabbing"></svg>
        </div>
    );
};
