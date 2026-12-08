import { expect, test} from 'vitest'
import { Solution5 } from './solution5'


test('part 1', () => {
    const solution = new Solution5();
    const input = "[9] [*9] [/2] [1->9] [oct] [bksp]";
    expect(solution.solvePart1(Buffer.from(input))).toBe("4268")
})

test('part 2', () => {
    const solution = new Solution5();
    const input = "[9] [*9] [/2] [1->9] [oct] [bksp]";
    expect(solution.solvePart2(Buffer.from(input))).toBe("35332647")
})