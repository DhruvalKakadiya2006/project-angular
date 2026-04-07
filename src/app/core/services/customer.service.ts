import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Customer } from '../models/customer.model';

@Injectable({ providedIn: 'root' })
export class CustomerService {
    private readonly API = 'http://localhost:5000/api/customers';

    constructor(private http: HttpClient) { }

    getAll(): Observable<Customer[]> {
        return this.http.get<Customer[]>(this.API);
    }

    getById(id: string): Observable<Customer> {
        return this.http.get<Customer>(`${this.API}/${id}`);
    }

    create(data: Partial<Customer>): Observable<Customer> {
        return this.http.post<Customer>(this.API, data);
    }

    update(id: string, data: Partial<Customer>): Observable<Customer> {
        return this.http.put<Customer>(`${this.API}/${id}`, data);
    }

    delete(id: string): Observable<{ message: string }> {
        return this.http.delete<{ message: string }>(`${this.API}/${id}`);
    }
}
