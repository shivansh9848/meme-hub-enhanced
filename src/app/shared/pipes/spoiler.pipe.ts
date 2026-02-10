import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'spoiler',
  standalone: true,
  pure: true
})
export class SpoilerPipe implements PipeTransform {
  transform(text: string): { text: string; hasSpoilers: boolean; spoilers: string[] } {
    const spoilerRegex = /\|\|([^|]+)\|\|/g;
    const spoilers: string[] = [];
    let match;

    while ((match = spoilerRegex.exec(text)) !== null) {
      spoilers.push(match[1]);
    }

    return {
      text: text,
      hasSpoilers: spoilers.length > 0,
      spoilers: spoilers
    };
  }
}
