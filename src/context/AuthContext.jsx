import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { ROLES } from '../constants';

const AuthContext = createContext(null);

async function fetchProfile(userId) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
  if (error) throw new Error('Could not load your profile. Did you run supabase/setup.sql?');
  return data;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null); // the profiles row
  const [loading, setLoading] = useState(true);

  const loadFromSession = useCallback(async (session) => {
    try {
      setUser(session ? await fetchProfile(session.user.id) : null);
    } catch {
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession()
      .then(({ data }) => loadFromSession(data.session))
      .finally(() => active && setLoading(false));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      // Deferred: calling Supabase inside this callback can deadlock.
      setTimeout(() => loadFromSession(session), 0);
    });
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, [loadFromSession]);

  const signIn = async (email, password, expectedRole) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw new Error(error.message);
    const profile = await fetchProfile(data.user.id);
    if (expectedRole && profile.role !== expectedRole) {
      await supabase.auth.signOut();
      throw new Error(`This account is not a ${ROLES[expectedRole]} account. Pick the right tab.`);
    }
    setUser(profile);
  };

  const signUp = async ({ fullName, email, password, department }) => {
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(), password, options: { data: { full_name: fullName.trim(), department } },
    });
    if (error) throw new Error(error.message);
    return { needsConfirmation: !data.session };
  };

  const signOut = async () => { await supabase.auth.signOut(); setUser(null); };

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
