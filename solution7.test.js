import { expect, test } from 'vitest'
import { Solution7 } from './solution7'

test('part 1', () => {
    const solution = new Solution7();
    const input = `A is at 10606,13707
B is +17,-161 from A
C is -91,+60 from D
E is at 10379,13888
G is +0,-0 from H
SHOVEL is between F and C
F is at 9960,13817
D is between E and B`;
    expect(solution.solvePart1(Buffer.from(input))).toBe("10185,13797")
})

test('part 2', () => {
    const solution = new Solution7();
    const input = "aaa";
    expect(solution.solvePart2(Buffer.from(input))).toBe("")
})