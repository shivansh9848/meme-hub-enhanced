export interface Flag {
    id: number;
    postId: number;
    userId: number;
    reason: string;
    status: 'open' | 'closed';
    createdAt: string;
    post?: {
        title?: string;
        body: string;
        team: string;
    };
    user?: {
        name: string;
    };
}

export interface CreateFlagDto {
    postId: number;
    userId: number;
    reason: string;
    status: 'open';
}

export interface UpdateFlagDto {
    status: 'open' | 'closed';
}
