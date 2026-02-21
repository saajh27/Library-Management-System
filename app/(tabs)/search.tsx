import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { Search as SearchIcon, Filter } from 'lucide-react-native';
import BookCard from '../../components/BookCard';
import { useBooks } from '../../context/BooksContext';

export default function SearchScreen() {
    const [searchQuery, setSearchQuery] = useState('');
    const { searchBooks } = useBooks();

    const filteredBooks = searchBooks(searchQuery);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Discover</Text>
                <View style={styles.searchBar}>
                    <SearchIcon size={20} color="#999" />
                    <TextInput
                        placeholder="Search books, authors, or ISBN"
                        placeholderTextColor="#999"
                        style={styles.input}
                        autoFocus
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    <Filter size={20} color={Colors.text} />
                </View>
            </View>

            {searchQuery.trim() === '' ? (
                <View style={styles.emptyState}>
                    <SearchIcon size={64} color="#ccc" />
                    <Text style={styles.emptyText}>Start typing to search for books</Text>
                </View>
            ) : filteredBooks.length === 0 ? (
                <View style={styles.emptyState}>
                    <SearchIcon size={64} color="#ccc" />
                    <Text style={styles.emptyText}>No books found</Text>
                    <Text style={styles.emptySubtext}>Try a different search term</Text>
                </View>
            ) : (
                <FlatList
                    data={filteredBooks}
                    keyExtractor={(item) => item.id}
                    // @ts-ignore - Simple mock types
                    renderItem={({ item }) => <View style={styles.itemContainer}><BookCard {...item} /></View>}
                    contentContainerStyle={styles.listContent}
                    numColumns={2}
                    columnWrapperStyle={styles.row}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        padding: 16,
        backgroundColor: Colors.background,
    },
    headerTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 16,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.card,
        paddingHorizontal: 16,
        height: 52,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    input: {
        flex: 1,
        height: '100%',
        marginLeft: 12,
        marginRight: 12,
        fontSize: 16,
        color: Colors.text,
    },
    listContent: {
        padding: 16,
    },
    row: {
        justifyContent: 'space-between',
        gap: 16,
    },
    itemContainer: {
        flex: 1,
    },
    emptyState: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#666',
        marginTop: 16,
        textAlign: 'center',
    },
    emptySubtext: {
        fontSize: 14,
        color: '#999',
        marginTop: 8,
        textAlign: 'center',
    },
});
