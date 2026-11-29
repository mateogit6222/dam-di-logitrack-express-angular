import { Injectable, computed, inject, signal } from '@angular/core';

import type { PackagePriority, PackageStatus, WarehousePackage } from '../models/package.model';

import { SupabaseService } from './supabase.service';

export type PriorityFilter = 'ALL' | PackagePriority;
export type PackageDataSource = 'memory' | 'supabase';

export const INITIAL_PACKAGES: readonly WarehousePackage[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    trackingCode: 'LTK-1042-ES',
    destinationHub: 'MAD-HUB-01',
    weightKg: 14.5,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-22T08:15:00Z'),
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    trackingCode: 'LTK-1089-ES',
    destinationHub: 'BCN-HUB-02',
    weightKg: 4.2,
    priority: 'STANDARD',
    status: 'INSPECTED',
    timestamp: new Date('2026-11-22T08:40:00Z'),
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440003',
    trackingCode: 'LTK-1104-ES',
    destinationHub: 'VLC-HUB-01',
    weightKg: 28.0,
    priority: 'LOW',
    status: 'REJECTED',
    timestamp: new Date('2026-11-22T09:05:00Z'),
  },
];

@Injectable({
  providedIn: 'root',
})
export class PackageService {
  private readonly supabaseService = inject(SupabaseService);

  private readonly _packages = signal<WarehousePackage[]>([...INITIAL_PACKAGES]);
  private readonly _searchQuery = signal<string>('');
  private readonly _priorityFilter = signal<PriorityFilter>('ALL');
  private readonly _isLoading = signal<boolean>(false);
  private readonly _errorMessage = signal<string | null>(null);
  private readonly _dataSource = signal<PackageDataSource>('memory');

  readonly packages = this._packages.asReadonly();
  readonly searchQuery = this._searchQuery.asReadonly();
  readonly priorityFilter = this._priorityFilter.asReadonly();
  readonly isLoading = this._isLoading.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();
  readonly dataSource = this._dataSource.asReadonly();
  readonly totalCount = computed(() => this._packages().length);

  readonly filteredPackages = computed<WarehousePackage[]>(() => {
    const query = this._searchQuery().trim().toLowerCase();
    const priority = this._priorityFilter();

    return this._packages().filter((pkg) => {
      const matchesPriority = priority === 'ALL' || pkg.priority === priority;
      const matchesQuery =
        query.length === 0 ||
        pkg.trackingCode.toLowerCase().includes(query) ||
        pkg.destinationHub.toLowerCase().includes(query);

      return matchesPriority && matchesQuery;
    });
  });

  constructor() {
    if (this.supabaseService.isConfigured) {
      void this.loadPackages();
    }
  }

  async loadPackages(): Promise<void> {
    if (!this.supabaseService.isConfigured) {
      this._dataSource.set('memory');
      this._errorMessage.set(null);
      return;
    }

    this._isLoading.set(true);
    this._errorMessage.set(null);

    try {
      const remotePackages = await this.supabaseService.fetchPackages();
      if (remotePackages !== null) {
        this._packages.set(remotePackages);
        this._dataSource.set('supabase');
      }
    } catch {
      this._dataSource.set('memory');
      this._errorMessage.set('No se pudo conectar con Supabase. Mostrando datos locales de respaldo.');
    } finally {
      this._isLoading.set(false);
    }
  }

  setSearchQuery(query: string): void {
    this._searchQuery.set(query);
  }

  setPriorityFilter(priority: PriorityFilter): void {
    this._priorityFilter.set(priority);
  }

  updatePackageStatus(id: string, newStatus: PackageStatus): void {
    this._packages.update((current) => current.map((pkg) => (pkg.id === id ? { ...pkg, status: newStatus } : pkg)));

    if (this.supabaseService.isConfigured) {
      void this.persistStatusChange(id, newStatus);
    }
  }

  private async persistStatusChange(id: string, newStatus: PackageStatus): Promise<void> {
    try {
      const updated = await this.supabaseService.updatePackageStatus(id, newStatus);
      if (updated) {
        this._dataSource.set('supabase');
        this._errorMessage.set(null);
      }
    } catch {
      this._dataSource.set('memory');
      this._errorMessage.set('Sin conexión con Supabase: cambio guardado solo en memoria local.');
    }
  }
}
