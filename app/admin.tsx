import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../constants/Colors';
import { useRouter } from 'expo-router';
import { ArrowLeft, BookOpen, Users, TrendingUp, AlertCircle } from 'lucide-react-native';
import { useRequests } from '../context/RequestsContext';
import { useAuth } from '../context/AuthContext';

export default function AdminScreen() {
    const router = useRouter();
    const { incomingRequests, myRequests } = useRequests();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'books' | 'users'>('books');

    // Aggregate borrowed books (Incoming requests that are approved)
    const borrowedBooks = incomingRequests.filter(req => req.status === 'approved');

    // Mock User Data for Points Display (aggregating from requests + current user)
    // In a real app, this would come from a UsersContext or Backend
    const usersData = React.useMemo(() => {
        const usersMap = new Map();

        // Add current user
        if (user) {
            usersMap.set(user.name, {
                name: user.name,
                points: user.points,
                shared: user.sharedBooksCount,
                role: 'Admin'
            });
        }

        // Add users from incoming requests
        incomingRequests.forEach(req => {
            if (!usersMap.has(req.requester)) {
                usersMap.set(req.requester, {
                    name: req.requester,
                    points: req.requesterPoints,
                    shared: req.requesterSharedCount,
                    role: 'User'
                });
            }
        });

        return Array.from(usersMap.values());
    }, [incomingRequests, user]);

    const renderBookItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <Image source={{ uri: item.bookCoverUrl }} style={styles.bookThumb} />
            <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{item.bookTitle}</Text>
                <Text style={styles.cardSubtitle}>Borrowed by @{item.requester}</Text>
                <View style={styles.statusRow}>
                    <Text style={[styles.statusTag, styles.statusApproved]}>Buffered</Text>
                    <Text style={styles.dateText}>Due: {item.dueDate ? new Date(item.dueDate).toLocaleDateString() : 'N/A'}</Text>
                </View>
            </View>
        </View>
    );

    const renderUserItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
            </View>
            <View style={styles.cardContent}>
                <View style={styles.userHeader}>
                    <Text style={styles.cardTitle}>{item.name}</Text>
                    {item.role === 'Admin' && <Text style={styles.adminTag}>Admin</Text>}
                </View>
                <View style={styles.statsRow}>
                    <View style={styles.statItem}>
                        <TrendingUp size={14} color={Colors.primary} />
                        <Text style={styles.statText}>{item.points} pts</Text>
                    </View>
                    <View style={styles.statItem}>
                        <BookOpen size={14} color="#666" />
                        <Text style={styles.statText}>{item.shared} shared</Text>
                    </View>
                </View>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Admin Dashboard</Text>
            </View>

            <View style={styles.statsOverview}>
                <View style={styles.statBox}>
                    <BookOpen size={24} color={Colors.primary} />
                    <Text style={styles.statNumber}>{borrowedBooks.length}</Text>
                    <Text style={styles.statLabel}>Active Loans</Text>
                </View>
                <View style={styles.statBox}>
                    <Users size={24} color={Colors.secondary} />
                    <Text style={styles.statNumber}>{usersData.length}</Text>
                    <Text style={styles.statLabel}>Active Users</Text>
                </View>
            </View>

            <View style={styles.tabs}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'books' && styles.activeTab]}
                    onPress={() => setActiveTab('books')}
                >
                    <Text style={[styles.tabText, activeTab === 'books' && styles.activeTabText]}>Borrowed Books</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'users' && styles.activeTab]}
                    onPress={() => setActiveTab('users')}
                >
                    <Text style={[styles.tabText, activeTab === 'users' && styles.activeTabText]}>User Points</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={activeTab === 'books' ? borrowedBooks : usersData}
                keyExtractor={(item) => activeTab === 'books' ? item.id : item.name}
                renderItem={activeTab === 'books' ? renderBookItem : renderUserItem}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <AlertCircle size={48} color="#ccc" />
                        <Text style={styles.emptyText}>No data available</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        backgroundColor: Colors.background,
    },
    backButton: {
        marginRight: 16,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
    },
    statsOverview: {
        flexDirection: 'row',
        padding: 20,
        gap: 16,
    },
    statBox: {
        flex: 1,
        backgroundColor: Colors.card,
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    statNumber: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
        marginVertical: 4,
    },
    statLabel: {
        fontSize: 14,
        color: '#666',
    },
    tabs: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        marginBottom: 16,
        gap: 12,
    },
    tab: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#ccc',
    },
    activeTab: {
        backgroundColor: Colors.text,
        borderColor: Colors.text,
    },
    tabText: {
        color: '#666',
        fontWeight: '600',
    },
    activeTabText: {
        color: '#fff',
    },
    list: {
        padding: 20,
        paddingTop: 0,
        gap: 16,
    },
    card: {
        flexDirection: 'row',
        backgroundColor: Colors.card,
        borderRadius: 12,
        padding: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        alignItems: 'center',
    },
    bookThumb: {
        width: 50,
        height: 75,
        borderRadius: 6,
        backgroundColor: '#eee',
    },
    avatarContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    avatarText: {
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
    },
    cardContent: {
        flex: 1,
        marginLeft: 12,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
    },
    cardSubtitle: {
        fontSize: 14,
        color: '#666',
        marginTop: 2,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        gap: 8,
    },
    statusTag: {
        fontSize: 10,
        fontWeight: 'bold',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        overflow: 'hidden',
    },
    statusApproved: {
        backgroundColor: '#F0FFF4',
        color: Colors.primary,
    },
    dateText: {
        fontSize: 12,
        color: '#888',
    },
    userHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    adminTag: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#fff',
        backgroundColor: Colors.secondary,
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        overflow: 'hidden',
    },
    statsRow: {
        flexDirection: 'row',
        gap: 12,
    },
    statItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    statText: {
        fontSize: 12,
        color: '#666',
        fontWeight: '500',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 40,
    },
    emptyText: {
        color: '#888',
        fontSize: 16,
        marginTop: 8,
    },
});
