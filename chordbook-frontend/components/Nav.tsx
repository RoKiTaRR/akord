import Toolbar from './Toolbar';
import { getLanguage } from '../lib/i18n.server';

export default async function Nav() {
  const language = await getLanguage();
  return <Toolbar language={language} />;
}
