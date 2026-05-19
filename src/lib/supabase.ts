import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabase: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be set');
    }
    
    supabase = createClient(supabaseUrl, supabaseKey);
  }
  return supabase;
}

export interface ScheduledPost {
  id: string;
  video_id: string;
  video_name: string;
  video_url: string;
  caption: string;
  hashtags: string[];
  scheduled_at: string;
  status: 'pending' | 'published' | 'failed';
  instagram_post_id?: string;
  created_at: string;
  updated_at: string;
}

export async function createScheduledPost(post: Omit<ScheduledPost, 'id' | 'created_at' | 'updated_at'>) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('scheduled_posts')
    .insert(post)
    .select()
    .single();

  if (error) throw error;
  return data as ScheduledPost;
}

export async function getScheduledPosts() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('scheduled_posts')
    .select('*')
    .order('scheduled_at', { ascending: true });

  if (error) throw error;
  return data as ScheduledPost[];
}

export async function getScheduledPostById(id: string) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('scheduled_posts')
    .select('*')
    .eq('id', id)
    .single();

  if (error) throw error;
  return data as ScheduledPost;
}

export async function updateScheduledPost(id: string, updates: Partial<ScheduledPost>) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('scheduled_posts')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as ScheduledPost;
}

export async function deleteScheduledPost(id: string) {
  const client = getSupabaseClient();
  const { error } = await client
    .from('scheduled_posts')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

export async function getPendingPosts() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('scheduled_posts')
    .select('*')
    .eq('status', 'pending')
    .lte('scheduled_at', new Date().toISOString())
    .order('scheduled_at', { ascending: true });

  if (error) throw error;
  return data as ScheduledPost[];
}

export async function getPublishedPosts() {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from('scheduled_posts')
    .select('*')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  if (error) throw error;
  return data as ScheduledPost[];
}