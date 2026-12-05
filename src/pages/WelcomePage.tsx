import { Icon } from '../components/Icon';
import { Screen } from '../components/Screen';
import { SmartImage } from '../components/SmartImage';
import { restaurant } from '../config/restaurant';
import { Link } from '../router/router';

/** Tela 1 (Figma 1:13). */
export function WelcomePage() {
  return (
    <Screen variant="welcome">
      <div className="welcome__logo"><Icon name="cutlery" size={44} /></div>
      <h1 className="welcome__title">{restaurant.name}</h1>
      <p className="welcome__tagline">{restaurant.tagline}</p>
      <SmartImage className="welcome__photo" image="burger" eager sizes="(min-width: 900px) 440px, 90vw"
        alt="Hambúrguer na brasa com queijo, alface e tomate" />
      <Link to="/cardapio" className="btn welcome__cta">Ver cardápio</Link>
      <p className="welcome__note">Seu pedido vai direto para o nosso WhatsApp</p>
    </Screen>
  );
}
