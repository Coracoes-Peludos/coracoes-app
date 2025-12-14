import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
} from '@angular/core';
import { PaginationConfig } from '../models/paginationConfig';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.css'],
})
export class PaginationComponent implements OnChanges {
  @Input() config: PaginationConfig = {} as PaginationConfig;
  @Input() showPageSizeSelector: boolean = false;
  @Input() pageSizeOptions: number[] = [5, 15, 25, 50];
  @Input() maxVisiblePages: number = 5;
  @Input() showEllipsis: boolean = true;
  @Input() showInfo: boolean = true;

  @Output() pageChange = new EventEmitter<number>();
  @Output() pageSizeChange = new EventEmitter<number>();

  pages: number[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['config'] ||
      changes['maxVisiblePages'] ||
      changes['showEllipsis']
    ) {
      this.updatePages();
    }
  }

  private updatePages(): void {
    const totalPages = this.config.totalPages;
    const currentPage = this.config.pageNumber;
    const maxVisible = this.maxVisiblePages;

    if (totalPages <= maxVisible || !this.showEllipsis) {
      this.pages = Array.from({ length: totalPages }, (_, i) => i + 1);
      return;
    }

    let pages: number[] = [];
    const ellipsis = -1;
    pages.push(1);
    const startPages = [];
    const startCount = Math.min(2, Math.floor((maxVisible - 4) / 2));
    for (let i = 2; i <= Math.min(1 + startCount, totalPages - 1); i++) {
      startPages.push(i);
    }
    const endPages = [];
    const endCount = Math.min(2, Math.floor((maxVisible - 4) / 2));
    for (let i = Math.max(totalPages - endCount, 2); i < totalPages; i++) {
      endPages.push(i);
    }
    const middleStart = Math.max(currentPage - 1, 2);
    const middleEnd = Math.min(currentPage + 1, totalPages - 1);
    const middlePages = [];
    for (let i = middleStart; i <= middleEnd; i++) {
      middlePages.push(i);
    }
    const allPages = [
      ...new Set([...startPages, ...middlePages, ...endPages]),
    ].sort((a, b) => a - b);
    let lastPage = 1;
    for (const page of allPages) {
      if (page - lastPage > 1) {
        pages.push(ellipsis);
      }
      if (page !== 1 && page !== totalPages) {
        pages.push(page);
      }
      lastPage = page;
    }
    if (totalPages - lastPage > 1) {
      pages.push(ellipsis);
    }
    if (totalPages > 1) {
      pages.push(totalPages);
    }

    this.pages = pages;
  }

  goToPage(page: number): void {
    if (
      page >= 1 &&
      page <= this.config.totalPages &&
      page !== this.config.pageNumber
    ) {
      this.pageChange.emit(page);
    }
  }

  goToFirstPage(): void {
    if (this.config.pageNumber > 1) {
      this.pageChange.emit(1);
    }
  }

  goToLastPage(): void {
    if (this.config.pageNumber < this.config.totalPages) {
      this.pageChange.emit(this.config.totalPages);
    }
  }

  goToNextPage(): void {
    if (this.config.hasNext) {
      this.pageChange.emit(this.config.pageNumber + 1);
    }
  }

  goToPreviousPage(): void {
    if (this.config.hasPrevious) {
      this.pageChange.emit(this.config.pageNumber - 1);
    }
  }

  onPageSizeChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const newSize = parseInt(select.value, 10);
    this.pageSizeChange.emit(newSize);
  }

  getDisplayText(): string {
    if (this.config.totalCount === 0) {
      return 'Nenhum item encontrado';
    }

    const start = (this.config.pageNumber - 1) * this.config.pageSize + 1;
    const end = Math.min(
      this.config.pageNumber * this.config.pageSize,
      this.config.totalCount
    );

    return `Mostrando ${start}-${end} de ${this.config.totalCount} itens`;
  }
}
