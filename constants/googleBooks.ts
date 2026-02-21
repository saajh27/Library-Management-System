
export const fetchBookCover = async (title: string, author?: string): Promise<string | null> => {
    try {
        // Use quotes for exact phrase match on title
        const query = author
            ? `intitle:"${title}"+inauthor:"${author}"`
            : `intitle:"${title}"`;

        const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=1&printType=books&img=1`;
        const response = await fetch(url);
        const data = await response.json();

        if (data.items && data.items.length > 0) {
            const volumeInfo = data.items[0].volumeInfo;
            if (volumeInfo.imageLinks) {
                // Return the best available image, prioritizing higher quality
                return volumeInfo.imageLinks.extraLarge ||
                    volumeInfo.imageLinks.large ||
                    volumeInfo.imageLinks.medium ||
                    volumeInfo.imageLinks.small ||
                    volumeInfo.imageLinks.thumbnail ||
                    volumeInfo.imageLinks.smallThumbnail ||
                    null;
            }
        }
        return null;
    } catch (error) {
        console.error('Error fetching book cover:', error);
        return null;
    }
};
