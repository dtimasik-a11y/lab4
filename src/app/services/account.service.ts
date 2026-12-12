import { Injectable, inject, signal } from '@angular/core';
import { createClient } from '@supabase/supabase-js';
import { config } from '../../environments/public.generated';
import { FilmMoodService } from './film-mood.service';
import type { FilmRecommendation, FilmSelection } from './film-recommendation';

@Injectable({ providedIn: 'root' })
export class AccountService {
  readonly client = config.url && config.key ? createClient(config.url, config.key) : null;
  readonly state = signal<'loading' | 'login' | 'ready' | 'empty' | 'error'>('login');
  readonly last = signal<FilmRecommendation | null>(null);
  readonly preferences = inject(FilmMoodService);
  private owner?: string;
  private version = 0;

  constructor() {
    if (!this.client) return;
    this.state.set('loading');
    this.client.auth.onAuthStateChange((event, session) => {
      const id = session?.user.id;
      if (id === this.owner && event !== 'INITIAL_SESSION') return;
      this.owner = id;
      this.version++;
      this.preferences.setOptions([]);
      this.last.set(null);
      this.state.set(id ? 'loading' : 'login');
      if (id) setTimeout(() => void this.reload(), 0);
    });
  }

  async reload() {
    const client = this.client;
    const id = this.owner;
    if (!client || !id) return;
    const version = ++this.version;
    this.state.set('loading');
    try {
      const [options, saved] = await Promise.all([
        client.from('film_options').select('kind,id,label').order('position'),
        client.from('last_films').select('movie').eq('user_id', id).maybeSingle(),
      ]);
      if (version !== this.version) return;
      if (options.error || saved.error) throw Error();
      this.preferences.setOptions(options.data);
      this.last.set(saved.data?.movie ?? null);
      this.state.set(this.preferences.hasOptions() ? 'ready' : 'empty');
    } catch {
      if (version === this.version) this.state.set('error');
    }
  }

  async save(selection: FilmSelection, movie: FilmRecommendation, signal: AbortSignal) {
    const id = this.owner;
    if (!this.client || !id || signal.aborted) throw Error();
    const { data, error } = await this.client.from('last_films')
      .upsert({ user_id: id, ...selection, movie }).select('movie').abortSignal(signal).single();
    if (error || this.owner !== id || signal.aborted) throw Error();
    this.last.set(data.movie);
    return data.movie as FilmRecommendation;
  }

  async logout() {
    const { error } = await this.client!.auth.signOut({ scope: 'local' });
    if (error) throw error;
  }
}
