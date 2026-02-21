import React, { createContext, useContext, useState } from 'react';

export type Message = {
    id: string;
    requestId: string;
    text: string;
    sender: 'me' | 'them';
    timestamp: Date;
};

type ChatContextType = {
    messages: Message[];
    sendMessage: (requestId: string, text: string) => void;
    getMessages: (requestId: string) => Message[];
};

const ChatContext = createContext<ChatContextType>({
    messages: [],
    sendMessage: () => { },
    getMessages: () => [],
});

export const useChat = () => useContext(ChatContext);

export const ChatProvider = ({ children }: { children: React.ReactNode }) => {
    const [messages, setMessages] = useState<Message[]>([
        // Initial mock message
        {
            id: '1',
            requestId: '102', // Fantasy Lover's request
            text: 'Hi! When can I pick up the book?',
            sender: 'them',
            timestamp: new Date(Date.now() - 1000 * 60 * 60),
        }
    ]);

    const sendMessage = (requestId: string, text: string) => {
        console.log(`[ChatContext] sendMessage called. RequestId: ${requestId}, Text: ${text}`);
        const newMessage: Message = {
            id: Date.now().toString(),
            requestId,
            text,
            sender: 'me',
            timestamp: new Date(),
        };
        setMessages(prev => {
            console.log(`[ChatContext] adding message. New count: ${prev.length + 1}`);
            return [...prev, newMessage];
        });

        // Simulate reply
        setTimeout(() => {
            const reply: Message = {
                id: (Date.now() + 1).toString(),
                requestId,
                text: 'Sounds good! See you then.',
                sender: 'them',
                timestamp: new Date(),
            };
            setMessages(prev => [...prev, reply]);
        }, 3000);
    };

    const getMessages = (requestId: string) => {
        return messages.filter(m => m.requestId === requestId).sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
    };

    return (
        <ChatContext.Provider value={{ messages, sendMessage, getMessages }}>
            {children}
        </ChatContext.Provider>
    );
};
