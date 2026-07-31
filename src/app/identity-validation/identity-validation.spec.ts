import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { IdentityValidationComponent } from './identity-validation';

describe('IdentityValidationComponent', () => {
  let component: IdentityValidationComponent;
  let fixture: ComponentFixture<IdentityValidationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IdentityValidationComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(IdentityValidationComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
