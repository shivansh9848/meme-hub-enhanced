import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

interface SpoilerSegment {
    text: string;
    isSpoiler: boolean;
    revealed: boolean;
}

@Component({
    selector: 'app-spoiler-text',
    standalone: true,
    imports: [
        CommonModule,
        MatButtonModule,
        MatIconModule
    ],
    templateUrl: './spoiler-text.component.html',
    styleUrls: ['./spoiler-text.component.scss']
})
export class SpoilerTextComponent implements OnInit {
    @Input() text = '';
    segments: SpoilerSegment[] = [];
    allRevealed = false;

    ngOnInit(): void {
        this.parseText();
    }

    parseText(): void {
        const spoilerRegex = /\|\|([^|]+)\|\|/g;
        let lastIndex = 0;
        let match;

        while ((match = spoilerRegex.exec(this.text)) !== null) {
            // Add text before spoiler
            if (match.index > lastIndex) {
                this.segments.push({
                    text: this.text.substring(lastIndex, match.index),
                    isSpoiler: false,
                    revealed: true
                });
            }

            // Add spoiler
            this.segments.push({
                text: match[1],
                isSpoiler: true,
                revealed: false
            });

            lastIndex = match.index + match[0].length;
        }

        // Add remaining text
        if (lastIndex < this.text.length) {
            this.segments.push({
                text: this.text.substring(lastIndex),
                isSpoiler: false,
                revealed: true
            });
        }
    }

    toggleSpoiler(index: number): void {
        this.segments[index].revealed = !this.segments[index].revealed;
    }

    revealAll(): void {
        this.segments.forEach(segment => {
            if (segment.isSpoiler) {
                segment.revealed = true;
            }
        });
        this.allRevealed = true;
    }

    collapseAll(): void {
        this.segments.forEach(segment => {
            if (segment.isSpoiler) {
                segment.revealed = false;
            }
        });
        this.allRevealed = false;
    }

    hasSpoilers(): boolean {
        return this.segments.some(s => s.isSpoiler);
    }
}
