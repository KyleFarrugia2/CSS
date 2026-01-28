import { Component, OnInit } from '@angular/core';
import { CommonModule, LowerCasePipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { RecordService } from '../../services/record.service';
import { AuthService } from '../../services/auth.service';
import { StockStatusPipe } from '../../pipes/stock-status.pipe';
import { Record } from '../../models/record.model';

@Component({
  selector: 'app-record-details',
  standalone: true,
  imports: [CommonModule, RouterLink, LowerCasePipe, StockStatusPipe],
  templateUrl: './record-details.component.html',
  styleUrls: ['./record-details.component.css']
})
export class RecordDetailsComponent implements OnInit {
  record: Record | null = null;
  isLoading: boolean = false;
  errorMessage: string = '';
  recordId!: number;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private recordService: RecordService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.recordId = +this.route.snapshot.paramMap.get('id')!;
    this.loadRecord();
  }

  loadRecord(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.recordService.getRecordById(this.recordId).subscribe({
      next: (data) => {
        this.record = data;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = error.error?.message || 'Failed to load record details.';
        this.isLoading = false;
      }
    });
  }

  updateRecord(): void {
    if (this.canUpdate()) {
      this.router.navigate(['/records', this.recordId, 'edit']);
    } else {
      alert('You do not have permission to update records. Required role: Store Manager or System Admin');
    }
  }

  deleteRecord(): void {
    if (this.canDelete()) {
      if (confirm('Are you sure you want to delete this record? This action cannot be undone.')) {
        this.recordService.deleteRecord(this.recordId).subscribe({
          next: () => {
            this.router.navigate(['/records']);
          },
          error: (error) => {
            alert(error.error?.message || 'Failed to delete record.');
          }
        });
      }
    }
  }

  goBack(): void {
    this.router.navigate(['/records']);
  }

  canUpdate(): boolean {
    return this.authService.hasPermission('update');
  }

  canDelete(): boolean {
    return this.authService.hasPermission('delete');
  }

  formatPrice(price: number): string {
    return price.toFixed(2);
  }
}

