import { expect, test } from 'vitest'
import { Solution6 } from './solution6'

test('part 1', () => {
    const solution = new Solution6();
    const input = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`;
    expect(solution.solvePart1(Buffer.from(input))).toBe("6")
})


test('part 2', () => {
    const solution = new Solution6();
    const input = `7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`;
    expect(solution.solvePart2(Buffer.from(input), {"id1": [11,20], "id2": [10,22], "id3": [12,20], "id": "7"})).toBe("12,22")
})


// test('part 2 [real]', () => {
//     const solution = new Solution6();
//     const input = Buffer.from(fs.readFileSync(`input/input6`));
//     expect(solution.solvePart2(input)).toBe("6")
// })