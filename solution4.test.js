import { expect, test, it, describe } from 'vitest'
import { Solution4 } from './solution4'

test('part 1', () => {
    const solution = new Solution4();
    const input = `rgbrgbrgbr
?rv
o??v???y
??bg?v??
??b?????
???`;
    expect(solution.solvePart1(Buffer.from(input))).toBe("16")
})

describe("part 1 extras", () =>  it.each`
    input           | expected
    ${"???o?v?"}   | ${"3"}
    ${"?rr"}       | ${"1"}
    ${"???ro?o"}   | ${"2"}
    ${"???rr?"}    | ${"1"}
    ${"??b?bb"}    | ${"1"}
    ${"?o?y??y"}   | ${"3"}
  `(
    "part 1 for $input is $expected",
    ({ input, expected }) => {
      const solution = new Solution4();
      expect(solution.solvePart1(Buffer.from(input))).toBe(expected)
    }
  ))


test('part 2', () => {
    const solution = new Solution4();
    const input = `rro??
?g
?g???
??r?????
??g?
??
yy?v?o
???v
b?g??
?y??v?or
????r?o
??
?????
?r??v?r`;
    expect(solution.solvePart2(Buffer.from(input))).toBe("16")
})