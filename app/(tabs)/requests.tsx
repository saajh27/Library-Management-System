import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { Clock, CheckCircle, XCircle, ArrowRight, User, Calendar, Star, BookOpen, MessageCircle } from 'lucide-react-native';
import { useRequests, BookRequest, MyRequest } from '../../context/RequestsContext';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'expo-router';

export default function RequestsScreen() {
    const [activeTab, setActiveTab] = useState<'borrowing' | 'lending'>('borrowing');
    const { incomingRequests, myRequests, approveRequest, rejectRequest, returnBook } = useRequests();
    const { addPoints } = useAuth();
    const router = useRouter();

    const handleApprove = (requestId: string, requesterName: string) => {
        console.log(`[RequestsScreen] handleApprove triggered for: ${requestId}`);

        if (Platform.OS === 'web') {
            const confirmed = window.confirm(`Approve book request from @${requesterName}? You'll earn 10 points!`);
            if (confirmed) {
                approveRequest(requestId);
                addPoints(10);
                alert('Request approved!');
            }
            return;
        }

        Alert.alert(
            'Approve Request',
            `Approve book request from @${requesterName}? You'll earn 10 points!`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Approve',
                    onPress: () => {
                        console.log(`[RequestsScreen] Alert Success: Approving ${requestId}`);
                        approveRequest(requestId);
                        addPoints(10);
                        Alert.alert('Success', 'Request approved!');
                    }
                }
            ]
        );
    };

    const handleReturn = (requestId: string, bookTitle: string) => {
        console.log(`[RequestsScreen] handleReturn triggered for: ${requestId}`);

        if (Platform.OS === 'web') {
            const confirmed = window.confirm(`Are you sure you want to return "${bookTitle}"?`);
            if (confirmed) {
                returnBook(requestId);
                alert('Book returned!');
            }
            return;
        }

        Alert.alert(
            'Return Book',
            `Are you sure you want to return "${bookTitle}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Return',
                    onPress: () => {
                        console.log(`[RequestsScreen] Alert Success: Returning ${requestId}`);
                        returnBook(requestId);
                        Alert.alert('Returned', 'Book returned successfully!');
                    }
                }
            ]
        );
    };

    const formatTime = (date: Date) => {
        return new Intl.DateTimeFormat('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }).format(date);
    };

    const renderMyRequest = ({ item }: { item: MyRequest }) => (
        <View style={styles.card}>
            <Image source={{ uri: item.bookCoverUrl }} style={styles.bookThumb} />
            <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{item.bookTitle}</Text>
                <View style={styles.statusRow}>
                    <Clock size={14} color={item.status === 'Waiting' ? '#F59E0B' : Colors.primary} />
                    <Text style={[styles.statusText, { color: item.status === 'Waiting' ? '#F59E0B' : Colors.primary }]}>
                        {item.status}
                    </Text>
                </View>

                {item.status === 'Waiting' && (
                    <View>
                        <Text style={styles.queueInfo}>Position: {item.position} / {item.totalQueue}</Text>
                        <TouchableOpacity
                            style={styles.chatButton}
                            onPress={() => router.push(`/chat/${item.id}`)}
                        >
                            <MessageCircle size={16} color="#fff" />
                            <Text style={styles.chatButtonText}>Chat with Owner</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {item.status === 'Approved' && (
                    <View>
                        <View style={styles.detailRow}>
                            <Calendar size={12} color="#666" />
                            <Text style={styles.detailText}>
                                Due: {item.dueDate ? formatTime(item.dueDate) : 'N/A'}
                            </Text>
                        </View>
                        <TouchableOpacity
                            style={styles.chatButton}
                            onPress={() => router.push(`/chat/${item.id}`)}
                        >
                            <MessageCircle size={16} color="#fff" />
                            <Text style={styles.chatButtonText}>Chat with Owner</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.returnButton}
                            onPress={() => handleReturn(item.id, item.bookTitle)}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Text style={styles.returnButtonText}>Return Book</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </View>
    );

    const renderIncomingRequest = ({ item }: { item: BookRequest }) => (
        <View style={styles.card}>
            <Image source={{ uri: item.bookCoverUrl }} style={styles.bookThumb} />
            <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{item.bookTitle}</Text>

                <View style={styles.requesterInfo}>
                    <User size={14} color="#666" />
                    <Text style={styles.requester}>@{item.requester}</Text>
                    <View style={styles.requesterStats}>
                        <View style={styles.miniStat}>
                            <Star size={10} color={Colors.accent} fill={Colors.accent} />
                            <Text style={styles.miniStatText}>{item.requesterRating}</Text>
                        </View>
                        <View style={styles.miniStat}>
                            <BookOpen size={10} color="#666" />
                            <Text style={styles.miniStatText}>{item.requesterSharedCount}</Text>
                        </View>
                    </View>
                </View>

                <View style={styles.detailRow}>
                    <Clock size={12} color="#888" />
                    <Text style={styles.timeText}>{formatTime(item.createdAt)}</Text>
                    <Text style={[styles.trustTag, item.requesterRating > 4.5 ? styles.trustHigh : styles.trustMid]}>
                        {item.requesterRating > 4.5 ? 'Reliable Borrower' : 'Active Member'}
                    </Text>
                </View>

                {item.status === 'pending' ? (
                    <View style={styles.actionButtons}>
                        <TouchableOpacity
                            style={[styles.actionBtn, styles.chatBtn]}
                            onPress={() => router.push(`/chat/${item.id}`)}
                        >
                            <MessageCircle size={20} color={Colors.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionBtn, styles.rejectBtn]}
                            onPress={() => rejectRequest(item.id)}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <XCircle size={20} color="#FF6347" />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.actionBtn, styles.acceptBtn]}
                            onPress={() => handleApprove(item.id, item.requester)}
                            hitSlop={{ top: 10, bottom: 10, left: 20, right: 20 }}
                        >
                            <CheckCircle size={20} color={Colors.primary} />
                            <Text style={styles.acceptText}>Approve</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.approvedStatus}>
                        <CheckCircle size={16} color={Colors.primary} />
                        <Text style={styles.approvedText}>
                            Approved (Due: {item.dueDate ? formatTime(item.dueDate) : 'N/A'})
                        </Text>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => router.push(`/chat/${item.id}`)}
                        >
                            <MessageCircle size={20} color={Colors.primary} />
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Requests Queue</Text>
            </View>

            <View style={styles.tabs}>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'borrowing' && styles.activeTab]}
                    onPress={() => setActiveTab('borrowing')}
                >
                    <Text style={[styles.tabText, activeTab === 'borrowing' && styles.activeTabText]}>
                        Borrowing ({myRequests.length})
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.tab, activeTab === 'lending' && styles.activeTab]}
                    onPress={() => setActiveTab('lending')}
                >
                    <Text style={[styles.tabText, activeTab === 'lending' && styles.activeTabText]}>
                        Lending ({incomingRequests.length})
                    </Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={(activeTab === 'borrowing' ? myRequests : incomingRequests) as any[]}
                keyExtractor={(item) => item.id}
                renderItem={activeTab === 'borrowing' ? renderMyRequest as any : renderIncomingRequest as any}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No requests found</Text>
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
        padding: 20,
        backgroundColor: Colors.background,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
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
        width: 60,
        height: 90,
        borderRadius: 8,
        backgroundColor: '#eee',
    },
    cardContent: {
        flex: 1,
        marginLeft: 12,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 4,
    },
    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 4,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '600',
    },
    queueInfo: {
        fontSize: 13,
        color: '#666',
    },
    requesterInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 2,
    },
    requester: {
        fontSize: 14,
        fontWeight: 'bold',
        color: Colors.text,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 8,
    },
    detailText: {
        fontSize: 12,
        color: '#666',
    },
    timeText: {
        fontSize: 12,
        color: '#888',
        flex: 1,
    },
    requesterStats: {
        flexDirection: 'row',
        gap: 8,
        marginLeft: 8,
    },
    miniStat: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
        backgroundColor: '#f0f0f0',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 8,
    },
    miniStatText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#444',
    },
    trustTag: {
        fontSize: 10,
        fontWeight: 'bold',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        overflow: 'hidden',
    },
    trustHigh: {
        backgroundColor: '#E6FFFA',
        color: '#2C7A7B',
    },
    trustMid: {
        backgroundColor: '#F7FAFC',
        color: '#4A5568',
    },
    actionButtons: {
        flexDirection: 'row',
        gap: 12,
        alignItems: 'center',
    },
    actionBtn: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: '#f5f5f5',
    },
    rejectBtn: {
        backgroundColor: '#FFF0F0',
    },
    acceptBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: '#F0FFF4',
        paddingHorizontal: 12,
    },
    acceptText: {
        color: Colors.primary,
        fontWeight: 'bold',
        fontSize: 13,
    },
    returnButton: {
        backgroundColor: Colors.primary,
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 6,
        alignSelf: 'flex-start',
        marginTop: 4,
    },
    returnButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    chatBtn: {
        backgroundColor: '#E6FFFA', // Light teal/blue
        paddingHorizontal: 12,
    },
    approvedStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginTop: 4,
    },
    approvedText: {
        fontSize: 13,
        color: Colors.primary,
        fontWeight: '600',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 40,
    },
    emptyText: {
        color: '#888',
        fontSize: 16,
    },
    chatButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.secondary,
        paddingVertical: 8,
        borderRadius: 8,
        marginTop: 8,
        gap: 6,
    },
    chatButtonText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 13,
    },
    iconButton: {
        padding: 4,
    },
});
