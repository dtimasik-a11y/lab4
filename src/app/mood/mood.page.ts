import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent, IonButton } from '@ionic/angular';
import { RouterLink, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-mood',
  templateUrl: './mood.page.html',
  styleUrls: ['./mood.page.scss'],
  standalone: true,
  imports: [CommonModule, IonContent, IonButton, RouterLink]
})
export class MoodPage {
  selectedMood = '';
  selectionReady = false;
  genresParam = '';

  moods = [
    { name: 'Веселий', emoji: '😄', description: 'Хочу посміятися' },
    { name: 'Романтичний', emoji: '💗', description: 'Трохи ніжності' },
    { name: 'Зворушений', emoji: '🥹', description: 'Сильні емоції' },
    { name: 'Адреналін', emoji: '😱', description: 'Більше напруги' },
    { name: 'Спокійний', emoji: '🌙', description: 'Затишний вечір' },
    { name: 'Задумливий', emoji: '🧠', description: 'Щось глибоке' },
    { name: 'Сумний', emoji: '😢', description: 'Хочу виплакатися' },
    { name: 'Мотиваційний', emoji: '🔥', description: 'Надихнутися' },
    { name: 'Ностальгійний', emoji: '🥹', description: 'Згадати минуле' },
    { name: 'Загадковий', emoji: '🕵️', description: 'Розгадати таємницю' },
    { name: 'Пригодницький', emoji: '🗺️', description: 'Хочу пригод' },
    { name: 'Мрійливий', emoji: '✨', description: 'Втекти в інший світ' }
  ];

  constructor(private route: ActivatedRoute) {
    this.genresParam = this.route.snapshot.queryParamMap.get('genres') ?? '';
  }

  selectMood(name: string): void {
    this.selectedMood = name;
    this.selectionReady = false;
  }

  findMovie(): void {
    if (!this.selectedMood) return;
    this.selectionReady = true;
  }
}