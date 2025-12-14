import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Ongs } from './ongs';

describe('Ongs', () => {
  let component: Ongs;
  let fixture: ComponentFixture<Ongs>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Ongs]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Ongs);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
