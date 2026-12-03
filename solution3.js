import {Solution} from './solution.js';
import { Matrix } from 'ml-matrix';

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
            const [row, column, value] = item; 
            for(let size = 1; size < map.columns - column; size++) {
                const corners = [
                    [row, column],
                    [row, column + size],
                    [row + size, column],
                    [row + size, column + size]
                ];
                const isTreeSquare = corners.reduce((acc, point) => {
                   const [row, column] = point;
                   if (row >= map.rows || column >= map.columns) {
                    return false;
                   }
                   return acc && map.get(row, column) == Types.TREE     
                }, true);
                // console.log(`(${row}, ${column}) size: ${size}  => ${isTreeSquare}`)
                if (isTreeSquare) {
                    count++;
                }
            }
        })
        return count.toString();
    }
    
    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */

    solvePart2(input, data={}) {        
        return "";
    }
}

