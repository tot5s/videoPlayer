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
  Platform,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { VideoItem, fetchVideos, formatDuration, formatCount } from '../types';
import { RootStackParamList } from '../navigation/RootNavigator';

const { width: SCREEN_W } = Dimensions.get('window');
const SIDE_PADDING = 16;
const COLUMN_GAP = 10;
const CARD_W = (SCREEN_W - SIDE_PADDING * 2 - COLUMN_GAP) / 2;
const CARD_H = CARD_W * 1.6;
const PAGE_SIZE = 10;

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'VideoList'>;
};

// ── 카드 컴포넌트 ─────────────────────────────────────────────────────────────
const VideoCard = React.memo(
  ({
    item,
    onPress,
  }: {
    item: VideoItem;
    onPress: (item: VideoItem) => void;
  }) => (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.card}
      onPress={() => onPress(item)}
    >
      <View style={styles.thumbWrapper}>
        <Image
          source={{ uri: item.thumbnail }}
          style={styles.thumb}
          resizeMode="cover"
        />
        {/* 영상 길이 배지 */}
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>{formatDuration(item.duration)}</Text>
        </View>
        {/* 재생 버튼 오버레이 */}
        <View style={styles.playOverlay} pointerEvents="none">
          <View style={styles.playCircle}>
            <Text style={styles.playIcon}>▶</Text>
          </View>
        </View>
      </View>

      <View style={styles.meta}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {item.title}
        </Text>
        <Text style={styles.cardAuthor} numberOfLines={1}>
          {item.author}
        </Text>
        <View style={styles.statsRow}>
          <Text style={styles.statText}>♥ {formatCount(item.likes)}</Text>
          <Text style={styles.statDot}> · </Text>
          <Text style={styles.statText}>👁 {formatCount(item.views)}</Text>
        </View>
      </View>
    </TouchableOpacity>
  ),
);

// ── 메인 화면 ─────────────────────────────────────────────────────────────────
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
        <Text style={styles.emptyText}>영상이 없어요 😢</Text>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAFAFA" />

      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>toss shorts</Text>
        <Text style={styles.headerSub}>최신 영상</Text>
      </View>

      {/* 2열 그리드 */}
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
    backgroundColor: '#FAFAFA',
  },
  header: {
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 10,
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5E5',
    backgroundColor: '#FAFAFA',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0064FF',
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: SIDE_PADDING,
    paddingTop: 14,
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: COLUMN_GAP,
  },
  card: {
    width: CARD_W,
    backgroundColor: '#FFF',
    borderRadius: 12,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.07,
        shadowRadius: 6,
      },
      android: { elevation: 3 },
    }),
  },
  thumbWrapper: {
    width: CARD_W,
    height: CARD_H,
    backgroundColor: '#DDD',
  },
  thumb: {
    width: '100%',
    height: '100%',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 7,
    right: 7,
    backgroundColor: 'rgba(0,0,0,0.65)',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  durationText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  playOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
  playCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playIcon: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    marginLeft: 3,
  },
  meta: {
    padding: 9,
    gap: 3,
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1A1A1A',
    lineHeight: 17,
  },
  cardAuthor: {
    fontSize: 11,
    color: '#0064FF',
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  statText: {
    fontSize: 10,
    color: '#AAA',
  },
  statDot: {
    fontSize: 10,
    color: '#CCC',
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
    color: '#999',
  },
  emptyContainer: {
    height: 400,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 15,
    color: '#BBB',
  },
});
