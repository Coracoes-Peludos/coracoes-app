import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenLostFoundComponent } from './gen-lost-found.component';

describe('GenLostFoundComponent', () => {
  let component: GenLostFoundComponent;
  let fixture: ComponentFixture<GenLostFoundComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenLostFoundComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenLostFoundComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
