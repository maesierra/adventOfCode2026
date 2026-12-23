import { expect, test } from 'vitest'
import { Solution8 } from './solution8'

test('part 1', () => {
    const solution = new Solution8();
    const input = `Seed: abcde
Password start: 60
Password length: 8`;
    expect(solution.solvePart1(Buffer.from(input))).toBe("dceacbed")
})


test('part 2', () => {
    const solution = new Solution8();
    const input = `Seed: abcde
Password start: 60
Password length: 8`;
    expect(solution.solvePart2(Buffer.from(input))).toBe("edebcaac")
})