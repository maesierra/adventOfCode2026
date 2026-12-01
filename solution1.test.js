import { expect, test } from 'vitest'
import { Solution1 } from './solution1'

test('part 1', () => {
    const solution = new Solution1();
    const input = `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`;
    expect(solution.solvePart1(Buffer.from(input))).toBe("186276")
})

test('part 2', () => {
    const solution = new Solution1();
    const input = `57
57
55
57
76
78
57
45
43
78
43
76
43
78
57
45
57
76
43
43
76`;
    expect(solution.solvePart2(Buffer.from(input))).toBe("193050")
})