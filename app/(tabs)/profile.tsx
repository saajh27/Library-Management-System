import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';
import { useBooks } from '../../context/BooksContext';
import { LogOut, Settings, ChevronRight, Award, ShieldCheck, RefreshCcw, BookOpen, Share2, Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';

export default function ProfileScreen() {
    const { user, signOut } = useAuth();
    const { books } = useBooks();
    const router = useRouter();

    const myBooks = books.filter(b => b.ownerName.toLowerCase() === user?.name?.toLowerCase() || b.ownerName === 'saajh');

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <ScrollView contentContainerStyle={styles.scrollContent}>

                {/* Header Profile */}
                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatarText}>{user?.name?.[0] || 'S'}</Text>
                    </View>
                    <Text style={styles.name}>{user?.name || 'Saajh'}</Text>
                    <Text style={styles.email}>@{user?.email?.split('@')[0] || 'saajh'}</Text>

                    <View style={styles.pointsHighlight}>
                        <Award size={20} color={Colors.primary} />
                        <Text style={styles.pointsHighlightText}>{user?.points || 0} Points Balance</Text>
                    </View>

                    <View style={styles.statsRow}>
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>12</Text>
                            <Text style={styles.statLabel}>Books Read</Text>
                        </View>
                        <View style={styles.verticalDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statValue}>{myBooks.length}</Text>
                            <Text style={styles.statLabel}>Shared</Text>
                        </View>
                    </View>
                </View>

                {/* My Books Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>My Shared Books</Text>
                        <TouchableOpacity onPress={() => router.push('/add-book')}>
                            <Plus size={20} color={Colors.primary} />
                        </TouchableOpacity>
                    </View>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.booksScroll}>
                        {myBooks.map(book => (
                            <TouchableOpacity key={book.id} style={styles.myBookCard} onPress={() => router.push(`/book/${book.id}`)}>
                                <Image source={{ uri: book.coverUrl }} style={styles.myBookImage} />
                                <Text style={styles.myBookTitle} numberOfLines={1}>{book.title}</Text>
                                <View style={[styles.statusBadge, { backgroundColor: book.status === 'Available' ? '#E8F5E9' : '#FFF3E0' }]}>
                                    <Text style={[styles.statusBadgeText, { color: book.status === 'Available' ? '#2E7D32' : '#EF6C00' }]}>
                                        {book.status}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        ))}
                        {myBooks.length === 0 && (
                            <TouchableOpacity style={styles.addBookCard} onPress={() => router.push('/add-book')}>
                                <Plus size={24} color="#aaa" />
                                <Text style={styles.addBookText}>Add Book</Text>
                            </TouchableOpacity>
                        )}
                    </ScrollView>
                </View>

                {/* Achievements Section */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Achievements</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.badgesScroll}>
                        <View style={styles.badgeCard}>
                            <View style={[styles.badgeIcon, { backgroundColor: '#FFF9C4' }]}>
                                <Award size={24} color="#FBC02D" />
                            </View>
                            <Text style={styles.badgeName}>Early Bird</Text>
                        </View>
                        <View style={styles.badgeCard}>
                            <View style={[styles.badgeIcon, { backgroundColor: '#E0F2F1' }]}>
                                <Share2 size={24} color="#009688" />
                            </View>
                            <Text style={styles.badgeName}>Super Sharer</Text>
                        </View>
                        <View style={styles.badgeCard}>
                            <View style={[styles.badgeIcon, { backgroundColor: '#E3F2FD' }]}>
                                <BookOpen size={24} color="#2196F3" />
                            </View>
                            <Text style={styles.badgeName}>Bookworm</Text>
                        </View>
                    </ScrollView>
                </View>

                {/* Settings / Actions */}
                <View style={styles.menu}>
                    <TouchableOpacity style={styles.menuItem}>
                        <Settings size={20} color={Colors.text} />
                        <Text style={styles.menuText}>Account Settings</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/admin')}>
                        <ShieldCheck size={20} color={Colors.primary} />
                        <Text style={styles.menuText}>Admin Dashboard</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.menuItem}
                        onPress={() => {
                            if (window.confirm('Reset app data to fix issues? (Will reload app)')) {
                                window.location.reload();
                            }
                        }}
                    >
                        <RefreshCcw size={20} color="#E53E3E" />
                        <Text style={[styles.menuText, { color: '#E53E3E' }]}>System Reset (Debug)</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.menuItem} onPress={signOut}>
                        <LogOut size={20} color="#FF6347" />
                        <Text style={[styles.menuText, { color: '#FF6347' }]}>Sign Out</Text>
                    </TouchableOpacity>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        paddingBottom: 40,
    },
    header: {
        alignItems: 'center',
        paddingVertical: 32,
        backgroundColor: Colors.card,
        borderBottomLeftRadius: 32,
        borderBottomRightRadius: 32,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 5,
        marginBottom: 24,
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        borderWidth: 4,
        borderColor: '#fff',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    avatarText: {
        fontSize: 40,
        fontWeight: 'bold',
        color: '#fff',
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 4,
    },
    email: {
        fontSize: 16,
        color: '#666',
        marginBottom: 24,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        paddingHorizontal: 40,
        justifyContent: 'space-between',
    },
    statItem: {
        alignItems: 'center',
    },
    statValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    statLabel: {
        fontSize: 12,
        color: '#888',
        marginTop: 4,
    },
    verticalDivider: {
        width: 1,
        height: 30,
        backgroundColor: '#eee',
    },
    pointsHighlight: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(46, 139, 87, 0.1)',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
        gap: 8,
        marginBottom: 24,
    },
    pointsHighlightText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.primary,
    },
    section: {
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    booksScroll: {
        gap: 12,
        paddingBottom: 8,
    },
    myBookCard: {
        width: 120,
        backgroundColor: Colors.card,
        borderRadius: 12,
        padding: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    myBookImage: {
        width: '100%',
        height: 160,
        borderRadius: 8,
        marginBottom: 8,
    },
    myBookTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 4,
    },
    statusBadge: {
        paddingVertical: 2,
        paddingHorizontal: 6,
        borderRadius: 4,
        alignSelf: 'flex-start',
    },
    statusBadgeText: {
        fontSize: 10,
        fontWeight: 'bold',
    },
    addBookCard: {
        width: 120,
        height: 200,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#eee',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 8,
    },
    addBookText: {
        fontSize: 12,
        color: '#aaa',
        fontWeight: '600',
    },
    badgesScroll: {
        gap: 16,
        paddingRight: 20,
    },
    badgeCard: {
        backgroundColor: Colors.card,
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        minWidth: 100,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    badgeIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 8,
    },
    badgeName: {
        fontSize: 12,
        fontWeight: '600',
        color: Colors.text,
    },
    menu: {
        paddingHorizontal: 20,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.card,
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        gap: 12,
    },
    menuText: {
        fontSize: 16,
        fontWeight: '500',
        color: Colors.text,
    },
});
