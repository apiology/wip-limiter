/**
 * @jest-environment jsdom
 */

import { setPlatform } from './platform.js';
import { TestPlatform } from './__mocks__/test-platform.js';
import { processOnce } from './wip-limiter.js';

// Trimmed from Asana markup as of 2026-12
const boardColumnHeader = (title: string, taskCount: number) => `
  <div class="BoardGroupColumnHeader">
    <div class="BoardGroupHeaderContents">
      <h2 class="BoardColumnHeaderTitle">${title}</h2>
      <div class="BoardGroupHeaderContents-taskCountContainer">${taskCount}</div>
    </div>
  </div>`;

const listSection = (title: string, taskCount: number) => `
  <div class="ItemGroup ItemGroup--withHeader">
    <button class="PotColumnName-nameButton">${title}</button>
    ${'<div class="SpreadsheetTaskRow"><div class="SpreadsheetGridTaskNameAndDetailsCellGroup-rowNumber"></div></div>'.repeat(taskCount)}
  </div>`;

beforeEach(() => {
  setPlatform(new TestPlatform());
});

afterEach(() => {
  document.body.innerHTML = '';
});

test('processOnce marks board column task counts', () => {
  document.body.innerHTML = `
    <div class="BoardBody-columnHeaders">
      ${boardColumnHeader('under [3]', 2)}
      ${boardColumnHeader('on edge [3]', 3)}
      ${boardColumnHeader('over [3]:', 40)}
    </div>`;

  processOnce();

  const counts = Array.from(document.getElementsByClassName('BoardGroupHeaderContents-taskCountContainer'));
  expect(counts.map((count) => count.className)).toEqual([
    'BoardGroupHeaderContents-taskCountContainer wip-limit-under',
    'BoardGroupHeaderContents-taskCountContainer wip-limit-on-edge',
    'BoardGroupHeaderContents-taskCountContainer wip-limit-over',
  ]);
});

test('processOnce marks list section row numbers', () => {
  document.body.innerHTML = `${listSection('on edge [2]', 2)}${listSection('over [1]', 2)}`;

  processOnce();

  const rowNumbers = Array.from(document.getElementsByClassName('SpreadsheetGridTaskNameAndDetailsCellGroup-rowNumber'));
  expect(rowNumbers.map((rowNumber) => rowNumber.classList.contains('wip-limit-on-edge'))).toEqual([true, true, false, false]);
  expect(rowNumbers.map((rowNumber) => rowNumber.classList.contains('wip-limit-over'))).toEqual([false, false, true, true]);
});

test('processOnce marks subtask section names', () => {
  document.body.innerHTML = `
    <div class="ItemRow SectionRow"><div class="TaskName"><textarea>yakshaves [2]:</textarea></div></div>
    <div class="ItemRow"></div>
    <div class="ItemRow"></div>
    <div class="ItemRow SectionRow"><div class="TaskName"><textarea>deferred [999]:</textarea></div></div>
    <div class="ItemRow"></div>`;

  processOnce();

  const names = Array.from(document.querySelectorAll('textarea'));
  expect(names.map((name) => name.className)).toEqual(['wip-limit-on-edge', 'wip-limit-under']);
});

test('processOnce reports a board column header without a title', () => {
  document.body.innerHTML = `
    <div class="BoardBody-columnHeaders"><div class="BoardGroupColumnHeader"></div></div>`;

  expect(() => processOnce()).toThrow('Could not find text under');
});

test('processOnce reports a board column header without a task count', () => {
  document.body.innerHTML = `
    <div class="BoardBody-columnHeaders">
      <div class="BoardGroupColumnHeader"><h2 class="BoardColumnHeaderTitle">no count [3]</h2></div>
    </div>`;

  expect(() => processOnce()).toThrow('Could not find task count under');
});
