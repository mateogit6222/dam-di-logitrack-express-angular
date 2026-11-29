import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import type { WarehousePackage } from '../models/package.model';

import { INITIAL_PACKAGES, PackageService } from './package.service';
import { SupabaseService } from './supabase.service';

interface MockSupabaseService {
  isConfigured: boolean;
  fetchPackages: ReturnType<typeof vi.fn<() => Promise<WarehousePackage[] | null>>>;
  updatePackageStatus: ReturnType<typeof vi.fn<(id: string, status: WarehousePackage['status']) => Promise<boolean>>>;
}

const REMOTE_PACKAGES: WarehousePackage[] = [
  {
    id: '550e8400-e29b-41d4-a716-446655440010',
    trackingCode: 'LTK-2099-ES',
    destinationHub: 'SVQ-HUB-01',
    weightKg: 9.8,
    priority: 'CRITICAL',
    status: 'IN_TRANSIT',
    timestamp: new Date('2026-11-29T10:00:00Z'),
  },
];

describe('PackageService', () => {
  const flushMicrotasks = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

  function setupService(mockSupabase: MockSupabaseService): PackageService {
    TestBed.configureTestingModule({
      providers: [PackageService, { provide: SupabaseService, useValue: mockSupabase }],
    });

    return TestBed.inject(PackageService);
  }

  it('should use initial in-memory fallback packages and filter reactively when Supabase is not configured', () => {
    const mockSupabase: MockSupabaseService = {
      isConfigured: false,
      fetchPackages: vi.fn<() => Promise<WarehousePackage[] | null>>().mockResolvedValue(null),
      updatePackageStatus: vi
        .fn<(id: string, status: WarehousePackage['status']) => Promise<boolean>>()
        .mockResolvedValue(false),
    };

    const service = setupService(mockSupabase);

    expect(service.dataSource()).toBe('memory');
    expect(service.packages().length).toBe(INITIAL_PACKAGES.length);
    expect(mockSupabase.fetchPackages).not.toHaveBeenCalled();

    service.setSearchQuery('LTK-1042');
    service.setPriorityFilter('CRITICAL');

    expect(service.filteredPackages().map((pkg) => pkg.trackingCode)).toEqual(['LTK-1042-ES']);

    service.updatePackageStatus('550e8400-e29b-41d4-a716-446655440001', 'INSPECTED');
    expect(service.packages()[0]?.status).toBe('INSPECTED');
    expect(mockSupabase.updatePackageStatus).not.toHaveBeenCalled();
  });

  it('should load remote packages and persist status updates when Supabase is configured', async () => {
    const mockSupabase: MockSupabaseService = {
      isConfigured: true,
      fetchPackages: vi.fn<() => Promise<WarehousePackage[] | null>>().mockResolvedValue(REMOTE_PACKAGES),
      updatePackageStatus: vi
        .fn<(id: string, status: WarehousePackage['status']) => Promise<boolean>>()
        .mockResolvedValue(true),
    };

    const service = setupService(mockSupabase);
    await flushMicrotasks();

    expect(mockSupabase.fetchPackages).toHaveBeenCalledTimes(1);
    expect(service.dataSource()).toBe('supabase');
    expect(service.errorMessage()).toBeNull();
    expect(service.packages()).toEqual(REMOTE_PACKAGES);

    service.updatePackageStatus(REMOTE_PACKAGES[0].id, 'INSPECTED');
    await flushMicrotasks();

    expect(service.packages()[0]?.status).toBe('INSPECTED');
    expect(mockSupabase.updatePackageStatus).toHaveBeenCalledWith(REMOTE_PACKAGES[0].id, 'INSPECTED');
  });

  it('should fall back gracefully to in-memory packages when Supabase fetch fails', async () => {
    const mockSupabase: MockSupabaseService = {
      isConfigured: true,
      fetchPackages: vi.fn<() => Promise<WarehousePackage[] | null>>().mockRejectedValue(new Error('Network offline')),
      updatePackageStatus: vi
        .fn<(id: string, status: WarehousePackage['status']) => Promise<boolean>>()
        .mockResolvedValue(false),
    };

    const service = setupService(mockSupabase);
    await flushMicrotasks();

    expect(service.dataSource()).toBe('memory');
    expect(service.isLoading()).toBe(false);
    expect(service.packages().length).toBe(INITIAL_PACKAGES.length);
    expect(service.errorMessage()).toContain('Supabase');
  });
});
