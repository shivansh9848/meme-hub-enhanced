export type Mood = 'happy' | 'funny' | 'sarcastic' | 'confused' | 'stressed' | 'tired' | 'nervous' | 'excited';

export interface Post {
    id: number;
    userId: number;
    title?: string;
    body: string;
    tags: string[];
    mood: Mood;
    team: string;
    createdAt: string;
    updatedAt: string;
    deleted: boolean;
    author?: {
        name: string;
        avatar: string;
    };
    likeCount?: number;
    isLiked?: boolean;
    isBookmarked?: boolean;
}

export interface CreatePostDto {
    title?: string;
    body: string;
    tags: string[];
    mood: Mood;
    team: string;
}

export interface UpdatePostDto {
    title?: string;
    body: string;
    tags: string[];
    mood: Mood;
    team?: string;
}
