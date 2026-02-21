import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Send } from 'lucide-react-native';
import { useChat, Message } from '../../context/ChatContext';
import { useRequests } from '../../context/RequestsContext';
import { useAuth } from '../../context/AuthContext';

export default function ChatScreen() {
    const { requestId: rawRequestId } = useLocalSearchParams();
    const requestId = Array.isArray(rawRequestId) ? rawRequestId[0] : rawRequestId;

    console.log(`[ChatScreen] initialized with requestId: ${requestId} (type: ${typeof requestId})`);

    const router = useRouter();
    // Use messages directly from context to ensure reactivity
    const { messages: allMessages, sendMessage } = useChat();
    const { incomingRequests, myRequests } = useRequests();
    const { user } = useAuth();

    // Find the request details to show header info
    const request = incomingRequests.find(r => r.id === requestId) || myRequests.find(r => r.id === requestId);
    const isLending = incomingRequests.some(r => r.id === requestId);

    // Determine the chat partner's name
    // If I am lending (incoming), the partner is the 'requester'
    // If I am borrowing (myRequests), the partner is the book owner (we don't strictly have owner name in MyRequest, but we can assume 'Book Owner' or fetch if needed).
    // For now, let's use a generic 'Chat' title if we can't find specific name, or 'User'
    const partnerName = isLending
        ? (request as any)?.requester
        : 'Book Owner';


    // Filter messages for this request
    const messages = allMessages
        .filter(m => m.requestId === requestId)
        .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    const flatListRef = useRef<FlatList>(null);
    const [inputText, setInputText] = useState('');

    useEffect(() => {
        // Scroll to bottom when messages change
        if (messages.length > 0) {
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
        }
    }, [messages.length]);

    const handleSend = () => {
        if (!inputText.trim()) return;
        sendMessage(requestId as string, inputText.trim());
        setInputText('');
    };

    const renderMessage = ({ item }: { item: Message }) => {
        const isMe = item.sender === 'me';
        return (
            <View style={[styles.messageBubble, isMe ? styles.myMessage : styles.theirMessage]}>
                <Text style={[styles.messageText, isMe ? styles.myMessageText : styles.theirMessageText]}>
                    {item.text}
                </Text>
                <Text style={[styles.timestamp, isMe ? styles.myTimestamp : styles.theirTimestamp]}>
                    {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
            </View>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color={Colors.text} />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>@{partnerName}</Text>
                    <Text style={styles.headerSubtitle}>{request?.bookTitle || 'Book Chat'}</Text>
                </View>
            </View>

            <FlatList
                ref={flatListRef}
                data={messages}
                keyExtractor={item => item.id}
                renderItem={renderMessage}
                contentContainerStyle={styles.messageList}
                keyboardShouldPersistTaps="handled"
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        value={inputText}
                        onChangeText={setInputText}
                        placeholder="Type a message..."
                        placeholderTextColor="#999"
                    />
                    <TouchableOpacity onPress={handleSend} style={styles.sendButton} disabled={!inputText.trim()}>
                        <Send size={24} color={inputText.trim() ? Colors.primary : '#ccc'} />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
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
        padding: 16,
        backgroundColor: Colors.background,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        gap: 16,
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#666',
    },
    messageList: {
        padding: 16,
        gap: 8,
        paddingBottom: 20,
    },
    messageBubble: {
        maxWidth: '80%',
        padding: 12,
        borderRadius: 16,
        marginBottom: 4,
    },
    myMessage: {
        alignSelf: 'flex-end',
        backgroundColor: Colors.primary,
        borderBottomRightRadius: 4,
    },
    theirMessage: {
        alignSelf: 'flex-start',
        backgroundColor: '#e5e5e5',
        borderBottomLeftRadius: 4,
    },
    messageText: {
        fontSize: 16,
    },
    myMessageText: {
        color: '#fff',
    },
    theirMessageText: {
        color: '#000',
    },
    timestamp: {
        fontSize: 10,
        marginTop: 4,
        alignSelf: 'flex-end',
    },
    myTimestamp: {
        color: 'rgba(255,255,255,0.7)',
    },
    theirTimestamp: {
        color: '#666',
    },
    inputContainer: {
        flexDirection: 'row',
        padding: 12,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#eee',
        alignItems: 'center',
        gap: 12,
    },
    input: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        fontSize: 16,
        maxHeight: 100,
    },
    sendButton: {
        padding: 8,
    },
});
