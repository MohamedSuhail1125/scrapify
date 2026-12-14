import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useScrapifyUser, type ScrapifyUser } from '@/context/user-context';

export default function SuccessScreen() {
  const router = useRouter();
  const { setUser } = useScrapifyUser();
  const params = useLocalSearchParams<{
    name?: string | string[];
    phone?: string | string[];
    email?: string | string[];
    role?: string | string[];
  }>();

  const getValue = (value?: string | string[]) => Array.isArray(value) ? value[0] ?? '' : value ?? '';
  const name = getValue(params.name);
  const phone = getValue(params.phone);
  const email = getValue(params.email);
  const role = getValue(params.role).toLowerCase();
  const displayRole = role ? role.charAt(0).toUpperCase() + role.slice(1) : 'Not specified';

  const continueToApp = () => {
    const accountRole = (role === 'buyer' || role === 'seller' || role === 'both') ? role : 'buyer';
    const user: ScrapifyUser = { name, phone, email, role: accountRole };
    setUser(user);
    router.replace('/(tabs)/home');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.brandRow}><Text style={styles.brandIcon}>♻</Text><Text style={styles.brandName}>SCRAPIFY</Text></View>
      <View style={styles.successSection}>
        <View style={styles.outerCircle}><View style={styles.innerCircle}><Text style={styles.checkmark}>✓</Text></View></View>
        <View style={styles.successBadge}><Text style={styles.badgeText}>REGISTRATION COMPLETE</Text></View>
        <Text style={styles.heading}>You're all set!</Text>
        <Text style={styles.subtitle}>Welcome to Scrapify, {name || 'there'}!{'\n'}Your details have been verified successfully.</Text>
      </View>
      <View style={styles.detailsCard}>
        <Text style={styles.cardHeading}>Your Account Details</Text>
        <DetailRow icon="👤" label="Full Name" value={name || '-'} />
        <View style={styles.separator} />
        <DetailRow icon="📱" label="Verified Mobile" value={`+91 ${phone || '-'}`} verified />
        <View style={styles.separator} />
        <DetailRow icon="✉️" label="Verified Email" value={email || '-'} verified />
        <View style={styles.separator} />
        <DetailRow icon="🔄" label="Account Role" value={displayRole} />
      </View>
      <View style={styles.messageCard}>
        <Text style={styles.messageTitle}>Every Scrap Has Value.</Text>
        <Text style={styles.messageDescription}>Start discovering opportunities to buy and sell scrap materials with Scrapify.</Text>
      </View>
      <Pressable style={styles.button} onPress={continueToApp}>
        <Text style={styles.buttonText}>Continue to Scrapify →</Text>
      </Pressable>
      <Text style={styles.footer}>Thank you for joining our recycling community.</Text>
    </ScrollView>
  );
}

function DetailRow({ icon, label, value, verified = false }: { icon: string; label: string; value: string; verified?: boolean }) {
  return (
    <View style={styles.detailRow}>
      <View style={styles.detailIcon}><Text>{icon}</Text></View>
      <View style={styles.detailContent}><Text style={styles.detailLabel}>{label}</Text><Text style={styles.detailValue}>{value}</Text></View>
      {verified && <Text style={styles.verified}>✓ Verified</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F8F2' },
  content: { paddingHorizontal: 24, paddingTop: 55, paddingBottom: 35 },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  brandIcon: { fontSize: 27, color: '#176B45' },
  brandName: { fontSize: 21, fontWeight: '900', color: '#174D36', letterSpacing: 1.8 },
  successSection: { alignItems: 'center', marginTop: 45, marginBottom: 30 },
  outerCircle: { width: 112, height: 112, borderRadius: 56, backgroundColor: '#DDEEDF', justifyContent: 'center', alignItems: 'center' },
  innerCircle: { width: 78, height: 78, borderRadius: 39, backgroundColor: '#176B45', justifyContent: 'center', alignItems: 'center' },
  checkmark: { color: '#FFFFFF', fontSize: 43, fontWeight: '900' },
  successBadge: { backgroundColor: '#E1EFE3', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 20, marginTop: 24 },
  badgeText: { color: '#176B45', fontWeight: '800', fontSize: 10, letterSpacing: 1 },
  heading: { color: '#173E2D', fontSize: 30, fontWeight: '900', marginTop: 18 },
  subtitle: { color: '#718078', fontSize: 14, textAlign: 'center', lineHeight: 23, marginTop: 10 },
  detailsCard: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 19, borderWidth: 1, borderColor: '#E4EBE2' },
  cardHeading: { fontSize: 16, fontWeight: '900', color: '#173E2D', marginBottom: 18 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  detailIcon: { width: 39, height: 39, borderRadius: 12, backgroundColor: '#EDF4ED', justifyContent: 'center', alignItems: 'center' },
  detailContent: { flex: 1 },
  detailLabel: { color: '#89948B', fontSize: 11, marginBottom: 4 },
  detailValue: { color: '#173E2D', fontWeight: '700', fontSize: 13 },
  verified: { color: '#176B45', fontWeight: '800', fontSize: 10 },
  separator: { height: 1, backgroundColor: '#EDF1EC', marginVertical: 5 },
  messageCard: { backgroundColor: '#E5F0E5', padding: 18, borderRadius: 17, marginTop: 20 },
  messageTitle: { color: '#174D36', fontWeight: '900', fontSize: 16 },
  messageDescription: { color: '#637269', fontSize: 12, lineHeight: 19, marginTop: 7 },
  button: { backgroundColor: '#176B45', height: 57, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 25 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  footer: { textAlign: 'center', color: '#89948B', fontSize: 11, marginTop: 20 },
});
