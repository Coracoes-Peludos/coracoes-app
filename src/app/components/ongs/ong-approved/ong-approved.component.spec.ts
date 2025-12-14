import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OngApprovedComponent } from './ong-approved.component';

describe('OngApprovedComponent', () => {
  let component: OngApprovedComponent;
  let fixture: ComponentFixture<OngApprovedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OngApprovedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OngApprovedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
