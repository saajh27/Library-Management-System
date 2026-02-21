import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { Camera, Upload, Book } from 'lucide-react-native';
import { useBooks } from '../../context/BooksContext';
import { useAuth } from '../../context/AuthContext';

export default function AddBookScreen() {
    const router = useRouter();
    const { addBook } = useBooks();
    const { user, addPoints, incrementSharedBooks } = useAuth();
    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [description, setDescription] = useState('');
    const [isbn, setIsbn] = useState('');
    const [image, setImage] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [2, 3],
            quality: 1,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const handleAddBook = async () => {
        // Validation
        if (!title.trim() || !author.trim()) {
            Alert.alert('Missing Information', 'Please enter both title and author.');
            return;
        }

        setIsUploading(true);
        try {
            // Add book to context
            await addBook({
                title: title.trim(),
                author: author.trim(),
                description: description.trim() || 'No description provided.',
                coverUrl: image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=800',
                ownerName: user?.name?.toLowerCase().replace(/\s+/g, '_') || 'user',
                status: 'Available',
                distance: '0km',
                pageCount: 0,
                location: 'Your Library',
                queueLength: 0,
                condition: 'Good',
                isbn: isbn.trim() || undefined,
            });

            // Award points for sharing a book (50 points initial)
            addPoints(50);
            incrementSharedBooks();

            // Check for 5-book bonus
            let bonusText = '';
            if (user && (user.sharedBooksCount + 1) % 5 === 0) {
                addPoints(500);
                bonusText = '\n\nAMAZING! You\'ve shared 5 books and earned a 500 point bonus! 🏆';
            }

            // Show success message
            Alert.alert(
                'Success! 🎉',
                `Your book has been added and you earned 50 points!${bonusText}`,
                [
                    {
                        text: 'OK',
                        onPress: () => {
                            // Clear form
                            setTitle('');
                            setAuthor('');
                            setDescription('');
                            setIsbn('');
                            setImage(null);
                            // Navigate back to home
                            router.replace('/(tabs)');
                        }
                    }
                ]
            );
        } catch (error) {
            console.error('Error adding book:', error);
            Alert.alert('Error', 'Failed to add book. Please try again.');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Add a Book</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <TouchableOpacity style={styles.imageUpload} onPress={pickImage}>
                    {image ? (
                        <Image source={{ uri: image }} style={styles.previewImage} />
                    ) : (
                        <View style={styles.uploadPlaceholder}>
                            <Camera size={40} color={Colors.secondary} />
                            <Text style={styles.uploadText}>Select Cover Photo</Text>
                        </View>
                    )}
                </TouchableOpacity>

                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Book Title</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter book title"
                            value={title}
                            onChangeText={setTitle}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Author</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter author name"
                            value={author}
                            onChangeText={setAuthor}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Description & Condition</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            placeholder="Describe the book and its condition..."
                            multiline
                            numberOfLines={4}
                            value={description}
                            onChangeText={setDescription}
                            textAlignVertical="top"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>ISBN (Optional)</Text>
                        <TextInput
                            style={styles.input}
                            placeholder="Enter ISBN number"
                            value={isbn}
                            onChangeText={setIsbn}
                        />
                    </View>

                    <View style={styles.tipBox}>
                        <Book size={20} color={Colors.primary} />
                        <Text style={styles.tipText}>Sharing this book will earn you 50 points immediately + 10 points per reader!</Text>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.submitButton, isUploading && styles.submitButtonDisabled]}
                    onPress={handleAddBook}
                    disabled={isUploading}
                >
                    {isUploading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.submitButtonText}>Share Book</Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingTop: 60,
        paddingBottom: 20,
        paddingHorizontal: 20,
        backgroundColor: Colors.card,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: Colors.text,
    },
    content: {
        padding: 20,
    },
    imageUpload: {
        width: '100%',
        height: 180,
        borderRadius: 16,
        borderWidth: 2,
        borderColor: Colors.border,
        borderStyle: 'dashed',
        marginBottom: 24,
        overflow: 'hidden',
    },
    uploadPlaceholder: {
        flex: 1,
        backgroundColor: '#F5F9FF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    previewImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    uploadText: {
        marginTop: 12,
        color: Colors.secondary,
        fontWeight: '600',
    },
    form: {
        gap: 20,
    },
    inputGroup: {},
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
        marginBottom: 8,
        marginLeft: 4,
    },
    input: {
        backgroundColor: Colors.card,
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: Colors.border,
        fontSize: 16,
        color: Colors.text,
    },
    textArea: {
        minHeight: 120,
    },
    tipBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(46, 139, 87, 0.1)',
        padding: 16,
        borderRadius: 12,
        gap: 12,
    },
    tipText: {
        flex: 1,
        color: Colors.primary,
        fontSize: 13,
        fontWeight: '500',
    },
    footer: {
        padding: 20,
        backgroundColor: Colors.background,
        borderTopWidth: 1,
        borderTopColor: Colors.border,
    },
    submitButton: {
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        borderRadius: 14,
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 4,
    },
    submitButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    submitButtonDisabled: {
        opacity: 0.7,
    },
});
