import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { AuthService } from '../../core/services/auth.service';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [
        CommonModule,
        RouterModule,
        MatToolbarModule,
        MatButtonModule,
        MatIconModule,
        MatMenuModule,
        MatDividerModule
    ],
    template: `
    <mat-toolbar color="primary">
      <span class="logo" routerLink="/feed">
        <mat-icon>emoji_emotions</mat-icon>
        HashedIn Memes
      </span>
      
      <span class="spacer"></span>
      
      @if (isAuthenticated()) {
        <button mat-button routerLink="/feed" routerLinkActive="active">
          <mat-icon>home</mat-icon>
          Feed
        </button>
        <button mat-button routerLink="/compose" routerLinkActive="active">
          <mat-icon>add</mat-icon>
          Create
        </button>
        
        @if (isAdmin()) {
          <button mat-button routerLink="/admin/moderation" routerLinkActive="active">
            <mat-icon>admin_panel_settings</mat-icon>
            Moderation
          </button>
        }
        
        <button mat-icon-button [matMenuTriggerFor]="menu">
          <mat-icon>account_circle</mat-icon>
        </button>
        <mat-menu #menu="matMenu">
          <button mat-menu-item routerLink="/me/profile">
            <mat-icon>person</mat-icon>
            Profile
          </button>
          <button mat-menu-item routerLink="/me/liked">
            <mat-icon>favorite</mat-icon>
            Liked Posts
          </button>
          <mat-divider></mat-divider>
          <button mat-menu-item (click)="logout()">
            <mat-icon>logout</mat-icon>
            Logout
          </button>
        </mat-menu>
      }
    </mat-toolbar>
  `,
    styles: [`
    .logo {
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 500;
      font-size: 1.2rem;
    }
    .spacer {
      flex: 1 1 auto;
    }
    .active {
      background-color: rgba(255, 255, 255, 0.1);
    }
  `]
})
export class HeaderComponent {
    isAuthenticated = computed(() => this.authService.isAuthenticated());
    isAdmin = computed(() => this.authService.isAdmin());

    constructor(private authService: AuthService) { }

    logout(): void {
        this.authService.logout();
    }
}
