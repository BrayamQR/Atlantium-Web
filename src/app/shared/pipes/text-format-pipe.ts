import { Pipe, PipeTransform } from '@angular/core';
import {
  capitalizeTextAuto,
  toLowerCaseText,
  toUpperCaseText,
} from '../../core/utils/text-format.util';

@Pipe({
  name: 'capitalizeText',
})
export class CapitalizeTextPipe implements PipeTransform {
  transform(value: string): string {
    return capitalizeTextAuto(value);
  }
}

@Pipe({
  name: 'lowerText',
})
export class LowerTextPipe implements PipeTransform {
  transform(value: string): string {
    return toLowerCaseText(value);
  }
}

@Pipe({
  name: 'upperText',
})
export class UpperTextPipe implements PipeTransform {
  transform(value: string): string {
    return toUpperCaseText(value);
  }
}
