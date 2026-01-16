import { Injectable, signal, WritableSignal } from '@angular/core';
import { onLCP, onCLS, onINP, onTTFB, Metric } from 'web-vitals';

export interface PerformanceMetrics {
  lcp: number;
  cls: number;
  inp: number;
  ttfb: number;
  bundleSize: number;
  processingTime: number;
}

@Injectable({
  providedIn: 'root'
})
export class MetricsService {
  private startTime = performance.now();

  public metrics: WritableSignal<PerformanceMetrics> = signal({
    lcp: 0,
    cls: 0,
    inp: 0,
    ttfb: 0,
    bundleSize: 0,
    processingTime: 0
  });

  constructor() {
    this.initMetrics();
    this.trackProcessingTime();
  }

  private initMetrics() {
    if (typeof window !== 'undefined') {
      onLCP((metric) => this.updateMetric('lcp', metric.value), { reportAllChanges: true });
      onCLS((metric) => this.updateMetric('cls', metric.value), { reportAllChanges: true });
      onINP((metric) => this.updateMetric('inp', metric.value), { reportAllChanges: true });
      onTTFB((metric) => this.updateMetric('ttfb', metric.value));

      // Estimate bundle size from performance entries
      this.estimateBundleSize();
    }
  }

  private trackProcessingTime() {
    if (typeof window !== 'undefined') {
      // Update processing time every 100ms
      setInterval(() => {
        const processingTime = performance.now() - this.startTime;
        this.updateMetric('processingTime', processingTime);
      }, 100);
    }
  }

  private updateMetric(key: keyof PerformanceMetrics, value: number) {
    // Round most values, but keep CLS with high precision
    const newValue = key === 'cls' ? value : Math.round(value);

    this.metrics.update(current => ({
      ...current,
      [key]: newValue
    }));
  }

  private estimateBundleSize() {
    if (typeof window !== 'undefined' && 'performance' in window) {
      setTimeout(() => {
        const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        const jsResources = resources.filter(r => r.name.endsWith('.js'));
        const totalSize = jsResources.reduce((sum, r) => sum + (r.transferSize || 0), 0);
        this.updateMetric('bundleSize', totalSize / 1024); // Convert to KB
      }, 2000);
    }
  }
}
