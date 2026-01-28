import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, of, catchError } from 'rxjs';
import { Record, Format, Genre } from '../models/record.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class RecordService {
  private apiUrl = 'http://localhost:3000/api'; // Adjust based on your backend URL

  // Pre-loaded sample records for development
  private defaultRecords: Record[] = [
    {
      id: 1,
      recordTitle: 'Abbey Road',
      artist: 'The Beatles',
      format: 'Vinyl',
      genre: 'Rock',
      releaseYear: 1969,
      price: 29.99,
      stockQuantity: 15,
      customerId: '12345A',
      customerFirstName: 'John',
      customerLastName: 'Smith',
      customerContactNumber: '5551234567',
      customerEmail: 'john.smith@email.com'
    },
    {
      id: 2,
      recordTitle: 'Kind of Blue',
      artist: 'Miles Davis',
      format: 'Vinyl',
      genre: 'Jazz',
      releaseYear: 1959,
      price: 34.99,
      stockQuantity: 8,
      customerId: '23456B',
      customerFirstName: 'Sarah',
      customerLastName: 'Johnson',
      customerContactNumber: '5552345678',
      customerEmail: 'sarah.j@email.com'
    },
    {
      id: 3,
      recordTitle: 'Thriller',
      artist: 'Michael Jackson',
      format: 'CD',
      genre: 'Pop',
      releaseYear: 1982,
      price: 19.99,
      stockQuantity: 25,
      customerId: '34567C',
      customerFirstName: 'Michael',
      customerLastName: 'Brown',
      customerContactNumber: '5553456789',
      customerEmail: 'm.brown@email.com'
    },
    {
      id: 4,
      recordTitle: 'The Dark Side of the Moon',
      artist: 'Pink Floyd',
      format: 'Vinyl',
      genre: 'Rock',
      releaseYear: 1973,
      price: 32.99,
      stockQuantity: 12,
      customerId: '45678D',
      customerFirstName: 'Emily',
      customerLastName: 'Davis',
      customerContactNumber: '5554567890',
      customerEmail: 'emily.d@email.com'
    },
    {
      id: 5,
      recordTitle: 'Blue',
      artist: 'Joni Mitchell',
      format: 'Vinyl',
      genre: 'Folk',
      releaseYear: 1971,
      price: 27.99,
      stockQuantity: 6,
      customerId: '56789E',
      customerFirstName: 'David',
      customerLastName: 'Wilson',
      customerContactNumber: '5555678901',
      customerEmail: 'd.wilson@email.com'
    },
    {
      id: 6,
      recordTitle: 'To Pimp a Butterfly',
      artist: 'Kendrick Lamar',
      format: 'CD',
      genre: 'Hip-Hop',
      releaseYear: 2015,
      price: 18.99,
      stockQuantity: 20,
      customerId: '67890F',
      customerFirstName: 'James',
      customerLastName: 'Taylor',
      customerContactNumber: '5556789012',
      customerEmail: 'j.taylor@email.com'
    },
    {
      id: 7,
      recordTitle: 'Rumours',
      artist: 'Fleetwood Mac',
      format: 'Vinyl',
      genre: 'Rock',
      releaseYear: 1977,
      price: 31.99,
      stockQuantity: 10,
      customerId: '78901G',
      customerFirstName: 'Lisa',
      customerLastName: 'Anderson',
      customerContactNumber: '5557890123',
      customerEmail: 'l.anderson@email.com'
    },
    {
      id: 8,
      recordTitle: 'Back in Black',
      artist: 'AC/DC',
      format: 'CD',
      genre: 'Rock',
      releaseYear: 1980,
      price: 16.99,
      stockQuantity: 30,
      customerId: '89012H',
      customerFirstName: 'Robert',
      customerLastName: 'Martinez',
      customerContactNumber: '5558901234',
      customerEmail: 'r.martinez@email.com'
    },
    {
      id: 9,
      recordTitle: 'The Miseducation of Lauryn Hill',
      artist: 'Lauryn Hill',
      format: 'Vinyl',
      genre: 'R&B',
      releaseYear: 1998,
      price: 35.99,
      stockQuantity: 5,
      customerId: '90123I',
      customerFirstName: 'Maria',
      customerLastName: 'Garcia',
      customerContactNumber: '5559012345',
      customerEmail: 'm.garcia@email.com'
    },
    {
      id: 10,
      recordTitle: 'Nevermind',
      artist: 'Nirvana',
      format: 'Vinyl',
      genre: 'Rock',
      releaseYear: 1991,
      price: 28.99,
      stockQuantity: 18,
      customerId: '01234J',
      customerFirstName: 'Chris',
      customerLastName: 'Lee',
      customerContactNumber: '5550123456',
      customerEmail: 'c.lee@email.com'
    }
  ];

  // Pre-loaded formats
  private defaultFormats: Format[] = [
    { id: 1, name: 'Vinyl' },
    { id: 2, name: 'CD' },
    { id: 3, name: 'Cassette' },
    { id: 4, name: 'Digital' }
  ];

  // Pre-loaded genres
  private defaultGenres: Genre[] = [
    { id: 1, name: 'Rock' },
    { id: 2, name: 'Pop' },
    { id: 3, name: 'Jazz' },
    { id: 4, name: 'Hip-Hop' },
    { id: 5, name: 'R&B' },
    { id: 6, name: 'Country' },
    { id: 7, name: 'Folk' },
    { id: 8, name: 'Electronic' },
    { id: 9, name: 'Classical' },
    { id: 10, name: 'Blues' }
  ];

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    });
  }

  getRecords(): Observable<Record[]> {
    return this.http.get<Record[]>(`${this.apiUrl}/records`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(() => {
        // Return pre-loaded records if API is unavailable
        return of([...this.defaultRecords]);
      })
    );
  }

  getRecordById(id: number): Observable<Record> {
    return this.http.get<Record>(`${this.apiUrl}/records/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(() => {
        // Return pre-loaded record if API is unavailable
        const record = this.defaultRecords.find(r => r.id === id);
        if (record) {
          return of(record);
        }
        throw new Error('Record not found');
      })
    );
  }

  createRecord(record: Record): Observable<Record> {
    const headers = this.getHeaders();
    console.log('Creating record - URL:', `${this.apiUrl}/records`);
    console.log('Creating record - Headers:', headers);
    console.log('Creating record - Data:', record);
    
    return this.http.post<Record>(`${this.apiUrl}/records`, record, {
      headers: headers
    });
  }

  updateRecord(id: number, record: Record): Observable<Record> {
    const headers = this.getHeaders();
    console.log('Updating record - URL:', `${this.apiUrl}/records/${id}`);
    console.log('Updating record - Headers:', headers);
    console.log('Updating record - Data:', record);
    
    return this.http.put<Record>(`${this.apiUrl}/records/${id}`, record, {
      headers: headers
    });
  }

  deleteRecord(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/records/${id}`, {
      headers: this.getHeaders()
    });
  }

  getFormats(): Observable<Format[]> {
    return this.http.get<Format[]>(`${this.apiUrl}/formats`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(() => {
        // Return pre-loaded formats if API is unavailable
        return of(this.defaultFormats);
      })
    );
  }

  getGenres(): Observable<Genre[]> {
    return this.http.get<Genre[]>(`${this.apiUrl}/genres`, {
      headers: this.getHeaders()
    }).pipe(
      catchError(() => {
        // Return pre-loaded genres if API is unavailable
        return of(this.defaultGenres);
      })
    );
  }
}






