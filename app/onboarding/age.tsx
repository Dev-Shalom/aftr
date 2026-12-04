import React from 'react';
import { useRouter } from 'expo-router';
import { OnboardFrame } from '../../src/components/OnboardFrame';
import { WheelPicker } from '../../src/components/WheelPicker';
import { usePlayer } from '../../src/store/player';

export default function Age() {
  const router = useRouter();
  const age = usePlayer((s) => s.age);
  const setAge = usePlayer((s) => s.setAge);
  return (
    <OnboardFrame
      step={1}
      title="How old are you?"
      subtitle="Scroll to pick your age. We use it to set a safe starting pace."
      cta="Continue"
      onCta={() => router.push('/onboarding/types')}
    >
      <WheelPicker min={13} max={80} value={age} onChange={setAge} suffix="years" />
    </OnboardFrame>
  );
}
