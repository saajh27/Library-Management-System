import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { useChat } from '../../context/ChatContext';
import { useRequests } from '../../context/RequestsContext';
import { useRouter } from 'expo-router';
import { MessageCircle, User } from 'lucide-react-native';

export default function ChatsScreen() {
    const { messages } = useChat();
    const { incomingRequests, myRequests } = useRequests();
    const router = useRouter();

    console.log(`[ChatsScreen] Rendering. Messages count: ${messages.length}`);

    // Group messages by requestId to find active conversations
    const activeConversations = (() => {
        const conversationMap = new Map();

        messages.forEach(msg => {
            if (!conversationMap.has(msg.requestId)) {
                conversationMap.set(msg.requestId, {
                    requestId: msg.requestId,
                    lastMessage: msg,
                    count: 0
                });
            }
            const existing = conversationMap.get(msg.requestId);
            if (new Date(msg.timestamp) > new Date(existing.lastMessage.timestamp)) {
                existing.lastMessage = msg;
            }
            existing.count++;
        });

        // Enrich with request details (book title, partner name)
        return Array.from(conversationMap.values()).map((conv: any) => {
            const request = incomingRequests.find(r => r.id === conv.requestId) || myRequests.find(r => r.id === conv.requestId);
            const isLending = incomingRequests.some(r => r.id === conv.requestId);

            return {
                ...conv,
                bookTitle: request?.bookTitle || 'Unknown Book',
                bookCover: request?.bookCoverUrl,
                partnerName: isLending
                    ? (request as any)?.requester
                    : 'Book Owner', // Improve if possible to find owner name
                status: request?.status
            };
        }).sort((a, b) => new Date(b.lastMessage.timestamp).getTime() - new Date(a.lastMessage.timestamp).getTime());
    })();

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={styles.chatCard}
            onPress={() => router.push(`/chat/${item.requestId}`)}
        >
            <View style={styles.avatarContainer}>
                {item.bookCover ? (
                    <Image source={{ uri: item.bookCover }} style={styles.avatarImage} />
                ) : (
                    <User size={24} color="#fff" />
                )}
            </View>
            <View style={styles.chatContent}>
                <View style={styles.topRow}>
                    <Text style={styles.partnerName}>@{item.partnerName}</Text>
                    <Text style={styles.time}>
                        {new Date(item.lastMessage.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                </View>
                <Text style={styles.bookTitle}>{item.bookTitle}</Text>
                <Text style={styles.lastMessage} numberOfLines={1}>
                    {item.lastMessage.sender === 'me' ? 'You: ' : ''}{item.lastMessage.text}
                </Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Chats</Text>
            </View>

            <FlatList
                data={activeConversations}
                keyExtractor={item => item.requestId}
                renderItem={renderItem}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <MessageCircle size={48} color="#ccc" />
                        <Text style={styles.emptyText}>No active chats</Text>
                        <Text style={styles.emptySubText}>Start a chat from the Requests tab</Text>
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
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
    },
    list: {
        padding: 16,
        gap: 12,
    },
    chatCard: {
        flexDirection: 'row',
        backgroundColor: Colors.card,
        padding: 12,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    avatarContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: Colors.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
    },
    chatContent: {
        flex: 1,
        marginLeft: 12,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
    },
    partnerName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: Colors.text,
    },
    time: {
        fontSize: 12,
        color: '#888',
    },
    bookTitle: {
        fontSize: 12,
        color: Colors.primary,
        marginBottom: 2,
        fontWeight: '500',
    },
    lastMessage: {
        fontSize: 14,
        color: '#666',
    },
    emptyContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
        gap: 12,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#666',
    },
    emptySubText: {
        fontSize: 14,
        color: '#999',
    },
});
