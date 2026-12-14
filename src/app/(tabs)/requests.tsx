
import { StyleSheet, Text, View } from 'react-native';

export default function RequestsScreen() {
    return (
        <View style={styles.container}>
            <Text style={styles.title}>Requests</Text>
            <Text style={styles.subtitle}>
                Your buyer inspection requests will appear here.
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F8F2',
        padding: 24,
        paddingTop: 60,
    },
    title: {
        fontSize: 25,
        fontWeight: '800',
        color: '#174D36',
    },
    subtitle: {
        marginTop: 10,
        fontSize: 14,
        color: '#718078',
    },
});
