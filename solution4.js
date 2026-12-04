import {Solution} from './solution.js';
import { arrayRange } from './utils.js';

export class Solution4 extends Solution {

    checkSequence(barcode, sequence) {
        const times  = Math.ceil(barcode.length / sequence.length);
        const test = sequence.repeat(times).substring(0, barcode.length); 
        return test === barcode;
    }

    /**
     * 
     * @param {string} barcode 
     * @returns 
     */
    shortestSequence(barcode) {
        // Fully illegible
        if (barcode.match(/^[?]+$/)) {
            return "r";
        }        
        const positions = Array.from(barcode.trim());
        const readable = (new Set(positions.filter(c => c != '?'))).size;
        for (const size of arrayRange(readable, barcode.length)) {            
            const sequence = new Array(size).fill('?');
            let valid = true;
            for (let index = 0; index < positions.length; index++) {
                const current = positions[index];
                if (current == '?') {
                    continue;
                }
                const destination = index % size;
                if (sequence[destination] != '?' && sequence[destination] != current) {
                    //Duplicated destination -> invalid size
                    valid = false;
                    break;
                } else {
                    sequence[destination] = current;
                }                
            }
            if (valid) {
                return sequence.join("");
            }
            
        }
        return "";
    }
      /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */

    solvePart1(input, data={}) {
        let counter = 0;
        input.toString('utf8').split("\n").forEach((line) => {
            if (!line.trim()) {
                return;
            }
            const size = this.shortestSequence(line).length;
            // console.log(`${line} = ${size}`)
            counter += size;
        });
        return counter.toString();
    }
      /**
     * 
     * @param {Buffer} input 
     * @param {Object} data 
     * @returns string
     */

    solvePart2(input, data={}) {        
        const barcode = (input.toString('utf8')).trim().replace(/\r?\n|\r/g, "").trim();
        const sequenceSize = this.shortestSequence(barcode).length;
        return sequenceSize.toString();

    }
}

