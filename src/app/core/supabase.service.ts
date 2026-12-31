import { Injectable, signal } from '@angular/core';
import { createClient, Session, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SupabaseService {
  private readonly supabase: SupabaseClient = createClient(
    environment.supabaseUrl,
    environment.supabaseKey,
  );

  private readonly _session = signal<Session | null>(null);
  readonly session = this._session.asReadonly();
  readonly ready = signal(false);

  constructor() {
    this.supabase.auth.getSession().then(({ data }) => {
      this._session.set(data.session);
      this.ready.set(true);
    });
    this.supabase.auth.onAuthStateChange((_, s) => this._session.set(s));
  }

  signIn(email: string, password: string) {
    return this.supabase.auth.signInWithPassword({ email, password, });
  }

  signUpNewUser(email: string, password: string) {
    return this.supabase.auth.signUp({ email, password });
  }

  signOut() { return this.supabase.auth.signOut(); }

  // resetPassword(email: string) {
  //   return this.supabase.auth.resetPasswordForEmail(email, {
  //     redirectTo: `${window.location.origin}/update-password`,
  //   });
  // }

  async isLoggedIn(): Promise<boolean> {
    const { data, error } = await this.supabase.auth.getClaims();
    return !error && !!data?.claims;
  }
}
