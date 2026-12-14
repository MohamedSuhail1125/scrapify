import { useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  TextInput,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

type AccountRole = 'buyer' | 'seller' | 'both' | null;

export default function RegisterScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    phone?: string | string[];
    email?: string | string[];
  }>();
  const phone = Array.isArray(params.phone) ? params.phone[0] : params.phone ?? '';
  const email = Array.isArray(params.email) ? params.email[0] : params.email ?? '';

  const [name, setName] = useState('');
  const [role, setRole] = useState<AccountRole>(null);
  const [agreed, setAgreed] = useState(false);

  const handleNameChange = (value: string) => {
    setName(value.replace(/[^a-zA-Z ]/g, '').replace(/\s{2,}/g, ' ').replace(/^\s+/, ''));
  };

  const handleContinue = () => {
    if (!name.trim()) {
      Alert.alert('Required', 'Please enter your full name.');
      return;
    }
    if (!role) {
      Alert.alert('Required', 'Please select your account role.');
      return;
    }
    if (!agreed) {
      Alert.alert('Required', 'Please accept the Terms and Privacy Policy.');
      return;
    }
    if (!phone || !email) {
      Alert.alert('Verification required', 'Please complete mobile and email verification again.');
      router.replace('/phone');
      return;
    }

    router.replace({
      pathname: '/success',
      params: { name: name.trim(), phone, email, role },
    });
  };

  const renderRole = (
    value: Exclude<AccountRole, null>,
    title: string,
    description: string,
    emoji: string,
  ) => {
    const selected = role === value;
    return (
      <Pressable
        key={value}
        style={[styles.roleCard, selected && styles.selectedRole]}
        onPress={() => setRole(value)}
      >
        <Text style={styles.roleEmoji}>{emoji}</Text>
        <View style={styles.roleContent}>
          <Text style={styles.roleTitle}>{title}</Text>
          <Text style={styles.roleDescription}>{description}</Text>
        </View>
        <View style={[styles.radio, selected && styles.radioSelected]}>
          {selected && <View style={styles.radioDot} />}
        </View>
      </Pressable>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹ Back</Text></Pressable>
      <Text style={styles.brand}>♻ SCRAPIFY</Text>
      <Text style={styles.step}>STEP 4 OF 4</Text>
      <Text style={styles.heading}>Create your account</Text>
      <Text style={styles.subtitle}>Your mobile number and email are verified. Just a few more details!</Text>

      <View style={styles.verifiedCard}>
        <Text style={styles.check}>✓</Text>
        <View style={styles.verifiedContent}>
          <Text style={styles.verifiedTitle}>Mobile verified</Text>
          <Text style={styles.verifiedValue}>+91 {phone}</Text>
        </View>
        <Text style={styles.verifiedLabel}>Verified</Text>
      </View>

      <View style={styles.verifiedCard}>
        <Text style={styles.check}>✓</Text>
        <View style={styles.verifiedContent}>
          <Text style={styles.verifiedTitle}>Email verified</Text>
          <Text style={styles.verifiedValue}>{email}</Text>
        </View>
        <Text style={styles.verifiedLabel}>Verified</Text>
      </View>

      <Text style={styles.sectionTitle}>Personal Information</Text>
      <Text style={styles.label}>Full Name *</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter your full name"
        placeholderTextColor="#9AA69D"
        value={name}
        onChangeText={handleNameChange}
        autoCapitalize="words"
        autoCorrect={false}
        maxLength={80}
      />
      <Text style={styles.helperText}>Enter your name using letters and spaces only.</Text>

      <Text style={styles.sectionTitle}>Select Account Role *</Text>
      <Text style={styles.roleSubtitle}>Choose how you want to use Scrapify.</Text>
      {renderRole('buyer', 'Buyer', 'Discover nearby scrap sellers and purchase materials.', '🛒')}
      {renderRole('seller', 'Seller', 'Post scrap materials and connect with buyers.', '♻️')}
      {renderRole('both', 'Both', 'Buy and sell scrap using the same account.', '🔄')}

      <Pressable style={styles.terms} onPress={() => setAgreed(!agreed)}>
        <View style={[styles.checkbox, agreed && styles.checkboxSelected]}>
          {agreed && <Text style={styles.checkmark}>✓</Text>}
        </View>
        <Text style={styles.termsText}>I agree to Scrapify's Terms of Service and Privacy Policy.</Text>
      </Pressable>

      <Pressable style={styles.button} onPress={handleContinue}>
        <Text style={styles.buttonText}>Create Account →</Text>
      </Pressable>
      <Text style={styles.footer}>Every Scrap Has Value.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F8F2' },
  content: { paddingHorizontal: 24, paddingTop: 55, paddingBottom: 40 },
  back: { fontSize: 17, fontWeight: '700', color: '#176B45' },
  brand: { fontSize: 21, fontWeight: '900', color: '#176B45', letterSpacing: 1.5, marginTop: 30, marginBottom: 25 },
  step: { color: '#34865C', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 10 },
  heading: { fontSize: 29, fontWeight: '900', color: '#173E2D' },
  subtitle: { fontSize: 14, lineHeight: 22, color: '#718078', marginTop: 10, marginBottom: 20 },
  verifiedCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#E5F0E5', borderRadius: 14, padding: 13, marginBottom: 10 },
  check: { color: '#FFFFFF', backgroundColor: '#176B45', overflow: 'hidden', width: 30, height: 30, borderRadius: 15, textAlign: 'center', textAlignVertical: 'center', fontWeight: '900' },
  verifiedContent: { flex: 1 },
  verifiedTitle: { fontSize: 12, fontWeight: '800', color: '#174D36' },
  verifiedValue: { fontSize: 11, color: '#637269', marginTop: 4 },
  verifiedLabel: { fontSize: 10, fontWeight: '800', color: '#176B45' },
  sectionTitle: { fontSize: 17, color: '#244A36', fontWeight: '800', marginTop: 25, marginBottom: 15 },
  label: { fontSize: 13, fontWeight: '700', color: '#365744', marginBottom: 9 },
  input: { height: 54, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE6DC', borderRadius: 13, paddingHorizontal: 15, fontSize: 14, color: '#173E2D' },
  helperText: { fontSize: 11, color: '#89948B', marginTop: 7 },
  roleSubtitle: { fontSize: 12, color: '#718078', marginTop: -7, marginBottom: 8 },
  roleCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE6DC', padding: 14, borderRadius: 15, marginTop: 10 },
  selectedRole: { borderColor: '#176B45', backgroundColor: '#EAF3EB' },
  roleEmoji: { fontSize: 25 },
  roleContent: { flex: 1 },
  roleTitle: { fontSize: 15, fontWeight: '800', color: '#173E2D' },
  roleDescription: { fontSize: 11, color: '#718078', lineHeight: 17, marginTop: 4 },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: '#AAB9AD', justifyContent: 'center', alignItems: 'center' },
  radioSelected: { borderColor: '#176B45' },
  radioDot: { width: 12, height: 12, backgroundColor: '#176B45', borderRadius: 6 },
  terms: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 25 },
  checkbox: { width: 22, height: 22, borderWidth: 1.5, borderColor: '#AAB9AD', borderRadius: 5, justifyContent: 'center', alignItems: 'center' },
  checkboxSelected: { backgroundColor: '#176B45', borderColor: '#176B45' },
  checkmark: { color: '#FFFFFF', fontSize: 15, fontWeight: '900' },
  termsText: { flex: 1, color: '#718078', fontSize: 12, lineHeight: 19 },
  button: { height: 56, backgroundColor: '#176B45', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 28 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  footer: { color: '#89948B', textAlign: 'center', fontSize: 11, marginTop: 25 },
});
