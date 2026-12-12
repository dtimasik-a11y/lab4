import { testOptions } from '../services/options.fixture';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { GenresPage } from './genres.page';
import { FilmMoodService } from '../services/film-mood.service';

describe('GenresPage', () => {
  let fixture: ComponentFixture<GenresPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenresPage],
      providers: [provideRouter([]), provideIonicAngular()],
    }).compileComponents();
    fixture = TestBed.createComponent(GenresPage);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should store only the latest selection', () => {
    const service = TestBed.inject(FilmMoodService);
    TestBed.inject(FilmMoodService).setOptions(testOptions);
    const options = service.genres;
    fixture.componentInstance.selectGenre(options[0].id);
    fixture.componentInstance.selectGenre(options[1].id);
    expect(service.selectedGenre()).toBe(options[1].id);
  });
});
