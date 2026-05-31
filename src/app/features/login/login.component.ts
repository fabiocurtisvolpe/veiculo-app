import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { AuthService } from '../../core/services/auth.service';
import { PasswordModule } from 'primeng/password';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ButtonModule,
    InputTextModule,
    PasswordModule,
    CardModule,
    MessageModule,
    ProgressSpinnerModule,
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  email = '';
  senha = '';
  loading = false;
  errorMsg = '';
  readonly year = new Date().getFullYear();

  constructor(
    private auth: AuthService,
    private router: Router,
  ) {}

  onLogin(): void {
    if (!this.email || !this.senha) {
      this.errorMsg = 'Usuário e senha são obrigatórios.';
      return;
    }
    this.loading = true;
    this.errorMsg = '';
    this.auth.login({ email: this.email, senha: this.senha }).subscribe({
      next: () => this.router.navigate(['/veiculos']),
      error: (err) => {
        this.loading = false;
        this.errorMsg =
          err.status === 401
            ? 'Usuário ou senha inválidos.'
            : 'Erro ao conectar ao servidor. Tente novamente.';
      },
    });
  }
}
