import { ComponentFixture, TestBed } from '@angular/core/testing';

import { StockAPIComponent } from './stock-api.component';

describe('StockAPIComponent', () => {
  let component: StockAPIComponent;
  let fixture: ComponentFixture<StockAPIComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StockAPIComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(StockAPIComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
