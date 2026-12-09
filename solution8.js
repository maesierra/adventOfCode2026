import {Solution} from './solution.js';

export class Solution8 extends Solution {

    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart1(input, data={}) {
        let seed = undefined;
        let start = undefined;
        let length = undefined;
        input.toString('utf8').split("\n").forEach((line, index) => {
            let parts = line.trim().split(":");
            if (!parts) {
                return;
            }
            switch(index) {
                case 0: 
                    seed = parts[1].trim();
                    break;
                case 1:
                    start = Number.parseInt(parts[1]);
                    break;
                case 2:
                    length = Number.parseInt(parts[1]);
                    break;
            }
        });
        let chain = seed;
        let step = 0;
        while (chain.length < start + length) {
            chain = chain + Array.from(chain.substring(step, step + step + 1)).reverse().join("");
            step++;
        }
        return chain.substring(start - 1, start - 1 + length);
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

