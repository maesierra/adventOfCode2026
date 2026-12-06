import {Solution} from './solution.js';
import {Graph} from 'graph-data-structure';

export class Solution6 extends Solution {

    /**
     * 
     * @param {Buffer} input 
     * @returns string[][]
     */
    createGrid(input) {
        const lights = new Graph();
        input.toString('utf8').split("\n").forEach((line) => {
            if (!line.trim()) {
                return;
            }
            const [node, connected] = line.split("-");
            lights.addNode(node);
            connected.split(",").forEach(n => {
                lights.addEdge(node, n);
                lights.addEdge(n, node);
            });
        });
        const nConnections = new Map();
        nConnections.set(2, new Set());
        nConnections.set(3, new Set());
        nConnections.set(4, new Set());
        lights.nodes.forEach(n => {
            nConnections.get(lights.adjacent(n).size).add(n);
        });
        const grid = [];
        const corners = nConnections.get(2);
        const borders = nConnections.get(3);
        let topLeft, topRight, bottomLeft, bottomRight = undefined;
        let topBorder, bottomBorder, leftBorder = undefined;
        topLeft = corners.values().next().value;
        corners.delete(topLeft);
        let [n1, n2] = lights.adjacent(topLeft);
        const row = [topLeft, n1];
        topBorder = [];
        topBorder.push(topLeft);
        topBorder.push(n1);
        borders.delete(n1);
        grid.push(row);
        while (topRight == undefined) {
            for (const n of lights.adjacent(n1)) {
                if (corners.has(n)) {
                    topRight = n;
                    row.push(n);
                    topBorder.push(n);
                    corners.delete(topRight);
                    break;
                }
                if (borders.has(n) && !topBorder.includes(n)) {
                    row.push(n);
                    topBorder.push(n);
                    borders.delete(n);
                    n1 = n;
                    break;
                }
            }
        }
        grid.push([n2]);
        leftBorder = [];
        leftBorder.push(topLeft);
        leftBorder.push(n2);
        borders.delete(n2);
        while (bottomLeft == undefined) {
            for (const n of lights.adjacent(n2)) {
                if (corners.has(n)) {
                    bottomLeft = n;
                    grid.push([n]);
                    leftBorder.push(n);
                    corners.delete(bottomLeft);
                    break;
                }
                if (borders.has(n) && !leftBorder.includes(n)) {
                    grid.push([n]);
                    leftBorder.push(n);
                    borders.delete(n);
                    n2 = n;
                    break;
                }
            }
        }
        bottomRight = corners.values().next().value;
        bottomBorder = [bottomLeft];
        n1 = bottomLeft;
        while (bottomBorder.length < topBorder.length) {
            n1 = Array.from(lights.adjacent(n1)).filter(i => lights.adjacent(i).size != 4 && !bottomBorder.includes(i) && !leftBorder.includes(i))[0];
            bottomBorder.push(n1);
            borders.delete(n1);
            grid[grid.length - 1].push(n1);
        }
        grid.forEach((row, y) => {
            if (y == 0 || y == grid.length - 1) {
                return;
            }
            let x = 1;
            let n = Array.from(lights.adjacent(row[0])).filter(i => !leftBorder.includes(i))[0];
            while (lights.adjacent(n).size == 4) {
                grid[y][x] = n;
                /**
                 *     n1
                 * n2  n  c1
                 * n3  c2
                 *
                 */
                let n1 = grid[y - 1][x];
                if (n1 == undefined) {
                    throw new Error(`grid[${y - 1}][${x}] undefined`);
                }
                let n2 = grid[y][x - 1];
                if (n2 == undefined) {
                    throw new Error(`grid[${y}][${x - 1}] undefined`);
                }
                let n3 = grid[y + 1][x - 1];
                if (n3 == undefined) {
                    throw new Error(`grid[${y + 1}][${x - 1}] undefined`);
                }
                let [c1, c2] = Array.from(lights.adjacent(n)).filter(i => i != n1 && i != n2);
                if (lights.adjacent(c1).has(n3)) {
                    //c1 is the bottom connection, c2 goes to the right
                    n = c2;
                    grid[y + 1][x] = c1;
                    grid[y][x + 1] = c2;

                } else {
                    //c2 is the bottom connection, c1 goes to the right
                    n = c1;
                    grid[y + 1][x] = c2;
                    grid[y][x + 1] = c1;
                }
                x++;
            }
        });
        return grid;
    }
   /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart1(input, data={}) {
        const grid = this.createGrid(input);
        const nCols = grid[0].length;
        const nRows = grid.length;
        const center = grid[Math.floor(nRows / 2)][Math.floor(nCols / 2)]
        return center.toString();
    }

    relativeDistance(id1, id2) {
        return [id2[0] - id1[0], id2[1] - id1[1]];
    }

    rotate90(point) {
        const [x, y] = point;
        return [-y, x]
    }

    flipX(point) {
        const [x, y] = point;
        return [x, -y];
    }

    flipY(point) {
        const [x, y] = point;
        return [-x, y];
    }

    comparePoints(p1, p2) {
        return JSON.stringify(p1) == JSON.stringify(p2);
    }

   /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */

    solvePart2(input, data={}) {
        if (!data.id) {
            data = {
                "id1": [47,30],
                "id2": [29,59],
                "id3": [56,35],
                "id": "2026"
            }
        }
        const grid = this.createGrid(input);
        const coordinates = new Map();
        grid.forEach((row, y) => {
            row.forEach((i, x) => {
                coordinates.set(i, [x,y]);
            });
        })
        const id1 = coordinates.get("1");        
        const id2 = coordinates.get("2");
        const id3 = coordinates.get("3");
        //id1 is the center or reference
        let current = [
            this.relativeDistance(id1, id2),
            this.relativeDistance(id1, id3),
        ];
        let expected = [
            this.relativeDistance(data.id1, data.id2),
            this.relativeDistance(data.id1, data.id3),
        ];
        let rotation = 0;
        let flipX = false;
        let flipY = false;
        let attempt = Array.from(current);        
        while (rotation < 4) {
            if (this.comparePoints(attempt, expected)) {
                break;
            }
            let flipped = attempt.map(p => this.flipX(p));
            if (this.comparePoints(flipped, expected)) {
                flipX = true;
                break;
            }
            flipped = attempt.map(p => this.flipY(p));
            if (this.comparePoints(flipped, expected)) {
                flipY = true;
                break;
            }
            attempt = attempt.map(p => this.rotate90(p));
            rotation ++;
        }
        let idCoordinates = coordinates.get(data.id)
        let relative = this.relativeDistance(id1, idCoordinates);
        for (let index = 0; index < rotation; index++) {
            relative = this.rotate90(relative);
        }
        if (flipX) {
            relative = this.flipX(relative);
        }
        if (flipY) {
            relative = this.flipY(relative);
        }
        let res = [data.id1[0] + relative[0], data.id1[1] + relative[1]]
        return `${res[0]},${res[1]}`;
    }
}

