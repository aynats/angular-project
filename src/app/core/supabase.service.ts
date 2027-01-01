import { Injectable, signal } from '@angular/core';
import { createClient, Session, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

export interface ProfileData {
  displayName: string | null;
  goal: { target: number; isActive: boolean } | null;
  entriesLast7Days: number;
}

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

  private async requireUserId(): Promise<string> {
    const { data } = await this.supabase.auth.getSession();
    const id = data.session?.user.id;
    if (!id) throw new Error('Нет сессии');
    return id;
  }

  async getProfileData(): Promise<ProfileData> {
    const userId = await this.requireUserId();

    const from = new Date();
    from.setDate(from.getDate() - 6);
    const fromDate = from.toLocaleDateString('sv-SE');

    const [profile, goal, entries] = await Promise.all([
      this.supabase.from('profiles').select('display_name').eq('id', userId).maybeSingle(),
      this.supabase
        .from('user_goals')
        .select('target_entries_per_week, is_active')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      this.supabase
        .from('mood_entries')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .gte('entry_date', fromDate),
    ]);

    if (profile.error) throw profile.error;
    if (goal.error) throw goal.error;
    if (entries.error) throw entries.error;

    return {
      displayName: profile.data?.display_name ?? null,
      goal: goal.data
        ? { target: goal.data.target_entries_per_week ?? 0, isActive: !!goal.data.is_active }
        : null,
      entriesLast7Days: entries.count ?? 0,
    };
  }

  async saveDisplayName(displayName: string) {
    const userId = await this.requireUserId();

    const { error } = await this.supabase.from('profiles').upsert({
      id: userId,
      display_name: displayName.trim() || null,
      updated_at: new Date().toISOString(),
    });
    if (error) throw error;
  }

  async saveGoal(target: number) {
    const userId = await this.requireUserId();

    const { error: offError } = await this.supabase
      .from('user_goals')
      .update({ is_active: false })
      .eq('user_id', userId)
      .eq('is_active', true);
    if (offError) throw offError;

    const { error } = await this.supabase
      .from('user_goals')
      .insert({ user_id: userId, target_entries_per_week: target, is_active: true });
    if (error) throw error;
  }
}
