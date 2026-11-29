import { Injectable } from '@angular/core';
import { type SupabaseClient, createClient } from '@supabase/supabase-js';

import { environment } from '../../environments/environment';
import type { PackagePriority, PackageStatus, WarehousePackage } from '../models/package.model';

export type WarehousePackageRow = {
  id: string;
  tracking_code: string;
  destination_hub: string;
  weight_kg: number;
  priority: PackagePriority;
  status: PackageStatus;
  timestamp: string;
};

export type WarehousePackagesDatabase = {
  public: {
    Tables: {
      warehouse_packages: {
        Row: WarehousePackageRow;
        Insert: Omit<WarehousePackageRow, 'timestamp'> & { timestamp?: string };
        Update: Partial<WarehousePackageRow>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

function isValidSupabaseConfig(url: string, anonKey: string): boolean {
  const trimmedUrl = url.trim();
  const trimmedKey = anonKey.trim();

  if (
    trimmedUrl.length === 0 ||
    trimmedKey.length === 0 ||
    trimmedUrl.includes('your-project-ref') ||
    trimmedKey.includes('your-public-anon-key')
  ) {
    return false;
  }

  try {
    const parsedUrl = new URL(trimmedUrl);
    return parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:';
  } catch {
    return false;
  }
}

function mapRowToWarehousePackage(row: WarehousePackageRow): WarehousePackage {
  return {
    id: row.id,
    trackingCode: row.tracking_code,
    destinationHub: row.destination_hub,
    weightKg: Number(row.weight_kg),
    priority: row.priority,
    status: row.status,
    timestamp: new Date(row.timestamp),
  };
}

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private readonly client: SupabaseClient<WarehousePackagesDatabase> | null;

  constructor() {
    const { url, anonKey } = environment.supabase;
    this.client = isValidSupabaseConfig(url, anonKey)
      ? createClient<WarehousePackagesDatabase>(url.trim(), anonKey.trim(), {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
          },
        })
      : null;
  }

  get isConfigured(): boolean {
    return this.client !== null;
  }

  async fetchPackages(): Promise<WarehousePackage[] | null> {
    if (!this.client) {
      return null;
    }

    const { data, error } = await this.client
      .from('warehouse_packages')
      .select('id, tracking_code, destination_hub, weight_kg, priority, status, timestamp')
      .order('timestamp', { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    return data.map(mapRowToWarehousePackage);
  }

  async updatePackageStatus(id: string, status: PackageStatus): Promise<boolean> {
    if (!this.client) {
      return false;
    }

    const { error } = await this.client.from('warehouse_packages').update({ status }).eq('id', id);

    if (error) {
      throw new Error(error.message);
    }

    return true;
  }
}
