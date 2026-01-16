import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../services/api';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [CommonModule, RouterLink],
    template: `
    <header class="bg-white border-b border-gray-200 px-8 py-4 flex justify-between items-center shadow-sm sticky top-0 z-50">
        <div class="flex items-center space-x-3">
             <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">R</div>
             <a routerLink="/" class="text-xl font-bold tracking-tight text-gray-800 hover:text-blue-600 transition-colors">Rivo-Benchmark</a>
        </div>
        
        <div class="flex items-center space-x-6">
            <!-- Redis Toggle -->
            <div class="flex items-center space-x-3 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200">
                <span class="text-xs font-semibold uppercase tracking-wider text-gray-500">Redis Cache</span>
                <button 
                    (click)="toggleRedis()"
                    [class]="'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ' + (redisEnabled() ? 'bg-blue-600' : 'bg-gray-200')">
                    <span [class]="'inline-block h-4 w-4 transform rounded-full bg-white transition-transform ' + (redisEnabled() ? 'translate-x-6' : 'translate-x-1')"></span>
                </button>
                <span class="text-xs font-medium" [class.text-blue-600]="redisEnabled()" [class.text-gray-400]="!redisEnabled()">
                    {{ redisEnabled() ? 'ON' : 'OFF' }}
                </span>
            </div>

            <div class="text-sm text-gray-500 font-medium flex items-center bg-gray-100 px-3 py-1 rounded-full">
                <div class="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                <span>System Online</span>
            </div>
        </div>
    </header>
  `
})
export class HeaderComponent {
    api = inject(ApiService);
    redisEnabled = signal(false);

    constructor() {
        // Subscribe to the BehaviorSubject and update the signal
        this.api.redisEnabled.subscribe(value => {
            this.redisEnabled.set(value);
        });
    }

    toggleRedis() {
        this.api.toggleRedis(!this.redisEnabled());
    }
}
