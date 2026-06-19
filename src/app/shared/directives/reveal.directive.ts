import { Directive, ElementRef, OnInit, OnDestroy } from '@angular/core';

/**
 * Agrega clase "revealed" cuando el elemento entra al viewport.
 * El CSS en styles.css maneja la transición fade-up.
 * Uso: <div data-reveal appReveal>
 */
@Directive({
  selector: '[appReveal]',
  standalone: true,
  host: { 'attr.data-reveal': '' },
})
export class RevealDirective implements OnInit, OnDestroy {
  private observer!: IntersectionObserver;

  constructor(private el: ElementRef<HTMLElement>) {}

  ngOnInit() {
    this.observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          this.el.nativeElement.classList.add('revealed');
          this.observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    this.observer.observe(this.el.nativeElement);
  }

  ngOnDestroy() {
    this.observer?.disconnect();
  }
}
