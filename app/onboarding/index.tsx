import React from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Wordmark } from '../../src/components/Logo';
import { SystemMessage } from '../../src/components/SystemMessage';
import { Button, Screen } from '../../src/components/ui';
import { msg } from '../../src/engine/messages';

export default function Intro() {
  const router = useRouter();
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 }}>
        <Wordmark width={240} />
      </View>
      <View style={{ paddingHorizontal: 20, paddingBottom: 28, gap: 20 }}>
        <SystemMessage text={msg.intro} />
        <Button label="Begin" onPress={() => router.push('/onboarding/age')} />
      </View>
    </Screen>
  );
}
