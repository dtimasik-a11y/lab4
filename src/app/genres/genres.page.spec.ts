import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonContent, IonButton } from '@ionic/angular';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-genres',
  templateUrl: './genres.page.html',
  styleUrls: ['./genres.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonButton,
    RouterLink
  ]
})
export class GenresPage {
  selectedGenres: string[] = [];

  genres = [
    {
      name: 'Драма',
      icon: '🎭',
      description: 'Емоції та історії'
    },
    {
      name: 'Комедія',
      icon: '😂',
      description: 'Легкість і сміх'
    },
    {
      name: 'Фантастика',
      icon: '🚀',
      description: 'Інші світи'
    },
    {
      name: 'Жахи',
      icon: '👻',
      description: 'Трохи адреналіну'
    },
    {
      name: 'Романтика',
      icon: '❤️',
      description: 'Історії кохання'
    },
    {
      name: 'Трилер',
      icon: '🔎',
      description: 'Інтрига до кінця'
    }
  ];

  constructor(private router: Router) {}

  toggleGenre(name: string): void {
    if (this.selectedGenres.includes(name)) {
      this.selectedGenres = this.selectedGenres.filter(
        genre => genre !== name
      );
    } else {
      this.selectedGenres = [...this.selectedGenres, name];
    }
  }

  continueToMovies(): void {
    if (this.selectedGenres.length === 0) {
      return;
    }

    this.router.navigate(['/mood'], {
      queryParams: {
        genres: this.selectedGenres.join(',')
      }
    });
  }
}