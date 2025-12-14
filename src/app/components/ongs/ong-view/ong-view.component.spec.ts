import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OngViewComponent } from './ong-view.component';

describe('OngViewComponent', () => {
  let component: OngViewComponent;
  let fixture: ComponentFixture<OngViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OngViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OngViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
