import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { PostService, PostFilters } from '../../../../core/services/post.service';
import { LikeService } from '../../../../core/services/like.service';
import { BookmarkService } from '../../../../core/services/bookmark.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { Post } from '../../../../core/models/post.model';
import { forkJoin } from 'rxjs';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { UiLoadingComponent } from '../../../../shared/components/ui-loading/ui-loading.component';
import { UiCardComponent } from '../../../../shared/components/ui-card/ui-card.component';
import { PostFiltersComponent } from '../../components/post-filters/post-filters.component';
import { PostCardComponent } from '../../components/post-card/post-card.component';

@Component({
    selector: 'app-feed-list',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        MatIconModule,
        UiButtonComponent,
        UiLoadingComponent,
        UiCardComponent,
        PostFiltersComponent,
        PostCardComponent
    ],
    templateUrl: './feed-list.component.html',
    styleUrls: ['./feed-list.component.scss']
})
export class FeedListComponent implements OnInit {
    posts: Post[] = [];
    loading = false;
    currentFilters: PostFilters = { sort: 'newest' };

    constructor(
        private postService: PostService,
        private likeService: LikeService,
        private bookmarkService: BookmarkService,
        private authService: AuthService,
        private toastService: ToastService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadPosts();
    }

    loadPosts(): void {
        this.loading = true;
        const userId = this.authService.currentUser()?.id;

        this.postService.getPosts(this.currentFilters).subscribe({
            next: (posts) => {
                if (userId) {
                    // Enrich posts with like and bookmark status
                    this.enrichPosts(posts, userId);
                } else {
                    this.posts = posts;
                    this.loading = false;
                }
            },
            error: () => {
                this.loading = false;
                this.toastService.error('Failed to load posts');
            }
        });
    }

    enrichPosts(posts: Post[], userId: number): void {
        const likeRequests = posts.map(post =>
            this.likeService.getUserLikeForPost(userId, post.id)
        );
        const bookmarkRequests = posts.map(post =>
            this.bookmarkService.getUserBookmarkForPost(userId, post.id)
        );
        const likeCountRequests = posts.map(post =>
            this.likeService.getLikesByPost(post.id)
        );

        forkJoin([
            forkJoin(likeRequests),
            forkJoin(bookmarkRequests),
            forkJoin(likeCountRequests)
        ]).subscribe({
            next: ([likes, bookmarks, likeCounts]) => {
                this.posts = posts.map((post, index) => ({
                    ...post,
                    isLiked: !!likes[index],
                    isBookmarked: !!bookmarks[index],
                    likeCount: likeCounts[index]?.length || 0
                }));

                // Apply client-side filters
                if (this.currentFilters.liked) {
                    this.posts = this.posts.filter(p => p.isLiked);
                }
                if (this.currentFilters.saved) {
                    this.posts = this.posts.filter(p => p.isBookmarked);
                }

                this.loading = false;
            },
            error: () => {
                this.posts = posts;
                this.loading = false;
            }
        });
    }

    onFiltersChange(filters: PostFilters): void {
        this.currentFilters = filters;
        this.loadPosts();
    }

    onViewDetails(postId: number): void {
        this.router.navigate(['/post', postId]);
    }

    onLike(postId: number): void {
        const userId = this.authService.currentUser()?.id;
        if (!userId) return;

        this.likeService.toggleLike(userId, postId).subscribe({
            next: (isLiked) => {
                const post = this.posts.find(p => p.id === postId);
                if (post) {
                    post.isLiked = isLiked;
                    post.likeCount = (post.likeCount || 0) + (isLiked ? 1 : -1);
                }
                this.toastService.success(isLiked ? 'Post liked!' : 'Post unliked!');
            },
            error: () => {
                this.toastService.error('Failed to update like');
            }
        });
    }

    onBookmark(postId: number): void {
        const userId = this.authService.currentUser()?.id;
        if (!userId) return;

        this.bookmarkService.toggleBookmark(userId, postId).subscribe({
            next: (isBookmarked) => {
                const post = this.posts.find(p => p.id === postId);
                if (post) {
                    post.isBookmarked = isBookmarked;
                }
                this.toastService.success(isBookmarked ? 'Post bookmarked!' : 'Bookmark removed!');
            },
            error: () => {
                this.toastService.error('Failed to update bookmark');
            }
        });
    }
}
