import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import type { WarehousePackage } from '../../models/package.model';

import { type PackageStatusChangeEvent, WarehousePackageComponent } from './warehouse-package.component';

const MOCK_PACKAGE: WarehousePackage = {
  id: '550e8400-e29b-41d4-a716-446655440001',
  trackingCode: 'LTK-1042-ES',
  destinationHub: 'MAD-HUB-01',
  weightKg: 14.5,
  priority: 'CRITICAL',
  status: 'IN_TRANSIT',
  timestamp: new Date('2026-11-22T08:15:00Z'),
};

describe('WarehousePackageComponent', () => {
  let component: WarehousePackageComponent;
  let fixture: ComponentFixture<WarehousePackageComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(WarehousePackageComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('pkg', MOCK_PACKAGE);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit statusChange when emitStatus is called', () => {
    let emittedEvent: PackageStatusChangeEvent | undefined;
    component.statusChange.subscribe((event) => {
      emittedEvent = event;
    });

    component.emitStatus('INSPECTED');

    expect(emittedEvent).toEqual({
      id: MOCK_PACKAGE.id,
      newStatus: 'INSPECTED',
    });
  });
});
