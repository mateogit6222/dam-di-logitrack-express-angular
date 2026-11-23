import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import {
  IonBadge,
  IonContent,
  IonHeader,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { PackagePriority, PackageStatus, WarehousePackage } from '../models/package.model';
import { PackageService } from '../services/package.service';
import {
  PackageStatusChangeEvent,
  WarehousePackageComponent,
} from '../components/warehouse-package/warehouse-package.component';

type PriorityFilter = 'ALL' | PackagePriority;

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    DecimalPipe,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    IonContent,
    IonList,
    IonItemSliding,
    IonItem,
    IonItemOption,
    IonItemOptions,
    IonLabel,
    IonBadge,
    WarehousePackageComponent,
  ],
})
export class HomePage {
  private readonly packageService = inject(PackageService);

  readonly searchQuery = signal<string>('');
  readonly selectedPriority = signal<PriorityFilter>('ALL');

  readonly filteredPackages = computed<WarehousePackage[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const priority = this.selectedPriority();

    return this.packageService.packages().filter((pkg) => {
      const matchesPriority = priority === 'ALL' || pkg.priority === priority;
      const matchesQuery =
        query.length === 0 ||
        pkg.trackingCode.toLowerCase().includes(query) ||
        pkg.destinationHub.toLowerCase().includes(query);

      return matchesPriority && matchesQuery;
    });
  });

  onSearchInput(event: CustomEvent): void {
    const value = (event.detail as { value?: string | null }).value ?? '';
    this.searchQuery.set(value);
  }

  onPriorityChange(event: CustomEvent): void {
    const value = (event.detail as { value?: PriorityFilter }).value ?? 'ALL';
    this.selectedPriority.set(value);
  }

  onPackageStatusChange(event: PackageStatusChangeEvent): void {
    this.packageService.updatePackageStatus(event.id, event.newStatus);
  }

  updateStatus(id: string, newStatus: PackageStatus): void {
    this.packageService.updatePackageStatus(id, newStatus);
  }

  getPriorityColor(priority: PackagePriority): string {
    switch (priority) {
      case 'CRITICAL':
        return 'danger';
      case 'STANDARD':
        return 'warning';
      case 'LOW':
        return 'medium';
    }
  }

  getStatusLabel(status: PackageStatus): string {
    switch (status) {
      case 'IN_TRANSIT':
        return 'En tránsito';
      case 'INSPECTED':
        return 'Inspeccionado';
      case 'REJECTED':
        return 'Rechazado';
    }
  }
}