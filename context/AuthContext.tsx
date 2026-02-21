
import React, { createContext, useContext, useState, useEffect } from 'react';

type User = {
    id: string;
    name: string;
    email: string;
    points: number;
    sharedBooksCount: number;
} | null;

type AuthContextType = {
    user: User;
    isLoading: boolean;
    signIn: (email: string, name?: string) => Promise<void>;
    signOut: () => void;
    addPoints: (points: number) => void;
    incrementSharedBooks: () => void;
};

const AuthContext = createContext<AuthContextType>({
    user: null,
    isLoading: true,
    signIn: async () => { },
    signOut: () => { },
    addPoints: () => { },
    incrementSharedBooks: () => { },
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Simulate checking for stored session
        setTimeout(() => {
            setUser({
                id: '1',
                name: 'Saajh',
                email: 'saajh@library.com',
                points: 750,
                sharedBooksCount: 75,
            });
            setIsLoading(false);
        }, 500);
    }, []);

    const signIn = async (email: string, name?: string) => {
        setIsLoading(true);
        // Simulate API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setUser({
            id: '1',
            name: name || 'Saajh',
            email,
            points: 150,
            sharedBooksCount: 0,
        });
        setIsLoading(false);
    };

    const signOut = () => {
        setUser(null);
    };

    const addPoints = (points: number) => {
        if (user) {
            setUser({ ...user, points: user.points + points });
        }
    };

    const incrementSharedBooks = () => {
        if (user) {
            setUser({ ...user, sharedBooksCount: user.sharedBooksCount + 1 });
        }
    };

    return (
        <AuthContext.Provider value={{ user, isLoading, signIn, signOut, addPoints, incrementSharedBooks }}>
            {children}
        </AuthContext.Provider>
    );
};
