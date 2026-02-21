import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Dimensions, Pressable } from 'react-native';
import { Colors } from '../constants/Colors';
import { MapPin, PlusCircle } from 'lucide-react-native';
import { useRequests } from '../context/RequestsContext';
import { useAuth } from '../context/AuthContext';
import { useRouter } from 'expo-router';
import { Alert, Platform } from 'react-native';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width / 2 - 24;

type BookProps = {
    id: string;
    title: string;
    author: string;
    coverUrl: string; // URL for the image
    distance?: string;
    ownerName: string;
    status: 'Available' | 'On Loan' | 'Reserved';
};

export default function BookCard({ id, title, author, coverUrl, distance, ownerName, status }: BookProps) {
    const { createRequest } = useRequests();
    const { user, addPoints } = useAuth();
    const router = useRouter();

    const handleQuickRequest = (e: any) => {
        // Prevent clicking the card and going to details
        if (e && e.stopPropagation) e.stopPropagation();

        console.log(`[BookCard] handleQuickRequest triggered for: ${title}`);
        if (status !== 'Available') return;

        // Extra check
        if (ownerName.toLowerCase() === (user?.name?.toLowerCase() || 'saajh')) {
            Alert.alert("Your Book", "You cannot request your own book.");
            return;
        }

        if (user && user.points < 50) {
            if (Platform.OS === 'web') alert("You need 50 points to request a book.");
            else Alert.alert("Insufficient Points", "You need 50 points to request a book.");
            return;
        }

        if (Platform.OS === 'web') {
            const confirmed = window.confirm(`Request "${title}" for 50 points?`);
            if (confirmed) {
                createRequest(id, title, coverUrl);
                addPoints(-50);
                alert("Request added to your queue!");
                router.push('/(tabs)/requests');
            }
            return;
        }

        Alert.alert(
            "Quick Request",
            `Request "${title}" for 50 points?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Request",
                    onPress: () => {
                        console.log(`[BookCard] Alert Success: Requesting ${id}`);
                        createRequest(id, title, coverUrl);
                        addPoints(-50);
                        Alert.alert("Success", "Request added to your queue!");
                        router.push('/(tabs)/requests');
                    }
                }
            ]
        );
    };
    const isOwner = ownerName.toLowerCase() === (user?.name?.toLowerCase() || 'saajh');

    return (
        <View style={styles.card}>
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => {
                    console.log(`[BookCard] Navigating to: ${title}`);
                    router.push(`/book/${id}`);
                }}
                style={styles.imageOverlay}
            >
                <View style={styles.imageContainer}>
                    <Image source={{ uri: coverUrl }} style={styles.image} resizeMode="cover" />
                    <View style={[styles.badge,
                    status === 'Available' ? styles.badgeAvailable :
                        status === 'On Loan' ? styles.badgeLoan : styles.badgeReserved
                    ]}>
                        <Text style={styles.badgeText}>{status}</Text>
                    </View>
                </View>
            </TouchableOpacity>

            <View style={styles.content}>
                <TouchableOpacity onPress={() => router.push(`/book/${id}`)}>
                    <Text style={styles.title} numberOfLines={2}>{title}</Text>
                    <Text style={styles.author} numberOfLines={1}>by {author}</Text>
                </TouchableOpacity>

                <View style={styles.footer}>
                    <View style={styles.ownerInfo}>
                        <Text style={styles.owner} numberOfLines={1}>@{ownerName}</Text>
                        {distance && (
                            <View style={styles.location}>
                                <MapPin size={10} color="#666" />
                                <Text style={styles.distance}>{distance}</Text>
                            </View>
                        )}
                    </View>

                    {status === 'Available' && !isOwner && (
                        <Pressable
                            style={({ pressed }) => [
                                styles.quickRequestBtn,
                                pressed && { opacity: 0.7, backgroundColor: '#E2FBE7' }
                            ]}
                            onPress={handleQuickRequest}
                            hitSlop={15}
                        >
                            <PlusCircle size={20} color={Colors.primary} />
                        </Pressable>
                    )}
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    card: {
        width: CARD_WIDTH,
        backgroundColor: Colors.card,
        borderRadius: 16,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
        overflow: 'hidden',
    },
    imageOverlay: {
        width: '100%',
    },
    imageContainer: {
        height: 200,
        backgroundColor: '#eee',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    badge: {
        position: 'absolute',
        top: 8,
        right: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
        backgroundColor: 'rgba(0,0,0,0.6)',
    },
    badgeAvailable: {
        backgroundColor: Colors.primary,
    },
    badgeLoan: {
        backgroundColor: Colors.secondary,
    },
    badgeReserved: {
        backgroundColor: Colors.accent,
    },
    badgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    content: {
        padding: 12,
    },
    title: {
        fontSize: 15,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 4,
        lineHeight: 20,
    },
    author: {
        fontSize: 13,
        color: '#666',
        marginBottom: 8,
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginTop: 4,
    },
    ownerInfo: {
        flex: 1,
    },
    quickRequestBtn: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F0FFF4',
        justifyContent: 'center',
        alignItems: 'center',
    },
    owner: {
        fontSize: 12,
        color: Colors.secondary,
        fontWeight: '500',
        maxWidth: '60%',
    },
    location: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 2,
    },
    distance: {
        fontSize: 11,
        color: '#666',
    },
});
