import { Redirect } from 'expo-router';
import { usePlayer } from '../src/store/player';

export default function Index() {
  const onboarded = usePlayer((s) => s.onboarded);
  return <Redirect href={onboarded ? '/(tabs)' : '/onboarding'} />;
}
