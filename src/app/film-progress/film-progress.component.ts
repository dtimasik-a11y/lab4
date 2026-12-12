import { Component, input } from '@angular/core';

@Component({
  selector: 'app-film-progress',
  templateUrl: './film-progress.component.html',
})
export class FilmProgressComponent {
  readonly step = input.required<number>();
}
