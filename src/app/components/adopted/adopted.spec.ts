import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Adopted } from './adopted';

describe('Adopted', () => {
  let component: Adopted;
  let fixture: ComponentFixture<Adopted>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Adopted]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Adopted);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
