// src/screens/PlayerScreen.tsx

import React, {
  useRef,
  useState,
  useCallback,
  useEffect,
} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  StatusBar,
  TouchableWithoutFeedback,
  TouchableOpacity,
  Platform,
  Share,
  Animated,
  ActivityIndicator,
} from 'react-native';
import { GestureHandlerRootView, FlatList } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Video from 'react-native-video';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { VideoItem, formatCount } from '../types';
import { RootStackParamList } from '../navigation/RootNavigator';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Player'>;
  route: RouteProp<RootStackParamList, 'Player'>;
};

// ── 단일 슬라이드 ─────────────────────────────────────────────────────────────
interface SlideProps {
  item: VideoItem;
  isActive: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  onShare: (item: VideoItem) => void;
  onBack: () => void;
}

const VideoSlide = React.memo(
  ({ item, isActive, isMuted, onToggleMute, onShare, onBack }: SlideProps) => {
    const insets = useSafeAreaInsets();

    const [paused, setPaused] = useState(false);
    const [loading, setLoading] = useState(true);
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(item.likes);

    const iconOpacity = useRef(new Animated.Value(0)).current;
    const iconScale = useRef(new Animated.Value(0.6)).current;

    // 비활성 슬라이드는 자동 일시정지
    useEffect(() => {
      setPaused(!isActive);
    }, [isActive]);

    const showCenterIcon = useCallback(() => {
      iconOpacity.setValue(1);
      iconScale.setValue(0.6);
      Animated.parallel([
        Animated.spring(iconScale, {
          toValue: 1,
          useNativeDriver: true,
          speed: 22,
          bounciness: 6,
        }),
        Animated.sequence([
          Animated.delay(500),
          Animated.timing(iconOpacity, {
            toValue: 0,
            duration: 280,
            useNativeDriver: true,
          }),
        ]),
      ]).start();
    }, [iconOpacity, iconScale]);

    const handleTap = useCallback(() => {
      setPaused(prev => {
        showCenterIcon();
        return !prev;
      });
    }, [showCenterIcon]);

    const handleLike = useCallback(() => {
      setLiked(prev => {
        setLikeCount(c => (prev ? c - 1 : c + 1));
        return !prev;
      });
    }, []);

    const topPad = Platform.select({ ios: insets.top + 6, android: 14 }) ?? 14;
    const botPad = Platform.select({ ios: insets.bottom + 70, android: 70 }) ?? 70;

    return (
      <View style={[slide.container, { width: SCREEN_W, height: SCREEN_H }]}>

        {/* ── 비디오 ── */}
        <TouchableWithoutFeedback onPress={handleTap}>
          <View style={StyleSheet.absoluteFill}>
            <Video
              source={{ uri: item.uri }}
              style={StyleSheet.absoluteFill}
              resizeMode="cover"
              repeat
              paused={paused || !isActive}
              muted={isMuted}
              onLoad={() => setLoading(false)}
              onLoadStart={() => setLoading(true)}
              onError={() => setLoading(false)}
              ignoreSilentSwitch="obey"
              playInBackground={false}
              playWhenInactive={false}
            />
          </View>
        </TouchableWithoutFeedback>

        {/* 로딩 */}
        {loading && (
          <View style={slide.loader}>
            <ActivityIndicator size="large" color="#0064FF" />
          </View>
        )}

        {/* 재생/일시정지 중앙 아이콘 */}
        <Animated.View
          pointerEvents="none"
          style={[
            slide.centerIconWrap,
            { opacity: iconOpacity, transform: [{ scale: iconScale }] },
          ]}
        >
          <View style={slide.centerIconBg}>
            <Text style={slide.centerIconText}>{paused ? '▶' : '⏸'}</Text>
          </View>
        </Animated.View>

        {/* 하단 그라데이션 */}
        <View style={slide.gradientBottom} pointerEvents="none" />

        {/* ── 상단 바 ── */}
        <View style={[slide.topBar, { paddingTop: topPad }]}>
          {/* 뒤로가기 */}
          <TouchableOpacity
            onPress={onBack}
            style={slide.topIconBtn}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={slide.backArrow}>‹</Text>
          </TouchableOpacity>

          {/* 타이틀 */}
          <Text style={slide.topTitle}>toss shorts</Text>

          {/* 음소거 + 공유 */}
          <View style={slide.topRight}>
            <TouchableOpacity
              onPress={onToggleMute}
              style={slide.topIconBtn}
            >
              <Text style={slide.topIconText}>{isMuted ? '🔇' : '🔊'}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => onShare(item)}
              style={slide.topIconBtn}
            >
              <Text style={slide.topIconText}>↗</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── 우측 사이드 액션 ── */}
        <View style={[slide.sideActions, { bottom: botPad }]}>
          <TouchableOpacity onPress={handleLike} style={slide.sideBtn}>
            <Text style={[slide.sideBtnIcon, liked && slide.liked]}>♥</Text>
            <Text style={slide.sideBtnLabel}>{formatCount(likeCount)}</Text>
          </TouchableOpacity>

          <View style={slide.sideBtn}>
            <Text style={slide.sideBtnIcon}>👁</Text>
            <Text style={slide.sideBtnLabel}>{formatCount(item.views)}</Text>
          </View>

          <View style={slide.sideBtn}>
            <Text style={slide.sideBtnIcon}>💬</Text>
            <Text style={slide.sideBtnLabel}>댓글</Text>
          </View>
        </View>

        {/* ── 하단 메타 ── */}
        <View style={[slide.meta, { paddingBottom: botPad }]}>
          <Text style={slide.metaAuthor}>{item.author}</Text>
          <Text style={slide.metaTitle}>{item.title}</Text>
        </View>

      </View>
    );
  },
);

// ── 메인 플레이어 ─────────────────────────────────────────────────────────────
export default function PlayerScreen({ navigation, route }: Props) {
  const { videos, startIndex } = route.params;

  const [activeIndex, setActiveIndex] = useState(startIndex);
  const [isMuted, setIsMuted] = useState(false);
  const listRef = useRef<any>(null);

  // 진입 시 탭한 영상 위치로 스크롤
  useEffect(() => {
    if (startIndex > 0) {
      const t = setTimeout(() => {
        listRef.current?.scrollToIndex({ index: startIndex, animated: false });
      }, 60);
      return () => clearTimeout(t);
    }
  }, [startIndex]);

  const handleShare = useCallback(async (item: VideoItem) => {
    try {
      await Share.share({
        title: item.title,
        message: `${item.title} - ${item.author}\n${item.uri}`,
      });
    } catch {
      // 공유 취소 무시
    }
  }, []);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const onViewableItemsChanged = useCallback(
    ({ viewableItems }: any) => {
      if (viewableItems.length > 0) {
        setActiveIndex(viewableItems[0].index ?? 0);
      }
    },
    [],
  );

  const viewConfigRef = useRef({ itemVisiblePercentThreshold: 80 });

  const renderItem = useCallback(
    ({ item, index }: { item: VideoItem; index: number }) => (
      <VideoSlide
        item={item}
        isActive={index === activeIndex}
        isMuted={isMuted}
        onToggleMute={() => setIsMuted(m => !m)}
        onShare={handleShare}
        onBack={handleBack}
      />
    ),
    [activeIndex, isMuted, handleShare, handleBack],
  );

  return (
    <GestureHandlerRootView style={player.root}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
      <FlatList
        ref={listRef}
        data={videos}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={SCREEN_H}
        snapToAlignment="start"
        decelerationRate="fast"
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewConfigRef.current}
        getItemLayout={(_, index) => ({
          length: SCREEN_H,
          offset: SCREEN_H * index,
          index,
        })}
        initialScrollIndex={startIndex}
        initialNumToRender={3}
        maxToRenderPerBatch={3}
        windowSize={5}
        removeClippedSubviews
      />
    </GestureHandlerRootView>
  );
}

// ── 스타일 ────────────────────────────────────────────────────────────────────
const slide = StyleSheet.create({
  container: {
    backgroundColor: '#000',
    overflow: 'hidden',
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  centerIconWrap: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerIconBg: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(0,0,0,0.48)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  centerIconText: {
    fontSize: 30,
    color: '#fff',
  },
  gradientBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_H * 0.42,
    // 실제 적용 시 react-native-linear-gradient 사용 권장
    backgroundColor: 'rgba(0,0,0,0.01)',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingBottom: 12,
    zIndex: 20,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  topTitle: {
    flex: 1,
    textAlign: 'center',
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  topRight: {
    flexDirection: 'row',
    gap: 6,
  },
  topIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backArrow: {
    color: '#fff',
    fontSize: 26,
    lineHeight: 30,
    marginTop: -2,
  },
  topIconText: {
    color: '#fff',
    fontSize: 17,
    lineHeight: 22,
  },
  sideActions: {
    position: 'absolute',
    right: 12,
    alignItems: 'center',
    gap: 22,
    zIndex: 20,
  },
  sideBtn: {
    alignItems: 'center',
    gap: 3,
  },
  sideBtnIcon: {
    fontSize: 28,
    color: '#fff',
  },
  liked: {
    color: '#FF3B30',
  },
  sideBtnLabel: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
  },
  meta: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 76,
    paddingHorizontal: 16,
    zIndex: 20,
  },
  metaAuthor: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  metaTitle: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13,
    lineHeight: 18,
    textShadowColor: 'rgba(0,0,0,0.6)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
});

const player = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000',
  },
});
