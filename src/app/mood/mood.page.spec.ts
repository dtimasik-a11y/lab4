import { testOptions } from '../services/options.fixture';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';
import { MoodPage } from './mood.page';
import { FilmMoodService } from '../services/film-mood.service';

describe('MoodPage', () => {
  let fixture: ComponentFixture<MoodPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MoodPage],
      providers: [provideRouter([]), provideIonicAngular()],
    }).compileComponents();
    fixture = TestBed.createComponent(MoodPage);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should store only the latest selection', () => {
    const service = TestBed.inject(FilmMoodService);
    TestBed.inject(FilmMoodService).setOptions(testOptions);
    const options = service.moods;
    fixture.componentInstance.selectMood(options[0].id);
    fixture.componentInstance.selectMood(options[1].id);
    expect(service.selectedMood()).toBe(options[1].id);
  });
});
