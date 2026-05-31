import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { NgIf } from '@angular/common';
import { AuthService } from './core/services/auth.service';
import { LoadingService } from './shared/loading.service';
import { ToastComponent } from './shared/toast.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, NgIf, ToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  darkMode = false;
  roleLabels: Record<number, string> = { 0: '', 1: 'Admin', 2: 'Manager', 3: 'Employee' };

  constructor(
    public authService: AuthService,
    public loadingService: LoadingService
  ) {}

  get role(): number {
    return this.authService.getRole();
  }

  get roleLabel(): string {
    return this.roleLabels[this.role] || '';
  }

  toggleDarkMode(): void {
    this.darkMode = !this.darkMode;
    document.body.classList.toggle('dark-mode');
  }
}
