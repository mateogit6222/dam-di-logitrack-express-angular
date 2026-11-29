import { Component, inject } from '@angular/core';
import {
  IonContent,
  IonHeader,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonProgressBar,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import {
  type PackageStatusChangeEvent,
  WarehousePackageComponent,
} from '../components/warehouse-package/warehouse-package.component';
import type { PackageStatus } from '../models/package.model';
import { PackageService, type PriorityFilter } from '../services/package.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonTitle,
    IonSearchbar,
    IonSelect,
    IonSelectOption,
    IonContent,
    IonProgressBar,
    IonList,
    IonItemSliding,
    IonItem,
    IonItemOption,
    IonItemOptions,
    IonLabel,
    WarehousePackageComponent,
  ],
})
export class HomePage {
  private readonly packageService = inject(PackageService);

  readonly searchQuery = this.packageService.searchQuery;
  readonly selectedPriority = this.packageService.priorityFilter;
  readonly filteredPackages = this.packageService.filteredPackages;
  readonly isLoading = this.packageService.isLoading;
  readonly errorMessage = this.packageService.errorMessage;

  onSearchInput(event: CustomEvent): void {
    const value = (event.detail as { value?: string | null }).value ?? '';
    this.packageService.setSearchQuery(value);
  }

  onPriorityChange(event: CustomEvent): void {
    const value = (event.detail as { value?: PriorityFilter }).value ?? 'ALL';
    this.packageService.setPriorityFilter(value);
  }

  onPackageStatusChange(event: PackageStatusChangeEvent): void {
    this.packageService.updatePackageStatus(event.id, event.newStatus);
  }

  updateStatus(id: string, newStatus: PackageStatus, slidingItem?: IonItemSliding): void {
    this.packageService.updatePackageStatus(id, newStatus);
    void slidingItem?.close();
  }
}
