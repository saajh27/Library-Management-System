import React from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, TextInput, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';
import { useBooks } from '../../context/BooksContext';
import BookCard from '../../components/BookCard';
import { Search, Bell } from 'lucide-react-native';

export default function HomeScreen() {
  const { user } = useAuth();
  const { books } = useBooks();

  const otherBooks = books.filter(b => b.ownerName.toLowerCase() !== (user?.name?.toLowerCase() || 'saajh'));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0] || 'Reader'} 👋</Text>
            <Text style={styles.subGreeting}>Time to discover your next read.</Text>
          </View>
          <View style={styles.pointsPill}>
            <Text style={styles.pointsText}>{user?.points || 0} pts</Text>
          </View>
        </View>

        {/* Search Bar (Visual Only) */}
        <View style={styles.searchContainer}>
          <Search size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            placeholder="Search title, author, or ISBN..."
            placeholderTextColor="#999"
            style={styles.searchInput}
            editable={false} // Navigate to Search tab on touch ideally, but for now just visual
          />
        </View>

        {/* Categories / Filters could go here */}

        {/* Book Grid */}
        <Text style={styles.sectionTitle}>Recently Added</Text>
        <View style={styles.grid}>
          {otherBooks.slice(0, 10).map((book) => (
            // @ts-ignore
            <BookCard key={book.id} {...book} />
          ))}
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
    padding: 16,
    paddingBottom: 100, // Space for tab bar
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
  },
  subGreeting: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  pointsPill: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pointsText: {
    fontWeight: 'bold',
    color: '#333',
    fontSize: 14,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 50,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.text,
    height: '100%',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
});
