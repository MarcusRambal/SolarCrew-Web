// src/supabase/supabase.service.ts
import { Injectable } from '@nestjs/common';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private readonly serviceClient: SupabaseClient;
  private readonly supabaseUrl: string;
  private readonly publishableKey: string;

  constructor() {
    const supabaseUrl = process.env.SUPABASE_URL;
    const secretKey =
      process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
    const publishableKey =
      process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl) {
      throw new Error('SUPABASE_URL must be set.');
    }
    if (!secretKey) {
      throw new Error(
        'SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) must be set.',
      );
    }
    if (!publishableKey) {
      throw new Error(
        'SUPABASE_PUBLISHABLE_KEY (or SUPABASE_ANON_KEY) must be set.',
      );
    }

    this.supabaseUrl = supabaseUrl;
    this.publishableKey = publishableKey;
    this.serviceClient = createClient(
      supabaseUrl,
      secretKey,
      {
        auth: { autoRefreshToken: false, persistSession: false },
      },
    );
  }

  getServiceClient(): SupabaseClient {
    return this.serviceClient;
  }

  createAnonClient(): SupabaseClient {
    return createClient(
      this.supabaseUrl,
      this.publishableKey,
      { auth: { autoRefreshToken: false, persistSession: false } }
    )
  }
}