import {
  Github,
  Linkedin,
  Mail,
  Globe,
  Twitter,
  Phone,
  Youtube,
  Facebook,
  Instagram,
  Send,
  Link as LinkIcon,
} from 'lucide-react';

export function SocialIcon({ platform = '', className = 'h-4 w-4' }) {
  const key = String(platform).toLowerCase().trim();
  if (key.includes('github')) return <Github className={className} />;
  if (key.includes('linkedin')) return <Linkedin className={className} />;
  if (key.includes('mail') || key.includes('email')) return <Mail className={className} />;
  if (key.includes('twitter') || key === 'x') return <Twitter className={className} />;
  if (key.includes('phone') || key.includes('whatsapp')) return <Phone className={className} />;
  if (key.includes('youtube')) return <Youtube className={className} />;
  if (key.includes('facebook')) return <Facebook className={className} />;
  if (key.includes('instagram')) return <Instagram className={className} />;
  if (key.includes('telegram')) return <Send className={className} />;
  if (key.includes('web') || key.includes('site') || key.includes('blog')) {
    return <Globe className={className} />;
  }
  return <LinkIcon className={className} />;
}
