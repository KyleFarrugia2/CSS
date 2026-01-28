import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RecordService } from '../../services/record.service';
import { Format, Genre, Record } from '../../models/record.model';

function customerIdValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value || value === '') {
    return null; // Optional field, no validation if empty
  }
  if (!/^[0-9]+[A-Za-z]$/.test(value)) {
    return { pattern: true };
  }
  return null;
}

function contactNumberValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value || value === '') {
    return null; // Optional field, no validation if empty
  }
  // Must be numeric, non-negative, and at least 8 characters
  if (!/^\d+$/.test(value)) {
    return { numeric: true };
  }
  if (parseFloat(value) < 0) {
    return { negative: true };
  }
  if (value.length < 8) {
    return { minlength: { requiredLength: 8, actualLength: value.length } };
  }
  return null;
}

@Component({
  selector: 'app-update-record',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="update-record-container">
      <h2>Update Record Entry</h2>
      
      <div *ngIf="isLoadingData" class="loading">Loading record data...</div>
      <div *ngIf="errorMessage" class="error-message">{{ errorMessage }}</div>

      <form [formGroup]="recordForm" (ngSubmit)="onSubmit()" class="record-form" *ngIf="!isLoadingData">
        <div class="form-section">
          <h3>Record Information</h3>
          
          <div class="form-group">
            <label for="recordTitle">Record Title <span class="required">*</span></label>
            <input 
              type="text" 
              id="recordTitle" 
              formControlName="recordTitle"
              [class.error]="isFieldInvalid('recordTitle')">
            <div *ngIf="isFieldInvalid('recordTitle')" class="error-message">
              <span *ngIf="recordForm.get('recordTitle')?.errors?.['required']">Record title is required</span>
            </div>
          </div>

          <div class="form-group">
            <label for="artist">Artist <span class="required">*</span></label>
            <input 
              type="text" 
              id="artist" 
              formControlName="artist"
              [class.error]="isFieldInvalid('artist')">
            <div *ngIf="isFieldInvalid('artist')" class="error-message">
              <span *ngIf="recordForm.get('artist')?.errors?.['required']">Artist is required</span>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="format">Format <span class="required">*</span></label>
              <select 
                id="format" 
                formControlName="format"
                [class.error]="isFieldInvalid('format')">
                <option value="">Select Format</option>
                <option *ngFor="let format of formats" [value]="format.name">{{ format.name }}</option>
              </select>
              <div *ngIf="isFieldInvalid('format')" class="error-message">
                <span *ngIf="recordForm.get('format')?.errors?.['required']">Format is required</span>
              </div>
            </div>

            <div class="form-group">
              <label for="genre">Genre <span class="required">*</span></label>
              <select 
                id="genre" 
                formControlName="genre"
                [class.error]="isFieldInvalid('genre')">
                <option value="">Select Genre</option>
                <option *ngFor="let genre of genres" [value]="genre.name">{{ genre.name }}</option>
              </select>
              <div *ngIf="isFieldInvalid('genre')" class="error-message">
                <span *ngIf="recordForm.get('genre')?.errors?.['required']">Genre is required</span>
              </div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="releaseYear">Release Year <span class="required">*</span></label>
              <input 
                type="number" 
                id="releaseYear" 
                formControlName="releaseYear"
                min="1900"
                max="2100"
                [class.error]="isFieldInvalid('releaseYear')">
              <div *ngIf="isFieldInvalid('releaseYear')" class="error-message">
                <span *ngIf="recordForm.get('releaseYear')?.errors?.['required']">Release year is required</span>
                <span *ngIf="recordForm.get('releaseYear')?.errors?.['min']">Year must be 1900 or later</span>
                <span *ngIf="recordForm.get('releaseYear')?.errors?.['max']">Year must be 2100 or earlier</span>
              </div>
            </div>

            <div class="form-group">
              <label for="price">Price <span class="required">*</span></label>
              <input 
                type="number" 
                id="price" 
                formControlName="price"
                step="0.01"
                min="0"
                [class.error]="isFieldInvalid('price')">
              <div *ngIf="isFieldInvalid('price')" class="error-message">
                <span *ngIf="recordForm.get('price')?.errors?.['required']">Price is required</span>
                <span *ngIf="recordForm.get('price')?.errors?.['min']">Price must be 0 or greater</span>
              </div>
            </div>

            <div class="form-group">
              <label for="stockQuantity">Stock Quantity <span class="required">*</span></label>
              <input 
                type="number" 
                id="stockQuantity" 
                formControlName="stockQuantity"
                min="0"
                [class.error]="isFieldInvalid('stockQuantity')">
              <div *ngIf="isFieldInvalid('stockQuantity')" class="error-message">
                <span *ngIf="recordForm.get('stockQuantity')?.errors?.['required']">Stock quantity is required</span>
                <span *ngIf="recordForm.get('stockQuantity')?.errors?.['min']">Stock quantity must be 0 or greater</span>
              </div>
            </div>
          </div>
        </div>

        <div class="form-section">
          <h3>Customer Information (Optional)</h3>
          
          <div class="form-group">
            <label for="customerId">Customer ID</label>
            <input 
              type="text" 
              id="customerId" 
              formControlName="customerId"
              pattern="[0-9]+[A-Za-z]"
              placeholder="e.g., 12345A">
            <div *ngIf="isFieldInvalid('customerId')" class="error-message">
              <span *ngIf="recordForm.get('customerId')?.errors?.['pattern']">Customer ID must be a number followed by a letter</span>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="customerFirstName">First Name</label>
              <input 
                type="text" 
                id="customerFirstName" 
                formControlName="customerFirstName">
            </div>

            <div class="form-group">
              <label for="customerLastName">Last Name</label>
              <input 
                type="text" 
                id="customerLastName" 
                formControlName="customerLastName">
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="customerContactNumber">Contact Number</label>
              <input 
                type="tel" 
                id="customerContactNumber" 
                formControlName="customerContactNumber"
                [class.error]="isFieldInvalid('customerContactNumber')">
              <div *ngIf="isFieldInvalid('customerContactNumber')" class="error-message">
                <span *ngIf="recordForm.get('customerContactNumber')?.errors?.['numeric']">Contact number must be numeric</span>
                <span *ngIf="recordForm.get('customerContactNumber')?.errors?.['negative']">Contact number must be non-negative</span>
                <span *ngIf="recordForm.get('customerContactNumber')?.errors?.['minlength']">Contact number must be at least 8 characters long</span>
              </div>
            </div>

            <div class="form-group">
              <label for="customerEmail">Email</label>
              <input 
                type="email" 
                id="customerEmail" 
                formControlName="customerEmail"
                [class.error]="isFieldInvalid('customerEmail')">
              <div *ngIf="isFieldInvalid('customerEmail')" class="error-message">
                <span *ngIf="recordForm.get('customerEmail')?.errors?.['email']">Invalid email format</span>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="errorMessage" class="error-message" style="margin-bottom: 15px;">
          {{ errorMessage }}
        </div>

        <div *ngIf="successMessage" class="success-message" style="margin-bottom: 15px;">
          {{ successMessage }}
        </div>

        <div class="form-actions">
          <button 
            type="button" 
            (click)="cancel()" 
            class="btn btn-secondary">
            Cancel
          </button>
          <button 
            type="submit" 
            class="btn btn-primary" 
            [disabled]="recordForm.invalid || isLoading">
            {{ isLoading ? 'Updating...' : 'Update Record' }}
          </button>
        </div>
      </form>
    </div>
  `,
  styles: [`
    .update-record-container {
      background: white;
      border-radius: 8px;
      padding: 30px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .loading {
      text-align: center;
      padding: 20px;
      color: #666;
    }

    .form-section {
      margin-bottom: 30px;
      padding-bottom: 20px;
      border-bottom: 1px solid #eee;
    }

    .form-section:last-of-type {
      border-bottom: none;
    }

    .form-section h3 {
      margin-bottom: 20px;
      color: #333;
    }

    .form-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
    }

    .required {
      color: #dc3545;
    }

    .form-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      margin-top: 30px;
    }
  `]
})
export class UpdateRecordComponent implements OnInit {
  recordForm: FormGroup;
  formats: Format[] = [];
  genres: Genre[] = [];
  recordId!: number;
  isLoadingData: boolean = false;
  isLoading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private recordService: RecordService
  ) {
    this.recordForm = this.fb.group({
      recordTitle: ['', Validators.required],
      artist: ['', Validators.required],
      format: ['', Validators.required],
      genre: ['', Validators.required],
      releaseYear: ['', [Validators.required, Validators.min(1900), Validators.max(2100)]],
      price: ['', [Validators.required, Validators.min(0)]],
      stockQuantity: ['', [Validators.required, Validators.min(0)]],
      customerId: ['', customerIdValidator],
      customerFirstName: [''],
      customerLastName: [''],
      customerContactNumber: ['', contactNumberValidator],
      customerEmail: ['', Validators.email]
    });
  }

  ngOnInit(): void {
    this.recordId = +this.route.snapshot.paramMap.get('id')!;
    this.loadFormats();
    this.loadGenres();
    this.loadRecord();
  }

  loadFormats(): void {
    this.recordService.getFormats().subscribe({
      next: (data: Format[]) => {
        this.formats = data;
      },
      error: (error: any) => {
        this.errorMessage = 'Failed to load formats.';
      }
    });
  }

  loadGenres(): void {
    this.recordService.getGenres().subscribe({
      next: (data: Genre[]) => {
        this.genres = data;
      },
      error: (error: any) => {
        this.errorMessage = 'Failed to load genres.';
      }
    });
  }

  loadRecord(): void {
    this.isLoadingData = true;
    this.recordService.getRecordById(this.recordId).subscribe({
      next: (record: Record) => {
        this.recordForm.patchValue({
          recordTitle: record.recordTitle,
          artist: record.artist,
          format: record.format,
          genre: record.genre,
          releaseYear: record.releaseYear,
          price: record.price,
          stockQuantity: record.stockQuantity,
          customerId: record.customerId || '',
          customerFirstName: record.customerFirstName || '',
          customerLastName: record.customerLastName || '',
          customerContactNumber: record.customerContactNumber || '',
          customerEmail: record.customerEmail || ''
        });
        this.isLoadingData = false;
      },
      error: (error: any) => {
        this.errorMessage = error.error?.message || 'Failed to load record.';
        this.isLoadingData = false;
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.recordForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  onSubmit(): void {
    if (this.recordForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';
      this.successMessage = '';


      const formData = this.recordForm.value;
      console.log('Updating record:', this.recordId, formData); // Debug log
      
      this.recordService.updateRecord(this.recordId, formData).subscribe({
        next: (response) => {
          console.log('Record updated successfully:', response); // Debug log
          this.successMessage = 'Record updated successfully!';
          this.isLoading = false;
          setTimeout(() => {
            this.router.navigate(['/records', this.recordId]);
          }, 1500);
        },
        error: (error: any) => {
          console.error('Error updating record:', error); // Debug log
          console.error('Error details:', {
            status: error.status,
            statusText: error.statusText,
            message: error.message,
            error: error.error
          });
          
          // More detailed error messages
          if (error.status === 0) {
            this.errorMessage = 'Cannot connect to server. Please ensure the backend is running on http://localhost:3000';
          } else if (error.status === 401) {
            this.errorMessage = 'Authentication failed. Please log in again.';
          } else if (error.status === 403) {
            this.errorMessage = 'You do not have permission to update records.';
          } else if (error.status === 400) {
            this.errorMessage = error.error?.message || 'Invalid data. Please check all fields.';
          } else if (error.status === 404) {
            this.errorMessage = 'Record not found.';
          } else if (error.status === 500) {
            this.errorMessage = 'Server error. Please try again later.';
          } else {
            this.errorMessage = error.error?.message || `Failed to update record. (Status: ${error.status})`;
          }
          this.isLoading = false;
        }
      });
    }
  }

  cancel(): void {
    this.router.navigate(['/records', this.recordId]);
  }
}

