import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import type { VisualizationData } from '../../../Ml-model/src/utils/gemini';  // <- adjust path as needed

interface AlgorithmVisualizerProps {
  data: VisualizationData;
  currentStep: number;
}

const AlgorithmVisualizer: React.FC<AlgorithmVisualizerProps> = ({ data, currentStep }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [animationSpeed, setAnimationSpeed] = useState(1000);

  useEffect(() => {
    if (!svgRef.current) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 600;
    const height = 400;
    const margin = { top: 20, right: 20, bottom: 40, left: 40 };

    svg.attr("width", width).attr("height", height);

    switch (data.type) {
      case 'array':
        renderArray(svg, data.data as number[], width, height, margin, currentStep);
        break;
      case 'graph':
        renderGraph(svg, data.data, width, height, margin, currentStep);
        break;
      case 'tree':
        renderTree(svg, data.data, width, height, margin, currentStep);
        break;
      case 'linkedlist':
        renderLinkedList(svg, data.data, width, height, margin, currentStep);
        break;
      default:
        // fallback
        if (Array.isArray(data.data)) {
          renderArray(svg, data.data as number[], width, height, margin, currentStep);
        } else {
          console.warn("Unknown data type:", data);
        }
    }
  }, [data, currentStep, animationSpeed]);

  const renderArray = (
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    array: number[],
    width: number,
    height: number,
    margin: { top: number; right: number; bottom: number; left: number },
    step: number
  ) => {
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    const xScale = d3.scaleBand()
      .domain(array.map((_, i) => i.toString()))
      .range([0, innerWidth])
      .padding(0.1);

    const yMax = d3.max(array) ?? 1;
    const yScale = d3.scaleLinear()
      .domain([0, yMax])
      .range([innerHeight, 0]);

    const g = svg.append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const elements = array.map((value, index) => ({
      value,
      index,
      x: xScale(index.toString()) ?? 0,
      y: yScale(value),
      width: xScale.bandwidth(),
      height: innerHeight - yScale(value)
    }));

    g.selectAll(".bar").remove();

    const bars = g.selectAll(".bar")
      .data(elements)
      .enter()
      .append("rect")
      .attr("class", "bar")
      .attr("x", d => d.x)
      .attr("width", d => d.width)
      .attr("y", innerHeight)
      .attr("height", 0)
      .attr("fill", (_, i) => {
        if (i === step) return "var(--current-color)";
        if (i < step) return "var(--checked-color)";
        return "var(--unchecked-color)";
      })
      .attr("stroke", (_, i) => i === step ? "var(--ai-color)" : "var(--stroke-color)")
      .attr("stroke-width", (_, i) => (i === step ? 4 : 2));

    bars.transition()
      .duration(animationSpeed)
      .ease(d3.easeCubicInOut)
      .attr("y", d => d.y)
      .attr("height", d => d.height)
      .attr("fill", (_, i) => {
        if (i === step) return "var(--current-color)";
        if (i < step) return "var(--checked-color)";
        return "var(--unchecked-color)";
      })
      .attr("stroke", (_, i) => i === step ? "var(--ai-color)" : "var(--stroke-color)")
      .attr("stroke-width", (_, i) => (i === step ? 4 : 2));

    g.selectAll(".value-label").remove();
    g.selectAll(".value-label")
      .data(elements)
      .enter()
      .append("text")
      .attr("class", "value-label")
      .attr("x", d => d.x + d.width / 2)
      .attr("y", innerHeight + 20)
      .attr("text-anchor", "middle")
      .attr("font-size", "12px")
      .attr("fill", "var(--text-color)")
      .text(d => d.value.toString());

    g.selectAll(".index-label").remove();
    g.selectAll(".index-label")
      .data(elements)
      .enter()
      .append("text")
      .attr("class", "index-label")
      .attr("x", d => d.x + d.width / 2)
      .attr("y", innerHeight + 35)
      .attr("text-anchor", "middle")
      .attr("font-size", "10px")
      .attr("fill", "var(--text-color)")
      .text(d => d.index.toString());

    // axes
    g.append("g")
      .attr("transform", `translate(0,${innerHeight})`)
      .call(d3.axisBottom(xScale));

    g.append("g")
      .call(d3.axisLeft(yScale));
  };

  const renderGraph = (
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    graphData: any,
    width: number,
    height: number,
    margin: { top: number; right: number; bottom: number; left: number },
    step: number
  ) => {
    // Implementation similar to before…
    // (Omitted for brevity; ensure data parsing, simulation, etc.)
  };

  const renderTree = (
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    treeData: any,
    width: number,
    height: number,
    margin: { top: number; right: number; bottom: number; left: number },
    step: number
  ) => {
    // Implementation…
  };

  const renderLinkedList = (
    svg: d3.Selection<SVGSVGElement, unknown, null, undefined>,
    listData: any,
    width: number,
    height: number,
    margin: { top: number; right: number; bottom: number; left: number },
    step: number
  ) => {
    // Implementation …
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h3 className="text-xl font-semibold text-gray-800">
            {data.type.charAt(0).toUpperCase() + data.type.slice(1)} Visualization
          </h3>
          <div className="flex items-center gap-4 mt-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span className="text-xs text-gray-600">Current</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span className="text-xs text-gray-600">Processed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gray-400"></div>
              <span className="text-xs text-gray-600">Pending</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Animation Speed:</label>
          <input
            type="range"
            min="200"
            max="2000"
            step="200"
            value={animationSpeed}
            onChange={(e) => setAnimationSpeed(Number(e.target.value))}
            className="w-20"
          />
          <span className="text-xs text-gray-500">{animationSpeed}ms</span>
        </div>
      </div>

      <div className="border rounded-lg p-4 bg-gray-50">
        <svg
          ref={svgRef}
          className="w-full h-full"
          style={{ minHeight: '400px', border: '1px solid #e5e7eb' }}
        />
      </div>

      <div className="mt-4 text-sm text-gray-600 space-y-1">
        {/* Some safety checks */}
        <p>
          <strong>Current Step:</strong> {currentStep + 1} of {Array.isArray(data.data) ? data.data.length : '-'}
        </p>
        <p><strong>Data Type:</strong> {data.type}</p>
      </div>
    </div>
  );
}

export default AlgorithmVisualizer;
