import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="profile-container">
      <div class="container">
        <h1>Meu Perfil</h1>
        <p>Em desenvolvimento...</p>
      </div>
    </div>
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