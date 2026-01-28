import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { RecordService } from '../../services/record.service';
import { AuthService } from '../../services/auth.service';
import { Record } from '../../models/record.model';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Component({
  selector: 'app-record-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="record-list-container">
      <div class="header-section">
        <h2>Record Entries</h2>
        <div class="export-buttons" *ngIf="records.length > 0 && !isLoading">
          <button (click)="exportToExcel()" class="btn btn-export btn-excel">
            Export to Excel
          </button>
          <button (click)="exportToPDF()" class="btn btn-export btn-pdf">
            Export to PDF
          </button>
        </div>
      </div>
      
      <div *ngIf="isLoading" class="loading">Loading records...</div>
      <div *ngIf="errorMessage" class="error-message">{{ errorMessage }}</div>

      <table *ngIf="records.length > 0 && !isLoading">
        <thead>
          <tr>
            <th>ID</th>
            <th>Customer ID</th>
            <th>Customer Last Name</th>
            <th>Format</th>
            <th>Genre</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let record of records" [ngStyle]="{'background-color': getGenreColor(record.genre)}">
            <td>{{ record.id }}</td>
            <td>{{ record.customerId || '-' }}</td>
            <td>{{ record.customerLastName || '-' }}</td>
            <td>{{ record.format }}</td>
            <td>{{ record.genre }}</td>
            <td>
              <button 
                (click)="viewRecord(record.id!)" 
                class="btn btn-primary">
                View
              </button>
              <button 
                (click)="updateRecord(record.id!)" 
                class="btn btn-success"
                [disabled]="!canUpdate()">
                Update
              </button>
              <button 
                (click)="deleteRecord(record.id!)" 
                class="btn btn-danger"
                [disabled]="!canDelete()">
                Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <div *ngIf="records.length === 0 && !isLoading && !errorMessage" class="no-records">
        No records found.
      </div>
    </div>
  `,
  styles: [`
    .record-list-container {
      background: white;
      border-radius: 8px;
      padding: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .header-section {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .export-buttons {
      display: flex;
      gap: 10px;
    }

    .btn-export {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
    }

    .btn-excel {
      background-color: #217346;
      color: white;
    }

    .btn-excel:hover {
      background-color: #1a5a36;
    }

    .btn-pdf {
      background-color: #dc3545;
      color: white;
    }

    .btn-pdf:hover {
      background-color: #c82333;
    }

    .loading {
      text-align: center;
      padding: 20px;
      color: #666;
    }

    .no-records {
      text-align: center;
      padding: 40px;
      color: #666;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 20px;
    }

    table th {
      background-color: #f8f9fa;
      padding: 12px;
      text-align: left;
      border-bottom: 2px solid #dee2e6;
      font-weight: 600;
    }

    table td {
      padding: 12px;
      border-bottom: 1px solid #dee2e6;
    }

    table tr:hover {
      background-color: #f8f9fa;
    }

    .actions {
      display: flex;
      gap: 5px;
    }

    .actions button {
      padding: 6px 12px;
      font-size: 12px;
    }
  `]
})
export class RecordListComponent implements OnInit {
  records: Record[] = [];
  isLoading: boolean = false;
  errorMessage: string = '';
  private genreColors: { [key: string]: string } = {};

  constructor(
    private recordService: RecordService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadRecords();
  }

  loadRecords(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.recordService.getRecords().subscribe({
      next: (data) => {
        this.records = data;
        this.initializeGenreColors();
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to load records.';
        this.isLoading = false;
      }
    });
  }

  initializeGenreColors(): void {
    const genres = [...new Set(this.records.map(r => r.genre).filter(g => g))];
    const colors = [
      '#E3F2FD', '#F3E5F5', '#E8F5E9', '#FFF3E0', '#FCE4EC',
      '#E0F2F1', '#F1F8E9', '#FFF8E1', '#E8EAF6', '#F9FBE7'
    ];
    genres.forEach((genre, index) => {
      this.genreColors[genre] = colors[index % colors.length];
    });
  }

  getGenreColor(genre: string | undefined): string {
    if (!genre) return 'transparent';
    return this.genreColors[genre] || '#FFFFFF';
  }

  viewRecord(id: number): void {
    this.router.navigate(['/records', id]);
  }

  updateRecord(id: number): void {
    console.log('Update button clicked, checking permissions...');
    const canUpdate = this.canUpdate();
    console.log('Can update?', canUpdate);
    console.log('Current user:', this.authService.getCurrentUser());
    
    if (canUpdate) {
      this.router.navigate(['/records', id, 'edit']);
    } else {
      console.warn('Update blocked - user does not have update permission');
      alert('You do not have permission to update records. Required role: Store Manager or System Admin');
    }
  }

  deleteRecord(id: number): void {
    if (this.canDelete() && confirm('Are you sure you want to delete this record?')) {
      this.recordService.deleteRecord(id).subscribe({
        next: () => {
          this.loadRecords();
        },
        error: (error) => {
          alert(error.error?.message || 'Failed to delete record.');
        }
      });
    }
  }

  canUpdate(): boolean {
    const result = this.authService.hasPermission('update');
    console.log('canUpdate() called, result:', result);
    return result;
  }

  canDelete(): boolean {
    return this.authService.hasPermission('delete');
  }

  exportToExcel(): void {
    const data = this.records.map(record => ({
      'ID': record.id,
      'Record Title': record.recordTitle,
      'Artist': record.artist,
      'Format': record.format,
      'Genre': record.genre,
      'Release Year': record.releaseYear,
      'Price': record.price,
      'Stock Quantity': record.stockQuantity,
      'Customer ID': record.customerId || '',
      'Customer First Name': record.customerFirstName || '',
      'Customer Last Name': record.customerLastName || '',
      'Contact Number': record.customerContactNumber || '',
      'Email': record.customerEmail || ''
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Records');

    // Apply color coding by genre
    if (ws['!ref']) {
      const range = XLSX.utils.decode_range(ws['!ref']);
      
      for (let row = 1; row <= range.e.r; row++) {
        const record = this.records[row - 1];
        if (record && record.genre) {
          const color = this.hexToRgb(this.getGenreColor(record.genre));
          for (let col = range.s.c; col <= range.e.c; col++) {
            const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });
            if (!ws[cellAddress]) continue;
            if (!ws[cellAddress].s) ws[cellAddress].s = {};
            if (!ws[cellAddress].s.fill) ws[cellAddress].s.fill = {};
            ws[cellAddress].s.fill.fgColor = { rgb: color };
            ws[cellAddress].s.fill.patternType = 'solid';
          }
        }
      }
    }

    XLSX.writeFile(wb, 'records.xlsx');
  }

  exportToPDF(): void {
    const doc = new jsPDF();
    
    // Prepare data with color coding
    const tableData = this.records.map(record => [
      record.id?.toString() || '',
      record.customerId || '-',
      record.customerLastName || '-',
      record.format || '',
      record.genre || ''
    ]);

    // Get unique genres and their colors
    const genres = [...new Set(this.records.map(r => r.genre).filter(g => g))];
    
    autoTable(doc, {
      head: [['ID', 'Customer ID', 'Customer Last Name', 'Format', 'Genre']],
      body: tableData,
      didParseCell: (data: any) => {
        if (data.row.index > 0) { // Skip header row
          const record = this.records[data.row.index - 1];
          if (record.genre) {
            const color = this.hexToRgbArray(this.getGenreColor(record.genre));
            data.cell.styles.fillColor = color;
          }
        }
      },
      styles: {
        fontSize: 10,
        cellPadding: 3
      },
      headStyles: {
        fillColor: [52, 58, 64],
        textColor: 255,
        fontStyle: 'bold'
      }
    });

    doc.save('records.pdf');
  }

  private hexToRgb(hex: string): string {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `${result[1]}${result[2]}${result[3]}` : 'FFFFFF';
  }

  private hexToRgbArray(hex: string): number[] {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? [
      parseInt(result[1], 16),
      parseInt(result[2], 16),
      parseInt(result[3], 16)
    ] : [255, 255, 255];
  }
}

