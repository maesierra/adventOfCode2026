import {Solution} from './solution.js';
import { Matrix } from 'ml-matrix';
import { Map, Set } from 'immutable';

const Types = Object.freeze({
    TREE:   1,
    EMPTY:  0
});
export class Solution3 extends Solution {
    

    readMap(input) {
        const map = [];
        input.toString('utf8').split("\n").forEach((line, index) => {
            if (!line.trim()) {
                return;
            }
            map[index] = Array.from(line.trim()).map(c => c == '#' ? Types.TREE : Types.EMPTY);
        });
        return new Matrix(map);
    }

    /**
     * 
     * @param {Matrix} map 
     */
    printMap(map) {
        for (let i = 0; i < map.rows; i++) {
            console.log(map.getRow(i).map(i => i == Types.TREE ? '#' : '.').join(""))
        }
    }


    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */

    solvePart1(input, data={}) {
        const map = this.readMap(input);
        let count = 0;
        map.entries().forEach((item) => {
            const [column, row, value] = item; 
            for(let size = 1; size < map.columns - column; size++) {
                const corners = [
                    [row, column],
                    [row, column + size],
                    [row + size, column],
                    [row + size, column + size]
                ];
                // console.log(`(${row}, ${column}) size: ${size}  => ${this.checkForSquare(map, corners)}`)
                if (this.checkForSquare(map, corners)) {
                    count++;
                }
            }
        })
        return count.toString();
    }
    
    checkForSquare(map, corners) {
        return corners.reduce((acc, point) => {
            const [row, column] = point;
            if (row < 0 || row >= map.rows || column < 0 || column >= map.columns) {
                return false;
            }
            return acc && map.get(row, column) == Types.TREE;
        }, true);
    }

    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */

    solvePart2(input, data={}) {        
        const map = this.readMap(input);
        let count = 0;
        map.entries().forEach((item) => {
            const [column, row, value] = item; 
            // console.log(`Checking [${column}, ${row}]`)
            for(let size = 1; size < map.columns; size++) {
                let options = new Set();
                for (let d = 1; d <= size / 2; d ++) {
                    options = options.add(Map({dx: d, dy: size - d}));
                    options = options.add(Map({dx: size - d, dy: d}));                    
                }
                let isTreeSquare = this.checkForSquare(map, [
                    [row, column],
                    [row, column + size],
                    [row + size, column],
                    [row + size, column + size]
                ]);
                if (isTreeSquare) {
                    count++;
                }
                options.forEach(option => {
                    const dx = option.get("dx")
                    const dy = option.get("dy")
                    const corners = [
                        [row, column],
                        [row + dy, column + dx],
                        [row + dx, column - dy],
                        [row + dy + dx, column + dx - dy]
                    ];
                    if (this.checkForSquare(map, corners)) {
                        count++;
                    }
                })
            }
        })
        return count.toString();
        
        return "";
    }
}

