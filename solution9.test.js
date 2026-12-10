import { expect, test } from 'vitest'
import { Solution9 } from './solution9'

test('part 1', () => {
    const solution = new Solution9();
    let input = `..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`;
    expect(solution.solvePart1(Buffer.from(input))).toBe("1853455")
    input = `...#..
......
F...F.
L..7..
......
...#..`;
    expect(solution.solvePart1(Buffer.from(input))).toBe("290521")
    input = `F-7
|#|
L-J`;
    expect(solution.solvePart1(Buffer.from(input))).toBe("50104")
})

test('part 2', () => {
    const solution = new Solution9();
    const input = "aaa";
    expect(solution.solvePart2(Buffer.from(input))).toBe("")
})