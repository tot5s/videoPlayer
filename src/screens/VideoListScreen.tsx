// src/screens/VideoListScreen.tsx

import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Dimensions,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import LinearGradient from 'react-native-linear-gradient';
import { VideoItem, fetchVideos, formatDuration } from '../types';
import { RootStackParamList } from '../navigation/RootNavigator';

const { width: SCREEN_W } = Dimensions.get('window');
const SIDE_PADDING = 12;
const COLUMN_GAP = 8;
const CARD_W = (SCREEN_W - SIDE_PADDING * 2 - COLUMN_GAP) / 2;
const CARD_H = CARD_W * 1.65;
const PAGE_SIZE = 10;

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'VideoList'>;
};

const VideoCard = React.memo(
  ({
    item,
    onPress,
  }: {
    item: VideoItem;
    onPress: (item: VideoItem) => void;
  }) => (
    <TouchableOpacity
      activeOpacity={0.88}
      style={styles.card}
      onPress={() => onPress(item)}
    >
      {/* 썸네일 */}
      <Image
        source={{ uri: item.thumbnail }}
        style={styles.thumb}
        resizeMode="cover"
      />

      {/* ✅ 자연스러운 그라데이션 오버레이 */}
      <LinearGradient
        colors={[
          'transparent',
          'rgba(0,0,0,0.15)',
          'rgba(0,0,0,0.55)',
          'rgba(0,0,0,0.82)',
        ]}
        locations={[0, 0.4, 0.72, 1]}
        style={styles.overlay}
        pointerEvents="none"
      />

      {/* 영상 길이 — 우측 상단 */}
      <View style={styles.durationBadge}>
        <Text style={styles.durationText}>{formatDuration(item.duration)}</Text>
      </View>

      {/* 제목 + 작성자 — 하단 */}
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.infoAuthor} numberOfLines={1}>
          {item.author}
        </Text>
      </View>
    </TouchableOpacity>
  ),
);

export default function VideoListScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const isFetching = useRef(false);

  const loadMore = useCallback(
    async (targetPage: number = page) => {
      if (isFetching.current || !hasMore) return;
      isFetching.current = true;
      setLoading(true);
      try {
        const newItems = await fetchVideos(targetPage, PAGE_SIZE);
        if (targetPage >= 3) setHasMore(false);
        setVideos(prev =>
          targetPage === 1 ? newItems : [...prev, ...newItems],
        );
        setPage(targetPage + 1);
      } finally {
        setLoading(false);
        setInitialLoading(false);
        isFetching.current = false;
      }
    },
    [page, hasMore],
  );

  useEffect(() => {
    loadMore(1);
  }, []);

  const handleCardPress = useCallback(
    (item: VideoItem) => {
      const startIndex = videos.findIndex(v => v.id === item.id);
      navigation.navigate('Player', {
        videos,
        startIndex: startIndex >= 0 ? startIndex : 0,
      });
    },
    [navigation, videos],
  );

  const renderItem = useCallback(
    ({ item }: { item: VideoItem }) => (
      <VideoCard item={item} onPress={handleCardPress} />
    ),
    [handleCardPress],
  );

  const ListFooter = () =>
    loading && !initialLoading ? (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#0064FF" />
        <Text style={styles.footerText}>불러오는 중...</Text>
      </View>
    ) : null;

  const ListEmpty = () => (
    <View style={styles.emptyContainer}>
      {initialLoading ? (
        <ActivityIndicator size="large" color="#0064FF" />
      ) : (
        <Text style={styles.emptyText}>영상이 없어요</Text>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#111" />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>영상 리스트</Text>
      </View>

      <FlatList<VideoItem>
        data={videos}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
        onEndReached={() => loadMore()}
        onEndReachedThreshold={0.4}
        ListFooterComponent={<ListFooter />}
        ListEmptyComponent={<ListEmpty />}
        initialNumToRender={8}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 10,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0064FF',
    letterSpacing: -0.5,
  },
  listContent: {
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 4,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: COLUMN_GAP,
  },
  card: {
    width: CARD_W,
    height: CARD_H,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#222',
  },
  thumb: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: CARD_W,
    height: CARD_H,
  },
  // ✅ LinearGradient 스타일 — 하단 65% 영역에 자연스럽게 페이드
  overlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '65%',
  },
  durationBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  durationText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  infoBox: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 9,
    paddingBottom: 10,
    paddingTop: 6,
    gap: 2,
  },
  infoTitle: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
  infoAuthor: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 10,
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  footerText: {
    fontSize: 12,
    color: '#666',
  },
  emptyContainer: {
    height: 400,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: '#555',
  },
});