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

export default function EmailOtpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    phone?: string | string[];
    email?: string | string[];
  }>();
  const phone = Array.isArray(params.phone) ? params.phone[0] : params.phone ?? '';
  const email = Array.isArray(params.email) ? params.email[0] : params.email ?? '';
  const [otp, setOtp] = useState('');

  const handleVerify = () => {
    if (otp.length !== 6) {
      Alert.alert('Invalid OTP', 'Please enter all six digits.');
      return;
    }
    if (otp !== '654321') {
      Alert.alert('Incorrect OTP', 'Please enter the correct demo email OTP.');
      return;
    }

    router.push({ pathname: '/register', params: { phone, email } });
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Pressable onPress={() => router.back()}><Text style={styles.back}>‹ Back</Text></Pressable>
      <View style={styles.logo}><Text style={styles.logoIcon}>♻</Text><Text style={styles.logoText}>SCRAPIFY</Text></View>
      <View style={styles.content}>
        <View style={styles.iconBox}><Text style={styles.icon}>📩</Text></View>
        <Text style={styles.step}>STEP 3 OF 4</Text>
        <Text style={styles.heading}>Verify your email</Text>
        <Text style={styles.subtitle}>Enter the six-digit verification code sent to:</Text>
        <Text style={styles.email}>{email}</Text>
        <Text style={styles.label}>Email Verification Code *</Text>
        <TextInput
          style={styles.otpInput}
          placeholder="Enter 6-digit OTP"
          placeholderTextColor="#9AA69D"
          keyboardType="number-pad"
          maxLength={6}
          value={otp}
          onChangeText={(value) => setOtp(value.replace(/\D/g, '').slice(0, 6))}
        />
        <Text style={styles.demoText}>Prototype testing email OTP: 654321</Text>
        <Pressable style={styles.button} onPress={handleVerify}>
          <Text style={styles.buttonText}>Verify Email & Continue →</Text>
        </Pressable>
        <Pressable onPress={() => Alert.alert('Demo Email OTP', 'Use 654321 for this prototype.') }>
          <Text style={styles.resend}>Didn't receive the code? Resend OTP</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F8F2', paddingHorizontal: 25, paddingTop: 55 },
  back: { color: '#176B45', fontSize: 17, fontWeight: '700' },
  logo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 35 },
  logoIcon: { fontSize: 26 },
  logoText: { fontSize: 20, fontWeight: '900', color: '#174D36', letterSpacing: 1.5 },
  content: { flex: 1, justifyContent: 'center', paddingBottom: 45 },
  iconBox: { width: 65, height: 65, borderRadius: 20, backgroundColor: '#E5F0E5', justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  icon: { fontSize: 30 },
  step: { color: '#34865C', fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 12 },
  heading: { fontSize: 29, fontWeight: '900', color: '#173E2D' },
  subtitle: { fontSize: 14, lineHeight: 22, color: '#718078', marginTop: 12 },
  email: { color: '#176B45', fontSize: 15, fontWeight: '800', marginTop: 7, marginBottom: 28 },
  label: { fontSize: 14, fontWeight: '700', color: '#365744', marginBottom: 10 },
  otpInput: { height: 60, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#DCE6DC', borderRadius: 14, textAlign: 'center', letterSpacing: 9, fontSize: 22, fontWeight: '800', color: '#173E2D' },
  demoText: { color: '#89948B', fontSize: 12, marginTop: 12 },
  button: { height: 57, backgroundColor: '#176B45', borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 30 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  resend: { color: '#176B45', fontSize: 13, textAlign: 'center', fontWeight: '700', marginTop: 25 },
});
