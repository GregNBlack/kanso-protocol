import {
  AfterViewChecked,
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  ElementRef,
  HostListener,
  OnDestroy,
  OnChanges,
  ViewChild,
  forwardRef,
  inject,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { DOCUMENT } from '@angular/common';

import { KpSize, KpState, findPortalTarget, computeOverlayPosition } from '@kanso-protocol/ui';
import { KpIconComponent } from '@kanso-protocol/ui/icon';

let selectId = 0;

export interface KpSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
  /** Optional leading glyph — a Tabler icon name rendered via the shared Icon component. */
  icon?: string;
  /** Optional secondary line rendered under the label in a muted style. */
  description?: string;
}

/**
 * Kanso Protocol — Select Component
 *
 * Combines an Input-style trigger with a DropdownMenu panel. Supports
 * single and multiple selection, floating label (lg/xl), clear button,
 * and the standard 7-state model shared with Input.
 *
 * @example
 * <kp-select size="md" placeholder="Pick one" [options]="countries" [(ngModel)]="country"/>
 * <kp-select [multiple]="true" [options]="tags" [(ngModel)]="picked"/>
 */
@Component({
  standalone: true,
  selector: 'kp-select',
  imports: [KpIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => KpSelectComponent),
      multi: true,
    },
  ],
  host: {
    '[class]': 'hostClasses',
    '[attr.aria-invalid]': 'forceState === "error" || null',
    '[attr.aria-disabled]': 'isDisabled || null',
  },
  template: `
    <!-- Hidden mirror — gives the select a real form value (FormData
         + HTML5 validation) without changing the visual trigger. -->
    <input
      class="kp-select__form-mirror"
      type="text"
      tabindex="-1"
      aria-hidden="true"
      [attr.name]="name"
      [value]="formValue"
      [required]="required"
      [disabled]="isDisabled"
      (focus)="trigger.focus()"
    />
    <button
      #trigger
      type="button"
      class="kp-select__trigger"
      role="combobox"
      [id]="listboxId + '-trigger'"
      [attr.aria-label]="label || placeholder || 'Select an option'"
      [attr.aria-controls]="isOpen ? listboxId : null"
      [attr.aria-activedescendant]="activeOptionId"
      [attr.aria-haspopup]="'listbox'"
      [attr.aria-expanded]="isOpen"
      [disabled]="isDisabled"
      (keydown)="onTriggerKeydown($event)"
      (blur)="onTouched()"
      (click)="toggle()">

      <span class="kp-select__field-wrap">
        @if (selectedIcon(); as icon) {
          <kp-icon class="kp-select__value-icon" [name]="icon" [size]="size" aria-hidden="true" />
        }
        <span class="kp-select__value" [class.kp-select__value--placeholder]="isPlaceholderShown()">
          {{ displayText() }}
        </span>
        @if (showFloatingLabel()) {
          <span class="kp-select__label" [class.kp-select__label--floated]="isLabelFloated()">
            {{ label }}
          </span>
        }
      </span>

      @if (showClear && hasValue() && !isDisabled) {
        <span
          class="kp-select__clear"
          role="button"
          aria-label="Clear selection"
          (click)="clear($event)"
          (mousedown)="$event.preventDefault()">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 6l12 12M6 18L18 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </span>
      }

      <span class="kp-select__chevron" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </span>
    </button>

    @if (isOpen && !isDisabled) {
      <div #dropdown class="kp-select__dropdown" [id]="listboxId" role="listbox" [attr.aria-labelledby]="listboxId + '-trigger'" [attr.aria-multiselectable]="multiple || null">
        @for (opt of options; track opt.value) {
          <div
            class="kp-select__option"
            role="option"
            [id]="listboxId + '-option-' + $index"
            [class.kp-select__option--active]="keyboardNavigation && $index === activeIndex"
            [class.kp-select__option--selected]="isSelected(opt)"
            [class.kp-select__option--disabled]="opt.disabled"
            [class.kp-select__option--rich]="opt.description"
            [attr.aria-selected]="isSelected(opt)"
            [attr.aria-disabled]="opt.disabled || null"
            [attr.aria-label]="opt.description ? opt.label + ', ' + opt.description : null"
            (click)="pick(opt, $event)">

            @if (multiple) {
              <span class="kp-select__check" aria-hidden="true">
                @if (isSelected(opt)) {
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                    <path d="M5 12l5 5L20 7" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                }
              </span>
            }

            @if (opt.icon) {
              <kp-icon class="kp-select__option-icon" [name]="opt.icon" size="sm" aria-hidden="true" />
            }

            <span class="kp-select__option-text">
              <span class="kp-select__option-label">{{ opt.label }}</span>
              @if (opt.description) {
                <span class="kp-select__option-description">{{ opt.description }}</span>
              }
            </span>

            @if (!multiple && isSelected(opt)) {
              <span class="kp-select__check-single" aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12l5 5L20 7" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
            }
          </div>
        }
        @if (options.length === 0) {
          <div class="kp-select__empty">No options</div>
        }
      </div>
    }
  `,
  styles: [`
    :host {
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
      position: relative;
      /* fluid by default — same rationale as kp-input. */
      width: 100%;
      font-family: var(--kp-font-family-sans, 'Onest', system-ui, sans-serif);
    }

    /* Hidden form-mirror: invisible but in DOM so the select participates
       in FormData and HTML5 validation. Focusing it (e.g. via implicit
       form validation flow) bounces focus to the real trigger. */
    .kp-select__form-mirror {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      pointer-events: none;
      z-index: -1;
      border: 0;
      padding: 0;
      margin: 0;
    }

    /* --- Trigger matches Input styling --- */
    .kp-select__trigger {
      display: inline-flex;
      align-items: stretch;
      box-sizing: border-box;
      width: 100%;
      border: 1px solid var(--kp-color-input-border-rest);
      border-radius: var(--kp-input-radius);
      background: var(--kp-color-input-bg-default);
      height: var(--kp-input-height);
      padding: 0 var(--kp-input-padding-x);
      gap: var(--kp-input-gap);
      font: inherit;
      color: var(--kp-color-input-fg-default);
      text-align: start;
      cursor: pointer;
      transition:
        border-color var(--kp-motion-duration-fast, 100ms) ease,
        background var(--kp-motion-duration-fast, 100ms) ease;
    }

    :host(:not(.kp-select--disabled):not(.kp-select--error)) .kp-select__trigger:hover,
    :host(.kp-select--hover) .kp-select__trigger {
      border-color: var(--kp-color-input-border-hover);
    }
    :host(:not(.kp-select--disabled):not(.kp-select--error)) .kp-select__trigger:focus-visible,
    :host(.kp-select--focus) .kp-select__trigger {
      border-color: var(--kp-color-input-border-focus);
      outline: none;
    }
    :host(.kp-select--open) .kp-select__trigger,
    :host(.kp-select--active) .kp-select__trigger {
      border-color: var(--kp-color-input-border-focus);
    }
    :host(.kp-select--disabled) .kp-select__trigger {
      background: var(--kp-color-input-bg-disabled);
      border-color: var(--kp-color-input-border-disabled);
      cursor: not-allowed;
    }
    :host(.kp-select--error) .kp-select__trigger {
      border-color: var(--kp-color-input-border-error);
    }

    .kp-select__field-wrap {
      position: relative;
      flex: 1;
      min-width: 0;
      display: flex;
      align-items: center;
    }

    .kp-select__value {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-size: var(--kp-input-font-size);
      line-height: var(--kp-input-line-height);
      font-weight: var(--kp-input-font-weight, 400);
    }
    .kp-select__value--placeholder {
      color: var(--kp-color-input-placeholder-default);
    }
    :host(.kp-select--disabled) .kp-select__value {
      color: var(--kp-color-input-fg-disabled);
    }

    /* Leading glyph mirroring the selected option's icon in the trigger. */
    .kp-select__value-icon {
      margin-inline-end: var(--kp-input-gap);
    }
    :host(.kp-select--disabled) .kp-select__value-icon {
      color: var(--kp-color-input-fg-disabled);
    }

    /* --- Floating Label --- */
    .kp-select__label {
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      color: var(--kp-color-input-placeholder-default);
      font-size: var(--kp-input-font-size);
      line-height: var(--kp-input-line-height);
      font-weight: var(--kp-input-font-weight, 400);
      pointer-events: none;
      transition:
        top var(--kp-motion-duration-fast, 150ms) ease,
        transform var(--kp-motion-duration-fast, 150ms) ease,
        font-size var(--kp-motion-duration-fast, 150ms) ease,
        color var(--kp-motion-duration-fast, 150ms) ease;
    }
    .kp-select__label--floated {
      top: 2px;
      transform: translateY(0);
      font-size: var(--kp-input-label-small-size, 10px);
      font-weight: 500;
      color: var(--kp-color-form-floating-label-rest);
    }
    :host(.kp-select--open) .kp-select__label--floated,
    :host(.kp-select--focus) .kp-select__label--floated {
      color: var(--kp-color-form-floating-label-focus);
    }
    :host(.kp-select--error) .kp-select__label--floated {
      color: var(--kp-color-form-floating-label-error);
    }
    :host(.kp-select--floating) .kp-select__field-wrap {
      align-items: flex-end;
      padding-top: 14px;
      padding-bottom: 2px;
    }

    /* --- Clear --- */
    .kp-select__clear {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      align-self: center;
      flex-shrink: 0;
      width: var(--kp-input-clear-size, 20px);
      height: var(--kp-input-clear-size, 20px);
      padding: 2px;
      border-radius: 4px;
      background: transparent;
      color: var(--kp-color-text-muted);
      cursor: pointer;
      transition: background var(--kp-motion-duration-fast, var(--kp-motion-duration-fast)) ease, color var(--kp-motion-duration-fast, 100ms) ease;
    }
    .kp-select__clear:hover { background: var(--kp-color-surface-muted); color: var(--kp-color-text-default); }
    .kp-select__clear svg { width: var(--kp-input-clear-icon, 14px); height: var(--kp-input-clear-icon, 14px); }
    :host(.kp-select--error) .kp-select__clear { color: var(--kp-color-accent-danger-fg); }

    /* --- Chevron --- */
    .kp-select__chevron {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: var(--kp-color-select-chevron-rest);
      transition: transform var(--kp-motion-duration-fast, var(--kp-motion-duration-fast)) ease, color var(--kp-motion-duration-fast, 150ms) ease;
    }
    :host(.kp-select--open) .kp-select__chevron {
      transform: rotate(180deg);
      color: var(--kp-color-select-chevron-open);
    }
    :host(.kp-select--disabled) .kp-select__chevron {
      color: var(--kp-color-select-chevron-disabled);
    }
    :host(.kp-select--error) .kp-select__chevron {
      color: var(--kp-color-select-chevron-error);
    }

    /* --- Dropdown panel (mirrors DropdownMenu) ---
       position:fixed + JS-set top/left/width so the dropdown escapes any
       ancestor overflow:hidden. It also gets physically portaled to <body>
       in ngAfterViewChecked so transformed ancestors don't reroot its
       containing block. */
    .kp-select__dropdown {
      position: fixed;
      top: 0;
      left: 0;
      z-index: 1000;
      display: flex;
      flex-direction: column;
      max-height: 280px;
      padding: 4px;
      background: var(--kp-color-popover-bg);
      border: 1px solid var(--kp-color-popover-border);
      border-radius: 12px;
      box-shadow: var(--kp-elevation-overlay);
      overflow-y: auto;
      box-sizing: border-box;
      gap: 2px;
    }

    .kp-select__option {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 32px;
      padding: 0 10px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      color: var(--kp-color-text-strong);
      cursor: pointer;
      user-select: none;
      transition: background var(--kp-motion-duration-fast, var(--kp-motion-duration-fast)) ease;
    }
    .kp-select__option:hover:not(.kp-select__option--disabled) {
      background: var(--kp-color-surface-subtle);
    }
    .kp-select__option--active {
      outline: var(--kp-focus-ring-width) solid var(--kp-color-focus-ring);
      outline-offset: calc(-1 * var(--kp-focus-ring-width));
    }
    .kp-select__option--selected {
      background: var(--kp-color-primary-subtle-bg-rest);
      color: var(--kp-color-accent-primary-fg);
    }
    .kp-select__option--selected .kp-select__check-single { color: var(--kp-color-accent-primary-fg); }
    .kp-select__option--disabled {
      color: var(--kp-color-text-disabled);
      cursor: not-allowed;
    }

    /* Rich options carry a description line, so they drop the fixed
       32px height and grow vertically for the two-line stack. */
    .kp-select__option--rich {
      height: auto;
      padding-top: 6px;
      padding-bottom: 6px;
    }

    .kp-select__option-icon {
      color: var(--kp-color-text-muted);
    }
    .kp-select__option--selected .kp-select__option-icon {
      color: var(--kp-color-accent-primary-fg);
    }

    .kp-select__option-text {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .kp-select__option-label {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .kp-select__option-description {
      font-size: 12px;
      font-weight: 400;
      color: var(--kp-color-text-muted);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .kp-select__check,
    .kp-select__check-single {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      color: var(--kp-color-accent-primary-fg);
    }
    .kp-select__check {
      width: 16px;
      height: 16px;
      border: 1.5px solid var(--kp-color-border-strong);
      border-radius: 4px;
      background: var(--kp-color-surface-base);
    }
    .kp-select__option--selected .kp-select__check {
      background: var(--kp-color-primary-default-bg-rest);
      border-color: var(--kp-color-accent-primary-fg);
      color: var(--kp-color-foreground-on-saturated);
    }

    .kp-select__empty {
      padding: 12px;
      font-size: 13px;
      color: var(--kp-color-text-disabled);
      text-align: center;
    }

    /* === SIZE TOKENS (synced with Input) === */
    :host(.kp-select--xs) {
      --kp-input-height: 24px; --kp-input-radius: 8px; --kp-input-padding-x: 6px;
      --kp-input-font-size: 12px; --kp-input-line-height: 1.333;
      --kp-input-gap: 4px;
      --kp-input-clear-size: 16px; --kp-input-clear-icon: 12px;
    }
    :host(.kp-select--sm) {
      --kp-input-height: 28px; --kp-input-radius: 10px; --kp-input-padding-x: 8px;
      --kp-input-font-size: 14px; --kp-input-line-height: 1.428;
      --kp-input-gap: 5px;
      --kp-input-clear-size: 16px; --kp-input-clear-icon: 12px;
    }
    :host(.kp-select--md) {
      --kp-input-height: 36px; --kp-input-radius: 12px; --kp-input-padding-x: 12px;
      --kp-input-font-size: 16px; --kp-input-line-height: 1.5;
      --kp-input-gap: 6px;
      --kp-input-clear-size: 20px; --kp-input-clear-icon: 14px;
    }
    :host(.kp-select--lg) {
      --kp-input-height: 44px; --kp-input-radius: 14px; --kp-input-padding-x: 14px;
      --kp-input-font-size: 16px; --kp-input-line-height: 1.5;
      --kp-input-label-small-size: 10px;
      --kp-input-gap: 8px;
      --kp-input-clear-size: 24px; --kp-input-clear-icon: 16px;
    }
    :host(.kp-select--xl) {
      --kp-input-height: 52px; --kp-input-radius: 16px; --kp-input-padding-x: 16px;
      --kp-input-font-size: 20px; --kp-input-line-height: 1.4;
      --kp-input-font-weight: 500;
      --kp-input-label-small-size: 11px;
      --kp-input-gap: 8px;
      --kp-input-clear-size: 24px; --kp-input-clear-icon: 16px;
    }

    @media (forced-colors: active) {
      /* Trigger focus is shown only by a border-color swap, which is
         indistinguishable from the rest border once colors are forced.
         Add a real outline ring for keyboard focus. */
      .kp-select__trigger:focus-visible {
        outline: var(--kp-focus-ring-width) solid Highlight !important;
        outline-offset: var(--kp-focus-ring-offset);
      }
      /* Selected option relies on background + fg color, both flattened. */
      .kp-select__option--selected {
        forced-color-adjust: none;
        background: Highlight;
        color: HighlightText;
      }
      .kp-select__option--active { outline-color: Highlight; }
      /* Keep the multi-select checkbox and its tick visible on Highlight. */
      .kp-select__option--selected .kp-select__check {
        border-color: HighlightText;
        color: HighlightText;
      }
    }

    /* Respect the OS reduced-motion setting: collapse transitions and
       decorative animation to effectively instant. */
    @media (prefers-reduced-motion: reduce) {
      :host,
      :host * {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
        scroll-behavior: auto !important;
      }
    }
  `]
})
export class KpSelectComponent implements ControlValueAccessor, AfterViewChecked, OnDestroy, OnChanges {
  @Input() size: KpSize = 'md';
  @Input() placeholder = '';
  @Input() label = '';
  @Input() floatingLabel = false;
  @Input() options: KpSelectOption[] = [];
  @Input() multiple = false;
  @Input() showClear = true;
  @Input() disabled = false;
  @Input() required = false;
  /** Native form name. Required for FormData submission inside a `<form>`. */
  @Input() name: string | null = null;
  /** Force visual state for showcase/documentation purposes */
  @Input() forceState: KpState | null = null;

  @Output() openChange = new EventEmitter<boolean>();

  isOpen = false;
  keyboardNavigation = false;
  readonly listboxId = `kp-select-listbox-${++selectId}`;
  private activeValue: string | null = null;
  private lastScrolledIndex = -1;

  get activeIndex(): number {
    if (!this.isOpen) return -1;
    const index = this.options.findIndex(option => !option.disabled && option.value === this.activeValue);
    return index >= 0 ? index : this.options.findIndex(option => !option.disabled);
  }

  get activeOptionId(): string | null {
    return this.activeIndex < 0 ? null : `${this.listboxId}-option-${this.activeIndex}`;
  }

  ngOnChanges(): void {
    if (this.isOpen && this.isDisabled) this.setOpen(false);
  }

  onTriggerKeydown(event: KeyboardEvent): void {
    if (this.isDisabled || event.defaultPrevented) return;
    switch (event.key) {
      case 'ArrowDown':
      case 'ArrowUp':
      case 'Home':
      case 'End':
        event.preventDefault();
        this.keyboardNavigation = true;
        this.moveActiveOption(event.key);
        break;
      case 'Enter':
      case ' ':
        event.preventDefault();
        if (event.repeat) return;
        this.keyboardNavigation = true;
        if (!this.isOpen) {
          this.setOpen(true);
        } else {
          const option = this.options[this.activeIndex];
          if (option) this.pick(option, event);
        }
        break;
      case 'Escape':
        if (!this.isOpen) return;
        event.preventDefault();
        event.stopPropagation();
        this.setOpen(false);
        break;
      case 'Tab':
        this.setOpen(false);
        break;
    }
  }

  private moveActiveOption(key: string): void {
    const enabled = this.options.filter(option => !option.disabled);
    const wasOpen = this.isOpen;
    this.setOpen(true);
    if (!enabled.length) return;
    const current = enabled.findIndex(option => option.value === this.options[this.activeIndex]?.value);
    let next = current;
    if (key === 'Home') next = 0;
    else if (key === 'End') next = enabled.length - 1;
    else if (wasOpen) next = Math.max(0, Math.min(enabled.length - 1, current + (key === 'ArrowDown' ? 1 : -1)));
    else if (key === 'ArrowUp' && !enabled.some(option => this.isSelected(option))) next = enabled.length - 1;
    this.activeValue = enabled[next].value;
  }
  private cvaDisabled = false;
  private singleValue: string | null = null;
  private multiValue: string[] = [];

  @ViewChild('dropdown') dropdownEl?: ElementRef<HTMLElement>;

  private readonly doc = inject(DOCUMENT);

  constructor(private host: ElementRef<HTMLElement>, private cdr: ChangeDetectorRef) {}

  ngAfterViewChecked(): void {
    if (!this.isOpen) return;
    const dd = this.dropdownEl?.nativeElement;
    // Portal to <body> so transformed / clipped ancestors can't catch the
    // dropdown. Fixed-positioning alone isn't enough — an ancestor with
    // `transform` re-roots the containing block for fixed descendants.
    // Portal to <body> normally; nearest open <dialog> when inside one
    // (so the listbox stays in the browser top-layer instead of being
    // hidden behind the dialog).
    if (dd && this.doc) {
      const target = findPortalTarget(this.host.nativeElement, this.doc);
      if (dd.parentElement !== target) target.appendChild(dd);
    }
    this.positionDropdown();
    if (this.activeIndex !== this.lastScrolledIndex) {
      const active = this.activeOptionId ? this.doc.getElementById(this.activeOptionId) : null;
      active?.scrollIntoView?.({ block: 'nearest' });
      this.lastScrolledIndex = this.activeIndex;
    }
  }

  ngOnDestroy(): void {
    // Guarded for SSR teardown — bare-metal platform-server has no `window`.
    if (typeof window !== 'undefined') {
      window.removeEventListener('scroll', this.reposition, true);
      window.removeEventListener('resize', this.reposition);
    }
    const dd = this.dropdownEl?.nativeElement;
    dd?.remove();
  }

  private readonly reposition = () => this.positionDropdown();

  private positionDropdown(): void {
    const dd = this.dropdownEl?.nativeElement;
    const trigger = this.host.nativeElement.querySelector('.kp-select__trigger') as HTMLElement | null;
    if (!dd || !trigger || typeof window === 'undefined') return;
    const rect = trigger.getBoundingClientRect();
    const margin = 8;
    const width = Math.min(rect.width, Math.max(0, window.innerWidth - margin * 2));
    dd.style.width = `${width}px`;
    const space = Math.max(rect.top - margin, window.innerHeight - rect.bottom - margin);
    dd.style.maxHeight = `${Math.max(0, Math.min(280, space - 4))}px`;
    const overlay = dd.getBoundingClientRect();
    const { x, y } = computeOverlayPosition({
      trigger: rect,
      overlay: { width: overlay.width, height: overlay.height },
      side: 'bottom', gap: 4,
      viewport: { width: window.innerWidth, height: window.innerHeight },
    });
    dd.style.top = `${y}px`;
    dd.style.left = `${x}px`;
  }

  get isDisabled(): boolean {
    return this.disabled || this.cvaDisabled || this.forceState === 'disabled';
  }

  get supportsFloatingLabel(): boolean {
    return this.size === 'lg' || this.size === 'xl';
  }

  showFloatingLabel(): boolean {
    return this.floatingLabel && this.supportsFloatingLabel && !!this.label;
  }

  hasValue(): boolean {
    if (this.multiple) return this.multiValue.length > 0;
    // Empty string is a legitimate option value (e.g. radio-style "Any"/"All"
    // in filters). The trigger shows placeholder only when no option matches —
    // not when the value is formally falsy. null/undefined → no value.
    if (this.singleValue === null || this.singleValue === undefined) return false;
    return this.options.some(o => o.value === this.singleValue);
  }

  /** Value used by the hidden form-mirror input. Multi-select joins values with comma. */
  get formValue(): string {
    if (this.multiple) return this.multiValue.join(',');
    return this.singleValue ?? '';
  }

  isPlaceholderShown(): boolean {
    if (this.showFloatingLabel() && !this.isLabelFloated()) return true;
    return !this.hasValue();
  }

  isLabelFloated(): boolean {
    return this.hasValue()
      || this.isOpen
      || this.forceState === 'focus'
      || this.forceState === 'active'
      || this.forceState === 'error';
  }

  displayText(): string {
    if (this.showFloatingLabel() && !this.isLabelFloated()) {
      return '';
    }
    if (this.multiple) {
      if (this.multiValue.length === 0) return this.placeholder;
      if (this.multiValue.length === 1) {
        return this.options.find(o => o.value === this.multiValue[0])?.label ?? this.multiValue[0];
      }
      return `Selected ${this.multiValue.length} out of ${this.options.length}`;
    }
    // Match against options first — an option with value: '' shows its
    // own label, not the placeholder. Fall through only when no option
    // matches the current value (including when value is null).
    if (this.singleValue === null || this.singleValue === undefined) return this.placeholder;
    const matched = this.options.find(o => o.value === this.singleValue);
    return matched ? matched.label : this.placeholder;
  }

  isSelected(opt: KpSelectOption): boolean {
    return this.multiple
      ? this.multiValue.includes(opt.value)
      : this.singleValue === opt.value;
  }

  /**
   * Leading icon for the trigger — the selected single-value option's icon,
   * when it declares one. Suppressed in multi mode and while a floating label
   * is active (the floated label anchors at the field's start).
   */
  selectedIcon(): string | null {
    if (this.multiple || this.showFloatingLabel()) return null;
    if (this.singleValue === null || this.singleValue === undefined) return null;
    return this.options.find(o => o.value === this.singleValue)?.icon ?? null;
  }

  toggle(): void {
    if (this.isDisabled) return;
    this.keyboardNavigation = false;
    this.setOpen(!this.isOpen);
  }

  private setOpen(open: boolean): void {
    if (this.isOpen === open) return;
    this.isOpen = open;
    this.lastScrolledIndex = -1;
    if (open) {
      this.activeValue = this.options.find(option => !option.disabled && this.isSelected(option))?.value
        ?? this.options.find(option => !option.disabled)?.value ?? null;
      window.addEventListener('scroll', this.reposition, true);
      window.addEventListener('resize', this.reposition);
    } else {
      window.removeEventListener('scroll', this.reposition, true);
      window.removeEventListener('resize', this.reposition);
    }
    this.openChange.emit(open);
    this.cdr.markForCheck();
  }

  pick(opt: KpSelectOption, event: Event): void {
    event.stopPropagation();
    if (opt.disabled || this.isDisabled) return;
    this.activeValue = opt.value;
    if (this.multiple) {
      const i = this.multiValue.indexOf(opt.value);
      this.multiValue = i >= 0
        ? this.multiValue.filter(v => v !== opt.value)
        : [...this.multiValue, opt.value];
      this.onChange(this.multiValue);
    } else {
      this.singleValue = opt.value;
      this.onChange(opt.value);
      this.setOpen(false);
    }
    this.onTouched();
  }

  clear(event: Event): void {
    event.stopPropagation();
    if (this.isDisabled) return;
    if (this.multiple) {
      this.multiValue = [];
      this.onChange(this.multiValue);
    } else {
      this.singleValue = null;
      this.onChange(null);
    }
  }

  get hostClasses(): string {
    const classes = ['kp-select', `kp-select--${this.size}`];
    if (this.showFloatingLabel()) classes.push('kp-select--floating');
    if (this.isOpen) classes.push('kp-select--open');
    if (this.forceState) {
      classes.push(`kp-select--${this.forceState}`);
    } else if (this.isDisabled) {
      classes.push('kp-select--disabled');
    }
    return classes.join(' ');
  }

  @HostListener('document:click', ['$event'])
  onDocClick(event: Event): void {
    if (!this.isOpen) return;
    const target = event.target as Node;
    const inHost = this.host.nativeElement.contains(target);
    const dd = this.dropdownEl?.nativeElement;
    const inDropdown = dd ? dd.contains(target) : false;
    if (!inHost && !inDropdown) this.setOpen(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen) this.setOpen(false);
  }

  // ControlValueAccessor
  onChange: (value: string | string[] | null) => void = () => { /* no-op */ };
  onTouched: () => void = () => { /* no-op */ };

  writeValue(value: string | string[] | null): void {
    if (this.multiple) {
      this.multiValue = Array.isArray(value) ? [...value] : [];
    } else {
      this.singleValue = typeof value === 'string' ? value : null;
    }
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: string | string[] | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled = isDisabled;
    if (isDisabled) this.setOpen(false);
    this.cdr.markForCheck();
  }
}
