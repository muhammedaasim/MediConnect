import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Button, Card, EmptyState, SegmentedControl, theme } from '../components/UI';
import { getTips } from '../services/localDb';
import { sendPromoDemo } from '../services/notifications';

const articleArt = [
  { icon: 'nutrition-outline', colors: ['#E7F5D7', '#B8DB8C'], tint: '#3E7B3A' },
  { icon: 'water-outline', colors: ['#D7F1F6', '#9AD7E2'], tint: '#168499' },
  { icon: 'moon-outline', colors: ['#E6E0F7', '#C7B8EB'], tint: '#6E58A6' },
  { icon: 'fitness-outline', colors: ['#FCE6DB', '#F3BFA4'], tint: '#C45A2A' },
];

export default function TipsScreen() {
  const [tips, setTips] = useState([]);
  const [tab, setTab] = useState('tips');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadTips = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      setTips(await getTips());
    } catch (loadError) {
      setError('Health tips could not be loaded. Check device storage and retry.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadTips(); }, [loadTips]);

  const testPromotionNotification = async () => {
    try {
      const id = await sendPromoDemo();
      if (!id) Alert.alert('Notification unavailable', 'Allow notifications on a supported mobile device to test this demonstration.');
    } catch (error) {
      Alert.alert('Notification unavailable', 'The demonstration alert could not be scheduled on this device.');
    }
  };

  return (
    <View style={styles.page}>
      <SegmentedControl
        options={[{ label: 'Health Tips', value: 'tips' }, { label: 'Promotions', value: 'promotions' }]}
        value={tab}
        onChange={setTab}
      />
      {tab === 'tips' ? (
        <FlatList
          style={{ marginTop: 12 }}
          data={tips}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={loadTips} tintColor={theme.primary} />}
          ListEmptyComponent={error
            ? <EmptyState icon="alert-circle-outline" title="Tips unavailable" message={error} />
            : <EmptyState icon="leaf-outline" title="No health tips available" />}
          renderItem={({ item, index }) => {
            const art = articleArt[index % articleArt.length];
            return (
              <Card style={styles.article}>
                <LinearGradient colors={art.colors} style={styles.art}>
                  <Ionicons name={art.icon} size={38} color={art.tint} />
                </LinearGradient>
                <View style={styles.articleCopy}>
                  <Text style={styles.category}>{item.category}</Text>
                  <Text style={styles.title}>{item.title}</Text>
                  <Text style={styles.body} numberOfLines={3}>{item.body}</Text>
                </View>
              </Card>
            );
          }}
        />
      ) : (
        <View style={styles.promoContent}>
          <Card style={styles.promo}>
            <LinearGradient colors={['#DDF4F2', '#B6E4E2']} style={styles.promoArt}>
              <Ionicons name="pricetag-outline" size={35} color={theme.primary} />
            </LinearGradient>
            <Text style={styles.promoLabel}>DEMONSTRATION ONLY</Text>
            <Text style={styles.title}>Promotion preview</Text>
            <Text style={styles.body}>No real healthcare offers are connected to the current app data model.</Text>
            <Button title="Test demo notification" variant="outline" onPress={testPromotionNotification} />
          </Card>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.bg, padding: 16 },
  list: { paddingBottom: 20 },
  article: { padding: 10, flexDirection: 'row', alignItems: 'center', marginBottom: 9 },
  art: { width: 92, height: 94, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  articleCopy: { flex: 1, marginLeft: 12 },
  category: { color: theme.primary, fontSize: 9, fontWeight: '800', textTransform: 'uppercase' },
  title: { color: theme.navy, fontSize: 13, fontWeight: '800', marginTop: 4 },
  body: { color: theme.muted, fontSize: 10, lineHeight: 15, marginTop: 4 },
  promoContent: { flex: 1, justifyContent: 'center' },
  promo: { padding: 14 },
  promoArt: { height: 124, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  promoLabel: { color: theme.warning, fontSize: 9, fontWeight: '900', marginTop: 12 },
});
