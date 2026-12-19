import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';
import {
  Challenge,
  challengeFromPayload,
  decodePayload,
  extractCode,
  MAX_NAME,
  mergePayload,
  newChallenge,
  Payload,
  randomId,
} from './challenge';
import { loadChallenge, loadProfile, Profile, saveChallenge, saveProfile } from './storage';

export type LinkResult =
  | { kind: 'invite'; payload: Payload; replaces: boolean }
  | { kind: 'updated'; name: string }
  | { kind: 'own' }
  | { kind: 'invalid' };

/** Challenge state, the local profile, and handling of incoming challenge links. */
export function useChallenge() {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [profile, setProfile] = useState<Profile>({ id: '', name: '' });
  const [loaded, setLoaded] = useState(false);
  /** Last link result, for the UI to show (invite card, toast…). */
  const [linkResult, setLinkResult] = useState<LinkResult | null>(null);

  useEffect(() => {
    Promise.all([loadChallenge<Challenge>(), loadProfile()]).then(([c, p]) => {
      setChallenge(c);
      if (p) setProfile(p);
      else {
        const fresh = { id: randomId(), name: '' };
        setProfile(fresh);
        saveProfile(fresh);
      }
      setLoaded(true);
    });
  }, []);

  const update = useCallback((c: Challenge | null) => {
    setChallenge(c);
    saveChallenge(c);
  }, []);

  /** Handles a link or pasted text. Same challenge → merge; otherwise → invite to confirm. */
  const handleText = useCallback(
    (text: string): LinkResult => {
      const code = extractCode(text);
      const payload = code ? decodePayload(code) : null;
      let result: LinkResult;
      if (!payload) result = { kind: 'invalid' };
      else if (payload.from.id === profile.id) result = { kind: 'own' };
      else if (challenge && challenge.id === payload.id) {
        update(mergePayload(challenge, payload, profile.id));
        result = { kind: 'updated', name: payload.from.name };
      } else result = { kind: 'invite', payload, replaces: !!challenge };
      setLinkResult(result);
      return result;
    },
    [challenge, profile.id, update],
  );

  // Links that open the app (pomodoro://challenge#…), at launch and while running.
  const handleRef = useRef(handleText);
  useEffect(() => {
    handleRef.current = handleText;
  }, [handleText]);
  useEffect(() => {
    if (!loaded) return;
    Linking.getInitialURL()
      .then((url) => {
        if (url && extractCode(url)) handleRef.current(url);
      })
      .catch(() => {});
    const sub = Linking.addEventListener('url', ({ url }) => {
      if (extractCode(url)) handleRef.current(url);
    });
    return () => sub.remove();
  }, [loaded]);

  const setName = useCallback(
    (name: string) => {
      const p = { ...profile, name: name.slice(0, MAX_NAME) };
      setProfile(p);
      saveProfile(p);
    },
    [profile],
  );

  const start = useCallback((days: number, goal: number) => update(newChallenge(days, goal)), [update]);

  const accept = useCallback(
    (payload: Payload) => {
      update(mergePayload(challengeFromPayload(payload), payload, profile.id));
      setLinkResult(null);
    },
    [profile.id, update],
  );

  const leave = useCallback(() => update(null), [update]);

  return {
    challenge,
    profile,
    linkResult,
    clearLinkResult: () => setLinkResult(null),
    handleText,
    setName,
    start,
    accept,
    leave,
  };
}
