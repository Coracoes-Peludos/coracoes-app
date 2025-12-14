import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompleteCadComponent } from './complete-cad.component';

describe('CompleteCadComponent', () => {
  let component: CompleteCadComponent;
  let fixture: ComponentFixture<CompleteCadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CompleteCadComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CompleteCadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
