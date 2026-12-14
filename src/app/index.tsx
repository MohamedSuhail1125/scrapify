
import { useRouter } from 'expo-router';
import {
  Alert,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function Index() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Scrapify Logo */}
      <View style={styles.logoRow}>
        <View style={styles.logoIcon}>
          <Text style={styles.recycleIcon}>♻</Text>
        </View>

        <Text style={styles.logoText}>SCRAPIFY</Text>
      </View>

      {/* Welcome Section */}
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>
          THE SMART SCRAP MARKETPLACE
        </Text>

        <Text style={styles.heading}>
          Every scrap{'\n'}has value.
        </Text>

        <Text style={styles.description}>
          Buy and sell scrap materials easily.
          Connect with nearby buyers and give
          reusable materials a new life.
        </Text>

        {/* Scrap Categories Illustration */}
        <View style={styles.visualCard}>
          <Text style={styles.visualTitle}>
            Waste less. Value more.
          </Text>

          <View style={styles.materials}>
            <Text style={styles.material}>📦</Text>
            <Text style={styles.material}>🧴</Text>
            <Text style={styles.material}>🔩</Text>
            <Text style={styles.material}>📄</Text>
          </View>

          <Text style={styles.visualDescription}>
            Paper • Plastic • Metal • More
          </Text>
        </View>
      </View>

      {/* Navigation Buttons */}
      <View style={styles.actions}>
        <Pressable
          style={styles.primaryButton}
          onPress={() => router.push('/phone')}
        >
          <Text style={styles.primaryButtonText}>
            Get Started →
          </Text>
        </Pressable>

        <Pressable
          style={styles.secondaryButton}
          onPress={() =>
            Alert.alert(
              'Scrapify',
              'Sign In screen will be available soon.'
            )
          }
        >
          <Text style={styles.secondaryButtonText}>
            Already have an account? Sign In
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          One account. Buyer or Seller. Switch anytime.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F8F2',
    paddingHorizontal: 26,
    paddingTop: 55,
    paddingBottom: 24,
  },

  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  logoIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#176B45',
    alignItems: 'center',
    justifyContent: 'center',
  },

  recycleIcon: {
    color: '#FFFFFF',
    fontSize: 27,
  },

  logoText: {
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 2,
    color: '#174D36',
  },

  hero: {
    flex: 1,
    justifyContent: 'center',
  },

  eyebrow: {
    color: '#34865C',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.8,
    marginBottom: 16,
  },

  heading: {
    color: '#173E2D',
    fontSize: 45,
    lineHeight: 52,
    fontWeight: '900',
  },

  description: {
    color: '#637269',
    fontSize: 15,
    lineHeight: 24,
    marginTop: 18,
    maxWidth: 310,
  },

  visualCard: {
    backgroundColor: '#E5F0E5',
    borderRadius: 24,
    padding: 22,
    marginTop: 30,
  },

  visualTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#174D36',
  },

  materials: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
  },

  material: {
    backgroundColor: '#FFFFFF',
    width: 54,
    height: 54,
    borderRadius: 17,
    textAlign: 'center',
    textAlignVertical: 'center',
    fontSize: 27,
    overflow: 'hidden',
    paddingTop: 11,
  },

  visualDescription: {
    color: '#637269',
    fontSize: 12,
    marginTop: 14,
  },

  actions: {
    gap: 14,
  },

  primaryButton: {
    backgroundColor: '#176B45',
    height: 58,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
  },

  secondaryButton: {
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },

  secondaryButtonText: {
    color: '#176B45',
    fontSize: 14,
    fontWeight: '700',
  },

  footer: {
    color: '#89948B',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 5,
  },
});
