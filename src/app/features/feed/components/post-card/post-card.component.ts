import { Component, Input, Output, EventEmitter, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { Post } from '../../../../core/models/post.model';
import { UiTagComponent } from '../../../../shared/components/ui-tag/ui-tag.component';
import { RelativeTimePipe } from '../../../../shared/pipes/relative-time.pipe';

@Component({
    selector: 'app-post-card',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule,
        MatCardModule,
        UiTagComponent,
        RelativeTimePipe
    ],
    templateUrl: './post-card.component.html',
    styleUrls: ['./post-card.component.scss']
})
export class PostCardComponent {
    @Input() post!: Post;
    @Input() showActions = true;
    @Output() like = new EventEmitter<number>();
    @Output() bookmark = new EventEmitter<number>();

    constructor(private router: Router) { }

    @HostListener('click')
    navigateToPost(): void {
        this.router.navigate(['/post', this.post.id]);
    }

    getBodyPreview(): string {
        // Replace spoiler content ||text|| with [spoiler]
        let body = this.post.body.replace(/\|\|[^|]+\|\|/g, '[spoiler]');
        const maxLength = 150;
        if (body.length <= maxLength) {
            return body;
        }
        return body.substring(0, maxLength) + '...';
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

    onLike(event: Event): void {
        event.stopPropagation();
        this.like.emit(this.post.id);
    }

    onBookmark(event: Event): void {
        event.stopPropagation();
        this.bookmark.emit(this.post.id);
    }


}
