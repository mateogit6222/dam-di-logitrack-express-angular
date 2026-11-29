export interface AppEnvironment {
  readonly production: boolean;
  readonly supabase: {
    readonly url: string;
    readonly anonKey: string;
  };
}
