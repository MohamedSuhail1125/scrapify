
import { useMemo, useState } from 'react';
import {
    Pressable,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    View,
} from 'react-native';

type HistoryFilter = 'All' | 'Completed' | 'Cancelled';

type Transaction = {
    id: string;
    title: string;
    category: string;
    weight: string;
    amount: number;
    date: string;
    status: 'Completed' | 'Cancelled';
};

// No real transaction records yet.
// These will come from the backend database later.
const transactions: Transaction[] = [];

export default function HistoryScreen() {
    const [selectedFilter, setSelectedFilter] =
        useState<HistoryFilter>('All');

    const filteredTransactions = useMemo(() => {
        if (selectedFilter === 'All') {
            return transactions;
        }

        return transactions.filter(
            (item) => item.status === selectedFilter
        );
    }, [selectedFilter]);

    const completedTransactions = transactions.filter(
        (item) => item.status === 'Completed'
    );

    const totalAmount = completedTransactions.reduce(
        (total, item) => total + item.amount,
        0
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />

            <ScrollView
                showsVerticalScrollIndicator={false}
                contentContainerStyle={styles.content}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.brand}>SCRAPIFY</Text>
                        <Text style={styles.heading}>Transaction History</Text>
                        <Text style={styles.subtitle}>
                            Track your completed scrap deals.
                        </Text>
                    </View>

                    <View style={styles.headerIcon}>
                        <Text style={styles.historyIcon}>◷</Text>
                    </View>
                </View>

                {/* Summary Cards */}
                <View style={styles.summaryContainer}>
                    <View style={styles.summaryCard}>
                        <Text style={styles.summaryIcon}>📦</Text>
                        <Text style={styles.summaryNumber}>
                            {completedTransactions.length}
                        </Text>
                        <Text style={styles.summaryLabel}>
                            Completed Deals
                        </Text>
                    </View>

                    <View style={styles.summaryCard}>
                        <Text style={styles.summaryIcon}>₹</Text>
                        <Text style={styles.summaryNumber}>
                            ₹{totalAmount.toLocaleString('en-IN')}
                        </Text>
                        <Text style={styles.summaryLabel}>
                            Total Sale Value
                        </Text>
                    </View>
                </View>

                {/* Filters */}
                <View style={styles.filterSection}>
                    <Text style={styles.sectionTitle}>
                        Your Transactions
                    </Text>

                    <View style={styles.filterContainer}>
                        {(['All', 'Completed', 'Cancelled'] as HistoryFilter[])
                            .map((filter) => {
                                const active = selectedFilter === filter;

                                return (
                                    <Pressable
                                        key={filter}
                                        style={[
                                            styles.filterButton,
                                            active && styles.activeFilter,
                                        ]}
                                        onPress={() => setSelectedFilter(filter)}
                                    >
                                        <Text
                                            style={[
                                                styles.filterText,
                                                active && styles.activeFilterText,
                                            ]}
                                        >
                                            {filter}
                                        </Text>
                                    </Pressable>
                                );
                            })}
                    </View>
                </View>

                {/* Transaction List */}
                {filteredTransactions.length > 0 ? (
                    filteredTransactions.map((item) => (
                        <View key={item.id} style={styles.transactionCard}>
                            <View style={styles.transactionTop}>
                                <View style={styles.materialIcon}>
                                    <Text style={styles.materialEmoji}>♻</Text>
                                </View>

                                <View style={styles.transactionInfo}>
                                    <Text style={styles.transactionTitle}>
                                        {item.title}
                                    </Text>

                                    <Text style={styles.transactionCategory}>
                                        {item.category} · {item.weight}
                                    </Text>
                                </View>

                                <View
                                    style={[
                                        styles.statusBadge,
                                        item.status === 'Completed'
                                            ? styles.completedBadge
                                            : styles.cancelledBadge,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.statusText,
                                            item.status === 'Completed'
                                                ? styles.completedText
                                                : styles.cancelledText,
                                        ]}
                                    >
                                        {item.status}
                                    </Text>
                                </View>
                            </View>

                            <View style={styles.transactionDivider} />

                            <View style={styles.transactionBottom}>
                                <Text style={styles.dateText}>
                                    {item.date}
                                </Text>

                                <Text style={styles.amountText}>
                                    ₹{item.amount.toLocaleString('en-IN')}
                                </Text>
                            </View>
                        </View>
                    ))
                ) : (
                    /* Empty State */
                    <View style={styles.emptyCard}>
                        <View style={styles.emptyIconContainer}>
                            <Text style={styles.emptyIcon}>📋</Text>
                        </View>

                        <Text style={styles.emptyTitle}>
                            {selectedFilter === 'All'
                                ? 'No transaction history yet'
                                : `No ${selectedFilter.toLowerCase()} deals`}
                        </Text>

                        <Text style={styles.emptyDescription}>
                            Completed and cancelled scrap transactions
                            will appear here once you start closing deals
                            through Scrapify.
                        </Text>
                    </View>
                )}

                {/* Footer Information */}
                <View style={styles.footerNote}>
                    <Text style={styles.footerIcon}>🔒</Text>
                    <Text style={styles.footerText}>
                        Your transaction history is private and visible
                        only to your account.
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F8F2',
    },

    content: {
        paddingHorizontal: 18,
        paddingTop: 50,
        paddingBottom: 30,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 25,
    },

    brand: {
        color: '#176B45',
        fontSize: 14,
        fontWeight: '900',
        letterSpacing: 1.5,
        marginBottom: 12,
    },

    heading: {
        color: '#173E2D',
        fontSize: 23,
        fontWeight: '900',
    },

    subtitle: {
        color: '#718078',
        fontSize: 12,
        marginTop: 6,
    },

    headerIcon: {
        width: 48,
        height: 48,
        borderRadius: 15,
        backgroundColor: '#E5F0E5',
        alignItems: 'center',
        justifyContent: 'center',
    },

    historyIcon: {
        fontSize: 30,
        color: '#176B45',
    },

    summaryContainer: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 30,
    },

    summaryCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 17,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E4EBE2',
    },

    summaryIcon: {
        fontSize: 22,
        color: '#176B45',
    },

    summaryNumber: {
        color: '#173E2D',
        fontSize: 23,
        fontWeight: '900',
        marginTop: 12,
    },

    summaryLabel: {
        color: '#718078',
        fontSize: 11,
        marginTop: 5,
    },

    filterSection: {
        marginBottom: 18,
    },

    sectionTitle: {
        color: '#173E2D',
        fontSize: 17,
        fontWeight: '900',
        marginBottom: 15,
    },

    filterContainer: {
        flexDirection: 'row',
        gap: 9,
    },

    filterButton: {
        paddingHorizontal: 17,
        paddingVertical: 10,
        borderRadius: 22,
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#E1E9DF',
    },

    activeFilter: {
        backgroundColor: '#176B45',
        borderColor: '#176B45',
    },

    filterText: {
        color: '#637269',
        fontSize: 11,
        fontWeight: '700',
    },

    activeFilterText: {
        color: '#FFFFFF',
    },

    transactionCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E4EBE2',
        padding: 15,
        marginBottom: 12,
    },

    transactionTop: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 11,
    },

    materialIcon: {
        width: 47,
        height: 47,
        borderRadius: 13,
        backgroundColor: '#EAF2E9',
        alignItems: 'center',
        justifyContent: 'center',
    },

    materialEmoji: {
        fontSize: 23,
    },

    transactionInfo: {
        flex: 1,
    },

    transactionTitle: {
        color: '#173E2D',
        fontSize: 13,
        fontWeight: '800',
    },

    transactionCategory: {
        color: '#89948B',
        fontSize: 11,
        marginTop: 5,
    },

    statusBadge: {
        paddingHorizontal: 9,
        paddingVertical: 6,
        borderRadius: 15,
    },

    completedBadge: {
        backgroundColor: '#E3F3E7',
    },

    cancelledBadge: {
        backgroundColor: '#FCE9E7',
    },

    statusText: {
        fontSize: 9,
        fontWeight: '800',
    },

    completedText: {
        color: '#176B45',
    },

    cancelledText: {
        color: '#C4493F',
    },

    transactionDivider: {
        height: 1,
        backgroundColor: '#EDF1EC',
        marginVertical: 13,
    },

    transactionBottom: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },

    dateText: {
        color: '#89948B',
        fontSize: 11,
    },

    amountText: {
        color: '#176B45',
        fontSize: 16,
        fontWeight: '900',
    },

    emptyCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        borderWidth: 1,
        borderColor: '#E4EBE2',
        paddingHorizontal: 25,
        paddingVertical: 35,
        alignItems: 'center',
        marginTop: 5,
    },

    emptyIconContainer: {
        width: 75,
        height: 75,
        borderRadius: 25,
        backgroundColor: '#EAF2E9',
        alignItems: 'center',
        justifyContent: 'center',
    },

    emptyIcon: {
        fontSize: 34,
    },

    emptyTitle: {
        color: '#173E2D',
        fontSize: 16,
        fontWeight: '900',
        marginTop: 18,
        textAlign: 'center',
    },

    emptyDescription: {
        color: '#89948B',
        fontSize: 12,
        lineHeight: 20,
        marginTop: 9,
        textAlign: 'center',
    },

    footerNote: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EAF2E9',
        padding: 13,
        borderRadius: 12,
        marginTop: 20,
        gap: 9,
    },

    footerIcon: {
        fontSize: 16,
    },

    footerText: {
        flex: 1,
        fontSize: 10,
        color: '#637269',
        lineHeight: 16,
    },
});
