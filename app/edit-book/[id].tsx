import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Save, RefreshCw, Image as ImageIcon } from 'lucide-react-native';
import { useBooks } from '../../context/BooksContext';
import { fetchBookCover } from '../../constants/googleBooks';

export default function EditBookScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { getBookById, updateBook } = useBooks();

    const [title, setTitle] = useState('');
    const [author, setAuthor] = useState('');
    const [description, setDescription] = useState('');
    const [coverUrl, setCoverUrl] = useState('');
    const [condition, setCondition] = useState('');
    const [location, setLocation] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (id) {
            const book = getBookById(id as string);
            if (book) {
                setTitle(book.title);
                setAuthor(book.author);
                setDescription(book.description || '');
                setCoverUrl(book.coverUrl);
                setCondition(book.condition || '');
                setLocation(book.location || '');
            } else {
                Alert.alert('Error', 'Book not found');
                router.back();
            }
        }
    }, [id]);

    const handleFetchCover = async () => {
        if (!title) {
            Alert.alert('Error', 'Please enter a title first');
            return;
        }
        setIsLoading(true);
        const url = await fetchBookCover(title, author);
        setIsLoading(false);
        if (url) {
            setCoverUrl(url);
        } else {
            Alert.alert('Info', 'No cover found for this title');
        }
    };

    const handleSave = () => {
        if (!title || !author) {
            Alert.alert('Error', 'Title and Author are required');
            return;
        }

        updateBook(id as string, {
            title,
            author,
            description,
            coverUrl,
            condition,
            location
        });

        Alert.alert('Success', 'Book updated successfully', [
            { text: 'OK', onPress: () => router.back() }
        ]);
    };

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color={Colors.text} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Edit Book</Text>
                <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
                    <Save size={24} color={Colors.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.coverSection}>
                    <Image
                        source={{ uri: coverUrl || 'https://via.placeholder.com/150' }}
                        style={styles.coverImage}
                        resizeMode="contain"
                    />
                    <View style={styles.coverActions}>
                        <TouchableOpacity style={styles.actionButton} onPress={handleFetchCover}>
                            <RefreshCw size={16} color="#fff" />
                            <Text style={styles.actionText}>Auto-Fetch Cover</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={styles.form}>
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Title</Text>
                        <TextInput
                            style={styles.input}
                            value={title}
                            onChangeText={setTitle}
                            placeholder="Book Title"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Author</Text>
                        <TextInput
                            style={styles.input}
                            value={author}
                            onChangeText={setAuthor}
                            placeholder="Author Name"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Cover URL (Optional)</Text>
                        <TextInput
                            style={styles.input}
                            value={coverUrl}
                            onChangeText={setCoverUrl}
                            placeholder="https://..."
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Description</Text>
                        <TextInput
                            style={[styles.input, styles.textArea]}
                            value={description}
                            onChangeText={setDescription}
                            placeholder="Book Description"
                            multiline
                            numberOfLines={4}
                        />
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                            <Text style={styles.label}>Condition</Text>
                            <TextInput
                                style={styles.input}
                                value={condition}
                                onChangeText={setCondition}
                                placeholder="e.g. Good"
                            />
                        </View>
                        <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                            <Text style={styles.label}>Location</Text>
                            <TextInput
                                style={styles.input}
                                value={location}
                                onChangeText={setLocation}
                                placeholder="e.g. Downtown"
                            />
                        </View>
                    </View>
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
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 20,
        backgroundColor: Colors.background,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    backButton: {
        padding: 4,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.text,
    },
    saveButton: {
        padding: 4,
    },
    content: {
        padding: 20,
    },
    coverSection: {
        alignItems: 'center',
        marginBottom: 24,
    },
    coverImage: {
        width: 120,
        height: 180,
        borderRadius: 8,
        backgroundColor: '#eee',
        marginBottom: 12,
    },
    coverActions: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        gap: 6,
    },
    actionText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 12,
    },
    form: {
        gap: 16,
    },
    inputGroup: {
        gap: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.text,
        marginLeft: 4,
    },
    input: {
        backgroundColor: Colors.card,
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#eee',
        fontSize: 16,
        color: Colors.text,
    },
    textArea: {
        height: 100,
        textAlignVertical: 'top',
    },
    row: {
        flexDirection: 'row',
    },
});
