import { Component, OnInit } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { environment } from '../../environments/environment';

interface NavItem {
  id: string;
  label: string;
  icon: string;
  route: string;
  external?: boolean;
}

interface FavItem {
  id: string;
  label: string;
  route: string;
}

const FAV_KEY = 'dash_favorites';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css'],
})
export class LayoutComponent implements OnInit {
  sidebarOpen = true;
  profileOpen = false;
  mainSiteUrl = environment.mainSiteUrl;
  favorites: FavItem[] = [];

  navItems: NavItem[] = [
    { id: 'dashboard', label: 'الرئيسية', icon: 'flaticon-line-graph', route: '/dashboard' },
    { id: 'clients', label: 'كافة العملاء', icon: 'flaticon-users', route: '/clients' },
    { id: 'notifications', label: 'كافة الإشعارات', icon: 'flaticon-bell', route: '/notifications' },
    { id: 'cv-results', label: 'كافة السير الذاتية', icon: 'flaticon-cv', route: '/cv-results' },
    { id: 'hologram-setup', label: 'إعداد المجسم', icon: 'flaticon-hologram', route: '/hologram-setup' },
    { id: 'hologram-evaluations', label: 'تقييمات المتقدمين', icon: 'flaticon-eval', route: '/hologram-evaluations' },
  ];

  externalItems: NavItem[] = [
    { id: 'voice', label: 'تقييم الصوت', icon: 'flaticon-microphone', route: '/', external: true },
    { id: 'cv', label: 'فلترة CV', icon: 'flaticon-doc', route: '/cv-filter', external: true },
    { id: 'interview', label: 'مقابلة AI', icon: 'flaticon-robot', route: '/interview', external: true },
  ];

  constructor(public auth: AuthService) {}

  ngOnInit() {
    const saved = localStorage.getItem(FAV_KEY);
    if (saved) {
      try { this.favorites = JSON.parse(saved); } catch { this.favorites = []; }
    }
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  isFav(id: string): boolean {
    return this.favorites.some(f => f.id === id);
  }

  toggleFav(item: NavItem) {
    const idx = this.favorites.findIndex(f => f.id === item.id);
    if (idx >= 0) {
      this.favorites.splice(idx, 1);
    } else {
      this.favorites.push({ id: item.id, label: item.label, route: item.route });
    }
    localStorage.setItem(FAV_KEY, JSON.stringify(this.favorites));
  }

  removeFav(id: string) {
    this.favorites = this.favorites.filter(f => f.id !== id);
    localStorage.setItem(FAV_KEY, JSON.stringify(this.favorites));
  }

  logout() {
    this.auth.logout();
  }
}
