import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-ui-button',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <button 
      mat-raised-button 
      [color]="color"
      [disabled]="disabled || loading"
      [type]="type"
      [class]="buttonClass"
      (click)="onClick.emit($event)">
      @if (loading) {
        <mat-spinner diameter="20" style="display: inline-block; margin-right: 8px;"></mat-spinner>
      }
      @if (icon && !loading) {
        <mat-icon>{{ icon }}</mat-icon>
      }
      <ng-content></ng-content>
    </button>
  `,
  styles: [`
    button {
      min-width: 80px;
    }
  `]
})
export class UiButtonComponent {
  @Input() color: 'primary' | 'accent' | 'warn' = 'primary';
  @Input() disabled = false;
  @Input() loading = false;
  @Input() type: 'button' | 'submit' | 'reset' = 'button';
  @Input() icon?: string;
  @Input() buttonClass = '';
  @Output() onClick = new EventEmitter<Event>();
}
