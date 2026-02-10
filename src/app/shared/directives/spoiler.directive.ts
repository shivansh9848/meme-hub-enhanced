import { Directive, ElementRef, HostListener, Renderer2, Input } from '@angular/core';

@Directive({
  selector: '[appSpoiler]',
  standalone: true
})
export class SpoilerDirective {
  @Input() appSpoiler: boolean = false;
  private isRevealed = false;

  constructor(
    private el: ElementRef,
    private renderer: Renderer2
  ) {
    this.applySpoilerStyle();
  }

  @HostListener('click')
  onClick(): void {
    if (!this.isRevealed) {
      this.reveal();
    }
  }

  private applySpoilerStyle(): void {
    this.renderer.setStyle(this.el.nativeElement, 'background-color', '#000');
    this.renderer.setStyle(this.el.nativeElement, 'color', '#000');
    this.renderer.setStyle(this.el.nativeElement, 'cursor', 'pointer');
    this.renderer.setStyle(this.el.nativeElement, 'padding', '2px 4px');
    this.renderer.setStyle(this.el.nativeElement, 'border-radius', '3px');
    this.renderer.setStyle(this.el.nativeElement, 'user-select', 'none');
  }

  private reveal(): void {
    this.isRevealed = true;
    this.renderer.setStyle(this.el.nativeElement, 'background-color', 'transparent');
    this.renderer.setStyle(this.el.nativeElement, 'color', 'inherit');
    this.renderer.setStyle(this.el.nativeElement, 'cursor', 'default');
    this.renderer.setStyle(this.el.nativeElement, 'user-select', 'text');
  }
}
