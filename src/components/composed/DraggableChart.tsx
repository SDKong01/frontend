import React, { useEffect, useMemo, useRef } from "react";
import * as d3 from "d3";

export type DraggableChartPoint = Record<string, unknown>;

export type DraggableChartProps = {
    data: DraggableChartPoint[];
    dateKey: string;
    valueKey: string; 
    originalData?: DraggableChartPoint[];
    forecastedData?: { date: Date; value: number }[];
    showOriginalData?: boolean;
    showForecastedData?: boolean;
    getPointKey?: (d: DraggableChartPoint) => string;
    selectedKeys?: string[];
    onSelectionChange?: (keys: string[]) => void;
    onDragEnd?: (newValue: number, date: Date) => void;
    width?: number;
    height?: number;
    margin?: { top: number; right: number; bottom: number; left: number };
};

const defaultMargin = { top: 20, right: 50, bottom: 20, left: 50 };

export default function DraggableChart(props: DraggableChartProps) {
    const {
        data,
        dateKey,
        valueKey,
        originalData,
        forecastedData,
        showOriginalData = false,
        showForecastedData = false,
        getPointKey,
        selectedKeys,
        onSelectionChange,
        onDragEnd,
        width = 1000,
        height = 500,
        margin = defaultMargin,
    } = props;

    const svgRef = useRef<SVGSVGElement | null>(null);

    const keyAccessor = useMemo<NonNullable<DraggableChartProps["getPointKey"]>>(
        () =>
            getPointKey ||
            ((d: DraggableChartPoint) => {
                const date = d[dateKey] as Date | string;
                const asDate = date instanceof Date ? date : new Date(String(date));
                return asDate.toISOString().slice(0, 10);
            }),
        [getPointKey, dateKey]
    );

    const selectedKeySet = useMemo(() => new Set(selectedKeys || []), [selectedKeys]);

    // Donut selection visual style
    const donutStyles: Record<string, string | number> = useMemo(
        () => ({ fill: "white", stroke: "#2563EB", "stroke-width": 4, r: 8 }),
        []
    );

    useEffect(() => {
        if (!svgRef.current) return;
        if (!data || data.length === 0) {
            const empty = d3.select(svgRef.current);
            empty.selectAll("*").remove();
            return;
        }

        const svgElement = d3
            .select(svgRef.current)
            .style("-webkit-tap-highlight-color", "transparent")
            .style("overflow", "visible")
            .on("click", () => {
                // Clear selection if clicked on background space
                onSelectionChange?.([]);
            });

        svgElement.selectAll("*").remove();

        svgElement
            .attr("width", width)
            .attr("height", height)
            .attr("viewBox", [0, 0, width, height].join(" "))
            .attr("style", "max-width: 100%; height: auto;");

        // Background
        svgElement.append("rect").attr("width", "100%").attr("height", "100%").attr("fill", "white");

        // Compute scales and domains
        const x = d3
            .scaleUtc()
            .domain(d3.extent(data, (d) => d[dateKey] as Date) as [Date, Date])
            .range([margin.left, width - margin.right]);

        // add 5% padding on x
        const xDomain = x.domain();
        const xMargin = (xDomain[1].getTime() - xDomain[0].getTime()) * 0.05;
        x.domain([new Date(xDomain[0].getTime() - xMargin), new Date(xDomain[1].getTime() + xMargin)]);

        const seriesValues = data.map((d) => Number(d[valueKey]));
        let yMin = Math.min(...seriesValues);
        let yMax = Math.max(...seriesValues);

        if (showOriginalData && originalData && originalData.length) {
            const originalValues = originalData.map((d) => Number(d[valueKey]));
            yMin = Math.min(yMin, ...originalValues);
            yMax = Math.max(yMax, ...originalValues);
        }

        if (yMin === yMax) {
            yMin = yMin - 1;
            yMax = yMax + 1;
        }

        const y = d3.scaleLinear().domain([yMin, yMax]).range([height - margin.bottom, margin.top]);
        const yDomain = y.domain();
        const yPadding = (yDomain[1] - yDomain[0]) * 0.05;
        y.domain([yDomain[0] - yPadding, yDomain[1] + yPadding]);

        // Optional forecasted y-scale
        let forecastedY: d3.ScaleLinear<number, number> | null = null;
        if (showForecastedData && forecastedData && forecastedData.length) {
            const fv = forecastedData.map((d) => d.value);
            let fMin = Math.min(...fv);
            let fMax = Math.max(...fv);
            if (fMin === fMax) {
                fMin = fMin - 1;
                fMax = fMax + 1;
            }
            forecastedY = d3
                .scaleLinear()
                .domain([fMin, fMax])
                .range([height - margin.bottom, margin.top]);
            const fy = forecastedY.domain();
            const fPad = (fy[1] - fy[0]) * 0.05;
            forecastedY.domain([fy[0] - fPad, fy[1] + fPad]);
        }

        // Axes
        svgElement
            .append("g")
            .attr("transform", `translate(0,${height - margin.bottom})`)
            .call(d3.axisBottom(x).ticks(width / 200))
            .call((g) => g.select(".tick line").attr("stroke", "gray"))
            .call((g) => g.selectAll(".tick text").attr("fill", "gray").style("font-size", "14px"))
            .call((g) => g.select(".domain").attr("stroke", "gray"));

        const [yStart, yEnd] = y.domain();
        svgElement
            .append("g")
            .attr("transform", `translate(${margin.left},0)`)
            .call(
                d3
                    .axisLeft(y)
                    .tickValues(d3.ticks(yStart, yEnd, 5))
                    .tickFormat((d: d3.NumberValue) => `${Number(d)}`)
            )
            .call((g) => g.select(".domain").attr("stroke", "gray"))
            .call((g) => g.selectAll(".tick text").attr("fill", "gray").style("font-size", "14px"))
            .call((g) =>
                g
                    .selectAll(".tick line")
                    .clone()
                    .attr("x2", width - margin.left - margin.right)
                    .attr("stroke-opacity", 0.1)
            )
            .call((g) =>
                g
                    .select(".tick:last-of-type text")
                    .clone()
                    .attr("x", 1)
                    .attr("text-anchor", "start")
                    .attr("font-weight", "bold")
                    .attr("fill", "gray")
                    .style("font-size", "14px")
            );

        if (forecastedY && showForecastedData && forecastedData && forecastedData.length) {
            svgElement
                .append("g")
                .attr("transform", `translate(${width - margin.right},0)`)
                .call(
                    (() => {
                        const [fs, fe] = forecastedY!.domain();
                        return d3
                            .axisRight(forecastedY!)
                            .tickValues(d3.ticks(fs, fe, 5))
                            .tickFormat((d: d3.NumberValue) => `${Number(d)}`);
                    })()
                )
                .call((g) => g.select(".domain").attr("stroke", "#22c55e"))
                .call((g) => g.selectAll(".tick line").attr("stroke", "#22c55e"))
                .call((g) => g.selectAll(".tick text").attr("fill", "#22c55e").style("font-size", "12px"))
                .call((g) =>
                    g
                        .select(".tick:last-of-type text")
                        .clone()
                        .attr("x", -1)
                        .attr("text-anchor", "end")
                        .attr("font-weight", "bold")
                        .attr("fill", "#22c55e")
                        .style("font-size", "12px")
                );
        }

        // Lines
        const line = d3
            .line<DraggableChartPoint>()
            .x((d) => x(d[dateKey] as Date))
            .y((d) => y(Number(d[valueKey])));

        if (showForecastedData && forecastedY && forecastedData && forecastedData.length) {
            const forecastLine = d3
                .line<{ date: Date; value: number }>()
                .x((d) => x(d.date))
                .y((d) => forecastedY!(d.value));

            svgElement
                .append("g")
                .attr("stroke-width", 1)
                .attr("stroke-linejoin", "round")
                .attr("stroke-linecap", "round")
                .selectAll("path")
                .data([forecastedData])
                .join("path")
                .attr("stroke", "#22c55e")
                .attr("fill", "none")
                .attr("stroke-dasharray", "5,5")
                .attr("d", forecastLine);

            svgElement
                .append("g")
                .selectAll("circle")
                .data(forecastedData)
                .enter()
                .append("circle")
                .attr("r", 4)
                .attr("fill", "#22c55e")
                .attr("cx", (d) => x(d.date))
                .attr("cy", (d) => forecastedY!(d.value));
        }

        // Blue series (current)
        svgElement
            .append("g")
            .attr("stroke-width", 1.5)
            .attr("stroke-linejoin", "round")
            .attr("stroke-linecap", "round")
            .selectAll("path")
            .data([data])
            .join("path")
            .attr("stroke", "#2563EB")
            .attr("stroe-width", 4)
            .attr("fill", "none")
            .attr("stroke-dasharray", "5,5")
            .attr("d", line);

        // Orange series (original)
        if (showOriginalData && originalData && originalData.length) {
            svgElement
                .append("g")
                .attr("stroke-width", 1)
                .attr("stroke-linejoin", "round")
                .attr("stroke-linecap", "round")
                .selectAll("path")
                .data([originalData])
                .join("path")
                .attr("stroke", "orange")
                .attr("fill", "none")
                .attr("stroke-dasharray", "5,5")
                .attr("d", line);

            svgElement
                .append("g")
                .selectAll("circle")
                .data(originalData)
                .enter()
                .append("circle")
                .attr("r", 4)
                .attr("fill", "orange")
                .attr("cx", (d) => x(d[dateKey] as Date))
                .attr("cy", (d) => y(Number(d[valueKey])));
        }

        // Gradients and filters for drag visuals and tooltip
        const defs = svgElement.append("defs");
        const gradient = defs
            .append("linearGradient")
            .attr("id", "blue-gradient")
            .attr("x1", "0%")
            .attr("y1", "0%")
            .attr("x2", "0%")
            .attr("y2", "100%");
        gradient.append("stop").attr("offset", "0%").attr("stop-color", "white").attr("stop-opacity", 0.7);
        gradient.append("stop").attr("offset", "50%").attr("stop-color", "#60a5fa").attr("stop-opacity", 0.7);
        gradient.append("stop").attr("offset", "100%").attr("stop-color", "white").attr("stop-opacity", 0.7);

        defs
            .append("filter")
            .attr("id", "tooltip-shadow")
            .append("feDropShadow")
            .attr("dx", 2)
            .attr("dy", 2)
            .attr("stdDeviation", 2)
            .attr("flood-color", "rgba(0, 0, 0, 0.5)");

        // Tooltip helpers
        function formatValue(value?: number) {
            if (value === undefined || value === null) return "N/A";
            return Number(value).toLocaleString("en", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            });
        }

        function formatDate(date: Date) {
            return date.toLocaleString("en", {
                month: "short",
                day: "numeric",
                year: "numeric",
                timeZone: "UTC",
            });
        }

        const tooltip = svgElement.append("g");

        function size(
            text: d3.Selection<SVGTextElement, any, SVGGElement, unknown>,
            path: d3.Selection<SVGPathElement, any, SVGGElement, unknown>
        ) {
            const { y: ty, width: w, height: h } = (text.node() as SVGGraphicsElement).getBBox();
            text.attr("transform", `translate(${-w / 2},${15 - ty})`);
            path.attr("d", `M${-w / 2 - 10},5H-5l5,-5l5,5H${w / 2 + 10}v${h + 20}h-${w + 20}z`);
        }

        const bisect = d3.bisector<DraggableChartPoint, Date>((d) => d[dateKey] as Date).center;
        function pointermoved(event: PointerEvent) {
            const i = bisect(data, x.invert(d3.pointer(event)[0]));
            tooltip.style("display", null);
            const px = x(data[i][dateKey] as Date);
            const py = y(Number(data[i][valueKey]));
            tooltip.attr("transform", `translate(${px},${py + 10})`);

            const path = tooltip.selectAll<SVGPathElement, unknown>("path").data([,]).join("path").attr("fill", "white").attr("filter", "url(#tooltip-shadow)").attr("rx", 20).attr("ry", 20);

            const text = tooltip
                .selectAll<SVGTextElement, unknown>("text")
                .data([,])
                .join("text")
                .call((t) =>
                    t
                        .selectAll("tspan")
                        .data([
                            formatDate(data[i][dateKey] as Date),
                            formatValue(Number(data[i][valueKey])),
                        ])
                        .join("tspan")
                        .attr("x", 0)
                        .attr("y", (_: unknown, ii: number) => `${ii * 1.1}em`)
                        .attr("font-weight", (_: unknown, ii: number) => (ii ? null : "bold"))
                        .attr("style", "font-family: 'Nunito', sans-serif;")
                        .text((d) => String(d))
                );

            size(text, path);
        }
        function pointerleft() {
            tooltip.style("display", "none");
        }

        svgElement.on("pointerenter pointermove", pointermoved as any).on("pointerleave", pointerleft as any);

        // Helpers for drag visuals
        function applyStyles(selection: d3.Selection<SVGCircleElement, any, any, any>, styles: Record<string, string | number>) {
            selection.each(function () {
                const element = d3.select(this as SVGCircleElement);
                const originalStyles: Record<string, string | number | null> = {};
                Object.keys(styles).forEach((key) => {
                    originalStyles[key] = element.attr(key);
                    element.attr(key, String(styles[key]));
                });
                element.attr("data-original-styles", JSON.stringify(originalStyles));
            });
        }

        function removeStyles(selection: d3.Selection<SVGCircleElement, any, any, any>) {
            selection.each(function () {
                const element = d3.select(this as SVGCircleElement);
                const originalRaw = element.attr("data-original-styles");
                if (!originalRaw) return;
                const originalStyles = JSON.parse(originalRaw) as Record<string, string | number | null>;
                Object.keys(originalStyles).forEach((key) => {
                    const v = originalStyles[key];
                    if (v === null || v === undefined) element.attr(key, null);
                    else element.attr(key, String(v));
                });
                element.attr("data-original-styles", null);
            });
        }

        const dyValue = (height - margin.top - margin.bottom) / (y.domain()[1] - y.domain()[0]);

        // Drag behavior for main blue points
        const dragBehavior = d3
            .drag<SVGCircleElement, DraggableChartPoint>()
            .on("start", function (_event, _d) {
                const cx = Number(d3.select(this).attr("cx"));
                const r = Number(d3.select(this).attr("r"));

                const xMiddle = cx - r;
                // Outline column
                svgElement
                    .append("rect")
                    .attr("class", "drag-outline")
                    .attr("x", xMiddle - 12)
                    .attr("y", 5)
                    .attr("width", r * 2 + 24)
                    .attr("height", "95%")
                    .attr("fill", "none")
                    .attr("stroke", "#2563eb")
                    .attr("stroke-width", 0.3)
                    .attr("rx", 18)
                    .attr("ry", 18);

                // Gradient highlight
                svgElement
                    .append("rect")
                    .attr("class", "drag-gradient")
                    .attr("x", xMiddle - 10)
                    .attr("y", Number(d3.select(this).attr("cy")) - 45)
                    .attr("width", r * 2 + 20)
                    .attr("height", 75)
                    .attr("fill", "url(#blue-gradient)")
                    .attr("stroke", "none")
                    .attr("rx", 11)
                    .attr("rx", 11);

                d3.select(this).call(applyStyles as any, donutStyles as any);
                d3.select(this.parentNode as SVGGElement).raise();
            })
            .on("drag", function (event, d) {
                const newValue = Number(d[valueKey]) - event.dy / dyValue;
                (d as any).__newValue__ = newValue;
                const newCy = y(newValue);
                d3.select(this).attr("cy", newCy);
                svgElement.selectAll<SVGRectElement, unknown>(".drag-gradient").attr("y", newCy - 45);
            })
            .on("end", function (_event, d) {
                const newVal = (d as any).__newValue__ as number | undefined;
                svgElement.selectAll(".drag-outline").remove();
                svgElement.selectAll(".drag-gradient").remove();
                d3.select(this).call(removeStyles as any);
                if (newVal !== undefined) {
                    const date = d[dateKey] as Date;
                    onDragEnd?.(newVal, date);
                } else {
                    // Toggle selection if no drag value change
                    const key = keyAccessor(d);
                    const current = new Set(selectedKeySet);
                    if (current.has(key)) current.delete(key);
                    else current.add(key);
                    onSelectionChange?.(Array.from(current));
                }
                delete (d as any).__newValue__;
            });

        // Main series points
        const pointGroup = svgElement.append("g");
        pointGroup
            .selectAll("circle")
            .data(data)
            .enter()
            .append("circle")
            .attr("cx", (d) => x(d[dateKey] as Date))
            .attr("cy", (d) => y(Number(d[valueKey])))
            .attr("r", (d) => (selectedKeySet.has(keyAccessor(d)) ? 8 : 6))
            .attr("fill", (d) => (selectedKeySet.has(keyAccessor(d)) ? "white" : "#9CA3AF"))
            .attr("stroke", (d) => (selectedKeySet.has(keyAccessor(d)) ? "#2563EB" : "none"))
            .attr("stroke-width", 4)
            .call(dragBehavior as any)
            .each(function (d) {
                if (selectedKeySet.has(keyAccessor(d))) {
                    d3.select(this).attr("r", 8).attr("fill", "white").attr("stroke", "#2563EB").attr("stroke-width", 4);
                }
            });

        // Bring selected points to front
        pointGroup.selectAll<SVGCircleElement, DraggableChartPoint>("circle").filter((d) => selectedKeySet.has(keyAccessor(d))).raise();

        // diff points highlighting (where original != current)
        if (originalData && originalData.length) {
            const diffs = data.filter((d, i) => Number(originalData[i]?.[valueKey]) !== Number(d[valueKey]));
            svgElement
                .append("g")
                .selectAll("circle")
                .data(diffs)
                .enter()
                .append("circle")
                .attr("cx", (d) => x(d[dateKey] as Date))
                .attr("cy", (d) => y(Number(d[valueKey])))
                .attr("r", (d) => (selectedKeySet.has(keyAccessor(d)) ? 8 : 5))
                .attr("fill", (d) => (selectedKeySet.has(keyAccessor(d)) ? "white" : "#2563EB"))
                .attr("stroke", (d) => (selectedKeySet.has(keyAccessor(d)) ? "#2563EB" : "none"))
                .attr("stroke-width", 4)
                .call(dragBehavior as any)
                .raise();
        }

        // Pointer tooltip wiring
        svgElement.on("pointerenter pointermove", pointermoved as any).on("pointerleave", pointerleft as any);

        return () => {
            svgElement.on("pointerenter pointermove", null).on("pointerleave", null).on("click", null);
            svgElement.selectAll("*").remove();
        };
    }, [
        data,
        originalData,
        forecastedData,
        showOriginalData,
        showForecastedData,
        dateKey,
        valueKey,
        width,
        height,
        margin.bottom,
        margin.left,
        margin.right,
        margin.top,
        onDragEnd,
        onSelectionChange,
        keyAccessor,
        selectedKeySet,
    ]);

    return <svg ref={svgRef} />;
}


