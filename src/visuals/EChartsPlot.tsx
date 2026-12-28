import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { EChartsOption } from 'echarts';

interface EChartsPlotProps {
  option: EChartsOption;
  height?: number;
  ariaLabel: string;
}

export function EChartsPlot({ option, height = 310, ariaLabel }: EChartsPlotProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<echarts.ECharts | null>(null);

  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    const inst = echarts.init(el, undefined, { renderer: 'canvas' });
    chartRef.current = inst;

    const ro = new ResizeObserver(() => {
      inst.resize();
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      inst.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    const inst = chartRef.current;
    if (!inst) return;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    inst.setOption(
      {
        animation: !reducedMotion,
        animationDuration: reducedMotion ? 0 : 220,
        animationDurationUpdate: reducedMotion ? 0 : 120,
        ...option,
      },
      { notMerge: true, lazyUpdate: true },
    );
  }, [option]);

  return (
    <div
      ref={hostRef}
      className="echarts-host"
      style={{ width: '100%', height: `${height}px` }}
      role="img"
      aria-label={ariaLabel}
    />
  );
}
