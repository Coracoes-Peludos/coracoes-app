import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LostFoundViewComponent } from './lost-found-view.component';

describe('LostFoundViewComponent', () => {
  let component: LostFoundViewComponent;
  let fixture: ComponentFixture<LostFoundViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LostFoundViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LostFoundViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
