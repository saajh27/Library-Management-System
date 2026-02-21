import React, { createContext, useContext, useState } from 'react';
import { useAuth } from './AuthContext';
import { Platform } from 'react-native';
import { fetchBookCover } from '../constants/googleBooks';

export type BookRequest = {
    id: string;
    bookId: string;
    bookTitle: string;
    bookCoverUrl: string;
    requester: string;
    requesterPoints: number;
    requesterRating: number;
    requesterSharedCount: number;
    status: 'pending' | 'approved' | 'rejected';
    createdAt: Date;
    dueDate?: Date;
};

export type MyRequest = {
    id: string;
    bookId: string;
    bookTitle: string;
    bookCoverUrl: string;
    status: 'Waiting' | 'Approved' | 'Rejected';
    position: number;
    totalQueue: number;
    dueDate?: Date;
};

type RequestsContextType = {
    incomingRequests: BookRequest[];
    myRequests: MyRequest[];
    approveRequest: (requestId: string) => void;
    rejectRequest: (requestId: string) => void;
    createRequest: (bookId: string, bookTitle: string, coverUrl: string) => void;
    returnBook: (requestId: string) => void;
};

const RequestsContext = createContext<RequestsContextType>({
    incomingRequests: [],
    myRequests: [],
    approveRequest: () => { },
    rejectRequest: () => { },
    createRequest: () => { },
    returnBook: () => { },
});

export const useRequests = () => useContext(RequestsContext);

const INITIAL_INCOMING: BookRequest[] = [
    {
        id: '101',
        bookId: '1',
        bookTitle: 'The Great Gatsby',
        bookCoverUrl: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=200',
        requester: 'bob_reader',
        requesterPoints: 120,
        requesterRating: 4.8,
        requesterSharedCount: 12,
        status: 'pending',
        createdAt: new Date(),
    },
    {
        id: '102',
        bookId: '7',
        bookTitle: 'The Hobbit',
        bookCoverUrl: 'https://images.unsplash.com/photo-1589998059171-988d887df646?auto=format&fit=crop&q=80&w=200',
        requester: 'fantasy_lover',
        requesterPoints: 200,
        requesterRating: 4.5,
        requesterSharedCount: 20,
        status: 'pending',
        createdAt: new Date(),
    },
    {
        id: '103',
        bookId: '3',
        bookTitle: '1984',
        bookCoverUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=200',
        requester: 'alice_w',
        requesterPoints: 340,
        requesterRating: 4.9,
        requesterSharedCount: 34,
        status: 'approved',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        dueDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
    },
    {
        id: '104',
        bookId: '4',
        bookTitle: 'Pride and Prejudice',
        bookCoverUrl: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?auto=format&fit=crop&q=80&w=200',
        requester: 'charlie_books',
        requesterPoints: 80,
        requesterRating: 4.2,
        requesterSharedCount: 8,
        status: 'pending',
        createdAt: new Date(),
    },
    {
        id: '105',
        bookId: '6',
        bookTitle: 'Harry Potter',
        bookCoverUrl: 'https://images.unsplash.com/photo-1621351183012-e2f9972dd9bf?auto=format&fit=crop&q=80&w=200',
        requester: 'david_reads',
        requesterPoints: 150,
        requesterRating: 4.6,
        requesterSharedCount: 15,
        status: 'approved',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    },
    {
        id: '106',
        bookId: '1',
        bookTitle: 'The Great Gatsby',
        bookCoverUrl: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=200',
        requester: 'eve_pages',
        requesterPoints: 420,
        requesterRating: 5.0,
        requesterSharedCount: 42,
        status: 'pending',
        createdAt: new Date(),
    },
];

const INITIAL_MY_REQUESTS: MyRequest[] = [
    {
        id: '1',
        bookId: '15',
        bookTitle: 'Thinking, Fast and Slow',
        bookCoverUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=200',
        status: 'Waiting',
        position: 2,
        totalQueue: 5,
    },
    {
        id: '2',
        bookId: '8',
        bookTitle: 'The Lord of the Rings',
        bookCoverUrl: 'https://images.unsplash.com/photo-1621944190310-e3cca1564bd7?auto=format&fit=crop&q=80&w=200',
        status: 'Approved',
        position: 0,
        totalQueue: 0,
        dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago (late)
    },
    {
        id: '3',
        bookId: '10',
        bookTitle: 'The Da Vinci Code',
        bookCoverUrl: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&q=80&w=200',
        status: 'Approved',
        position: 0,
        totalQueue: 0,
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
    },
    {
        id: '4',
        bookId: '14',
        bookTitle: 'Dune',
        bookCoverUrl: 'https://images.unsplash.com/photo-1593922379331-fc2d338bf340?auto=format&fit=crop&q=80&w=200',
        status: 'Approved',
        position: 0,
        totalQueue: 0,
        dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    },
    {
        id: '5',
        bookId: '17',
        bookTitle: 'The Picture of Dorian Gray',
        bookCoverUrl: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&q=80&w=200',
        status: 'Approved',
        position: 0,
        totalQueue: 0,
        dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
    },
];

export const RequestsProvider = ({ children }: { children: React.ReactNode }) => {
    const [incomingRequests, setIncomingRequests] = useState<BookRequest[]>(INITIAL_INCOMING);
    const [myRequests, setMyRequests] = useState<MyRequest[]>(INITIAL_MY_REQUESTS);
    const [hasLoadedRequestCovers, setHasLoadedRequestCovers] = useState(false);

    // Fetch real covers for requests
    React.useEffect(() => {
        if (hasLoadedRequestCovers) return;

        const loadCovers = async () => {
            console.log('[RequestsContext] Fetching real covers for requests...');
            const updatedIncoming = [...incomingRequests];
            let changedIncoming = false;

            for (let i = 0; i < updatedIncoming.length; i++) {
                const req = updatedIncoming[i];
                if (req.bookCoverUrl.includes('unsplash')) {
                    const realCover = await fetchBookCover(req.bookTitle); // Author is not stored in request, so search by title
                    if (realCover) {
                        updatedIncoming[i] = { ...req, bookCoverUrl: realCover };
                        changedIncoming = true;
                    }
                }
            }

            if (changedIncoming) {
                setIncomingRequests(updatedIncoming);
            }
            setHasLoadedRequestCovers(true);
        };

        loadCovers();
    }, [hasLoadedRequestCovers]);

    const approveRequest = React.useCallback((requestId: string) => {
        console.log(`[RequestsContext] approveRequest called for: ${requestId}`);
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 7);

        setIncomingRequests(prev => {
            const updated = prev.map(req =>
                String(req.id) === String(requestId)
                    ? { ...req, status: 'approved' as const, dueDate }
                    : req
            );
            console.log(`[RequestsContext] incomingRequests updated. Count: ${updated.length}`);
            return updated;
        });

        setMyRequests(prev => {
            const updated = prev.map(req =>
                String(req.id) === String(requestId)
                    ? { ...req, status: 'Approved' as const, dueDate }
                    : req
            );
            console.log(`[RequestsContext] myRequests updated for sync.`);
            return updated;
        });
    }, []);

    const rejectRequest = React.useCallback((requestId: string) => {
        setIncomingRequests(prev =>
            prev.filter(req => String(req.id) !== String(requestId))
        );
    }, []);

    const createRequest = React.useCallback((bookId: string, bookTitle: string, coverUrl: string) => {
        console.log(`[RequestsContext] createRequest firing for: ${bookTitle} (ID: ${bookId})`);
        const newRequest: MyRequest = {
            id: Date.now().toString(),
            bookId,
            bookTitle,
            bookCoverUrl: coverUrl,
            status: 'Waiting',
            position: 1,
            totalQueue: 1,
        };
        setMyRequests(prev => {
            const newList = [newRequest, ...prev];
            console.log(`[RequestsContext] Request added. New Borrowing count: ${newList.length}`);
            return newList;
        });
    }, []);

    const { addPoints } = useAuth();

    const returnBook = React.useCallback((requestId: string) => {
        console.log(`[RequestsContext] Returning book for request: ${requestId}`);

        setMyRequests(prev => {
            const request = prev.find(r => String(r.id) === String(requestId));
            if (request && request.dueDate) {
                const today = new Date();
                if (today > request.dueDate) {
                    const diffTime = Math.abs(today.getTime() - request.dueDate.getTime());
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                    const fine = diffDays * 10;
                    addPoints(-fine);
                    console.log(`[RequestsContext] Applied penalty of ${fine} points`);
                }
            }
            return prev.filter(req => String(req.id) !== String(requestId));
        });

        setIncomingRequests(prev => prev.filter(req => String(req.id) !== String(requestId)));
    }, [addPoints]);

    const value = React.useMemo(() => ({
        incomingRequests,
        myRequests,
        approveRequest,
        rejectRequest,
        createRequest,
        returnBook
    }), [incomingRequests, myRequests, approveRequest, rejectRequest, createRequest, returnBook]);

    return (
        <RequestsContext.Provider value={value}>
            {children}
        </RequestsContext.Provider>
    );
};
