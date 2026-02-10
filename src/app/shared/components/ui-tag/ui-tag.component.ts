import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-ui-tag',
  standalone: true,
  imports: [CommonModule, MatChipsModule, MatIconModule],
  template: `
    <mat-chip 
      [color]="color"
      [removable]="removable"
      [disabled]="disabled"
      (removed)="onRemove.emit()">
      {{ label }}
      @if (removable) {
        <mat-icon matChipRemove>cancel</mat-icon>
      }
    </mat-chip>
  `
})
export class UiTagComponent {
  @Input() label = '';
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';
  @Input() removable = false;
  @Input() disabled = false;
  @Output() onRemove = new EventEmitter<void>();
}
