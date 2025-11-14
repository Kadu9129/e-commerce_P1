import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { ServicoAutenticacao } from '../services/servico-autenticacao.service';
import { map } from 'rxjs/operators';

export const adminGuard: CanActivateFn = () => {
  const servicoAutenticacao = inject(ServicoAutenticacao);
  const router = inject(Router);

  return servicoAutenticacao.usuarioAtual$.pipe(
    map(usuario => {
      if (usuario && usuario.papel === 'admin') {
        return true;
      }
      
      // Redirecionar para home se não for admin
      router.navigate(['/']);
      return false;
    })
  );
};
