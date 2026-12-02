import { expect, test } from 'vitest'
import { Solution2 } from './solution2'

test('part 1', () => {
    const solution = new Solution2();
    expect(solution.solvePart1(Buffer.from(`roygbv`))).toBe("11")
    expect(solution.solvePart1(Buffer.from(`obbvb`))).toBe("16")
    expect(solution.solvePart1(Buffer.from(`vbgyor`))).toBe("30")
    expect(solution.solvePart1(Buffer.from(`vvvvvv`))).toBe("35")
})

test('part 2', () => {
    const solution = new Solution2();
    expect(solution.solvePart2(Buffer.from(`rybryb`))).toBe("32")
    expect(solution.solvePart2(Buffer.from(`vrvbvg`))).toBe("33")
    expect(solution.solvePart2(Buffer.from(`groovyyoyo`))).toBe("55")
    expect(solution.solvePart2(Buffer.from(`roygbvroygbvroygbv`))).toBe("103")
})