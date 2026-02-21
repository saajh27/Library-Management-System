import { useLocalSearchParams, useRouter } from 'expo-router';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, Platform } from 'react-native';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';
import { useBooks } from '../../context/BooksContext';
import { useRequests } from '../../context/RequestsContext';
import { ArrowLeft, MapPin, Calendar, Star, Clock } from 'lucide-react-native';
import { StatusBar } from 'expo-status-bar';

export default function BookDetails() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { user, addPoints } = useAuth();
    const { getBookById } = useBooks();
    const { createRequest } = useRequests();

    // Get book from context
    const book = getBookById(id as string);

    // If book not found, show error
    if (!book) {
        return (
            <View style={styles.container}>
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>Book not found</Text>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <Text style={styles.backButtonText}>Go Back</Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    const handleRequest = () => {
        console.log(`[BookDetail] handleRequest triggered for: ${book.title}`);
        if (user && user.points < 50) {
            if (Platform.OS === 'web') alert("You need 50 points to request a book.");
            else Alert.alert("Insufficient Points", "You need 50 points to request a book.");
            return;
        }

        if (Platform.OS === 'web') {
            const confirmed = window.confirm(`Join the queue for "${book.title}"? This will cost 50 points.`);
            if (confirmed) {
                createRequest(book.id, book.title, book.coverUrl);
                addPoints(-50);
                alert("You have been added to the queue!");
                router.replace('/(tabs)/requests');
            }
            return;
        }

        Alert.alert(
            "Confirm Request",
            `Join the queue for "${book.title}"? This will cost 50 points.`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Confirm", onPress: () => {
                        console.log(`[BookDetail] Alert Success: Requesting ${book.id}`);
                        createRequest(book.id, book.title, book.coverUrl);
                        addPoints(-50);
                        Alert.alert("Success", "You have been added to the queue!");
                        router.replace('/(tabs)/requests');
                    }
                }
            ]
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.imageContainer}>
                    <Image source={{ uri: book.coverUrl }} style={styles.coverImage} resizeMode="cover" />
                    <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                        <ArrowLeft color="#fff" size={24} />
                    </TouchableOpacity>
                    <View style={styles.overlay} />
                </View>

                <View style={styles.contentContainer}>
                    <Text style={styles.title}>{book.title}</Text>
                    <Text style={styles.author}>{book.author}</Text>

                    <View style={styles.metaContainer}>
                        <View style={styles.metaItem}>
                            <Star size={16} color={Colors.accent} fill={Colors.accent} />
                            <Text style={styles.metaText}>4.8</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <Clock size={16} color="#666" />
                            <Text style={styles.metaText}>{book.pageCount} pgs</Text>
                        </View>
                        <View style={styles.metaItem}>
                            <MapPin size={16} color="#666" />
                            <Text style={styles.metaText}>{book.location}</Text>
                        </View>
                    </View>

                    <View style={styles.separator} />

                    <View style={styles.ownerSection}>
                        <View style={styles.ownerAvatar}>
                            <Text style={styles.ownerInitial}>{book.ownerName[0].toUpperCase()}</Text>
                        </View>
                        <View>
                            <Text style={styles.ownerLabel}>Owned by</Text>
                            <Text style={styles.ownerName}>@{book.ownerName}</Text>
                        </View>
                        <View style={[styles.statusBadge, { backgroundColor: Colors.primary }]}>
                            <Text style={styles.statusText}>{book.status}</Text>
                        </View>
                    </View>

                    <Text style={styles.sectionHeader}>Description</Text>
                    <Text style={styles.description}>{book.description}</Text>


                    <Text style={styles.sectionHeader}>Queue Status</Text>
                    <View style={styles.queueContainer}>
                        <Text style={styles.queueText}>Current Queue Length: {book.queueLength} people</Text>
                        <Text style={styles.queueSubtext}>Estimated wait time: 2 days</Text>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                {book.ownerName.toLowerCase() === (user?.name?.toLowerCase() || 'saajh') ? (
                    <TouchableOpacity
                        style={[styles.requestButton, { backgroundColor: Colors.secondary }]}
                        onPress={() => router.push(`/edit-book/${book.id}`)}
                    >
                        <Text style={styles.requestButtonText}>Edit Details</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity style={styles.requestButton} onPress={handleRequest}>
                        <Text style={styles.requestButtonText}>Request Book</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    imageContainer: {
        height: 300,
        width: '100%',
        position: 'relative',
    },
    coverImage: {
        width: '100%',
        height: '100%',
    },
    overlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.3)',
    },
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        zIndex: 10,
        padding: 8,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    contentContainer: {
        flex: 1,
        backgroundColor: Colors.background,
        marginTop: -20,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
    },
    title: {
        fontSize: 26,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 4,
    },
    author: {
        fontSize: 18,
        color: '#666',
        marginBottom: 16,
    },
    metaContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
        gap: 16,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        backgroundColor: '#fff',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 12,
    },
    metaText: {
        fontSize: 14,
        color: '#333',
        fontWeight: '500',
    },
    separator: {
        height: 1,
        backgroundColor: Colors.border,
        marginBottom: 24,
    },
    ownerSection: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    ownerAvatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    ownerInitial: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#fff',
    },
    ownerLabel: {
        fontSize: 12,
        color: '#888',
    },
    ownerName: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    statusBadge: {
        marginLeft: 'auto',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
    },
    statusText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 12,
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 8,
    },
    description: {
        fontSize: 16,
        color: '#444',
        lineHeight: 24,
        marginBottom: 24,
    },
    queueContainer: {
        backgroundColor: Colors.card,
        padding: 16,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: Colors.accent,
    },
    queueText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
    },
    queueSubtext: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
    },
    footer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: Colors.background,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    requestButton: {
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        borderRadius: 14,
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    requestButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    errorContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    errorText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#666',
        marginBottom: 20,
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
});
