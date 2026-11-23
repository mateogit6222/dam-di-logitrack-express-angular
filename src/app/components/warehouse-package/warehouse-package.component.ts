import { Component, EventEmitter, Output, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { IonBadge, IonButton, IonIcon, IonItem, IonLabel } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkCircleOutline, closeCircleOutline } from 'ionicons/icons';
import { WarehousePackage } from '../../models/package.model';

export interface PackageStatusChangeEvent {
  id: string;
  newStatus: 'INSPECTED' | 'REJECTED';
}

@Component({
  selector: 'app-warehouse-package',
  templateUrl: './warehouse-package.component.html',
  styleUrls: ['./warehouse-package.component.scss'],
  standalone: true,
  imports: [DecimalPipe, IonItem, IonLabel, IonBadge, IonButton, IonIcon],
})
export class WarehousePackageComponent {
  readonly pkg = input.required<WarehousePackage>();

  @Output() readonly statusChange = new EventEmitter<PackageStatusChangeEvent>();

  constructor() {
    addIcons({
      'checkmark-circle-outline': checkmarkCircleOutline,
      'close-circle-outline': closeCircleOutline,
    });
  }

  emitStatus(newStatus: 'INSPECTED' | 'REJECTED'): void {
    this.statusChange.emit({
      id: this.pkg().id,
      newStatus,
    });
  }

  getPriorityColor(priority: WarehousePackage['priority']): string {
    switch (priority) {
      case 'CRITICAL':
        return 'danger';
      case 'STANDARD':
        return 'warning';
      case 'LOW':
        return 'medium';
    }
  }

  getStatusLabel(status: WarehousePackage['status']): string {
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