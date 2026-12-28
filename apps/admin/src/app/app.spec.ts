import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AdminLoginPageComponent } from './features/login/admin-login-page';
import { SalesTrajectoryChartComponent } from './features/dashboard/sales-trajectory-chart';
import { App } from './app';
import { routes } from './app.routes';

describe('Admin App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App, AdminLoginPageComponent, SalesTrajectoryChartComponent],
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('shows the store identity without prefilling admin credentials', async () => {
    const fixture = TestBed.createComponent(AdminLoginPageComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.querySelector('img')?.getAttribute('src')).toBe('/wordmark.svg');
    expect(root.querySelector<HTMLInputElement>('#admin-login-email')?.value).toBe('');
    expect(root.querySelector<HTMLInputElement>('#admin-login-password')?.value).toBe('');
  });

  it('labels sample sales and updates the chart when a period is selected', () => {
    const fixture = TestBed.createComponent(SalesTrajectoryChartComponent);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Sample data');
    expect(root.querySelectorAll('circle[role="button"]').length).toBe(7);
    root.querySelectorAll('button')[1].click();
    fixture.detectChanges();
    expect(root.querySelector('button[aria-pressed="true"]')?.textContent?.trim()).toBe('30D');
    expect(root.querySelectorAll('circle[role="button"]').length).toBe(4);
  });

  it('should create the admin root shell', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render router-outlet', async () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('router-outlet')).toBeTruthy();
  });
});
