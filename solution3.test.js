import { expect, test, it, describe } from 'vitest'
import { Solution3 } from './solution3'


describe("part1", () =>  it.each`
    input           | expected
    ${"#...#\n.....\n.....\n.....\n#...#"}    | ${"1"}    
    ${".#..#\n.....\n.....\n.#..#\n....."}    | ${"1"}
    ${".....\n.....\n.##..\n.##..\n.#..#"}    | ${"1"}
    ${"#.###\n.##.#\n##.##\n.#.#.\n.##.#"}    | ${"1"}
    ${"#..#\n.##.\n.##.\n#..#"}               | ${"2"}    
    ${"#...#\n.....\n..#.#\n.....\n#.#.#"}    | ${"2"}
    ${"#...#..\n.......\n..#...#\n.......\n#...#..\n.......\n..#...#"}    | ${"2"}
    ${".##..\n.##.#\n.....\n#.##.\n..##."}    |  ${"2"}
    ${"#.#.#\n.....\n#.#.#\n.....\n#.#.#"}    |  ${"5"}
    ${"#####\n#####\n#####\n#####\n#####"}    |  ${"30"}

  `(
    "part 1 for $input is $expected",
    ({ input, expected }) => {
      const solution = new Solution3();
      expect(solution.solvePart1(Buffer.from(input))).toBe(expected)
    }
  ))


describe("part2", () =>  it.each`
    input           | expected
    ${"#...#\n.....\n.....\n.....\n#...#"}                                | ${"1"}    
    ${".#...\n....#\n.....\n#....\n...#."}                                | ${"1"}
    ${"..#..\n.....\n#...#\n.....\n..#.."}                                | ${"1"}
    ${"....#..\n.......\n#......\n.......\n......#\n.......\n..#...."}    | ${"1"}
    ${"#..#..#\n.......\n.......\n#..#..#\n.......\n.......\n#..#..#"}    | ${"6"}
    ${"..#....\n....#..\n.#....#\n...#...\n#....#.\n..#....\n....#.."}    | ${"6"}
    ${"#.###\n .##.#\n ##.##\n .#.#.\n .##.#"}                            | ${"5"}
    ${"#######\n#######\n#######\n#######\n#######\n#######\n#######"}    | ${"196"}    
  `(
    "part 2 for $input is $expected",
    ({ input, expected }) => {
      const solution = new Solution3();
      expect(solution.solvePart2(Buffer.from(input))).toBe(expected)
    }
  ))

