import { Injectable } from '@angular/core';
import { ConfirmationService, MessageService } from 'primeng/api';

@Injectable({
  providedIn: 'root',
})
export class AlertService {
  constructor(
    private messageService: MessageService,
    private confirmationService: ConfirmationService
  ) {}

  showMsg(
    severity: 'success' | 'info' | 'warn' | 'error' | 'contrast' | 'secondary',
    summary: string,
    detail: string
  ) {
    this.messageService.add({
      severity: severity,
      summary: summary,
      detail: detail,
    });
  }

  getSeverity(
    status: number
  ): 'success' | 'info' | 'warn' | 'error' | 'contrast' | 'secondary' {
    if (status >= 400 && status < 500) {
      return 'warn';
    }
    return 'error';
  }

  // NOVO MÉTODO: showConfirm
  showConfirm(
    header: string,
    message: string,
    acceptLabel: string = 'Sim',
    rejectLabel: string = 'Não'
  ): Promise<boolean> {
    return new Promise((resolve) => {
      this.confirmationService.confirm({
        header: header,
        message: message,
        icon: 'pi pi-exclamation-triangle',
        acceptLabel: acceptLabel,
        rejectLabel: rejectLabel,
        acceptButtonStyleClass: 'p-button-success',
        rejectButtonStyleClass: 'p-button-secondary',
        accept: () => {
          resolve(true);
        },
        reject: () => {
          resolve(false);
        },
      });
    });
  }
}
