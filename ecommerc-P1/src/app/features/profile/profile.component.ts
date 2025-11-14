import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomerLayoutComponent } from '../../shared/components/customer-layout.component';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, CustomerLayoutComponent],
  template: `
    <app-customer-layout>
      <div class="profile-container">
      <div class="container">
        <h1>Meu Perfil</h1>
        <p>Em desenvolvimento...</p>
      </div>
    </div>
    </app-customer-layout>
  `,
  styles: [`
    .profile-container {
      padding: 40px 0;
      min-height: calc(100vh - 70px);
    }
    
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 20px;
    }
  `]
})
export class ProfileComponent {
}