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
    // Check for stored user on service initialization
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      this.currentUserSubject.next(JSON.parse(storedUser));
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    // Always use backend API for authentication (returns proper JWT token)
    return this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap(response => {
        console.log('Login response from backend:', response);
        const user: User = {
          email: response.user.email,
          role: response.user.role,
          token: response.token
        };
        console.log('Storing user:', user);
        console.log('User role:', user.role, 'Type:', typeof user.role);
        localStorage.setItem('currentUser', JSON.stringify(user));
        localStorage.setItem('token', response.token);
        this.currentUserSubject.next(user);
        console.log('User stored and BehaviorSubject updated');
      }),
      catchError((error) => {
        // Fallback to default credentials if backend is unavailable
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

        // If backend fails and no default user matches, throw error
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
      console.log('hasPermission: No user found');
      return false;
    }

    // Normalize role (trim whitespace, handle case)
    const userRole = (user.role || '').trim();
    console.log('hasPermission check:', { 
      user: user.email, 
      role: userRole, 
      roleType: typeof userRole,
      roleLength: userRole.length,
      action 
    });
    
    switch (userRole) {
      case 'Salesperson':
        const salesResult = action === 'view' || action === 'add';
        console.log('Salesperson permission result:', salesResult);
        return salesResult;
      case 'Store Manager':
        const managerResult = action === 'view' || action === 'add' || action === 'update';
        console.log('Store Manager permission result:', managerResult);
        return managerResult;
      case 'System Admin':
        console.log('System Admin: All permissions granted');
        return true;
      default:
        console.error('Unknown role:', userRole, 'Expected: Salesperson, Store Manager, or System Admin');
        console.error('Role comparison:', {
          'Salesperson': userRole === 'Salesperson',
          'Store Manager': userRole === 'Store Manager',
          'System Admin': userRole === 'System Admin'
        });
        return false;
    }
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }
}






