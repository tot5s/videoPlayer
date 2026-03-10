// src/navigation/RootNavigator.tsx

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { VideoItem } from '../types';
import VideoListScreen from '../screens/VideoListScreen';
import PlayerScreen from '../screens/PlayerScreen';

// ── 라우트 파라미터 타입 ───────────────────────────────────────────────────────
export type RootStackParamList = {
  VideoList: undefined;
  Player: {
    videos: VideoItem[];
    startIndex: number;
  };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="VideoList"
        screenOptions={{ headerShown: false, animation: 'slide_from_right' }}
      >
        <Stack.Screen name="VideoList" component={VideoListScreen} />
        <Stack.Screen
          name="Player"
          component={PlayerScreen}
          options={{
            animation: 'fade',           // 목록 → 플레이어 페이드 전환
            gestureEnabled: true,         // iOS 스와이프 백
            gestureDirection: 'horizontal',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
