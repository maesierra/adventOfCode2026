import {Solution} from './solution.js';
import {factorial} from 'mathjs'

export class Solution8 extends Solution {

    
    applyStep(chain, step) {
        return Array.from(chain.substring(step, step + step + 1)).reverse().join("");
    }

    readInput(input) {
        let seed = undefined;
        let start = undefined;
        let length = undefined;
        input.toString('utf8').split("\n").forEach((line, index) => {
            let parts = line.trim().split(":");
            if (!parts) {
                return;
            }
            switch (index) {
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
        return { seed, start, length };
    }

    /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */
    solvePart1(input, data={}) {
        let { seed, start, length } = this.readInput(input);
        let chain = seed;
        let step = 0;
        while (chain.length < start + length) {
            const newPart = this.applyStep(chain, step);
            chain += newPart;
            // console.log(`${step}: ${chain} ${chain.length}`)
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
        let { seed, start, length } = this.readInput(input);                
        start = start + 100000000000000
        const seedLength = seed.length;

        const triangleNumber = (n) => {
            return ((n * (n + 1)) / 2)
        }

        const inverseTriangleNumber= (value)  => {
            return (Math.sqrt(8 * (value - seedLength) + 1) + 1) / 2;
        }

        const len = (n) => {
            return seedLength + triangleNumber(n)
        }

        let res = "";
        for (let idx = 0; idx < length; idx++) {
            let pos = start + idx - 1 //start from the input is 1-indexed
            while (pos >= seedLength) {
                let n = Math.floor(inverseTriangleNumber(pos))
                let posInGroup = pos - len(n - 1)
                pos = (2 * n) - 2 - posInGroup                
            }
            res += seed.charAt(pos)

        }
        return res;
    }
}

