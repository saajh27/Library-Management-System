import React, { createContext, useContext, useState } from 'react';

export type Book = {
    id: string;
    title: string;
    author: string;
    coverUrl: string;
    ownerName: string;
    status: 'Available' | 'On Loan' | 'Reserved';
    distance?: string;
    description?: string;
    pageCount?: number;
    location?: string;
    queueLength?: number;
    condition?: string;
    isbn?: string;
};

import { fetchBookCover } from '../constants/googleBooks';

type BooksContextType = {
    books: Book[];
    addBook: (book: Omit<Book, 'id'>) => Promise<void>;
    searchBooks: (query: string) => Book[];
    getBookById: (id: string) => Book | undefined;
    updateBook: (id: string, updates: Partial<Book>) => void;
};

const BooksContext = createContext<BooksContextType>({
    books: [],
    addBook: async () => { },
    searchBooks: () => [],
    getBookById: () => undefined,
    updateBook: () => { },
});

export const useBooks = () => useContext(BooksContext);

const INITIAL_BOOKS: Book[] = [
    { id: '1', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', coverUrl: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=800', ownerName: 'saajh', status: 'Available', distance: '1.2km', description: 'A classic American novel set in the Jazz Age.', pageCount: 180, location: 'Downtown Library Community', queueLength: 0, condition: 'Good', isbn: '9780743273565' },
    { id: '2', title: 'To Kill a Mockingbird', author: 'Harper Lee', coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=800', ownerName: 'bookworm99', status: 'On Loan', distance: '0.5km', description: 'A gripping tale of racial injustice and childhood innocence.', pageCount: 324, location: 'Central Park Community', queueLength: 2, condition: 'Excellent', isbn: '9780061120084' },
    { id: '3', title: '1984', author: 'George Orwell', coverUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=800', ownerName: 'saajh', status: 'Available', distance: '3.0km', description: 'A dystopian social science fiction novel.', pageCount: 328, location: 'Westside Readers', queueLength: 0, condition: 'Good', isbn: '9780451524935' },
    { id: '4', title: 'Pride and Prejudice', author: 'Jane Austen', coverUrl: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=800', ownerName: 'saajh', status: 'Available', distance: '2.1km', description: 'A romantic novel of manners.', pageCount: 432, location: 'Eastside Book Club', queueLength: 0, condition: 'Very Good', isbn: '9780141439518' },
    { id: '5', title: 'The Catcher in the Rye', author: 'J.D. Salinger', coverUrl: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=800', ownerName: 'mike_t', status: 'Reserved', distance: '5.5km', description: 'A story about teenage rebellion and alienation.', pageCount: 277, location: 'North Valley Readers', queueLength: 1, condition: 'Fair', isbn: '9780316769174' },
    { id: '6', title: 'Harry Potter and the Sorcerer\'s Stone', author: 'J.K. Rowling', coverUrl: 'https://images.unsplash.com/photo-1621351183012-e2f9972dd9bf?auto=format&fit=crop&q=80&w=800', ownerName: 'saajh', status: 'Available', distance: '1.8km', description: 'The magical beginning of Harry Potter\'s journey.', pageCount: 309, location: 'Magic Readers Circle', queueLength: 0, condition: 'Excellent', isbn: '9780590353427' },
    { id: '7', title: 'The Hobbit', author: 'J.R.R. Tolkien', coverUrl: 'https://images.unsplash.com/photo-1589998059171-988d887df646?auto=format&fit=crop&q=80&w=800', ownerName: 'saajh', status: 'Available', distance: '2.3km', description: 'A fantasy adventure in Middle-earth.', pageCount: 310, location: 'Fantasy Book Exchange', queueLength: 0, condition: 'Good', isbn: '9780547928227' },
    { id: '8', title: 'The Lord of the Rings', author: 'J.R.R. Tolkien', coverUrl: 'https://images.unsplash.com/photo-1621944190310-e3cca1564bd7?auto=format&fit=crop&q=80&w=800', ownerName: 'tolkien_lover', status: 'On Loan', distance: '2.3km', description: 'Epic high-fantasy trilogy.', pageCount: 1178, location: 'Fantasy Book Exchange', queueLength: 3, condition: 'Very Good', isbn: '9780544003415' },
    { id: '9', title: 'The Alchemist', author: 'Paulo Coelho', coverUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=800', ownerName: 'spiritual_reader', status: 'Available', distance: '4.2km', description: 'A philosophical book about following your dreams.', pageCount: 208, location: 'Mindful Readers', queueLength: 0, condition: 'Excellent', isbn: '9780062315007' },
    { id: '10', title: 'The Da Vinci Code', author: 'Dan Brown', coverUrl: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&q=80&w=800', ownerName: 'mystery_buff', status: 'Available', distance: '3.7km', description: 'A mystery thriller novel.', pageCount: 489, location: 'Mystery Lovers Group', queueLength: 0, condition: 'Good', isbn: '9780307474278' },
    { id: '11', title: 'Brave New World', author: 'Aldous Huxley', coverUrl: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&q=80&w=800', ownerName: 'scifi_enthusiast', status: 'Available', distance: '2.9km', description: 'A dystopian novel about a futuristic society.', pageCount: 311, location: 'Sci-Fi Collective', queueLength: 0, condition: 'Very Good', isbn: '9780060850524' },
    { id: '12', title: 'The Hunger Games', author: 'Suzanne Collins', coverUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=800', ownerName: 'ya_reader', status: 'Reserved', distance: '1.5km', description: 'A dystopian action and adventure novel.', pageCount: 374, location: 'YA Book Club', queueLength: 2, condition: 'Good', isbn: '9780439023481' },
];

export const BooksProvider = ({ children }: { children: React.ReactNode }) => {
    const [books, setBooks] = useState<Book[]>(INITIAL_BOOKS);
    const [hasLoadedCovers, setHasLoadedCovers] = useState(false);

    // Effort to fetch real covers for initial books
    React.useEffect(() => {
        const loadCovers = async () => {
            console.log('[BooksContext] Fetching real book covers (v2)...');
            const updatedBooks = [...books];
            let changed = false;

            // Process sequentially to avoid rate limiting
            for (let i = 0; i < updatedBooks.length; i++) {
                const book = updatedBooks[i];
                // Only fetch if it looks like a placeholder
                if (book.coverUrl.includes('unsplash')) {
                    const realCover = await fetchBookCover(book.title, book.author);
                    if (realCover) {
                        updatedBooks[i] = { ...book, coverUrl: realCover };
                        changed = true;
                    }
                }
            }

            if (changed) {
                setBooks(updatedBooks);
                console.log('[BooksContext] Updated books with real covers');
            }
            setHasLoadedCovers(true);
        };

        if (!hasLoadedCovers) {
            loadCovers();
        }
    }, [hasLoadedCovers]);

    const addBook = async (newBook: Omit<Book, 'id'>) => {
        let coverUrl = newBook.coverUrl;

        // Try to fetch real cover if none provided or if it's a placeholder
        if (!coverUrl || coverUrl.includes('unsplash')) {
            const fetched = await fetchBookCover(newBook.title, newBook.author);
            if (fetched) {
                coverUrl = fetched;
            }
        }

        const id = (books.length + 1).toString();
        const book: Book = {
            ...newBook,
            coverUrl, // Use the potentially updated cover
            id,
        };
        setBooks([book, ...books]);
    };

    const searchBooks = (query: string): Book[] => {
        if (!query.trim()) {
            return books;
        }

        const lowerQuery = query.toLowerCase();
        return books.filter(book =>
            book.title.toLowerCase().includes(lowerQuery) ||
            book.author.toLowerCase().includes(lowerQuery) ||
            book.isbn?.toLowerCase().includes(lowerQuery)
        );
    };

    const getBookById = (id: string): Book | undefined => {
        return books.find(book => book.id === id);
    };

    const updateBook = (id: string, updates: Partial<Book>) => {
        setBooks(prev => prev.map(book => book.id === id ? { ...book, ...updates } : book));
    };

    return (
        <BooksContext.Provider value={{ books, addBook, searchBooks, getBookById, updateBook }}>
            {children}
        </BooksContext.Provider>
    );
};
