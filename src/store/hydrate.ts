import { useEffect, useState } from 'react';
import { usePlayer } from './player';
import { useSettings } from './settings';

export function useHydrated() {
  const check = () => usePlayer.persist.hasHydrated() && useSettings.persist.hasHydrated();
  const [ok, setOk] = useState(check);
  useEffect(() => {
    const update = () => setOk(check());
    const u1 = usePlayer.persist.onFinishHydration(update);
    const u2 = useSettings.persist.onFinishHydration(update);
    update();
    return () => {
      u1();
      u2();
    };
  }, []);
  return ok;
}
