import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PetsGenComponent } from './pets-gen.component';

describe('PetsGenComponent', () => {
  let component: PetsGenComponent;
  let fixture: ComponentFixture<PetsGenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PetsGenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PetsGenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
