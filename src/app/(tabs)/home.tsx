import { useScrapifyUser } from '@/context/user-context';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Mode = 'buyer' | 'seller';

const categories = [
  { name: 'Metal', icon: '♻️' },
  { name: 'Paper', icon: '▤' },
  { name: 'Plastic', icon: '▧' },
  { name: 'E-waste', icon: '⌁' },
];

const buyerListings = [
  { id: '1', title: 'Copper Wire Scrap', category: 'Metal', quantity: 'Approx. 25 kg', distance: '3.2 km away', icon: '🔌' },
  { id: '2', title: 'Cardboard Scrap', category: 'Paper', quantity: 'Approx. 50 kg', distance: '5.4 km away', icon: '📦' },
  { id: '3', title: 'Plastic Bottles', category: 'Plastic', quantity: 'Approx. 30 kg', distance: '7.1 km away', icon: '🧴' },
];

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useScrapifyUser();
  const [mode, setMode] = useState<Mode>(user?.role === 'seller' ? 'seller' : 'buyer');
  const [isSwitching, setIsSwitching] = useState(false);
  const switchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    if (user?.role) setMode(user.role === 'seller' ? 'seller' : 'buyer');
  }, [user?.role]);

  useEffect(() => () => {
    if (switchTimer.current) clearTimeout(switchTimer.current);
  }, []);

  const switchMode = (nextMode: Mode) => {
    if (nextMode === mode || isSwitching) return;
    setIsSwitching(true);
    switchTimer.current = setTimeout(() => {
      setMode(nextMode);
      setIsSwitching(false);
      setSearch('');
      setSelectedCategory('All');
    }, 650);
  };
  const handlePostScrap = () => {
    router.push('/post-scrap');
  };
  const filteredListings = buyerListings.filter((item) => {
    const categoryMatch = selectedCategory === 'All' || item.category === selectedCategory;
    const searchMatch = item.title.toLowerCase().includes(search.toLowerCase()) || item.category.toLowerCase().includes(search.toLowerCase());
    return categoryMatch && searchMatch;
  });

  const greetingName = user?.name?.trim() || 'there';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.brandContainer}>
            <Text style={styles.logo}>♻</Text>
            <View><Text style={styles.brandName}>SCRAPIFY</Text><Text style={styles.brandSubtitle}>Every Scrap Has Value.</Text></View>
          </View>
          <Pressable style={styles.notificationButton} onPress={() => Alert.alert('Notifications', 'Your notifications will appear here.')}>
            <Text style={styles.notificationIcon}>🔔</Text>
          </Pressable>
        </View>

        {/* Buyer / Seller mode switch: available for every account role */}
        <View style={styles.modeSwitch}>
          <Pressable style={[styles.modeOption, mode === 'buyer' && styles.modeOptionActive]} onPress={() => switchMode('buyer')}>
            <Text style={[styles.modeOptionText, mode === 'buyer' && styles.modeOptionTextActive]}>🛒  BUYER</Text>
          </Pressable>
          <Pressable style={[styles.modeOption, mode === 'seller' && styles.modeOptionActive]} onPress={() => switchMode('seller')}>
            <Text style={[styles.modeOptionText, mode === 'seller' && styles.modeOptionTextActive]}>♻  SELLER</Text>
          </Pressable>
        </View>

        <View style={styles.greeting}>
          <Text style={styles.greetingTitle}>Hello, {greetingName} 👋</Text>
          <Text style={styles.greetingSubtitle}>{mode === 'seller' ? 'Ready to turn unused things into value?' : 'Discover scrap. Find value. Buy smart.'}</Text>
        </View>

        {mode === 'seller' ? (
          <View>
            <View style={styles.sellerBanner}>
              <View style={styles.bannerContent}>
                <Text style={styles.bannerBadge}>SELLER MODE</Text>
                <Text style={styles.bannerHeading}>Clutter out.</Text>
                <Text style={styles.bannerHighlight}>Cash in.</Text>
                <Text style={styles.bannerDescription}>Local buyers. Real inspections. No listing fee.</Text>
              </View>
              <View style={styles.bannerArrow}><Text style={styles.arrowText}>↗</Text></View>
            </View>

            <Pressable style={styles.postButton} onPress={handlePostScrap}>
              <Text style={styles.postButtonText}>＋  Post scrap</Text>
            </Pressable>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>What are you selling?</Text>
              <View style={styles.categoryContainer}>
                {categories.map((category) => (
                  <Pressable key={category.name} style={styles.sellerCategoryCard} onPress={() => Alert.alert(category.name, 'You can choose this category when posting scrap.')}>
                    <Text style={styles.sellerCategoryIcon}>{category.icon}</Text>
                    <Text style={styles.sellerCategoryName}>{category.name}</Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Your latest post</Text>
              <View style={styles.latestPost}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.latestPostTitle}>New scrap post · SC-00125</Text>
                  <Text style={styles.latestPostSubtitle}>Published just now · Waiting for nearby buyers</Text>
                </View>
                <Pressable style={styles.editButton} onPress={() => Alert.alert('Edit Listing', 'Edit Listing will be developed next.')}>
                  <Text style={styles.editButtonText}>✎ Edit</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : (
          <View>
            <View style={styles.searchContainer}>
              <Text style={styles.searchIcon}>⌕</Text>
              <TextInput style={styles.searchInput} placeholder="Search scrap materials..." placeholderTextColor="#929E95" value={search} onChangeText={setSearch} />
            </View>

            <View style={styles.buyerBanner}>
              <Text style={styles.bannerBadge}>BUYER MODE</Text>
              <Text style={styles.buyerBannerHeading}>Discover scrap.</Text>
              <Text style={styles.buyerBannerHighlight}>Find value.</Text>
              <Text style={styles.bannerDescription}>Explore nearby sellers and discover materials available for purchase.</Text>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Browse Categories</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.buyerCategoryList}>
                {['All', ...categories.map((item) => item.name)].map((category) => (
                  <Pressable key={category} style={[styles.categoryChip, selectedCategory === category && styles.categoryChipActive]} onPress={() => setSelectedCategory(category)}>
                    <Text style={[styles.categoryChipText, selectedCategory === category && styles.categoryChipTextActive]}>{category}</Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Nearby Scrap Listings</Text>
              {filteredListings.length ? filteredListings.map((item) => (
                <Pressable key={item.id} style={styles.buyerListing} onPress={() => Alert.alert(item.title, 'Scrap details will be developed next.')}>
                  <View style={styles.buyerListingImage}><Text style={styles.buyerListingEmoji}>{item.icon}</Text></View>
                  <View style={styles.buyerListingInfo}>
                    <Text style={styles.listingCategory}>{item.category}</Text>
                    <Text style={styles.buyerListingTitle}>{item.title}</Text>
                    <Text style={styles.listingMeta}>{item.quantity}</Text>
                    <Text style={styles.listingMeta}>📍 {item.distance}</Text>
                  </View>
                  <Text style={styles.listingArrow}>›</Text>
                </Pressable>
              )) : (
                <View style={styles.emptyCard}><Text style={styles.listingMeta}>No matching scrap listings found.</Text></View>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      {/* Animated loader overlay shown briefly during Buyer/Seller switch */}
      <Modal visible={isSwitching} transparent animationType="fade" statusBarTranslucent>
        <View style={styles.loaderBackdrop}>
          <View style={styles.loaderCard}>
            <ActivityIndicator size="large" color="#176B45" />
            <Text style={styles.loaderTitle}>Switching mode</Text>
            <Text style={styles.loaderSubtitle}>Opening {mode === 'buyer' ? 'Seller' : 'Buyer'} dashboard...</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F8F2' },
  scrollContent: { paddingHorizontal: 18, paddingTop: 48, paddingBottom: 25 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  brandContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logo: { fontSize: 26, color: '#176B45' },
  brandName: { color: '#176B45', fontSize: 20, fontWeight: '900', letterSpacing: 0.7 },
  brandSubtitle: { color: '#89948B', fontSize: 10, marginTop: 2 },
  notificationButton: { width: 42, height: 42, borderRadius: 13, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E3EAE1' },
  notificationIcon: { fontSize: 19 },
  modeSwitch: { flexDirection: 'row', backgroundColor: '#E5ECE4', padding: 4, borderRadius: 14, marginBottom: 22 },
  modeOption: { flex: 1, minHeight: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 11 },
  modeOptionActive: { backgroundColor: '#176B45', elevation: 2 },
  modeOptionText: { color: '#637269', fontSize: 11, fontWeight: '900', letterSpacing: 0.4 },
  modeOptionTextActive: { color: '#FFFFFF' },
  greeting: { marginBottom: 23 },
  greetingTitle: { color: '#173E2D', fontSize: 23, fontWeight: '900' },
  greetingSubtitle: { color: '#718078', fontSize: 12, marginTop: 6 },
  sellerBanner: { backgroundColor: '#075C43', minHeight: 139, borderRadius: 19, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', overflow: 'hidden', marginBottom: 15 },
  bannerContent: { flex: 1 },
  bannerBadge: { color: '#FFFFFF', backgroundColor: '#24765E', overflow: 'hidden', alignSelf: 'flex-start', borderRadius: 15, paddingHorizontal: 10, paddingVertical: 6, fontSize: 9, fontWeight: '800', marginBottom: 12 },
  bannerHeading: { color: '#FFFFFF', fontSize: 21, fontWeight: '900', lineHeight: 25 },
  bannerHighlight: { color: '#D9F05C', fontSize: 21, fontWeight: '900', lineHeight: 25 },
  bannerDescription: { color: '#D5E8DE', fontSize: 10, marginTop: 9, lineHeight: 16 },
  bannerArrow: { backgroundColor: '#D9F05C', width: 43, height: 53, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginLeft: 8 },
  arrowText: { color: '#075C43', fontSize: 31, fontWeight: '900' },
  postButton: { height: 54, backgroundColor: '#087151', borderRadius: 13, justifyContent: 'center', alignItems: 'center', marginBottom: 25 },
  postButtonText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800' },
  section: { marginBottom: 23 },
  sectionTitle: { color: '#173E2D', fontSize: 14, fontWeight: '900', marginBottom: 13 },
  categoryContainer: { flexDirection: 'row', gap: 8 },
  sellerCategoryCard: { flex: 1, height: 82, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E3EAE1', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  sellerCategoryIcon: { fontSize: 21, color: '#176B45', marginBottom: 8 },
  sellerCategoryName: { color: '#243E30', fontSize: 10, fontWeight: '700' },
  latestPost: { minHeight: 68, backgroundColor: '#DDF0E2', borderRadius: 14, padding: 12, flexDirection: 'row', alignItems: 'center' },
  latestPostTitle: { color: '#173E2D', fontSize: 11, fontWeight: '900' },
  latestPostSubtitle: { color: '#718078', fontSize: 9, marginTop: 7 },
  editButton: { backgroundColor: '#F0F8F1', borderRadius: 20, paddingHorizontal: 11, paddingVertical: 8, marginLeft: 7 },
  editButtonText: { color: '#176B45', fontSize: 10, fontWeight: '800' },
  searchContainer: { height: 52, flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 13, borderWidth: 1, borderColor: '#E3EAE1', paddingHorizontal: 14, marginBottom: 20 },
  searchIcon: { fontSize: 24, color: '#176B45', marginRight: 8 },
  searchInput: { flex: 1, color: '#173E2D', fontSize: 13 },
  buyerBanner: { backgroundColor: '#075C43', borderRadius: 19, padding: 18, marginBottom: 24 },
  buyerBannerHeading: { color: '#FFFFFF', fontSize: 23, fontWeight: '900', marginTop: 6 },
  buyerBannerHighlight: { color: '#D9F05C', fontSize: 23, fontWeight: '900' },
  buyerCategoryList: { gap: 8, paddingBottom: 4 },
  categoryChip: { paddingVertical: 10, paddingHorizontal: 16, backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 1, borderColor: '#E3EAE1' },
  categoryChipActive: { backgroundColor: '#176B45', borderColor: '#176B45' },
  categoryChipText: { color: '#637269', fontSize: 11, fontWeight: '700' },
  categoryChipTextActive: { color: '#FFFFFF' },
  buyerListing: { flexDirection: 'row', backgroundColor: '#FFFFFF', padding: 11, borderRadius: 15, marginBottom: 11, alignItems: 'center', borderWidth: 1, borderColor: '#E5ECE3' },
  buyerListingImage: { width: 69, height: 73, backgroundColor: '#EAF2E9', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  buyerListingEmoji: { fontSize: 31 },
  buyerListingInfo: { flex: 1, marginLeft: 12 },
  listingCategory: { color: '#34865C', fontSize: 10, fontWeight: '800' },
  buyerListingTitle: { color: '#173E2D', fontSize: 13, fontWeight: '800', marginTop: 4 },
  listingMeta: { color: '#89948B', fontSize: 10, marginTop: 5 },
  listingArrow: { color: '#176B45', fontSize: 23 },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 20, alignItems: 'center' },
  loaderBackdrop: { flex: 1, backgroundColor: 'rgba(16, 39, 27, 0.28)', justifyContent: 'center', alignItems: 'center', padding: 25 },
  loaderCard: { width: '78%', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 25, alignItems: 'center', elevation: 8 },
  loaderTitle: { color: '#173E2D', fontSize: 16, fontWeight: '900', marginTop: 15 },
  loaderSubtitle: { color: '#718078', fontSize: 12, marginTop: 6, textAlign: 'center' },
});
