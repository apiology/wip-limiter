import { Wipable } from './wipable.js';

export class BoardColumn extends Wipable {
  private boardColumnHeaderElement: Element;

  constructor(boardColumnHeaderElement: Element) {
    super();
    this.boardColumnHeaderElement = boardColumnHeaderElement;
  }

  private titleElement(): Element | null {
    return this.boardColumnHeaderElement.querySelector('.BoardColumnHeaderTitle');
  }

  title(): string {
    const content = this.titleElement()?.textContent;
    if (content == null) {
      throw new Error(`Could not find text under ${this.boardColumnHeaderElement}`);
    }
    return content;
  }

  private taskCountElement(): Element {
    const element = this.boardColumnHeaderElement.querySelector('.BoardGroupHeaderContents-taskCountContainer');
    if (element == null) {
      throw new Error(`Could not find task count under ${this.boardColumnHeaderElement}`);
    }
    return element;
  }

  // Asana only renders the visible cards of a long column, so use
  // the count it shows in the column header
  countChildren(): number {
    return parseInt(String(this.taskCountElement().textContent).replace(/\D/g, ''), 10);
  }

  elementsToMark() {
    return [this.taskCountElement()];
  }
}
