import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar">
      <div class="container">
        <div class="nav-content">
          <h1 class="nav-title">Music Retailer System</h1>
          <div class="nav-links">
            <a 
              *ngIf="!isAuthenticated()" 
              routerLink="/login" 
              routerLinkActive="active"
              class="nav-link">
              Login
            </a>
            <a 
              *ngIf="isAuthenticated()" 
              routerLink="/records" 
              routerLinkActive="active"
              class="nav-link">
              Records
            </a>
            <a 
              *ngIf="isAuthenticated() && canAdd()" 
              routerLink="/add-record" 
              routerLinkActive="active"
              class="nav-link">
              Add Records
            </a>
            <div *ngIf="isAuthenticated()" class="user-info">
              <span class="user-role">{{ getCurrentUserRole() }}</span>
              <button (click)="logout()" class="btn btn-secondary">Logout</button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background-color: #343a40;
      color: white;
      padding: 15px 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .nav-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .nav-title {
      font-size: 24px;
      margin: 0;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .nav-link {
      color: white;
      text-decoration: none;
      padding: 8px 16px;
      border-radius: 4px;
      transition: background-color 0.3s;
    }

    .nav-link:hover {
      background-color: rgba(255,255,255,0.1);
    }

    .nav-link.active {
      background-color: #007bff;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .user-role {
      font-size: 14px;
      color: #ccc;
    }
  `]
})
export class NavigationComponent {
  constructor(private authService: AuthService) {}

  isAuthenticated(): boolean {
    return this.authService.isAuthenticated();
  }

  canAdd(): boolean {
    return this.authService.hasPermission('add');
  }

  getCurrentUserRole(): string {
    const user = this.authService.getCurrentUser();
    return user ? user.role : '';
  }

  logout(): void {
    this.authService.logout();
  }
}






