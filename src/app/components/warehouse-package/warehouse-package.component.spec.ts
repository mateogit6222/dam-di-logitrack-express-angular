import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WarehousePackageComponent } from './warehouse-package.component';

describe('WarehousePackageComponent', () => {
  let component: WarehousePackageComponent;
  let fixture: ComponentFixture<WarehousePackageComponent>;

  beforeEach(() => {
    fixture = TestBed.createComponent(WarehousePackageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
