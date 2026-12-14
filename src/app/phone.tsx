
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Alert,
    Pressable,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

export default function PhoneScreen() {
    const router = useRouter();
    const [mobile, setMobile] = useState('');

    const handleContinue = () => {
        if (!/^[6-9]\d{9}$/.test(mobile)) {
            Alert.alert(
                'Invalid Phone Number',
                'Please enter correct phone number.'
            );
            return;
        }

        router.push({
            pathname: '/otp',
            params: { phone: mobile },
        });
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <Pressable onPress={() => router.back()}>
                <Text style={styles.back}>‹ Back</Text>
            </Pressable>

            <View style={styles.logo}>
                <Text style={styles.logoIcon}>♻</Text>
                <Text style={styles.logoText}>SCRAPIFY</Text>
            </View>

            <View style={styles.content}>
                <View style={styles.iconBox}>
                    <Text style={styles.phoneIcon}>📱</Text>
                </View>

                <Text style={styles.heading}>Enter your mobile number</Text>

                <Text style={styles.subtitle}>
                    We'll send you a verification code to confirm your number.
                </Text>

                <Text style={styles.label}>Mobile Number *</Text>

                <View style={styles.phoneRow}>
                    <View style={styles.countryCode}>
                        <Text style={styles.countryText}>🇮🇳 +91</Text>
                    </View>

                    <TextInput
                        style={styles.input}
                        placeholder="10-digit mobile number"
                        placeholderTextColor="#9AA69D"
                        keyboardType="number-pad"
                        maxLength={10}
                        value={mobile}
                        onChangeText={(value) =>
                            setMobile(value.replace(/\D/g, '').slice(0, 10))
                        }
                    />
                </View>

                <Text style={styles.helper}>
                    Your mobile number will be used for secure login.
                </Text>

                <Pressable
                    style={styles.button}
                    onPress={handleContinue}
                >
                    <Text style={styles.buttonText}>Continue →</Text>
                </Pressable>

                <Text style={styles.footer}>
                    Every Scrap Has Value.
                </Text>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F8F2',
        paddingHorizontal: 25,
        paddingTop: 55,
        paddingBottom: 25,
    },
    back: {
        color: '#176B45',
        fontSize: 17,
        fontWeight: '700',
    },
    logo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 35,
        gap: 8,
    },
    logoIcon: {
        fontSize: 26,
    },
    logoText: {
        fontSize: 20,
        fontWeight: '900',
        color: '#174D36',
        letterSpacing: 1.5,
    },
    content: {
        flex: 1,
        justifyContent: 'center',
    },
    iconBox: {
        width: 65,
        height: 65,
        borderRadius: 20,
        backgroundColor: '#E5F0E5',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 28,
    },
    phoneIcon: {
        fontSize: 31,
    },
    heading: {
        fontSize: 29,
        fontWeight: '900',
        color: '#173E2D',
        lineHeight: 37,
    },
    subtitle: {
        fontSize: 14,
        color: '#718078',
        lineHeight: 23,
        marginTop: 12,
        marginBottom: 30,
    },
    label: {
        fontSize: 14,
        fontWeight: '700',
        color: '#365744',
        marginBottom: 10,
    },
    phoneRow: {
        flexDirection: 'row',
        gap: 10,
    },
    countryCode: {
        height: 56,
        width: 95,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#DCE6DC',
        borderRadius: 13,
        justifyContent: 'center',
        alignItems: 'center',
    },
    countryText: {
        fontSize: 15,
        fontWeight: '700',
        color: '#173E2D',
    },
    input: {
        flex: 1,
        height: 56,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#DCE6DC',
        borderRadius: 13,
        paddingHorizontal: 14,
        fontSize: 15,
        color: '#173E2D',
    },
    helper: {
        color: '#89948B',
        fontSize: 12,
        marginTop: 12,
    },
    button: {
        height: 57,
        backgroundColor: '#176B45',
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 35,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 17,
        fontWeight: '800',
    },
    footer: {
        color: '#89948B',
        textAlign: 'center',
        fontSize: 12,
        marginTop: 35,
    },
});
