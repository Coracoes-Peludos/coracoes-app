import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OngCardSkeletonComponent } from './ong-card-skeleton.component';

describe('OngCardSkeletonComponent', () => {
  let component: OngCardSkeletonComponent;
  let fixture: ComponentFixture<OngCardSkeletonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OngCardSkeletonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OngCardSkeletonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
