import { FormControl } from '@angular/forms';

export class SocialMedia {
  constructor(public name: string, public link: string) {}
}

export type SocialForm = {
  type: FormControl<string | null>;
  customName: FormControl<string | null>;
  link: FormControl<string | null>;
};
