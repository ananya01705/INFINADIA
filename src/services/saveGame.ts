import type { CaseState } from '../mysteryEngine'
import { getSupabase, isCloudSaveConfigured } from '../lib/supabase'
let identityPromise: Promise<string | null> | null = null
async function getPlayerId() {
  const supabase = getSupabase()
  if (!supabase) return null
  if (!identityPromise) identityPromise = (async () => {
    const { data: current } = await supabase.auth.getSession()
    if (current.session?.user) return current.session.user.id
    const { data, error } = await supabase.auth.signInAnonymously()
    if (error) throw error
    return data.user?.id ?? null
  })()
  return identityPromise
}
export async function loadGameState(): Promise<CaseState | null> {
  if (!isCloudSaveConfigured()) return null
  try {
    const supabase = getSupabase()
    const userId = await getPlayerId()
    if (!supabase || !userId) return null
    const { data, error } = await supabase.from('game_saves').select('game_state').eq('user_id', userId).maybeSingle()
    if (error) throw error
    const candidate = data?.game_state as CaseState | undefined
    if (!candidate || !Array.isArray(candidate.found) || !Array.isArray(candidate.flags) || !candidate.trust) return null
    return candidate
  } catch (error) {
    console.warn('INFINADIA cloud restore unavailable; local save remains active.', error)
    return null
  }
}
export async function saveGameState(state: CaseState): Promise<string> {
  if (!isCloudSaveConfigured()) return 'LOCAL SAVE · CLOUD NOT CONFIGURED'
  try {
    const supabase = getSupabase()
    const userId = await getPlayerId()
    if (!supabase || !userId) return 'LOCAL SAVE · SIGN-IN UNAVAILABLE'
    const { error } = await supabase.from('game_saves').upsert({ user_id: userId, case_id: 'the-ninth-bell', save_version: 1, game_state: state, updated_at: new Date().toISOString() }, { onConflict: 'user_id' })
    if (error) throw error
    return 'CLOUD SAVE · SYNCED'
  } catch (error) {
    console.warn('INFINADIA cloud save unavailable; local save remains active.', error)
    return 'LOCAL SAVE · CLOUD SYNC FAILED'
  }
}
