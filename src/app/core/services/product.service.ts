import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Product } from '../models/product.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
    private readonly API = 'http://localhost:5000/api/products';

    constructor(private http: HttpClient) { }

    getAll(): Observable<Product[]> {
        return this.http.get<Product[]>(this.API);
    }

    getById(id: string): Observable<Product> {
        return this.http.get<Product>(`${this.API}/${id}`);
    }

    create(data: Partial<Product>): Observable<Product> {
        return this.http.post<Product>(this.API, data);
    }

    update(id: string, data: Partial<Product>): Observable<Product> {
        return this.http.put<Product>(`${this.API}/${id}`, data);
    }

    delete(id: string): Observable<{ message: string }> {
        return this.http.delete<{ message: string }>(`${this.API}/${id}`);
    }
}
