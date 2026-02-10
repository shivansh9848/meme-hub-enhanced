import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map, forkJoin, of, switchMap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Post, CreatePostDto, UpdatePostDto } from '../models/post.model';
import { User } from '../models/user.model';

export interface PostFilters {
    q?: string;
    team?: string;
    tags?: string[];
    mood?: string;
    saved?: boolean;
    liked?: boolean;
    sort?: 'newest' | 'oldest';
    showDeleted?: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class PostService {
    private apiUrl = `${environment.apiUrl}/posts`;

    constructor(private http: HttpClient) { }

    getPosts(filters?: PostFilters): Observable<Post[]> {
        let params = new HttpParams();

        if (filters?.q) {
            params = params.set('q', filters.q);
        }
        if (filters?.team) {
            params = params.set('team', filters.team);
        }
        if (filters?.mood) {
            params = params.set('mood', filters.mood);
        }
        if (filters?.sort) {
            const sortParam = filters.sort === 'newest' ? 'createdAt' : 'createdAt';
            const orderParam = filters.sort === 'newest' ? 'desc' : 'asc';
            params = params.set('_sort', sortParam).set('_order', orderParam);
        }

        return this.http.get<Post[]>(this.apiUrl, { params }).pipe(
            map(posts => {
                // Client-side filtering for tags (contains any)
                if (filters?.tags && filters.tags.length > 0) {
                    posts = posts.filter(post =>
                        post.tags.some(tag => filters.tags!.includes(tag))
                    );
                }

                // Filter deleted posts
                if (!filters?.showDeleted) {
                    posts = posts.filter(post => !post.deleted);
                }

                return posts;
            }),
            // Enrich posts with author information
            switchMap(posts => {
                if (posts.length === 0) {
                    return of([]);
                }
                return forkJoin(posts.map(post => this.enrichPostWithAuthor(post)));
            })
        );
    }

    getPostById(id: number): Observable<Post> {
        return this.http.get<Post>(`${this.apiUrl}/${id}`).pipe(
            switchMap(post => this.enrichPostWithAuthor(post))
        );
    }

    createPost(post: CreatePostDto, userId: number): Observable<Post> {
        const newPost = {
            ...post,
            userId,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            deleted: false
        };
        return this.http.post<Post>(this.apiUrl, newPost);
    }

    updatePost(id: number, post: UpdatePostDto): Observable<Post> {
        const updatedPost = {
            ...post,
            updatedAt: new Date().toISOString()
        };
        return this.http.patch<Post>(`${this.apiUrl}/${id}`, updatedPost);
    }

    deletePost(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    softDeletePost(id: number): Observable<Post> {
        return this.http.patch<Post>(`${this.apiUrl}/${id}`, { deleted: true });
    }

    restorePost(id: number): Observable<Post> {
        return this.http.patch<Post>(`${this.apiUrl}/${id}`, { deleted: false });
    }

    getUserPosts(userId: number): Observable<Post[]> {
        return this.http.get<Post[]>(`${this.apiUrl}?userId=${userId}`);
    }

    private enrichPostWithAuthor(post: Post): Observable<Post> {
        if (post.userId) {
            return this.http.get<User>(`${environment.apiUrl}/users/${post.userId}`).pipe(
                map(user => ({
                    ...post,
                    author: {
                        name: user.name,
                        avatar: user.avatar
                    }
                }))
            );
        }
        return of(post);
    }

    private enrichPost(post: Post): Post {
        // This would normally fetch user data, but for simplicity we'll skip it
        return post;
    }
    getPostsByUser(userId: number): Observable<Post[]> {
        return this.http.get<Post[]>(`${this.apiUrl}?userId=${userId}`);
    }
}
