import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatDividerModule } from '@angular/material/divider';
import { PostService } from '../../../../core/services/post.service';
import { LikeService } from '../../../../core/services/like.service';
import { BookmarkService } from '../../../../core/services/bookmark.service';
import { FlagService } from '../../../../core/services/flag.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';
import { Post } from '../../../../core/models/post.model';
import { MatDialog } from '@angular/material/dialog';
import { forkJoin } from 'rxjs';
import { UiButtonComponent } from '../../../../shared/components/ui-button/ui-button.component';
import { UiLoadingComponent } from '../../../../shared/components/ui-loading/ui-loading.component';
import { UiCardComponent } from '../../../../shared/components/ui-card/ui-card.component';
import { UiTagComponent } from '../../../../shared/components/ui-tag/ui-tag.component';
import { SpoilerTextComponent } from '../../components/spoiler-text/spoiler-text.component';
import { RelativeTimePipe } from '../../../../shared/pipes/relative-time.pipe';

@Component({
    selector: 'app-post-detail',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        MatDividerModule,
        UiButtonComponent,
        UiLoadingComponent,
        UiCardComponent,
        UiTagComponent,
        SpoilerTextComponent,
        RelativeTimePipe
    ],
    templateUrl: './post-detail.component.html',
    styleUrls: ['./post-detail.component.scss']
})
export class PostDetailComponent implements OnInit {
    post: Post | null = null;
    loading = false;
    isOwner = false;
    isAdmin = false;

    constructor(
        private route: ActivatedRoute,
        public router: Router,
        private postService: PostService,
        private likeService: LikeService,
        private bookmarkService: BookmarkService,
        private flagService: FlagService,
        private authService: AuthService,
        private toastService: ToastService,
        private dialog: MatDialog
    ) { }

    ngOnInit(): void {
        const postId = Number(this.route.snapshot.paramMap.get('id'));
        if (postId) {
            this.loadPost(postId);
        }
        this.isAdmin = this.authService.isAdmin();
    }

    loadPost(postId: number): void {
        this.loading = true;
        const userId = this.authService.currentUser()?.id;

        this.postService.getPostById(postId).subscribe({
            next: (post) => {
                this.post = post;
                this.isOwner = userId === post.userId;

                if (userId) {
                    this.enrichPost(post, userId);
                } else {
                    this.loading = false;
                }
            },
            error: () => {
                this.loading = false;
                this.toastService.error('Failed to load post');
                this.router.navigate(['/feed']);
            }
        });
    }

    enrichPost(post: Post, userId: number): void {
        forkJoin([
            this.likeService.getUserLikeForPost(userId, post.id),
            this.bookmarkService.getUserBookmarkForPost(userId, post.id),
            this.likeService.getLikesByPost(post.id)
        ]).subscribe({
            next: ([like, bookmark, likes]) => {
                if (this.post) {
                    this.post.isLiked = !!like;
                    this.post.isBookmarked = !!bookmark;
                    this.post.likeCount = likes.length;
                }
                this.loading = false;
            },
            error: () => {
                this.loading = false;
            }
        });
    }

    onLike(): void {
        if (!this.post) return;
        const userId = this.authService.currentUser()?.id;
        if (!userId) return;

        this.likeService.toggleLike(userId, this.post.id).subscribe({
            next: (isLiked) => {
                if (this.post) {
                    this.post.isLiked = isLiked;
                    this.post.likeCount = (this.post.likeCount || 0) + (isLiked ? 1 : -1);
                }
                this.toastService.success(isLiked ? 'Post liked!' : 'Post unliked!');
            }
        });
    }

    onBookmark(): void {
        if (!this.post) return;
        const userId = this.authService.currentUser()?.id;
        if (!userId) return;

        this.bookmarkService.toggleBookmark(userId, this.post.id).subscribe({
            next: (isBookmarked) => {
                if (this.post) {
                    this.post.isBookmarked = isBookmarked;
                }
                this.toastService.success(isBookmarked ? 'Post bookmarked!' : 'Bookmark removed!');
            }
        });
    }

    onEdit(): void {
        if (this.post) {
            this.router.navigate(['/edit', this.post.id]);
        }
    }

    onDelete(): void {
        if (!this.post) return;

        if (confirm('Are you sure you want to delete this post?')) {
            this.postService.deletePost(this.post.id).subscribe({
                next: () => {
                    this.toastService.success('Post deleted successfully');
                    this.router.navigate(['/feed']);
                },
                error: () => {
                    this.toastService.error('Failed to delete post');
                }
            });
        }
    }

    onReport(): void {
        if (!this.post) return;
        const userId = this.authService.currentUser()?.id;
        if (!userId) return;

        const reason = prompt('Please provide a reason for reporting this post:');
        if (reason) {
            this.flagService.createFlag({
                postId: this.post.id,
                userId,
                reason,
                status: 'open'
            }).subscribe({
                next: () => {
                    this.toastService.success('Post reported successfully');
                },
                error: () => {
                    this.toastService.error('Failed to report post');
                }
            });
        }
    }

    copyLink(): void {
        const url = window.location.href;
        navigator.clipboard.writeText(url).then(() => {
            this.toastService.success('Link copied to clipboard!');
        });
    }

    getMoodEmoji(mood: string): string {
        const moodMap: Record<string, string> = {
            'happy': '😊',
            'funny': '😂',
            'sarcastic': '😏',
            'confused': '😕',
            'stressed': '😰',
            'tired': '😴',
            'nervous': '😬',
            'excited': '🤩'
        };
        return moodMap[mood] || '😐';
    }
}
