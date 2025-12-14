import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { UtilsService } from '@utils/services/utils.service';
import { ConfirmPopupModule } from 'primeng/confirmpopup';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from "primeng/confirmdialog";

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastModule, ConfirmPopupModule, ConfirmDialogModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
  title = 'coracoes-peludos';
  private utilService = inject(UtilsService);

  ngOnInit(): void {
    this.pingBackend();
  }

  pingBackend(): void {
    this.utilService.pingBackend().subscribe({
      next: (res) => console.log('✅ Backend acordado'),
      error: (err) =>
        console.warn('⚠️ Não foi possível pingar o backend:', err),
    });
  }
}
