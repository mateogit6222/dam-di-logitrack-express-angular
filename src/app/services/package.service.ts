import { Injectable, computed, signal } from '@angular/core';
import { PackagePriority, PackageStatus, WarehousePackage } from '../models/package.model';

export type PriorityFilter = 'ALL' | PackagePriority;

const INITIAL_PACKAGES: readonly WarehousePackage[] = [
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
  private readonly _packages = signal<WarehousePackage[]>([...INITIAL_PACKAGES]);
  private readonly _searchQuery = signal<string>('');
  private readonly _priorityFilter = signal<PriorityFilter>('ALL');

  readonly packages = this._packages.asReadonly();
  readonly searchQuery = this._searchQuery.asReadonly();
  readonly priorityFilter = this._priorityFilter.asReadonly();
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

  setSearchQuery(query: string): void {
    this._searchQuery.set(query);
  }

  setPriorityFilter(priority: PriorityFilter): void {
    this._priorityFilter.set(priority);
  }

  updatePackageStatus(id: string, newStatus: PackageStatus): void {
    this._packages.update((current) =>
      current.map((pkg) => (pkg.id === id ? { ...pkg, status: newStatus } : pkg))
    );
  }
}