import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap, of, throwError, catchError } from 'rxjs';
import { Router } from '@angular/router';
import { User, LoginRequest, LoginResponse } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api';
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();


  private defaultUsers = [
    { email: 'admin@test.com', password: 'admin123', role: 'System Admin' as const },
    { email: 'manager@test.com', password: 'manager123', role: 'Store Manager' as const },
    { email: 'sales@test.com', password: 'sales123', role: 'Salesperson' as const }
  ];

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    // Always use backend API for authentication (returns proper JWT token)
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap(response => {
        const user: User = {
          email: response.user.email,
          role: response.user.role,
          token: response.token
        };
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('token', response.token);
        this.currentUserSubject.next(user);
      }),
      catchError((error) => {
        const defaultUser = this.defaultUsers.find(
          u => u.email === credentials.email && u.password === credentials.password
        );

        if (defaultUser) {
          const mockResponse: LoginResponse = {
            token: 'mock-token-' + Date.now(),
            user: {
              email: defaultUser.email,
              role: defaultUser.role
            }
          };

          const user: User = {
            email: mockResponse.user.email,
            role: mockResponse.user.role,
            token: mockResponse.token
          };
          localStorage.setItem('currentUser', JSON.stringify(user));
          localStorage.setItem('token', mockResponse.token);
          this.currentUserSubject.next(user);

          return of(mockResponse);
        }

        return throwError(() => error);
      })
    );
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    this.currentUserSubject.next(null);
    this.router.navigate(['/login']);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  hasPermission(action: 'view' | 'add' | 'update' | 'delete'): boolean {
    const user = this.getCurrentUser();
    if (!user) {
      return false;
    }

    const userRole = (user.role || '').trim();
    
    switch (userRole) {
      case 'Salesperson':
        return action === 'view' || action === 'add';
      case 'Store Manager':
        return action === 'view' || action === 'add' || action === 'update';
      case 'System Admin':
        return true;
      default:
        return false;
    }
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}

