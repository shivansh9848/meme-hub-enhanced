import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-ui-modal',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title>
      {{ title }}
      <button mat-icon-button mat-dialog-close style="float: right;">
        <mat-icon>close</mat-icon>
      </button>
    </h2>
    <mat-dialog-content>
      <ng-content></ng-content>
    </mat-dialog-content>
    @if (showActions) {
      <mat-dialog-actions align="end">
        <ng-content select="[actions]"></ng-content>
      </mat-dialog-actions>
    }
  `
})
export class UiModalComponent {
  @Input() title = '';
  @Input() showActions = true;
}
