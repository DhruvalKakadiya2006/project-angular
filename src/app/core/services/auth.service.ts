import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { User, AuthResponse } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly API = 'http://localhost:5000/api/auth';
    private readonly TOKEN_KEY = 'invoicepro_token';
    private readonly USER_KEY = 'invoicepro_user';

    currentUser = signal<User | null>(this.getStoredUser());
    isAuthenticated = computed(() => !!this.currentUser());

    constructor(private http: HttpClient, private router: Router) { }

    register(data: { name: string; email: string; password: string }): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.API}/register`, data).pipe(
            tap(res => this.setSession(res))
        );
    }

    login(data: { email: string; password: string }): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.API}/login`, data).pipe(
            tap(res => this.setSession(res))
        );
    }

    getProfile(): Observable<User> {
        return this.http.get<User>(`${this.API}/me`).pipe(
            tap(user => {
                const stored = this.getStoredUser();
                const updated = { ...stored, ...user };
                localStorage.setItem(this.USER_KEY, JSON.stringify(updated));
                this.currentUser.set(updated);
            })
        );
    }

    updateProfile(data: Partial<User>): Observable<User> {
        return this.http.put<User>(`${this.API}/me`, data).pipe(
            tap(user => {
                const stored = this.getStoredUser();
                const updated = { ...stored, ...user };
                localStorage.setItem(this.USER_KEY, JSON.stringify(updated));
                this.currentUser.set(updated);
            })
        );
    }

    logout(): void {
        localStorage.removeItem(this.TOKEN_KEY);
        localStorage.removeItem(this.USER_KEY);
        this.currentUser.set(null);
        this.router.navigate(['/auth/login']);
    }

    getToken(): string | null {
        return localStorage.getItem(this.TOKEN_KEY);
    }

    private setSession(res: AuthResponse): void {
        localStorage.setItem(this.TOKEN_KEY, res.token);
        const user: User = { _id: res._id, name: res.name, email: res.email, businessName: res.businessName, token: res.token };
        localStorage.setItem(this.USER_KEY, JSON.stringify(user));
        this.currentUser.set(user);
    }

    private getStoredUser(): User | null {
        try {
            const u = localStorage.getItem(this.USER_KEY);
            return u ? JSON.parse(u) : null;
        } catch { return null; }
    }
}
