import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeLostFoundComponent } from './home-lost-found.component';

describe('HomeLostFoundComponent', () => {
  let component: HomeLostFoundComponent;
  let fixture: ComponentFixture<HomeLostFoundComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeLostFoundComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(HomeLostFoundComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
