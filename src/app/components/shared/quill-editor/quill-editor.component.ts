import {
  AfterViewInit,
  Component,
  ElementRef,
  forwardRef,
  Input,
  OnDestroy, // Adicionei OnDestroy para evitar memory leaks
  ViewEncapsulation,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import Quill from 'quill';
import Delta from 'quill-delta';

@Component({
  selector: 'app-quill-editor',
  templateUrl: './quill-editor.component.html',
  styleUrls: ['./quill-editor.component.css'],
  standalone: true,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => QuillEditorComponent),
      multi: true,
    },
  ],
  encapsulation: ViewEncapsulation.None,
})
export class QuillEditorComponent
  implements AfterViewInit, ControlValueAccessor, OnDestroy
{
  @Input() placeholder: string = '';
  @Input() isError: boolean = false;

  private quill: Quill | undefined;
  private onChange = (value: string) => {};
  private onTouched = () => {};

  private pendingValue: string | null = null;

  constructor(private el: ElementRef) {}

  ngAfterViewInit() {
    const container = this.el.nativeElement.querySelector('#editor');

    this.quill = new Quill(container, {
      theme: 'snow',
      placeholder: this.placeholder,
      modules: {
        toolbar: [
          ['bold', 'italic', 'underline'],
          [{ list: 'ordered' }, { list: 'bullet' }],
          ['clean'],
        ],
      },
    });

    if (this.pendingValue) {
      this.quill.root.innerHTML = this.pendingValue;
    }

    this.quill.clipboard.addMatcher('span', (node: any, delta: any) => {
      const el = node as HTMLElement;
      if (el.classList && el.classList.contains('ql-ui')) {
        return new Delta();
      }
      return delta;
    });

    this.quill.on('text-change', () => {
      if (this.quill) {
        const html = this.quill.root.innerHTML;
        const text = this.quill.getText().trim();
        if (html === '<p><br></p>' && text.length === 0) {
          this.onChange('');
        } else {
          this.onChange(html);
        }
        this.onTouched();
      }
    });
  }

  ngOnDestroy() {
    if (this.quill) {
      this.quill.off('text-change');
    }
  }

  writeValue(value: string): void {
    this.pendingValue = value;

    if (this.quill) {
      if (value === null || value === undefined) {
        this.quill.root.innerHTML = '';
      } else {
        if (this.quill.root.innerHTML !== value) {
          this.quill.root.innerHTML = value;
        }
      }
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    if (this.quill) {
      this.quill.enable(!isDisabled);
    }
  }
}
