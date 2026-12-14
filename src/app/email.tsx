import { useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Alert,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

export default function EmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ phone?: string | string[] }>();
  const phone = Array.isArray(params.phone) ? params.phone[0] : params.phone ?? '';
  const [email, setEmail] = useState('');

  const handleContinue = () => {
    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!cleanEmail) {
      Alert.alert('Email required', 'Please enter your email address.');
      return;
    }
    if (!emailRegex.test(cleanEmail)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }

    router.push({ pathname: '/email-otp', params: { phone, email: cleanEmail } });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹ Back</Text></Pressable>
      <View style={styles.logo}><Text style={styles.logoIcon}>♻</Text><Text style={styles.logoText}>SCRAPIFY</Text></View>
      <View style={styles.content}>
        <View style={styles.iconBox}><Text style={styles.icon}>✉️</Text></View>
        <Text style={styles.step}>STEP 2 OF 4</Text>
        <Text style={styles.heading}>Enter your email address</Text>
        <Text style={styles.subtitle}>We'll send a verification code to your email to confirm it's yours.</Text>
        <View style={styles.verifiedCard}>
          <Text style={styles.check}>✓</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.verifiedTitle}>Mobile number verified</Text>
            <Text style={styles.verifiedValue}>+91 {phone}</Text>
          </View>
        </View>
        <Text style={styles.label}>Email Address *</Text>
        <TextInput
          style={styles.input}
          placeholder="name@example.com"
          placeholderTextColor="#9AA69D"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          maxLength={254}
        />
        <Text style={styles.helper}>Your email address will be verified before account registration.</Text>
        <Pressable style={styles.button} onPress={handleContinue}>
          <Text style={styles.buttonText}>Send Email OTP →</Text>
        </Pressable>
      </View>
      <Text style={styles.footer}>Every Scrap Has Value.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F8F2', paddingHorizontal: 25, paddingTop: 55, paddingBottom: 25 },
  back: { color: '#176B45', fontSize: 17, fontWeight: '700' },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 35 },
  logoIcon: { fontSize: 26 },
  logoText: { fontSize: 20, fontWeight: '900', color: '#174D36', letterSpacing: 1.5 },
  content: { flex: 1, justifyContent: 'center' },
  iconBox: { width: 65, height: 65, borderRadius: 20, backgroundColor: '#E5F0E5', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  icon: { fontSize: 30 },
  step: { color: '#34865C', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 12 },
  heading: { fontSize: 29, lineHeight: 37, fontWeight: '900', color: '#173E2D' },
  subtitle: { fontSize: 14, lineHeight: 22, color: '#718078', marginTop: 12, marginBottom: 24 },
  verifiedCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#E5F0E5', padding: 14, borderRadius: 14, marginBottom: 26 },
  check: { backgroundColor: '#176B45', color: '#FFFFFF', overflow: 'hidden', borderRadius: 15, width: 30, height: 30, textAlign: 'center', textAlignVertical: 'center', fontWeight: '900' },
  verifiedTitle: { color: '#174D36', fontSize: 12, fontWeight: '800' },
  verifiedValue: { color: '#637269', fontSize: 12, marginTop: 4 },
  label: { fontSize: 14, fontWeight: '700', color: '#365744', marginBottom: 10 },
  input: { height: 56, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE6DC', borderRadius: 13, paddingHorizontal: 15, fontSize: 15, color: '#173E2D' },
  helper: { color: '#89948B', fontSize: 11, lineHeight: 17, marginTop: 10 },
  button: { height: 57, backgroundColor: '#176B45', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 30 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  footer: { color: '#89948B', textAlign: 'center', fontSize: 12, marginTop: 20 },
});
