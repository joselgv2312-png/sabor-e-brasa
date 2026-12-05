import { Screen } from '../components/Screen';
import { Link } from '../router/router';

export function NotFoundPage() {
  return (
    <Screen variant="send" >
      <h1>Página não encontrada</h1>
      <p className="send__help">O endereço acessado não existe.</p>
      <Link to="/cardapio" className="btn">Ver cardápio</Link>
    </Screen>
  );
}
