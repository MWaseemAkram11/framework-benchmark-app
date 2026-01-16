import { Component, OnInit, OnDestroy, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api';
import { MetricsService } from '../../services/metrics';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit, OnDestroy {
  private apiService = inject(ApiService);
  private metricsService = inject(MetricsService);
  private redisSubscription?: Subscription;

  categories = signal<any[]>([]);
  metrics = this.metricsService.metrics;

  async ngOnInit() {
    await this.loadData();

    // Subscribe to Redis toggle changes to refresh data
    this.redisSubscription = this.apiService.onRedisToggle.subscribe(async () => {
      await this.loadData();
    });
  }

  ngOnDestroy() {
    this.redisSubscription?.unsubscribe();
  }

  private async loadData() {
    const cats = await this.apiService.getCategories();
    this.categories.set(cats);
  }

  getMetricColor(value: number, type: 'lcp' | 'cls' | 'inp'): string {
    // Basic threshold logic for color coding
    if (type === 'lcp') return value < 2500 ? 'text-green-600' : value < 4000 ? 'text-yellow-600' : 'text-red-600';
    if (type === 'cls') return value < 0.1 ? 'text-green-600' : value < 0.25 ? 'text-yellow-600' : 'text-red-600';
    if (type === 'inp') return value < 200 ? 'text-green-600' : value < 500 ? 'text-yellow-600' : 'text-red-600';
    return 'text-gray-800';
  }
}
