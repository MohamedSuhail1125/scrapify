import { useState } from 'react';
import { Alert, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useScrapifyUser } from '@/context/user-context';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, clearUser } = useScrapifyUser();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  const name = user?.name?.trim() || 'Scrapify User';
  const phone = user?.phone ? `+91 ${user.phone}` : 'Not available';
  const email = user?.email || 'Not available';
  const role = user?.role === 'both' ? 'Buyer & Seller' : user?.role === 'buyer' ? 'Buyer' : 'Seller';
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || 'U';

  const comingSoon = (feature: string) => Alert.alert(feature, `${feature} will be connected in a future development step.`);

  const logout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout from Scrapify?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: () => { clearUser(); router.replace('/'); } },
    ]);
  };

  const MenuItem = ({ icon, title, subtitle, onPress }: { icon: string; title: string; subtitle: string; onPress: () => void }) => (
    <Pressable style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuIcon}><Text style={styles.menuEmoji}>{icon}</Text></View>
      <View style={styles.menuContent}><Text style={styles.menuTitle}>{title}</Text><Text style={styles.menuSubtitle}>{subtitle}</Text></View>
      <Text style={styles.menuArrow}>›</Text>
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View><Text style={styles.brand}>SCRAPIFY</Text><Text style={styles.heading}>My Profile</Text><Text style={styles.subtitle}>Manage your account and preferences.</Text></View>
          <View style={styles.headerIcon}><Text style={styles.headerEmoji}>⚙</Text></View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{initials}</Text></View>
          <View style={styles.profileInfo}><Text style={styles.profileName}>{name}</Text><Text style={styles.profileRole}>{role} Account</Text><View style={styles.memberBadge}><Text style={styles.memberBadgeText}>♻ SCRAPIFY MEMBER</Text></View></View>
          <Pressable style={styles.editButton} onPress={() => comingSoon('Edit Profile')}><Text style={styles.editButtonText}>✎ Edit</Text></Pressable>
        </View>

        <Text style={styles.sectionTitle}>Personal Information</Text>
        <View style={styles.detailsCard}>
          <View style={styles.detailRow}><View style={styles.detailIcon}><Text>📱</Text></View><View style={styles.detailContent}><Text style={styles.detailLabel}>Mobile Number</Text><Text style={styles.detailValue}>{phone}</Text></View><Text style={styles.verified}>✓ Verified</Text></View>
          <View style={styles.divider} />
          <View style={styles.detailRow}><View style={styles.detailIcon}><Text>✉️</Text></View><View style={styles.detailContent}><Text style={styles.detailLabel}>Email Address</Text><Text style={styles.detailValue}>{email}</Text></View><Text style={styles.verified}>✓ Verified</Text></View>
          <View style={styles.divider} />
          <View style={styles.detailRow}><View style={styles.detailIcon}><Text>🔄</Text></View><View style={styles.detailContent}><Text style={styles.detailLabel}>Account Type</Text><Text style={styles.detailValue}>{role}</Text></View></View>
        </View>

        <Text style={styles.sectionTitle}>My Activity</Text>
        <View style={styles.menuCard}>
          <MenuItem icon="📦" title="My Posted Scraps" subtitle="View and manage your scrap listings" onPress={() => comingSoon('My Posted Scraps')} />
          <View style={styles.divider} />
          <MenuItem icon="📋" title="Inspection Requests" subtitle="Manage buyer visit requests" onPress={() => router.navigate('/(tabs)/requests')} />
          <View style={styles.divider} />
          <MenuItem icon="🕒" title="Transaction History" subtitle="View completed and cancelled deals" onPress={() => router.navigate('/(tabs)/history')} />
        </View>

        <Text style={styles.sectionTitle}>Preferences</Text>
        <View style={styles.menuCard}>
          <Pressable style={styles.menuItem} onPress={() => setNotificationsEnabled((current) => !current)}>
            <View style={styles.menuIcon}><Text style={styles.menuEmoji}>🔔</Text></View>
            <View style={styles.menuContent}><Text style={styles.menuTitle}>Notifications</Text><Text style={styles.menuSubtitle}>Inspection and account updates</Text></View>
            <View style={[styles.switchTrack, notificationsEnabled && styles.switchActive]}><View style={[styles.switchCircle, notificationsEnabled && styles.switchCircleActive]} /></View>
          </Pressable>
          <View style={styles.divider} />
          <MenuItem icon="⚙️" title="Account Settings" subtitle="Manage your account preferences" onPress={() => comingSoon('Account Settings')} />
        </View>

        <Text style={styles.sectionTitle}>Support</Text>
        <View style={styles.menuCard}>
          <MenuItem icon="❓" title="Help & Support" subtitle="Get assistance with Scrapify" onPress={() => comingSoon('Help & Support')} />
          <View style={styles.divider} />
          <MenuItem icon="📄" title="Terms & Privacy" subtitle="Read terms and privacy policy" onPress={() => comingSoon('Terms & Privacy')} />
        </View>

        <Pressable style={styles.logoutButton} onPress={logout}><Text style={styles.logoutIcon}>↪</Text><Text style={styles.logoutText}>Logout</Text></Pressable>
        <Text style={styles.footer}>SCRAPIFY · Every Scrap Has Value.</Text>
        <Text style={styles.version}>Version 1.0.0</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F8F2' },
  content: { paddingHorizontal: 18, paddingTop: 50, paddingBottom: 35 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  brand: { color: '#176B45', fontSize: 14, fontWeight: '900', letterSpacing: 1.5, marginBottom: 10 },
  heading: { color: '#173E2D', fontSize: 24, fontWeight: '900' },
  subtitle: { color: '#718078', fontSize: 12, marginTop: 6 },
  headerIcon: { width: 45, height: 45, backgroundColor: '#E5F0E5', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  headerEmoji: { fontSize: 22, color: '#176B45' },
  profileCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E4EBE2', marginBottom: 27 },
  avatar: { width: 57, height: 57, backgroundColor: '#176B45', borderRadius: 29, justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
  profileInfo: { flex: 1, marginLeft: 12 },
  profileName: { color: '#173E2D', fontSize: 15, fontWeight: '900' },
  profileRole: { color: '#718078', fontSize: 11, marginTop: 5 },
  memberBadge: { alignSelf: 'flex-start', backgroundColor: '#E5F0E5', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 12, marginTop: 7 },
  memberBadgeText: { color: '#176B45', fontSize: 8, fontWeight: '900' },
  editButton: { paddingHorizontal: 10, paddingVertical: 8, backgroundColor: '#EAF2E9', borderRadius: 9 },
  editButtonText: { color: '#176B45', fontSize: 10, fontWeight: '800' },
  sectionTitle: { color: '#173E2D', fontSize: 16, fontWeight: '900', marginBottom: 13, marginTop: 3 },
  detailsCard: { backgroundColor: '#FFFFFF', borderRadius: 17, paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1, borderColor: '#E4EBE2', marginBottom: 26 },
  detailRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13, gap: 11 },
  detailIcon: { width: 39, height: 39, backgroundColor: '#EAF2E9', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  detailContent: { flex: 1 },
  detailLabel: { color: '#89948B', fontSize: 10, marginBottom: 5 },
  detailValue: { color: '#173E2D', fontSize: 12, fontWeight: '700' },
  verified: { color: '#176B45', fontSize: 9, fontWeight: '900' },
  divider: { height: 1, backgroundColor: '#EDF1EC' },
  menuCard: { backgroundColor: '#FFFFFF', borderRadius: 17, paddingHorizontal: 13, borderWidth: 1, borderColor: '#E4EBE2', marginBottom: 26 },
  menuItem: { flexDirection: 'row', alignItems: 'center', minHeight: 69, gap: 12 },
  menuIcon: { width: 39, height: 39, backgroundColor: '#EAF2E9', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  menuEmoji: { fontSize: 19 },
  menuContent: { flex: 1 },
  menuTitle: { color: '#173E2D', fontSize: 12, fontWeight: '800' },
  menuSubtitle: { color: '#89948B', fontSize: 10, marginTop: 5 },
  menuArrow: { color: '#89948B', fontSize: 23 },
  switchTrack: { width: 39, height: 22, borderRadius: 12, backgroundColor: '#D9DFD9', justifyContent: 'center', paddingHorizontal: 3 },
  switchActive: { backgroundColor: '#176B45', alignItems: 'flex-end' },
  switchCircle: { width: 16, height: 16, borderRadius: 9, backgroundColor: '#FFFFFF' },
  switchCircleActive: { backgroundColor: '#D9F05C' },
  logoutButton: { height: 53, backgroundColor: '#FCECEA', borderRadius: 13, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 9 },
  logoutIcon: { color: '#C4493F', fontSize: 20 },
  logoutText: { color: '#C4493F', fontSize: 14, fontWeight: '900' },
  footer: { color: '#718078', fontSize: 11, textAlign: 'center', marginTop: 25 },
  version: { color: '#A0AAA2', fontSize: 10, textAlign: 'center', marginTop: 7 },
});
